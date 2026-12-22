import {NextResponse} from 'next/server';
import {createClient as createSupabaseClient} from '@supabase/supabase-js';
import {deleteR2Object,deleteR2Prefix} from '@/lib/r2';

export const runtime='nodejs';
export const maxDuration=60;

type DowngradeEvent={id:string;workspace_id:string;purge_after:string;purge_started_at:string|null;status:string};

export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get('authorization')!==`Bearer ${secret}`)return NextResponse.json({error:'Unauthorized'},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,serviceKey=process.env.SUPABASE_SECRET_KEY;
 if(!url||!serviceKey)return NextResponse.json({error:'Supabase service configuration missing'},{status:500});
 const supabase=createSupabaseClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 async function deleteStoragePrefix(bucket:string,prefix:string){
  const paths:string[]=[];
  async function walk(folder:string){
   let offset=0;
   while(true){
    const {data,error}=await supabase.storage.from(bucket).list(folder,{limit:100,offset});
    if(error)throw new Error('Storage inventory failed: '+error.message);
    if(!data?.length)break;
    for(const item of data){
     const path=folder+'/'+item.name;
     if(item.id===null)await walk(path);else paths.push(path);
    }
    if(data.length<100)break;
    offset+=100;
   }
  }
  await walk(prefix);
  for(let i=0;i<paths.length;i+=100){
   const {error}=await supabase.storage.from(bucket).remove(paths.slice(i,i+100));
   if(error)throw new Error('Storage deletion failed: '+error.message);
  }
 }
 const now=new Date().toISOString();
 const staleBefore=new Date(Date.now()-15*60*1000).toISOString();
 const [{data:due,error},{data:stale,error:staleError}]=await Promise.all([
  supabase.from('workspace_downgrade_events').select('id,workspace_id,purge_after,purge_started_at,status')
   .in('status',['pending','failed']).lte('purge_after',now).order('purge_after').limit(10),
  supabase.from('workspace_downgrade_events').select('id,workspace_id,purge_after,purge_started_at,status')
   .eq('status','purging').lt('purge_started_at',staleBefore).order('purge_started_at').limit(10)
 ]);
 if(error||staleError)return NextResponse.json({error:'Downgrade purge query failed'},{status:500});
 const events=[...(due||[]),...(stale||[])].slice(0,10) as DowngradeEvent[];
 let completed=0,failed=0;
 for(const event of events){
  let claimed:{id:string}|null=null;
  let claimError:{message:string}|null=null;
  if(event.status==='purging'){
   const result=await supabase.from('workspace_downgrade_events').update({purge_started_at:now,last_error:null})
    .eq('id',event.id).eq('status','purging').lt('purge_started_at',staleBefore).select('id').maybeSingle();
   claimed=result.data;claimError=result.error;
  }else{
   const result=await supabase.from('workspace_downgrade_events').update({status:'purging',purge_started_at:now,last_error:null})
    .eq('id',event.id).in('status',['pending','failed']).select('id').maybeSingle();
   claimed=result.data;claimError=result.error;
  }
  if(claimError||!claimed)continue;
  try{
   const {data:assets,error:assetError}=await supabase.from('content_media_assets')
    .select('id,storage_path,storage_provider').eq('workspace_id',event.workspace_id);
   if(assetError)throw assetError;
   for(const asset of assets||[]){
    if(asset.storage_provider==='r2')await deleteR2Object(asset.storage_path);
    else{
     const {error}=await supabase.storage.from('content-media').remove([asset.storage_path]);
     if(error)throw error;
    }
   }
   // OAuth credentials and dependent social inbox/metric rows belong to the
   // downgraded Business workspace and must be removed after the retention period.
   const {error:socialError}=await supabase.from('social_accounts').delete().eq('workspace_id',event.workspace_id);
   if(socialError)throw socialError;
   await deleteR2Prefix(event.workspace_id+'/');
   await deleteStoragePrefix('content-media',event.workspace_id);
   await deleteStoragePrefix('brand-assets',event.workspace_id);
   const {error:piecesError}=await supabase.from('content_pieces').delete().eq('workspace_id',event.workspace_id);
   if(piecesError)throw piecesError;
   const {error:brandsError}=await supabase.from('brands').delete().eq('workspace_id',event.workspace_id);
   if(brandsError)throw brandsError;
   const {error:mediaError}=await supabase.from('content_media_assets').delete().eq('workspace_id',event.workspace_id);
   if(mediaError)throw mediaError;
   const {error:doneError}=await supabase.from('workspace_downgrade_events')
    .update({status:'completed',purged_at:new Date().toISOString(),last_error:null}).eq('id',event.id);
   if(doneError)throw doneError;
   completed++;
  }catch(error){
   const message=error instanceof Error?error.message:'Unknown purge error';
   await supabase.from('workspace_downgrade_events').update({status:'failed',last_error:message.slice(0,1000)}).eq('id',event.id);
   console.error('[business-downgrade-purge] failed',event.id,message);
   failed++;
  }
 }
 return NextResponse.json({ok:true,completed,failed,checked:(events||[]).length});
}
