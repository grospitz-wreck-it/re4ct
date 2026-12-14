import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {decryptSocialToken} from '@/lib/social/meta';
import {createR2ReadUrl} from '@/lib/r2';

export const runtime='nodejs';
export const maxDuration=60;
const GRAPH_VERSION='v27.0';
const MAX_ATTEMPTS=5;

type GraphError=Error & {httpStatus?:number;metaCode?:number};
type JsonRecord=Record<string,any>;

function graphError(message:string,status:number,code?:number):GraphError{
 const error=new Error(message) as GraphError;error.httpStatus=status;error.metaCode=code;return error;
}
async function graph<T extends JsonRecord>(path:string,token:string,params:Record<string,string>,method:'GET'|'POST'='GET'):Promise<T>{
 const url=new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${path}`);
 const body=new URLSearchParams({...params,access_token:token});
 const response=await fetch(method==='GET'?`${url.toString()}?${body.toString()}`:url.toString(),{
  method,cache:'no-store',...(method==='POST'?{headers:{'content-type':'application/x-www-form-urlencoded'},body}:{})
 });
 const data=await response.json().catch(()=>({}));
 if(!response.ok||data.error)throw graphError(data.error?.message||'Meta API request failed.',response.status,data.error?.code);
 return data as T;
}
function isRetryable(error:unknown){
 if(!(error instanceof Error))return false;
 const e=error as GraphError;
 return e.httpStatus===429||(e.httpStatus!==undefined&&e.httpStatus>=500);
}
function formatCaption(piece:{caption:string;hashtags:string[]}) {
 const tags=(piece.hashtags||[]).map(tag=>'#'+String(tag).replace(/^#+/,'')).filter(Boolean).join(' ');
 return [piece.caption?.trim(),tags].filter(Boolean).join('\n\n');
}
async function publishInstagram(accountId:string,token:string,imageUrl:string,caption:string){
 const container=await graph<{id:string}>(`${accountId}/media`,token,{image_url:imageUrl,caption},'POST');
 let ready=false;
 for(let attempt=0;attempt<8;attempt++){
  const status=await graph<{status_code?:string;status?:string;error_message?:string}>(container.id,token,{fields:'status_code,status,error_message'});
  if(status.status_code==='FINISHED'){ready=true;break;}
  if(status.status_code==='ERROR')throw graphError(status.error_message||'Instagram konnte das Bild nicht verarbeiten.',422);
  if(status.status_code==='EXPIRED')throw graphError('Der Instagram-Mediencontainer ist abgelaufen. Bitte erneut versuchen.',422);
  await new Promise(resolve=>setTimeout(resolve,1500));
 }
 if(!ready)throw graphError('Instagram verarbeitet das Bild noch. Veröffentlichung wird sicherheitshalber geprüft, statt doppelt gestartet.',503);
 const result=await graph<{id:string}>(`${accountId}/media_publish`,token,{creation_id:container.id},'POST');
 return result.id;
}
async function publishFacebook(pageId:string,token:string,imageUrl:string|null,caption:string){
 if(imageUrl){
  const result=await graph<{id:string;post_id?:string}>(`${pageId}/photos`,token,{url:imageUrl,caption},'POST');
  return result.post_id||result.id;
 }
 const result=await graph<{id:string}>(`${pageId}/feed`,token,{message:caption},'POST');
 return result.id;
}

export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get('authorization')!==`Bearer ${secret}`)return NextResponse.json({error:'Unauthorized'},{status:401});
 if(process.env.META_PUBLISHING_ENABLED!=='true')return NextResponse.json({ok:true,disabled:true,message:'Publishing is disabled until explicitly enabled.'});
 const testPostId=process.env.META_PUBLISHING_TEST_POST_ID;
 if(!testPostId)return NextResponse.json({ok:true,disabled:true,message:'Publishing requires an explicit test post allowlist.'});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const now=new Date().toISOString();
 // A worker that died after contacting Meta may have published successfully. Never auto-retry an ambiguous in-flight job.
 const stuckBefore=new Date(Date.now()-15*60*1000).toISOString();
 await db.from('content_piece_publications').update({status:'needs_review',last_error:'Worker wurde während der Veröffentlichung unterbrochen. Bitte das Zielkonto prüfen, bevor erneut veröffentlicht wird.'}).eq('status','publishing').lt('started_at',stuckBefore);
 const {data:pieces,error:pieceError}=await db.from('content_pieces').select('id,caption,hashtags,content_type,scheduled_at,status,publication_media').eq('status','scheduled').eq('id',testPostId).lte('scheduled_at',now).limit(25);
 if(pieceError)return NextResponse.json({error:'Scheduled content query failed'},{status:500});
 let created=0,processed=0,published=0,failed=0,review=0;
 for(const piece of pieces||[]){
  const {data:targets,error:targetError}=await db.from('content_piece_targets').select('id,social_account_id').eq('content_piece_id',piece.id);
  if(targetError||!targets?.length)continue;
  const {data:accounts}=await db.from('social_accounts').select('id,is_enabled').in('id',targets.map(t=>t.social_account_id));
  const enabled=new Set((accounts||[]).filter(a=>a.is_enabled).map(a=>a.id));
  const activeTargets=targets.filter(t=>enabled.has(t.social_account_id));
  if(!activeTargets.length)continue;
  const {data:inserted}=await db.from('content_piece_publications').upsert(activeTargets.map(t=>({content_piece_id:piece.id,content_piece_target_id:t.id,social_account_id:t.social_account_id})),{onConflict:'content_piece_target_id',ignoreDuplicates:true}).select('id');
  created+=(inserted||[]).length;
 }
 const {data:jobs,error:jobsError}=await db.from('content_piece_publications').select('id,content_piece_id,content_piece_target_id,social_account_id,attempts').eq('content_piece_id',testPostId).in('status',['pending','retry_wait']).lte('next_attempt_at',now).order('created_at',{ascending:true}).limit(3);
 if(jobsError)return NextResponse.json({error:'Publication jobs query failed'},{status:500});
 for(const job of jobs||[]){
  const {data:claimed}=await db.from('content_piece_publications').update({status:'publishing',attempts:job.attempts+1,started_at:new Date().toISOString(),last_error:null}).eq('id',job.id).in('status',['pending','retry_wait']).lte('next_attempt_at',now).select('id').maybeSingle();
  if(!claimed)continue;
  await db.from('content_pieces').update({status:'publishing'}).eq('id',job.content_piece_id).eq('status','scheduled');
  processed++;
  try{
   const [{data:piece,error:contentError},{data:account,error:accountError},{data:tokenRow,error:tokenError}]=await Promise.all([
    db.from('content_pieces').select('id,caption,hashtags,content_type,scheduled_at,workspace_id,publication_media').eq('id',job.content_piece_id).single(),
    db.from('social_accounts').select('id,account_type,provider_account_id,page_id,name,is_enabled').eq('id',job.social_account_id).single(),
    db.from('social_account_tokens').select('access_token_ciphertext,token_expires_at').eq('social_account_id',job.social_account_id).single()
   ]);
   if(contentError||!piece||accountError||!account||tokenError||!tokenRow)throw graphError('Beitrag, Zielkonto oder Verbindungstoken fehlt.',422);
   if(!account.is_enabled)throw graphError('Das ausgewählte Social-Konto ist deaktiviert.',422);
   if(tokenRow.token_expires_at&&new Date(tokenRow.token_expires_at).getTime()<=Date.now())throw graphError('Die Meta-Verbindung ist abgelaufen. Bitte das Konto erneut verbinden.',401);
   const token=decryptSocialToken(tokenRow.access_token_ciphertext);
   let imageUrl:string|null=null;
   if(piece.content_type==='image_post'){
    const publicationMedia=piece.publication_media as {storage_path?:string;storage_provider?:string;mime_type?:string;width?:number;height?:number}|null;
    let asset=publicationMedia?.storage_path?publicationMedia:null;
    if(!asset){
     const {data:original,error:assetError}=await db.from('content_media_assets').select('storage_path,mime_type,width,height,storage_provider').eq('content_piece_id',piece.id).order('created_at',{ascending:true}).limit(1).maybeSingle();
     if(assetError||!original)throw graphError('Zum Bildbeitrag wurde keine Bilddatei gefunden.',422);
     asset=original;
    }
    if(account.account_type==='instagram_professional'){
     const ratio=Number(asset.width)/Number(asset.height);
     if(ratio<0.8||ratio>1.91)throw graphError('Instagram-Feed-Bilder müssen ein Seitenverhältnis zwischen 4:5 und 1,91:1 haben. Bitte im Composer ein 4:5-Veröffentlichungsbild erzeugen.',422);
    }
    imageUrl=asset.storage_provider==='r2'?await createR2ReadUrl(asset.storage_path!):(await db.storage.from('content-media').createSignedUrl(asset.storage_path!,3600)).data?.signedUrl||null;
    if(!imageUrl)throw graphError('Das Bild konnte nicht für Meta bereitgestellt werden.',500);
   }
   const caption=formatCaption(piece);
   let externalId:string;
   if(account.account_type==='instagram_professional'){
    if(!imageUrl)throw graphError('Instagram-Feed benötigt aktuell ein Bild. Text-only-Beiträge werden noch nicht unterstützt.',422);
    externalId=await publishInstagram(account.provider_account_id,token,imageUrl,caption);
   }else if(account.account_type==='facebook_page'){
    externalId=await publishFacebook(account.page_id||account.provider_account_id,token,imageUrl,caption);
   }else throw graphError('Dieser Kontotyp wird noch nicht unterstützt.',422);
   await db.from('content_piece_publications').update({status:'published',external_post_id:externalId,published_at:new Date().toISOString(),last_error:null}).eq('id',job.id);
   published++;
  }catch(error){
   const message=error instanceof Error?error.message:'Unbekannter Veröffentlichungsfehler';
   const e=error as GraphError;
   const attempts=job.attempts+1;
   // Transport/timeout failures can be ambiguous: require manual inspection to avoid duplicate posts.
   const ambiguous=!(error instanceof Error)||e.httpStatus===undefined;
   const permanent=(e.httpStatus!==undefined&&e.httpStatus>=400&&e.httpStatus<500&&e.httpStatus!==429);
   const nextStatus=ambiguous?'needs_review':permanent||attempts>=MAX_ATTEMPTS?'failed':'retry_wait';
   const delayMinutes=Math.min(60,5*Math.pow(2,attempts-1));
   await db.from('content_piece_publications').update({status:nextStatus,last_error:message,next_attempt_at:new Date(Date.now()+delayMinutes*60_000).toISOString()}).eq('id',job.id);
   if(nextStatus==='failed')failed++;if(nextStatus==='needs_review')review++;
   console.error('Meta publication failed',JSON.stringify({jobId:job.id,attempts,status:nextStatus,message}));
  }
 }
 // Derive the parent status from all target results; one successful target never hides another failure.
 const {data:changedPieces}=await db.from('content_piece_publications').select('content_piece_id').in('status',['published','failed','needs_review']);
 const ids=[...new Set((changedPieces||[]).map(row=>row.content_piece_id))];
 for(const id of ids){
  const {data:states}=await db.from('content_piece_publications').select('status,published_at').eq('content_piece_id',id);
  const all=states||[];
  const allPublished=all.length>0&&all.every(s=>s.status==='published');
  const terminal=all.length>0&&all.every(s=>['published','failed','needs_review'].includes(s.status));
  const status=allPublished?'published':terminal?'failed':'publishing';
  await db.from('content_pieces').update({status,...(allPublished?{published_at:all.map(s=>s.published_at).filter(Boolean).sort().at(-1)}:{})}).eq('id',id);
 }
 return NextResponse.json({ok:true,created,processed,published,failed,needsReview:review});
}
