'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';

type JsonRecord=Record<string,unknown>;
type CanvasDocument=JsonRecord&{format:string;mode:string;elements:unknown[];layers:unknown[]};
type PublicationSlide={storage_path:string;storage_provider:'supabase';mime_type:'image/jpeg';width:number;height:number};
type PublicationMedia={format:'portrait'|'square'|'landscape'|'story';mode:'single'|'carousel';width:number;height:number;slides:PublicationSlide[]};

function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function isFiniteNumber(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value);}
function isCanvasDocument(value:unknown):value is CanvasDocument{
 return isRecord(value)&&typeof value.format==='string'&&typeof value.mode==='string'&&Array.isArray(value.elements)&&Array.isArray(value.layers)&&value.elements.length<=10&&value.layers.length<=40;
}
function isPublicationMedia(value:unknown):value is PublicationMedia{
 if(!isRecord(value)||!['portrait','square','landscape','story'].includes(String(value.format))||
  !['single','carousel'].includes(String(value.mode))||!Array.isArray(value.slides)||value.slides.length<1||value.slides.length>10||
  !isFiniteNumber(value.width)||!isFiniteNumber(value.height)||!Number.isInteger(value.width)||!Number.isInteger(value.height))return false;
 return value.slides.every((slide):slide is PublicationSlide=>isRecord(slide)&&typeof slide.storage_path==='string'&&
  slide.storage_provider==='supabase'&&slide.mime_type==='image/jpeg'&&slide.width===value.width&&slide.height===value.height);
}
function splitHashtags(value:string){return value.split(/[\\s,;]+/).map(tag=>tag.trim().replace(/^#/,'')).filter(tag=>tag&&/^[\\p{L}\\p{N}_]+$/u.test(tag)).slice(0,30);}
export async function saveContentPiece(formData:FormData){
 const id=String(formData.get('id')||'').trim();
 const title=String(formData.get('title')||'Neuer Beitrag').trim().slice(0,160)||'Neuer Beitrag';
 const brandId=String(formData.get('brand_id')||'').trim()||null;
 const caption=String(formData.get('caption')||'').trim().slice(0,10000);
 const hashtags=splitHashtags(String(formData.get('hashtags')||''));
 const targetIds=[...new Set(formData.getAll('target_account_ids').map(String).filter(Boolean))];
 const requestedSchedule=String(formData.get('scheduled_at')||'').trim();
 const rawPublicationMedia=String(formData.get('publication_media')||'').trim();
 let publicationMedia:{format:'portrait'|'square'|'landscape'|'story';mode:'single'|'carousel';width:number;height:number;slides:{storage_path:string;storage_provider:'supabase';mime_type:'image/jpeg';width:number;height:number}[]}|null=null;
 try{const parsed:unknown=rawPublicationMedia?JSON.parse(rawPublicationMedia) as unknown:null;if(parsed!==null&&!isPublicationMedia(parsed))redirect('/workspace/studio?error=render_missing');publicationMedia=parsed===null?null:parsed;}catch{redirect('/workspace/studio?error=render_missing');}
 const scheduledAt=requestedSchedule?new Date(requestedSchedule):null;
 if(requestedSchedule&&(Number.isNaN(scheduledAt!.getTime())||scheduledAt!.getTime()<=Date.now()))redirect('/workspace/studio?error=invalid_schedule');
 let mediaIds:string[]=[],canvasDocument:CanvasDocument|null=null;
 try{
  const parsedMediaIds:unknown=JSON.parse(String(formData.get('media_asset_ids')||'[]')) as unknown;
  const parsedCanvas:unknown=JSON.parse(String(formData.get('canvas_document')||'null')) as unknown;
  if(!Array.isArray(parsedMediaIds)||parsedMediaIds.length>10||parsedMediaIds.some((value:unknown)=>typeof value!=='string'))redirect('/workspace/studio?error=invalid_media');
  if(parsedCanvas!==null&&!isCanvasDocument(parsedCanvas))redirect('/workspace/studio?error=invalid_media');
  mediaIds=parsedMediaIds;
  canvasDocument=parsedCanvas===null?null:parsedCanvas;
 }catch{redirect('/workspace/studio?error=invalid_media');}
 if(!caption&&!mediaIds.length)redirect('/workspace/studio?error=empty_caption');
 if(scheduledAt&&!targetIds.length)redirect('/workspace/studio?error=no_targets');
 const format=canvasDocument?.format||'portrait',mode=canvasDocument?.mode||'single';
 const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
 if(!dimensions[format]||(publicationMedia&&(publicationMedia.width!==dimensions[format][0]||publicationMedia.height!==dimensions[format][1])))redirect('/workspace/studio?error=render_missing');



 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership)redirect('/workspace');
 if(!['owner','admin','editor'].includes(membership.role))redirect('/workspace/studio?error=read_only');
 let videoAsset=false,videoMimeType:string|null=null;
 if(mediaIds.length){
  const {data:assets,error:assetError}=await supabase.from('content_media_assets').select('id,mime_type').eq('workspace_id',membership.workspace_id).in('id',mediaIds);
  if(assetError||(assets||[]).length!==mediaIds.length)redirect('/workspace/studio?error=invalid_media');
  const videos=(assets||[]).filter(asset=>['video/mp4','video/quicktime'].includes(asset.mime_type));
  if(videos.length){if(videos.length!==1||assets!.length!==1)redirect('/workspace/studio?error=invalid_video');videoAsset=true;videoMimeType=videos[0].mime_type;}
  else if((assets||[]).some(asset=>!String(asset.mime_type).startsWith('image/')))redirect('/workspace/studio?error=invalid_media');
 }
 if(scheduledAt&&videoMimeType==='video/quicktime'&&targetIds.length){const {data:videoTargets}=await supabase.from('social_accounts').select('id,account_type').eq('workspace_id',membership.workspace_id).in('id',targetIds);if((videoTargets||[]).some(a=>a.account_type==='linkedin_member'))redirect('/workspace/studio?error=linkedin_video_format_unsupported');}
 if(scheduledAt&&!videoAsset&&format==='story'&&mode==='carousel')redirect('/workspace/studio?error=invalid_format');
 if(scheduledAt&&mediaIds.length>0&&!videoAsset&&!publicationMedia)redirect('/workspace/studio?error=render_missing');
 if(scheduledAt&&!videoAsset&&publicationMedia&&(publicationMedia.slides.length!==mediaIds.length||(mode==='carousel'&&(mediaIds.length<2||publicationMedia.mode!=='carousel'))||(mode==='single'&&mediaIds.length!==1)))redirect('/workspace/studio?error=invalid_carousel');
 if(brandId){const {data:brand}=await supabase.from('brands').select('id').eq('id',brandId).eq('workspace_id',membership.workspace_id).maybeSingle();if(!brand)redirect('/workspace/studio?error=invalid_brand');}
 if(targetIds.length){const {data:valid}=await supabase.from('social_accounts').select('id,account_type').eq('workspace_id',membership.workspace_id).eq('is_enabled',true).in('id',targetIds);if((valid||[]).length!==targetIds.length)redirect('/workspace/studio?error=invalid_target');
  if(scheduledAt&&!videoAsset&&(valid||[]).some(a=>a.account_type==='linkedin_member')&&format==='story')redirect('/workspace/studio?error=linkedin_format_unsupported');
  if(scheduledAt&&!videoAsset&&format==='story'&&(valid||[]).some(a=>a.account_type!=='instagram_professional'))redirect('/workspace/studio?error=invalid_format');
  if(scheduledAt&&mediaIds.length===0&&(valid||[]).some(a=>a.account_type==='instagram_professional'))redirect('/workspace/studio?error=instagram_image_required');}
 let pieceId=id;
 if(mediaIds.length){
  if(!pieceId)redirect('/workspace/studio?error=invalid_media');
  const {data:assets}=await supabase.from('content_media_assets').select('id').eq('workspace_id',membership.workspace_id).eq('content_piece_id',pieceId).in('id',mediaIds);
  if((assets||[]).length!==mediaIds.length)redirect('/workspace/studio?id='+encodeURIComponent(pieceId)+'&error=invalid_media');
 }
 if(publicationMedia&&(!pieceId||publicationMedia.slides.some(slide=>!slide.storage_path.startsWith(membership.workspace_id+'/'+pieceId+'/publish-'))))redirect('/workspace/studio?error=render_missing');
 const payload={workspace_id:membership.workspace_id,brand_id:brandId,title,hook:'',caption,cta:'',hashtags,content_type:videoAsset?'video_post':mediaIds.length?'image_post':'text_post',status:scheduledAt?'scheduled':'draft',scheduled_at:scheduledAt?.toISOString()||null,publication_media:scheduledAt?publicationMedia:null,...(canvasDocument?{canvas_document:canvasDocument}:{})};
 if(pieceId){
  const {data,error}=await supabase.from('content_pieces').update(payload).eq('id',pieceId).eq('workspace_id',membership.workspace_id).is('deleted_at',null).is('archived_at',null).select('id').maybeSingle();
  if(error||!data)redirect('/workspace/studio?id='+encodeURIComponent(pieceId)+'&error=save_failed');
  const {error:deleteError}=await supabase.from('content_piece_targets').delete().eq('content_piece_id',pieceId);
  if(deleteError)redirect('/workspace/studio?id='+encodeURIComponent(pieceId)+'&error=targets_failed');
 }else{
  const {data,error}=await supabase.from('content_pieces').insert({...payload,created_by:user.id}).select('id').single();
  if(error||!data)redirect('/workspace/studio?error=save_failed');pieceId=data.id;
 }
 if(targetIds.length){const {error}=await supabase.from('content_piece_targets').insert(targetIds.map(social_account_id=>({content_piece_id:pieceId!,social_account_id})));if(error)redirect('/workspace/studio?id='+encodeURIComponent(pieceId!)+'&error=targets_failed');}
 revalidatePath('/workspace/studio');revalidatePath('/workspace/planner');revalidatePath('/workspace');
 redirect('/workspace/studio?id='+encodeURIComponent(pieceId!)+'&saved=1');
}

export async function deleteDraftContentPiece(formData:FormData){
 const id=String(formData.get('id')||'').trim();if(!id)redirect('/workspace/studio?error=delete_failed');
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))redirect('/workspace/studio?error=read_only');
 const {data,error}=await supabase.from('content_pieces').update({deleted_at:new Date().toISOString(),archived_at:null}).eq('id',id).eq('workspace_id',membership.workspace_id).eq('status','draft').is('deleted_at',null).select('id').maybeSingle();
 if(error||!data)redirect('/workspace/studio?error=delete_failed');
 revalidatePath('/workspace/studio');revalidatePath('/workspace');redirect('/workspace/studio');
}


export async function archiveDraftContentPiece(formData:FormData){
 const id=String(formData.get('id')||'').trim();if(!id)redirect('/workspace/studio?error=archive_failed');
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))redirect('/workspace/studio?error=read_only');
 const {data,error}=await supabase.from('content_pieces').update({archived_at:new Date().toISOString()}).eq('id',id).eq('workspace_id',membership.workspace_id).eq('status','draft').is('deleted_at',null).is('archived_at',null).select('id').maybeSingle();
 if(error||!data)redirect('/workspace/studio?error=archive_failed');
 revalidatePath('/workspace/studio');revalidatePath('/workspace');redirect('/workspace/studio');
}


export async function restoreDraftContentPiece(formData:FormData){
 const id=String(formData.get('id')||'').trim();if(!id)redirect('/workspace/studio?error=restore_failed');
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))redirect('/workspace/studio?error=read_only');
 const {data,error}=await supabase.from('content_pieces').update({deleted_at:null,archived_at:null}).eq('id',id).eq('workspace_id',membership.workspace_id).eq('status','draft').not('deleted_at','is',null).select('id').maybeSingle();
 if(error||!data)redirect('/workspace/studio?error=restore_failed');
 revalidatePath('/workspace/studio');revalidatePath('/workspace');redirect('/workspace/studio');
}

export async function deleteDraftContentPieceInline(id:string):Promise<{ok:boolean}>{
 const pieceId=String(id||'').trim();if(!pieceId)return {ok:false};
 const supabase=await createClient();if(!supabase)return {ok:false};
 const {data:{user}}=await supabase.auth.getUser();if(!user)return {ok:false};
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))return {ok:false};
 const {data,error}=await supabase.from('content_pieces').update({deleted_at:new Date().toISOString(),archived_at:null}).eq('id',pieceId).eq('workspace_id',membership.workspace_id).eq('status','draft').is('deleted_at',null).select('id').maybeSingle();
 if(error||!data)return {ok:false};
 revalidatePath('/workspace/studio');revalidatePath('/workspace');
 return {ok:true};
}

export async function archiveDraftContentPieceInline(id:string):Promise<{ok:boolean}>{
 const pieceId=String(id||'').trim();if(!pieceId)return {ok:false};
 const supabase=await createClient();if(!supabase)return {ok:false};
 const {data:{user}}=await supabase.auth.getUser();if(!user)return {ok:false};
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))return {ok:false};
 const {data,error}=await supabase.from('content_pieces').update({archived_at:new Date().toISOString()}).eq('id',pieceId).eq('workspace_id',membership.workspace_id).eq('status','draft').is('deleted_at',null).is('archived_at',null).select('id').maybeSingle();
 if(error||!data)return {ok:false};
 revalidatePath('/workspace/studio');revalidatePath('/workspace');
 return {ok:true};
}
