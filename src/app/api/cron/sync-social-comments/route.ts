import {NextResponse} from 'next/server';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {decryptSocialToken} from '@/lib/social/meta';
import {normalizeFacebookComment,normalizeInstagramComment,type NormalizedSocialComment} from '@/lib/social/comments/normalizer';

export const runtime='nodejs';
export const maxDuration=60;
const GRAPH_VERSION='v27.0';
const POST_LIMIT=15;

type Account={id:string;workspace_id:string;provider:string;provider_account_id:string;account_type:string;page_id:string|null;name:string;username:string|null};
type Token={social_account_id:string;access_token_ciphertext:string;token_expires_at:string|null;scopes:string[]|null};
type GraphList<T>={data?:T[]};
type MetaActor={id?:unknown;username?:unknown;name?:unknown};
type InstagramMedia={id?:unknown;caption?:unknown;permalink?:unknown;timestamp?:unknown};
type InstagramComment={id?:unknown;text?:unknown;username?:unknown;timestamp?:unknown;from?:MetaActor;parent_id?:unknown;replies?:{data?:unknown[]}};
type FacebookPost={id?:unknown;message?:unknown;created_time?:unknown;permalink_url?:unknown;comments?:{data?:unknown[]}};
type JsonRecord=Record<string,unknown>;

function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function stringValue(value:unknown):string|null{return typeof value==='string'&&value.trim()?value.trim():null;}

async function graph<T>(edge:string,token:string,params:Record<string,string>={}):Promise<T>{
 const url=new URL('https://graph.facebook.com/'+GRAPH_VERSION+'/'+edge);
 Object.entries(params).forEach(([key,value])=>url.searchParams.set(key,value));
 url.searchParams.set('access_token',token);
 const response=await fetch(url,{cache:'no-store'});
 const payload:unknown=await response.json().catch(()=>null);
 const apiError=isRecord(payload)&&isRecord(payload.error)?payload.error:null;
 if(!response.ok||apiError)throw new Error(stringValue(apiError?.message)||'Meta Graph API Fehler ('+response.status+')');
 if(!isRecord(payload))throw new Error('Ungültige Antwort der Meta Graph API.');
 return payload as T;
}

async function saveComments(db:SupabaseClient,account:Account,comments:NormalizedSocialComment[]){
 if(!comments.length)return 0;
 const now=new Date().toISOString();
 const rows=comments.map(comment=>({...comment,workspace_id:account.workspace_id,social_account_id:account.id,inbox_status:comment.is_from_account?'open':'unread',last_synced_at:now,updated_at:now}));
 const {error}=await db.from('social_comments').upsert(rows,{onConflict:'social_account_id,external_comment_id',ignoreDuplicates:true});
 if(error)throw new Error(error.message);
 return rows.length;
}

async function syncInstagram(db:SupabaseClient,account:Account,token:string){
 const media=await graph<GraphList<InstagramMedia>>(account.provider_account_id+'/media',token,{fields:'id,caption,permalink,timestamp',limit:String(POST_LIMIT)});
 let saved=0;
 for(const item of media.data||[]){
  const mediaId=stringValue(item.id);
  if(!mediaId)continue;
  const result=await graph<GraphList<InstagramComment>>(mediaId+'/comments',token,{fields:'id,text,username,timestamp,from{id,username},parent_id,replies{id,text,username,timestamp,from{id,username}}',limit:'50'});
  const normalized:NormalizedSocialComment[]=[];
  for(const raw of result.data||[]){
   const root=normalizeInstagramComment(raw,account,item);
   if(root)normalized.push(root);
   if(Array.isArray(raw.replies?.data)){
    for(const reply of raw.replies.data){
     const child=normalizeInstagramComment(reply,account,item,stringValue(raw.id));
     if(child)normalized.push(child);
    }
   }
  }
  saved+=await saveComments(db,account,normalized);
 }
 return saved;
}

async function syncFacebook(db:SupabaseClient,account:Account,token:string){
 const pageId=account.page_id||account.provider_account_id;
 const posts=await graph<GraphList<FacebookPost>>(pageId+'/posts',token,{fields:'id,message,created_time,permalink_url,comments.limit(50){id,message,created_time,from{id,name},parent}',limit:String(POST_LIMIT)});
 let saved=0;
 for(const post of posts.data||[]){
  if(!stringValue(post.id))continue;
  const rawComments=post.comments?.data||[];
  const normalized=rawComments.map(comment=>normalizeFacebookComment(comment,account,post)).filter((comment):comment is NormalizedSocialComment=>comment!==null);
  saved+=await saveComments(db,account,normalized);
 }
 return saved;
}

async function updateSyncState(db:SupabaseClient,account:Account,status:'ok'|'missing_scope'|'error',message:string|null){
 const now=new Date().toISOString();
 const {error}=await db.from('social_comment_sync_state').upsert({social_account_id:account.id,workspace_id:account.workspace_id,last_synced_at:status==='ok'?now:null,sync_status:status,sync_error:message?.slice(0,500)||null,updated_at:now},{onConflict:'social_account_id'});
 if(error)console.error('Comment sync state storage failed:',error.message);
}

export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get('authorization')!=='Bearer '+secret)return NextResponse.json({error:'Unauthorized'},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const [{data:accounts,error:accountError},{data:tokens,error:tokenError},{data:communityTokens,error:communityError}]=await Promise.all([
  db.from('social_accounts').select('id,workspace_id,provider,provider_account_id,account_type,page_id,name,username').eq('is_enabled',true),
  db.from('social_account_tokens').select('social_account_id,access_token_ciphertext,token_expires_at,scopes'),
  db.from('social_account_community_tokens').select('social_account_id,access_token_ciphertext,token_expires_at,scopes')
 ]);
 if(accountError||tokenError||communityError)return NextResponse.json({error:'Social account query failed'},{status:500});
 const tokenRows=(tokens||[]) as Token[];
 const communityTokenRows=(communityTokens||[]) as Token[];
 const accountRows=(accounts||[]) as Account[];
 const tokenMap=new Map(tokenRows.map(token=>[token.social_account_id,token]));
 const communityMap=new Map(communityTokenRows.map(token=>[token.social_account_id,token]));
 let syncedAccounts=0,failedAccounts=0,commentsStored=0;
 for(const account of accountRows){
  if(account.provider==='linkedin'){
   const scopes=communityMap.get(account.id)?.scopes||[];
   const hasRead=scopes.includes('r_organization_social_feed')||scopes.includes('r_member_social_feed');
   await updateSyncState(db,account,hasRead?'error':'missing_scope',hasRead?'LinkedIn-Kommentaradapter ist noch nicht aktiviert.':'LinkedIn-Kommentar-Lesezugriff ist für diese Verbindung noch nicht freigegeben.');
   failedAccounts++;
   continue;
  }
  if(account.provider!=='meta')continue;
  const tokenRow=tokenMap.get(account.id),scopes=tokenRow?.scopes||[];
  const requiredScope=account.account_type==='instagram_professional'?'instagram_manage_comments':account.account_type==='facebook_page'?'pages_read_user_content':null;
  if(!requiredScope)continue;
  if(!tokenRow||!scopes.includes(requiredScope)){
   await updateSyncState(db,account,'missing_scope','Berechtigung '+requiredScope+' fehlt. Bitte Social Account erneut verbinden.');
   failedAccounts++;
   continue;
  }
  if(tokenRow.token_expires_at&&new Date(tokenRow.token_expires_at).getTime()<=Date.now()){
   await updateSyncState(db,account,'error','Verbindung abgelaufen. Bitte Social Account erneut verbinden.');
   failedAccounts++;
   continue;
  }
  try{
   const token=decryptSocialToken(tokenRow.access_token_ciphertext);
   const saved=account.account_type==='instagram_professional'?await syncInstagram(db,account,token):await syncFacebook(db,account,token);
   await updateSyncState(db,account,'ok',null);
   commentsStored+=saved;
   syncedAccounts++;
  }catch(error){
   const message=error instanceof Error?error.message:'Unbekannter Sync-Fehler';
   await updateSyncState(db,account,'error',message);
   console.error('Social comment sync failed:',JSON.stringify({accountId:account.id,provider:account.provider,accountType:account.account_type,message}));
   failedAccounts++;
  }
 }
 return NextResponse.json({ok:true,accounts:accountRows.length,syncedAccounts,failedAccounts,commentsStored});
}
