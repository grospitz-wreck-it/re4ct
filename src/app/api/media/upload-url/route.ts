import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {createClient} from '@/lib/supabase/server';
import {createR2UploadUrl} from '@/lib/r2';
import {consumeApiRateLimit} from '@/lib/security/rate-limit';

export const runtime='nodejs';
const mimeToExt:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','video/mp4':'mp4','video/quicktime':'mov'};
const MAX_IMAGE_BYTES=10*1024*1024,MAX_VIDEO_BYTES=200*1024*1024;
export async function POST(request:Request){
 try{
  const body=await request.json();
  const workspaceId=String(body.workspaceId||'');
  const contentPieceId=String(body.contentPieceId||'')||null;
  const contentType=String(body.contentType||'');
  const byteSize=Number(body.byteSize);
  const isVideo=contentType==='video/mp4'||contentType==='video/quicktime';
  const maxBytes=isVideo?MAX_VIDEO_BYTES:MAX_IMAGE_BYTES;
  if(!workspaceId||!mimeToExt[contentType]||!Number.isInteger(byteSize)||byteSize<1||byteSize>maxBytes) return NextResponse.json({error:isVideo?'Ungültige Videodatei. Maximal 200 MB MP4 oder MOV.':'Ungültige Bilddaten. Maximal 10 MB.'},{status:400});
  const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:membership}=await supabase.from('workspace_memberships').select('role').eq('workspace_id',workspaceId).eq('user_id',user.id).maybeSingle();
  if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung für diesen Workspace.'},{status:403});
  const {data:isQuarantined,error:quarantineError}=await supabase.rpc('workspace_has_active_downgrade',{p_workspace_id:workspaceId});
  if(quarantineError)return NextResponse.json({error:'Workspace-Status konnte nicht geprüft werden.'},{status:503});
  if(isQuarantined)return NextResponse.json({error:'Dieser Workspace ist nach der Tarifumstellung schreibgeschützt.'},{status:403});
  let allowed:boolean;
  try {
   allowed=await consumeApiRateLimit({userId:user.id,scope:'media-upload-url',limit:20,windowSeconds:60});
  } catch {
   return NextResponse.json({error:'Upload-Schutz ist vorübergehend nicht verfügbar.'},{status:503});
  }
  if(!allowed)return NextResponse.json({error:'Zu viele Upload-Anfragen. Bitte kurz warten.'},{status:429});
  let pieceId=contentPieceId;
  if(pieceId){
   const {data:piece}=await supabase.from('content_pieces').select('id').eq('id',pieceId).eq('workspace_id',workspaceId).maybeSingle();
   if(!piece)return NextResponse.json({error:'Beitrag nicht gefunden.'},{status:404});
  }else pieceId=randomUUID();
  const assetId=randomUUID(),key=workspaceId+'/'+pieceId+'/'+assetId+'.'+mimeToExt[contentType];
  const uploadUrl=await createR2UploadUrl(key,contentType,byteSize);
  return NextResponse.json({uploadUrl,assetId,contentPieceId:pieceId,storagePath:key});
 }catch(error){
  console.error('R2 upload-url error:',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Upload konnte nicht vorbereitet werden. Bitte R2-Konfiguration prüfen.'},{status:500});
 }
}
