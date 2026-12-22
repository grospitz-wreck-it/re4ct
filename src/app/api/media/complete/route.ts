import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {deleteR2Object,verifyR2Object,getR2ObjectBytes,getR2ObjectPrefix} from '@/lib/r2';
import {consumeApiRateLimit} from '@/lib/security/rate-limit';
import {matchesImageSignature} from '@/lib/media/image-signature';

export const runtime='nodejs';
const allowed=new Set(['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/quicktime']);
const MAX_IMAGE_BYTES=10*1024*1024,MAX_VIDEO_BYTES=200*1024*1024;
function isIsoBmffVideo(bytes:Uint8Array){return bytes.length>=12&&String.fromCharCode(...bytes.slice(4,8))==='ftyp';}
export async function POST(request:Request){
 let key='';
 try{
  const body=await request.json();
  const workspaceId=String(body.workspaceId||''),pieceId=String(body.contentPieceId||''),assetId=String(body.assetId||'');
  key=String(body.storagePath||'');
  const mimeType=String(body.mimeType||''),byteSize=Number(body.byteSize),width=Number(body.width),height=Number(body.height),durationMs=Number(body.durationMs||0);
  const isVideo=mimeType==='video/mp4'||mimeType==='video/quicktime';
  const maxBytes=isVideo?MAX_VIDEO_BYTES:MAX_IMAGE_BYTES;
  const title=String(body.title||'Neuer Beitrag').slice(0,160);
  if(!workspaceId||!pieceId||!assetId||!key||!allowed.has(mimeType)||!Number.isInteger(byteSize)||byteSize<1||byteSize>maxBytes||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>12000||height>12000||(isVideo&&(!Number.isInteger(durationMs)||durationMs<1||durationMs>900000))||!key.startsWith(workspaceId+'/'+pieceId+'/'+assetId+'.'))return NextResponse.json({error:'Ungültige Upload-Bestätigung.'},{status:400});
  const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:membership}=await supabase.from('workspace_memberships').select('role').eq('workspace_id',workspaceId).eq('user_id',user.id).maybeSingle();
  if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung.'},{status:403});
  const {data:isQuarantined,error:quarantineError}=await supabase.rpc('workspace_has_active_downgrade',{p_workspace_id:workspaceId});
  if(quarantineError)return NextResponse.json({error:'Workspace-Status konnte nicht geprüft werden.'},{status:503});
  if(isQuarantined){await deleteR2Object(key);return NextResponse.json({error:'Dieser Workspace ist nach der Tarifumstellung schreibgeschützt.'},{status:403});}
  let allowedByRateLimit:boolean;
  try {
   allowedByRateLimit=await consumeApiRateLimit({userId:user.id,scope:'media-upload-complete',limit:30,windowSeconds:60});
  } catch {
   return NextResponse.json({error:'Upload-Schutz ist vorübergehend nicht verfügbar.'},{status:503});
  }
  if(!allowedByRateLimit)return NextResponse.json({error:'Zu viele Upload-Abschlüsse. Bitte kurz warten.'},{status:429});
  const head=await verifyR2Object(key);
  if(Number(head.ContentLength)!==byteSize||head.ContentType!==mimeType)return NextResponse.json({error:'Die hochgeladene Datei stimmt nicht mit den Angaben überein.'},{status:400});
  const bytes=isVideo?await getR2ObjectPrefix(key,16):await getR2ObjectBytes(key);
  const validContent=isVideo?isIsoBmffVideo(bytes):matchesImageSignature(bytes,mimeType); if((!isVideo&&bytes.byteLength!==byteSize)||!validContent){
   await deleteR2Object(key);
   return NextResponse.json({error:'Dateiformat und tatsächlicher Dateiinhalt stimmen nicht überein.'},{status:400});
  }
  let createdPiece=false;
  const {data:existingPiece}=await supabase.from('content_pieces').select('id').eq('id',pieceId).eq('workspace_id',workspaceId).maybeSingle();
  if(!existingPiece){
   const {error}=await supabase.from('content_pieces').insert({id:pieceId,workspace_id:workspaceId,created_by:user.id,title,content_type:isVideo?'video_post':'image_post',status:'draft'});
   if(error)throw error;createdPiece=true;
  }
  const {error:assetError}=await supabase.from('content_media_assets').insert({id:assetId,workspace_id:workspaceId,content_piece_id:pieceId,created_by:user.id,storage_path:key,storage_provider:'r2',mime_type:mimeType,byte_size:byteSize,width,height,duration_ms:isVideo?durationMs:null});
  if(assetError){
   if(createdPiece)await supabase.from('content_pieces').delete().eq('id',pieceId).eq('workspace_id',workspaceId);
   throw assetError;
  }
  const url='/api/media/'+assetId;
  return NextResponse.json({asset:{id:assetId,contentPieceId:pieceId,url,mimeType,byteSize,width,height,durationMs:isVideo?durationMs:null,storagePath:key}});
 }catch(error){
  if(key){try{await deleteR2Object(key)}catch{}}
  console.error('R2 upload completion error:',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Bild wurde nicht vollständig gespeichert. Bitte erneut versuchen.'},{status:500});
 }
}
