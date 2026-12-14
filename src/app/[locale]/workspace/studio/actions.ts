'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';

function splitHashtags(value:string){return value.split(/[\s,;]+/).map(tag=>tag.trim().replace(/^#/,'')).filter(tag=>tag&&/^[\p{L}\p{N}_]+$/u.test(tag)).slice(0,30);}
export async function saveContentPiece(formData:FormData){
 const id=String(formData.get('id')||'').trim();
 const title=String(formData.get('title')||'Neuer Beitrag').trim().slice(0,160)||'Neuer Beitrag';
 const brandId=String(formData.get('brand_id')||'').trim()||null;
 const caption=String(formData.get('caption')||'').trim().slice(0,10000);
 const hashtags=splitHashtags(String(formData.get('hashtags')||''));
 const targetIds=[...new Set(formData.getAll('target_account_ids').map(String).filter(Boolean))];
 const requestedSchedule=String(formData.get('scheduled_at')||'').trim();
 const submitIntent=String(formData.get('submit_intent')||'draft');
 if(submitIntent==='schedule'&&!requestedSchedule)redirect('/workspace/studio?error=missing_schedule');
 const rawPublicationMedia=String(formData.get('publication_media')||'').trim();
 let publicationMedia:{storage_path:string;storage_provider:'supabase';mime_type:'image/jpeg';width:1080;height:1350}|null=null;
 try{const parsed=rawPublicationMedia?JSON.parse(rawPublicationMedia):null;if(parsed!==null&&(!parsed||typeof parsed!=='object'||typeof parsed.storage_path!=='string'||parsed.storage_provider!=='supabase'||parsed.mime_type!=='image/jpeg'||parsed.width!==1080||parsed.height!==1350))redirect('/workspace/studio?error=render_missing');publicationMedia=parsed;}catch{redirect('/workspace/studio?error=render_missing');}
 const scheduledAt=requestedSchedule?new Date(requestedSchedule):null;
 if(requestedSchedule&&(Number.isNaN(scheduledAt!.getTime())||scheduledAt!.getTime()<=Date.now()))redirect('/workspace/studio?error=invalid_schedule');
 let mediaIds:string[]=[],canvasDocument:Record<string,unknown>|null=null;
 try{mediaIds=JSON.parse(String(formData.get('media_asset_ids')||'[]'));canvasDocument=JSON.parse(String(formData.get('canvas_document')||'null'));}catch{redirect('/workspace/studio?error=invalid_media');}
 if(!Array.isArray(mediaIds)||mediaIds.some(v=>typeof v!=='string')||mediaIds.length>10)redirect('/workspace/studio?error=invalid_media');
 if(!caption&&!mediaIds.length)redirect('/workspace/studio?error=empty_caption');
 if(scheduledAt&&!targetIds.length)redirect('/workspace/studio?error=no_targets');
 if(scheduledAt&&mediaIds.length>1)redirect('/workspace/studio?error=carousel_not_supported');
 if(scheduledAt&&mediaIds.length===1&&!publicationMedia)redirect('/workspace/studio?error=render_missing');
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership)redirect('/workspace');
 if(!['owner','admin','editor'].includes(membership.role))redirect('/workspace/studio?error=read_only');
 if(brandId){const {data:brand}=await supabase.from('brands').select('id').eq('id',brandId).eq('workspace_id',membership.workspace_id).maybeSingle();if(!brand)redirect('/workspace/studio?error=invalid_brand');}
 if(targetIds.length){const {data:valid}=await supabase.from('social_accounts').select('id,account_type').eq('workspace_id',membership.workspace_id).eq('is_enabled',true).in('id',targetIds);if((valid||[]).length!==targetIds.length)redirect('/workspace/studio?error=invalid_target');
  if(scheduledAt&&mediaIds.length===0&&(valid||[]).some(a=>a.account_type==='instagram_professional'))redirect('/workspace/studio?error=instagram_image_required');}
 let pieceId=id;
 if(mediaIds.length){
  if(!pieceId)redirect('/workspace/studio?error=invalid_media');
  const {data:assets}=await supabase.from('content_media_assets').select('id').eq('workspace_id',membership.workspace_id).eq('content_piece_id',pieceId).in('id',mediaIds);
  if((assets||[]).length!==mediaIds.length)redirect('/workspace/studio?id='+encodeURIComponent(pieceId)+'&error=invalid_media');
 }
 if(publicationMedia&&(!pieceId||!publicationMedia.storage_path.startsWith(membership.workspace_id+'/'+pieceId+'/publish-')||publicationMedia.storage_provider!=='supabase'||publicationMedia.mime_type!=='image/jpeg'||publicationMedia.width!==1080||publicationMedia.height!==1350))redirect('/workspace/studio?error=render_missing');
 const payload={workspace_id:membership.workspace_id,brand_id:brandId,title,hook:'',caption,cta:'',hashtags,content_type:mediaIds.length?'image_post':'text_post',status:scheduledAt?'scheduled':'draft',scheduled_at:scheduledAt?.toISOString()||null,publication_media:scheduledAt?publicationMedia:null,...(canvasDocument?{canvas_document:canvasDocument}:{})};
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
