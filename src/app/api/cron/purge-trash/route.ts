import {NextResponse} from 'next/server';
import {createClient as createSupabaseClient} from '@supabase/supabase-js';
import {deleteR2Object} from '@/lib/r2';

export const runtime='nodejs';
export const maxDuration=60;

export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get('authorization')!==`Bearer ${secret}`)return NextResponse.json({error:'Unauthorized'},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const serviceKey=process.env.SUPABASE_SECRET_KEY;
 if(!url||!serviceKey)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const supabase=createSupabaseClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const cutoff=new Date(Date.now()-10*24*60*60*1000).toISOString();
 const {data:pieces,error}=await supabase.from('content_pieces').select('id,workspace_id').eq('status','draft').not('deleted_at','is',null).lte('deleted_at',cutoff).limit(100);
 if(error)return NextResponse.json({error:'Trash query failed'},{status:500});
 let purged=0,failed=0;
 for(const piece of pieces||[]){
  const {data:assets,error:assetError}=await supabase.from('content_media_assets').select('id,storage_path,storage_provider').eq('content_piece_id',piece.id).eq('workspace_id',piece.workspace_id);
  if(assetError){failed++;continue;}
  try{
   for(const asset of assets||[]){
    if(asset.storage_provider==='r2')await deleteR2Object(asset.storage_path);
    else {const {error}=await supabase.storage.from('content-media').remove([asset.storage_path]);if(error)throw error;}
   }
   const {error:deleteError}=await supabase.from('content_pieces').delete().eq('id',piece.id).eq('workspace_id',piece.workspace_id).not('deleted_at','is',null).lte('deleted_at',cutoff);
   if(deleteError)throw deleteError;
   purged++;
  }catch(error){console.error('Trash purge failed for content piece',piece.id,error instanceof Error?error.message:'unknown');failed++;}
 }
 return NextResponse.json({ok:true,purged,failed,cutoff});
}
