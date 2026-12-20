import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {decryptSocialToken} from '@/lib/social/meta';
import {createR2ReadUrl} from '@/lib/r2';

export const runtime='nodejs';
export const maxDuration=60;
const GRAPH_VERSION='v27.0';
const MAX_ATTEMPTS=5;

type GraphError=Error & {httpStatus?:number;metaCode?:number};
type JsonRecord=Record<string,unknown>;
function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}

function graphError(message:string,status:number,code?:number):GraphError{
 const error=new Error(message) as GraphError;error.httpStatus=status;error.metaCode=code;return error;
}
async function graph<T extends JsonRecord>(path:string,token:string,params:Record<string,string>,method:'GET'|'POST'='GET'):Promise<T>{
 const url=new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${path}`);
 const body=new URLSearchParams({...params,access_token:token});
 const response=await fetch(method==='GET'?`${url.toString()}?${body.toString()}`:url.toString(),{
  method,cache:'no-store',...(method==='POST'?{headers:{'content-type':'application/x-www-form-urlencoded'},body}:{})
 });
 const rawData:unknown=await response.json().catch(()=>({}));
 const data=isRecord(rawData)?rawData:{};
 const apiError=isRecord(data.error)?data.error:{};
 if(!response.ok||data.error)throw graphError(typeof apiError.message==='string'?apiError.message:'Meta API request failed.',response.status,typeof apiError.code==='number'?apiError.code:undefined);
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
async function waitForInstagramContainer(containerId:string,token:string){
 let ready=false;for(let attempt=0;attempt<8;attempt++){const status=await graph<{status_code?:string;status?:string}>(containerId,token,{fields:'status_code,status'});if(status.status_code==='FINISHED'){ready=true;break;}if(status.status_code==='ERROR')throw graphError('Instagram konnte den Mediencontainer nicht verarbeiten.',422);if(status.status_code==='EXPIRED')throw graphError('Der Instagram-Mediencontainer ist abgelaufen. Bitte erneut versuchen.',422);await new Promise(resolve=>setTimeout(resolve,1500));}if(!ready)throw graphError('Instagram verarbeitet den Mediencontainer noch. Veröffentlichung wird erneut geprüft.',503);
}
async function publishInstagram(accountId:string,token:string,imageUrl:string,caption:string,story=false){
 const container=await graph<{id:string}>(`${accountId}/media`,token,{image_url:imageUrl,caption,...(story?{media_type:'STORIES'}:{})},'POST');
 let ready=false;
 for(let attempt=0;attempt<8;attempt++){
  const status=await graph<{status_code?:string;status?:string;error_message?:string}>(container.id,token,{fields:'status_code,status'});
  if(status.status_code==='FINISHED'){ready=true;break;}
  if(status.status_code==='ERROR')throw graphError('Instagram konnte das Bild nicht verarbeiten.',422);
  if(status.status_code==='EXPIRED')throw graphError('Der Instagram-Mediencontainer ist abgelaufen. Bitte erneut versuchen.',422);
  await new Promise(resolve=>setTimeout(resolve,1500));
 }
 if(!ready)throw graphError('Instagram verarbeitet das Bild noch. Veröffentlichung wird sicherheitshalber geprüft, statt doppelt gestartet.',503);
 const result=await graph<{id:string}>(`${accountId}/media_publish`,token,{creation_id:container.id},'POST');
 return result.id;
}
async function publishInstagramCarousel(accountId:string,token:string,imageUrls:string[],caption:string){
 const childIds:string[]=[];for(const imageUrl of imageUrls){const child=await graph<{id:string}>(`${accountId}/media`,token,{image_url:imageUrl,is_carousel_item:'true'},'POST');await waitForInstagramContainer(child.id,token);childIds.push(child.id);}
 const parent=await graph<{id:string}>(`${accountId}/media`,token,{media_type:'CAROUSEL',children:childIds.join(','),caption},'POST');await waitForInstagramContainer(parent.id,token);const result=await graph<{id:string}>(`${accountId}/media_publish`,token,{creation_id:parent.id},'POST');return result.id;
}
async function publishFacebookCarousel(pageId:string,token:string,imageUrls:string[],caption:string){
 const attached:string[]=[];for(const imageUrl of imageUrls){const photo=await graph<{id:string}>(`${pageId}/photos`,token,{url:imageUrl,published:'false'},'POST');attached.push(JSON.stringify({media_fbid:photo.id}));}
 const result=await graph<{id:string}>(`${pageId}/feed`,token,{message:caption,attached_media:'['+attached.join(',')+']'},'POST');return result.id;
}

const LINKEDIN_API_VERSION=process.env.LINKEDIN_API_VERSION||'202609';
function linkedinHeaders(token:string,json=false):HeadersInit{
 return {Authorization:`Bearer ${token}`,'LinkedIn-Version':LINKEDIN_API_VERSION,'X-Restli-Protocol-Version':'2.0.0',...(json?{'Content-Type':'application/json'}:{})};
}
async function linkedinRequest<T extends JsonRecord>(path:string,token:string,body?:JsonRecord):Promise<{data:T;response:Response}>{
 if(!/^\d{6}$/.test(LINKEDIN_API_VERSION))throw graphError('LINKEDIN_API_VERSION muss das Format YYYYMM haben.',500);
 const response=await fetch(`https://api.linkedin.com/rest/${path}`,{
  method:body?'POST':'GET',headers:linkedinHeaders(token,Boolean(body)),
  ...(body?{body:JSON.stringify(body)}:{}),cache:'no-store'
 });
 const data=await response.json().catch(()=>({}));
 if(!response.ok){
  const message=typeof data.message==='string'?data.message:typeof data.error==='string'?data.error:'LinkedIn API request failed.';
  throw graphError(message,response.status,typeof data.serviceErrorCode==='number'?data.serviceErrorCode:undefined);
 }
 return {data:data as T,response};
}
async function uploadLinkedInImage(ownerUrn:string,token:string,sourceUrl:string,mimeType:string){
 if(!['image/jpeg','image/png'].includes(mimeType))throw graphError('LinkedIn unterstützt hier nur JPEG- und PNG-Bilder.',422);
 const source=await fetch(sourceUrl,{cache:'no-store'});
 if(!source.ok)throw graphError('Das Beitragsbild konnte nicht aus dem Medienspeicher geladen werden.',source.status);
 const bytes=Buffer.from(await source.arrayBuffer());
 if(!bytes.length||bytes.length>20*1024*1024)throw graphError('Das LinkedIn-Bild ist leer oder größer als 20 MB.',422);
 const initialized=await linkedinRequest<{value?:{uploadUrl?:string;image?:string}}>('images?action=initializeUpload',token,{initializeUploadRequest:{owner:ownerUrn}});
 const uploadUrl=initialized.data.value?.uploadUrl,image=initialized.data.value?.image;
 if(!uploadUrl||!image)throw graphError('LinkedIn hat keine gültige Upload-URL für das Bild zurückgegeben.',502);
 const parsedUploadUrl=new URL(uploadUrl);
 if(parsedUploadUrl.protocol!=='https:'||parsedUploadUrl.hostname!=='www.linkedin.com'||!parsedUploadUrl.pathname.startsWith('/dms-uploads/'))throw graphError('LinkedIn hat eine ungültige Bild-Upload-URL zurückgegeben.',502);
 let uploadResponse:Response;
 try{
  uploadResponse=await fetch(uploadUrl,{method:'PUT',headers:{Authorization:`Bearer ${token}`,'Content-Type':mimeType},body:bytes,cache:'no-store'});
 }catch{throw graphError('Die Bildübertragung an LinkedIn wurde unterbrochen. Der Upload wird erneut versucht.',503);}
 if(!uploadResponse.ok)throw graphError('LinkedIn hat den Bild-Upload abgelehnt.',uploadResponse.status);
 return image;
}
async function publishLinkedIn(memberId:string,token:string,caption:string,title:string,imageUrls:string[],imageMimeTypes:string[]){
 const author=`urn:li:person:${memberId}`;
 const images:string[]=[];
 for(let index=0;index<imageUrls.length;index++){
  images.push(await uploadLinkedInImage(author,token,imageUrls[index],imageMimeTypes[index]||'image/jpeg'));
 }
 const content=images.length>1
  ?{multiImage:{images:images.map(id=>({id,altText:title||'Beitrag'}))}}
  :images.length===1
   ?{media:{title:title||'Beitrag',id:images[0]}}
   :undefined;
 const payload:JsonRecord={
  author,commentary:caption,visibility:'PUBLIC',
  distribution:{feedDistribution:'MAIN_FEED',targetEntities:[],thirdPartyDistributionChannels:[]},
  lifecycleState:'PUBLISHED',isReshareDisabledByAuthor:false,
  ...(content?{content}:{})
 };
 let response:Response;
 try{({response}=await linkedinRequest<JsonRecord>('posts',token,payload));}
 catch(error){const e=error as GraphError;if(e.httpStatus!==undefined&&e.httpStatus>=500)throw new Error('LinkedIn hat beim Erstellen des Beitrags einen Serverfehler gemeldet. Bitte das Profil prüfen, bevor erneut veröffentlicht wird.');throw error;}
 const postId=response.headers.get('x-restli-id');
 if(!postId)throw new Error('LinkedIn hat den Beitrag angenommen, aber keine Post-ID zurückgegeben. Bitte Veröffentlichung im Profil prüfen.');
 return postId;
}

async function publishInstagramReel(accountId:string,token:string,videoUrl:string,caption:string){
 const container=await graph<{id:string}>(`${accountId}/media`,token,{media_type:'REELS',video_url:videoUrl,caption,share_to_feed:'true'},'POST');
 await waitForInstagramContainer(container.id,token);
 const result=await graph<{id:string}>(`${accountId}/media_publish`,token,{creation_id:container.id},'POST');
 return result.id;
}
async function publishFacebookVideo(pageId:string,token:string,videoUrl:string,caption:string,title:string){
 const result=await graph<{id:string}>(`${pageId}/videos`,token,{file_url:videoUrl,title:title||'Beitrag',description:caption},'POST');
 return result.id;
}
async function publishLinkedInVideo(memberId:string,token:string,videoUrl:string,fileSize:number,caption:string,title:string){
 if(fileSize<1||fileSize>200*1024*1024)throw graphError('Das LinkedIn-Video muss zwischen 1 Byte und 200 MB groß sein.',422);
 const author=`urn:li:person:${memberId}`;
 const source=await fetch(videoUrl,{cache:'no-store'});if(!source.ok)throw graphError('Das Video konnte nicht aus dem Medienspeicher geladen werden.',source.status);
 const bytes=Buffer.from(await source.arrayBuffer());if(bytes.byteLength!==fileSize)throw graphError('Die Videodatei ist unvollständig.',422);
 const initialized=await linkedinRequest<{value?:{video?:string;uploadToken?:string;uploadInstructions?:{uploadUrl:string;firstByte:number;lastByte:number}[]}}>('videos?action=initializeUpload',token,{initializeUploadRequest:{owner:author,fileSizeBytes:bytes.byteLength,uploadCaptions:false,uploadThumbnail:false}});
 const value=initialized.data.value,videoUrn=value?.video,instructions=value?.uploadInstructions||[];
 if(!videoUrn||!instructions.length)throw graphError('LinkedIn hat keine gültigen Video-Upload-Anweisungen zurückgegeben.',502);
 for(const instruction of instructions){
  const uploadUrl=new URL(instruction.uploadUrl);
  if(uploadUrl.protocol!=='https:'||uploadUrl.hostname!=='www.linkedin.com'||!uploadUrl.pathname.startsWith('/dms-uploads/'))throw graphError('LinkedIn hat eine ungültige Video-Upload-URL zurückgegeben.',502);
  const first=Number(instruction.firstByte),last=Number(instruction.lastByte);
  if(!Number.isInteger(first)||!Number.isInteger(last)||first<0||last<first||last>=bytes.byteLength)throw graphError('LinkedIn hat einen ungültigen Video-Upload-Bereich zurückgegeben.',502);
  const part=bytes.subarray(first,last+1);
  const uploaded=await fetch(instruction.uploadUrl,{method:'PUT',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/octet-stream','Content-Range':`bytes ${first}-${last}/${bytes.byteLength}`},body:part,cache:'no-store'});
  if(!uploaded.ok)throw graphError('LinkedIn hat einen Video-Upload-Abschnitt abgelehnt.',uploaded.status);
 }
 await linkedinRequest<JsonRecord>('videos?action=finalizeUpload',token,{finalizeUploadRequest:{video:videoUrn,uploadToken:value?.uploadToken||''}});
 const payload:JsonRecord={author,commentary:caption,visibility:'PUBLIC',distribution:{feedDistribution:'MAIN_FEED',targetEntities:[],thirdPartyDistributionChannels:[]},lifecycleState:'PUBLISHED',isReshareDisabledByAuthor:false,content:{media:{title:title||'Video',id:videoUrn}}};
 let response:Response;
 try{({response}=await linkedinRequest<JsonRecord>('posts',token,payload));}
 catch(error){const e=error as GraphError;if(e.httpStatus!==undefined&&e.httpStatus>=500)throw new Error('LinkedIn hat beim Erstellen des Videobeitrags einen Serverfehler gemeldet. Bitte das Profil prüfen, bevor erneut veröffentlicht wird.');throw error;}
 const postId=response.headers.get('x-restli-id');if(!postId)throw new Error('LinkedIn hat den Videobeitrag angenommen, aber keine Post-ID zurückgegeben. Bitte Veröffentlichung im Profil prüfen.');
 return postId;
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
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const now=new Date().toISOString();
 const livePublishingSince='2026-12-14T19:14:54.359Z'; // Exclude legacy test schedules created before the explicit go-live approval.
 // A worker that died after contacting Meta may have published successfully. Never auto-retry an ambiguous in-flight job.
 const stuckBefore=new Date(Date.now()-15*60*1000).toISOString();
 await db.from('content_piece_publications').update({status:'needs_review',last_error:'Worker wurde während der Veröffentlichung unterbrochen. Bitte das Zielkonto prüfen, bevor erneut veröffentlicht wird.'}).eq('status','publishing').lt('started_at',stuckBefore);
 const {data:pieces,error:pieceError}=await db.from('content_pieces').select('id,caption,hashtags,content_type,scheduled_at,status,publication_media').in('status',['scheduled','publishing']).gte('created_at',livePublishingSince).lte('scheduled_at',now).limit(25);
 if(pieceError)return NextResponse.json({error:'Scheduled content query failed'},{status:500});
 const livePieceIds=(pieces||[]).map(piece=>piece.id);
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
 const {data:jobs,error:jobsError}=await db.from('content_piece_publications').select('id,content_piece_id,content_piece_target_id,social_account_id,attempts').in('content_piece_id',livePieceIds).in('status',['pending','retry_wait']).lte('next_attempt_at',now).order('created_at',{ascending:true}).limit(3);
 if(jobsError)return NextResponse.json({error:'Publication jobs query failed'},{status:500});
 for(const job of jobs||[]){
  const {data:claimed}=await db.from('content_piece_publications').update({status:'publishing',attempts:job.attempts+1,started_at:new Date().toISOString(),last_error:null}).eq('id',job.id).in('status',['pending','retry_wait']).lte('next_attempt_at',now).select('id').maybeSingle();
  if(!claimed)continue;
  await db.from('content_pieces').update({status:'publishing'}).eq('id',job.content_piece_id).eq('status','scheduled');
  processed++;
  try{
   const [{data:piece,error:contentError},{data:account,error:accountError},{data:tokenRow,error:tokenError}]=await Promise.all([
    db.from('content_pieces').select('id,title,caption,hashtags,content_type,scheduled_at,workspace_id,publication_media').eq('id',job.content_piece_id).single(),
    db.from('social_accounts').select('id,provider,account_type,provider_account_id,page_id,name,is_enabled').eq('id',job.social_account_id).single(),
    db.from('social_account_tokens').select('access_token_ciphertext,token_expires_at,scopes').eq('social_account_id',job.social_account_id).single()
   ]);
   if(contentError||!piece||accountError||!account||tokenError||!tokenRow)throw graphError('Beitrag, Zielkonto oder Verbindungstoken fehlt.',422);
   if(!account.is_enabled)throw graphError('Das ausgewählte Social-Konto ist deaktiviert.',422);
   if(tokenRow.token_expires_at&&new Date(tokenRow.token_expires_at).getTime()<=Date.now())throw graphError(account.provider==='linkedin'?'Die LinkedIn-Verbindung ist abgelaufen. Bitte das Konto erneut verbinden.':'Die Meta-Verbindung ist abgelaufen. Bitte das Konto erneut verbinden.',401);
   const token=decryptSocialToken(tokenRow.access_token_ciphertext);
   if(account.provider==='linkedin'&&!(tokenRow.scopes||[]).includes('w_member_social'))throw graphError('Die LinkedIn-Verbindung besitzt nicht die Berechtigung w_member_social. Bitte LinkedIn erneut verbinden.',403);
   const publicationMedia=piece.publication_media as {format?:string;mode?:string;width?:number;height?:number;slides?:{storage_path:string;storage_provider:string;mime_type?:string;width:number;height:number}[];storage_path?:string;storage_provider?:string}|null;
   let slides=publicationMedia?.slides||[];
   if(!slides.length&&piece.content_type==='image_post'){
    if(publicationMedia?.storage_path)slides=[{storage_path:publicationMedia.storage_path,storage_provider:publicationMedia.storage_provider||'supabase',mime_type:'image/jpeg',width:publicationMedia.width||1080,height:publicationMedia.height||1350}];
    else{const {data:original,error:assetError}=await db.from('content_media_assets').select('storage_path,mime_type,width,height,storage_provider').eq('content_piece_id',piece.id).order('created_at',{ascending:true}).limit(1).maybeSingle();if(assetError||!original)throw graphError('Zum Bildbeitrag wurde keine Bilddatei gefunden.',422);slides=[original];}
   }
   const imageUrls:string[]=[];for(const asset of slides){const imageUrl=asset.storage_provider==='r2'?await createR2ReadUrl(asset.storage_path):(await db.storage.from('content-media').createSignedUrl(asset.storage_path,3600)).data?.signedUrl||null;if(!imageUrl)throw graphError('Ein Bild konnte nicht für die Veröffentlichung bereitgestellt werden.',500);imageUrls.push(imageUrl);}
   let videoUrl:string|null=null,videoBytes=0,videoDurationMs=0;
   const isVideo=piece.content_type==='video_post';
   if(isVideo){
    const {data:video,error:videoError}=await db.from('content_media_assets').select('storage_path,storage_provider,mime_type,byte_size,duration_ms').eq('content_piece_id',piece.id).in('mime_type',['video/mp4','video/quicktime']).maybeSingle();
    if(videoError||!video)throw graphError('Zum Videobeitrag wurde keine unterstützte MP4- oder MOV-Datei gefunden.',422);
    videoBytes=Number(video.byte_size);videoDurationMs=Number(video.duration_ms||0);
    if(videoBytes<1||videoBytes>200*1024*1024||videoDurationMs<1||videoDurationMs>900000)throw graphError('Videogröße oder -dauer liegt außerhalb der unterstützten Grenzen.',422);
    if(video.mime_type==='video/quicktime'&&account.account_type==='linkedin_member')throw graphError('LinkedIn unterstützt in dieser Integration derzeit nur MP4. Bitte exportiere das Video als MP4.',422);
    videoUrl=video.storage_provider==='r2'?await createR2ReadUrl(video.storage_path):(await db.storage.from('content-media').createSignedUrl(video.storage_path,3600)).data?.signedUrl||null;
    if(!videoUrl)throw graphError('Das Video konnte nicht für die Veröffentlichung bereitgestellt werden.',500);
   }
   const isStory=publicationMedia?.format==='story';
   const isCarousel=publicationMedia?.mode==='carousel'||piece.content_type==='carousel_post'||imageUrls.length>1;
   if(isStory&&account.account_type!=='instagram_professional')throw graphError('9:16 Story-Format ist derzeit nur für Instagram verfügbar.',422);
   if(isCarousel&&imageUrls.length<2)throw graphError('Ein Carousel benötigt mindestens zwei Bilder.',422);
   if(account.account_type==='instagram_professional'&&!isStory){for(const slide of slides){const ratio=Number(slide.width)/Number(slide.height);if(ratio<0.8||ratio>1.91)throw graphError('Instagram-Feed-Bilder müssen zwischen 4:5 und 1,91:1 liegen.',422);}}
   const caption=formatCaption(piece);
   let externalId:string;
   if(isVideo){
    if(imageUrls.length)throw graphError('Ein Videobeitrag kann nicht gleichzeitig Bilder enthalten.',422);
    if(account.account_type==='instagram_professional'){
     if(videoDurationMs<3000)throw graphError('Instagram Reels müssen mindestens 3 Sekunden lang sein.',422);
     externalId=await publishInstagramReel(account.provider_account_id,token,videoUrl!,caption);
    }else if(account.account_type==='facebook_page'){
     externalId=await publishFacebookVideo(account.page_id||account.provider_account_id,token,videoUrl!,caption,piece.title||'Video');
    }else if(account.provider==='linkedin'&&account.account_type==='linkedin_member'){
     externalId=await publishLinkedInVideo(account.provider_account_id,token,videoUrl!,videoBytes,caption,piece.title||'Video');
    }else throw graphError('Dieser Kontotyp unterstützt derzeit keine Videobeiträge.',422);
   }else if(account.account_type==='instagram_professional'){
    if(!imageUrls.length)throw graphError('Instagram benötigt ein Bild oder Carousel.',422);
    externalId=isCarousel?await publishInstagramCarousel(account.provider_account_id,token,imageUrls,caption):await publishInstagram(account.provider_account_id,token,imageUrls[0],caption,isStory);
   }else if(account.account_type==='facebook_page'){
    externalId=isCarousel?await publishFacebookCarousel(account.page_id||account.provider_account_id,token,imageUrls,caption):await publishFacebook(account.page_id||account.provider_account_id,token,imageUrls[0]||null,caption);
   }else if(account.provider==='linkedin'&&account.account_type==='linkedin_member'){
    if(isStory)throw graphError('Stories sind für LinkedIn nicht verfügbar.',422);
    if(isCarousel&&(imageUrls.length<2||imageUrls.length>10))throw graphError('LinkedIn-Multi-Image-Beiträge benötigen 2 bis 10 Bilder.',422);
    if(imageUrls.length>1&&!isCarousel)throw graphError('Mehrere Bilder müssen als Carousel angelegt sein.',422);
    externalId=await publishLinkedIn(account.provider_account_id,token,caption,piece.title||'Beitrag',imageUrls,slides.map(slide=>slide.mime_type||'image/jpeg'));
   }else throw graphError('Dieser Kontotyp wird noch nicht unterstützt.',422);
   await db.from('content_piece_publications').update({status:'published',external_post_id:externalId,published_at:new Date().toISOString(),last_error:null}).eq('id',job.id);
   published++;
  }catch(error){
   const message=error instanceof Error?error.message:'Unbekannter Veröffentlichungsfehler';
   const e=error as GraphError;
   const attempts=job.attempts+1;
   // Transport/timeout failures can be ambiguous: require manual inspection to avoid duplicate posts.
   const ambiguous=!(error instanceof Error)||e.httpStatus===undefined;
   const permanent=(e.httpStatus!==undefined&&e.httpStatus>=400&&e.httpStatus<500&&e.httpStatus!==409&&e.httpStatus!==429);
   const nextStatus=ambiguous?'needs_review':permanent||attempts>=MAX_ATTEMPTS?'failed':'retry_wait';
   const delayMinutes=Math.min(60,5*Math.pow(2,attempts-1));
   await db.from('content_piece_publications').update({status:nextStatus,last_error:message,next_attempt_at:new Date(Date.now()+delayMinutes*60_000).toISOString()}).eq('id',job.id);
   if(nextStatus==='failed')failed++;if(nextStatus==='needs_review')review++;
   console.error('Social publication failed',JSON.stringify({jobId:job.id,attempts,status:nextStatus,message}));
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
