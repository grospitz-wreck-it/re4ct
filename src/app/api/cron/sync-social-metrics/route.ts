import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {decryptSocialToken} from '@/lib/social/meta';
export const runtime='nodejs';
export const maxDuration=60;
const GRAPH_VERSION='v27.0';
const LINKEDIN_VERSION='202611';
type Account={id:string;provider:string;provider_account_id:string;account_type:string;page_id:string|null};
type Token={social_account_id:string;access_token_ciphertext:string;token_expires_at:string|null;scopes:string[]|null};
async function readMeta(account:Account,token:string){
 const id=account.account_type==='instagram_professional'?account.provider_account_id:(account.page_id||account.provider_account_id);
 const fields=account.account_type==='instagram_professional'?'followers_count,media_count':'followers_count';
 const url=new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${id}`);
 url.searchParams.set('fields',fields);url.searchParams.set('access_token',token);
 const response=await fetch(url,{cache:'no-store'});
 const data=await response.json() as {followers_count?:number;media_count?:number;error?:{message?:string}};
 if(!response.ok||data.error)throw new Error(data.error?.message||`Meta API Fehler (${response.status})`);
 if(typeof data.followers_count!=='number')throw new Error('Meta lieferte keine Followerzahl.');
 return {followers:data.followers_count,metrics:typeof data.media_count==='number'?{media_count:data.media_count}:{}};
}
async function readLinkedIn(token:string){
 const response=await fetch('https://api.linkedin.com/rest/memberFollowersCount?q=me',{headers:{Authorization:`Bearer ${token}`,'LinkedIn-Version':LINKEDIN_VERSION,'X-Restli-Protocol-Version':'2.0.0','Content-Type':'application/json'},cache:'no-store'});
 const data=await response.json() as {elements?:Array<{memberFollowersCount?:number}>;message?:string};
 if(!response.ok)throw new Error(data.message||`LinkedIn API Fehler (${response.status})`);
 const count=data.elements?.[0]?.memberFollowersCount;
 if(typeof count!=='number')throw new Error('LinkedIn lieferte keine Followerzahl.');
 return {followers:count,metrics:{}};
}
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get('authorization')!==`Bearer ${secret}`)return NextResponse.json({error:'Unauthorized'},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const [{data:accounts,error:ae},{data:tokens,error:te},{data:communityTokens,error:ce}]=await Promise.all([
  db.from('social_accounts').select('id,provider,provider_account_id,account_type,page_id').eq('is_enabled',true),
  db.from('social_account_tokens').select('social_account_id,access_token_ciphertext,token_expires_at,scopes'),
  db.from('social_account_community_tokens').select('social_account_id,access_token_ciphertext,token_expires_at,scopes')
 ]);
 if(ae||te||ce)return NextResponse.json({error:'Social account query failed'},{status:500});
 const tokenMap=new Map((tokens||[]).map((t:Token)=>[t.social_account_id,t]));
 const communityTokenMap=new Map((communityTokens||[]).map((t:Token)=>[t.social_account_id,t]));
 const date=new Date().toISOString().slice(0,10);let synced=0,failed=0;
 for(const account of (accounts||[]) as Account[]){
  let followers:number|null=null,metrics:Record<string,number>={},status:'ok'|'missing_scope'|'error'='ok',message:string|null=null;
  try{
   const row=account.provider==='linkedin'?communityTokenMap.get(account.id):tokenMap.get(account.id);
   if(!row)throw new Error(account.provider==='linkedin'?'LinkedIn Community API nicht verbunden.':'Keine Verbindung gespeichert.');
   if(row.token_expires_at&&new Date(row.token_expires_at).getTime()<=Date.now())throw new Error('Verbindung abgelaufen. Bitte erneut verbinden.');
   const scope=account.provider==='linkedin'?'r_member_profileAnalytics':account.account_type==='instagram_professional'?'instagram_basic':'pages_read_engagement';
   if(!(row.scopes||[]).includes(scope)){status='missing_scope';throw new Error(`Berechtigung ${scope} fehlt. Bitte Konto erneut verbinden.`);}
   const token=decryptSocialToken(row.access_token_ciphertext);
   const result=account.provider==='linkedin'?await readLinkedIn(token):await readMeta(account,token);
   followers=result.followers;metrics=result.metrics;synced++;
  }catch(error){if(status!=='missing_scope')status='error';message=error instanceof Error?error.message:'Unbekannter Sync-Fehler';failed++;}
  const {error}=await db.from('social_account_metric_snapshots').upsert({social_account_id:account.id,snapshot_date:date,followers_count:followers,metrics,sync_status:status,sync_error:message,captured_at:new Date().toISOString()},{onConflict:'social_account_id,snapshot_date'});
  if(error)console.error('Social metrics snapshot storage failed:',error.message);
 }
 return NextResponse.json({ok:true,date,accounts:accounts?.length||0,synced,failed});
}
