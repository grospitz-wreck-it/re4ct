import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {createClient} from '@/lib/supabase/server';
import {putR2Object,createR2ReadUrl,deleteR2Object} from '@/lib/r2';
import {consumeApiRateLimit} from '@/lib/security/rate-limit';
import {matchesImageSignature} from '@/lib/media/image-signature';

export const runtime='nodejs';

const allowedTypes=new Set(['image/jpeg','image/png','image/webp']);

export async function POST(request:Request){
 let storagePath='';
 try{
  const form=await request.formData();
  const file=form.get('file');
  const workspaceId=String(form.get('workspaceId')||'');
  const contentPieceId=String(form.get('contentPieceId')||'');
  const width=Number(form.get('width')),height=Number(form.get('height'));
  if(!(file instanceof File)||!workspaceId||!contentPieceId||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>12000||height>12000)return NextResponse.json({error:'Ungültige Bilddaten.'},{status:400});
  if(!allowedTypes.has(file.type))return NextResponse.json({error:'Bitte JPEG, PNG oder WebP verwenden. AVIF wird für die Bildanalyse noch nicht unterstützt.'},{status:415});
  if(file.size<1||file.size>10*1024*1024)return NextResponse.json({error:'Maximal 10 MB pro Bild.'},{status:413});
  const supabase=await createClient();
  if(!supabase)return NextResponse.json({error:'Server nicht verfügbar.'},{status:503});
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Bitte melde dich erneut an.'},{status:401});
  const {data:membership}=await supabase.from('workspace_memberships').select('role').eq('workspace_id',workspaceId).eq('user_id',user.id).maybeSingle();
  if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung für diesen Workspace.'},{status:403});
  const {data:piece}=await supabase.from('content_pieces').select('id').eq('id',contentPieceId).eq('workspace_id',workspaceId).maybeSingle();
  if(!piece)return NextResponse.json({error:'Der Entwurf wurde nicht gefunden.'},{status:404});
  const allowed=await consumeApiRateLimit({userId:user.id,scope:'media-proxy-upload',limit:20,windowSeconds:60});
  if(!allowed)return NextResponse.json({error:'Zu viele Upload-Anfragen. Bitte kurz warten.'},{status:429});
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes.byteLength!==file.size||!matchesImageSignature(bytes,file.type))return NextResponse.json({error:'Dateiformat und tatsächlicher Bildinhalt stimmen nicht überein.'},{status:400});
  const extension=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
  const assetId=randomUUID();
  storagePath=workspaceId+'/'+contentPieceId+'/'+assetId+'.'+extension;
  await putR2Object(storagePath,bytes,file.type);
  const {error:assetError}=await supabase.from('content_media_assets').insert({id:assetId,workspace_id:workspaceId,content_piece_id:contentPieceId,created_by:user.id,storage_path:storagePath,storage_provider:'r2',mime_type:file.type,byte_size:bytes.byteLength,width,height});
  if(assetError)throw assetError;
  const url=await createR2ReadUrl(storagePath);
  return NextResponse.json({asset:{id:assetId,contentPieceId,url,mimeType:file.type,byteSize:bytes.byteLength,width,height,storagePath}});
 }catch(error){
  if(storagePath){try{await deleteR2Object(storagePath);}catch{}}
  console.error('[media.upload] failed',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Das Bild konnte nicht sicher gespeichert werden. Bitte erneut versuchen.'},{status:500});
 }
}
