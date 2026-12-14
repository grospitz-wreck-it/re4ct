import {NextResponse} from 'next/server';
import {Buffer} from 'node:buffer';
import {createClient} from '@/lib/supabase/server';
import {deleteR2Object,getR2ObjectBytes} from '@/lib/r2';

export const runtime='nodejs';

export async function GET(_request:Request,{params}:{params:Promise<{assetId:string}>}){
 try{
  const {assetId}=await params,supabase=await createClient();
  if(!supabase)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:asset}=await supabase.from('content_media_assets').select('id,workspace_id,storage_path,storage_provider,mime_type').eq('id',assetId).maybeSingle();
  if(!asset)return NextResponse.json({error:'Medium nicht gefunden.'},{status:404});
  const {data:membership}=await supabase.from('workspace_memberships').select('role').eq('workspace_id',asset.workspace_id).eq('user_id',user.id).maybeSingle();
  if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung.'},{status:403});
  let bytes:Uint8Array;
  if(asset.storage_provider==='r2')bytes=await getR2ObjectBytes(asset.storage_path);
  else{
   const {data,error}=await supabase.storage.from('content-media').createSignedUrl(asset.storage_path,60);
   if(error||!data?.signedUrl)throw new Error('Storage-Quelle konnte nicht geöffnet werden.');
   const response=await fetch(data.signedUrl,{cache:'no-store'});if(!response.ok)throw new Error('Storage-Quelle konnte nicht geladen werden.');
   bytes=new Uint8Array(await response.arrayBuffer());
  }
  return new NextResponse(Buffer.from(bytes),{headers:{'Content-Type':asset.mime_type||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(error){
  console.error('Media source error:',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Bildquelle konnte nicht geladen werden.'},{status:500});
 }
}

export async function DELETE(_request:Request,{params}:{params:Promise<{assetId:string}>}){
 try{
  const {assetId}=await params,supabase=await createClient();
  if(!supabase)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:asset}=await supabase.from('content_media_assets').select('id,workspace_id,storage_path,storage_provider').eq('id',assetId).maybeSingle();
  if(!asset)return NextResponse.json({error:'Medium nicht gefunden.'},{status:404});
  const {data:membership}=await supabase.from('workspace_memberships').select('role').eq('workspace_id',asset.workspace_id).eq('user_id',user.id).maybeSingle();
  if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung.'},{status:403});
  if(asset.storage_provider==='r2')await deleteR2Object(asset.storage_path);
  else await supabase.storage.from('content-media').remove([asset.storage_path]);
  const {error}=await supabase.from('content_media_assets').delete().eq('id',assetId).eq('workspace_id',asset.workspace_id);
  if(error)throw error;
  return NextResponse.json({ok:true});
 }catch(error){
  console.error('Media delete error:',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Medium konnte nicht gelöscht werden.'},{status:500});
 }
}