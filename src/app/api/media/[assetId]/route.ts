import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createR2ReadUrl,deleteR2Object} from '@/lib/r2';

export const runtime='nodejs';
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