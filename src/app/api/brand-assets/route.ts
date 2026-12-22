import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';

export const runtime='nodejs';
export const dynamic='force-dynamic';

function extractPath(value:string){
  const raw=value.trim();
  if(!raw)return null;
  if(!raw.startsWith('http://')&&!raw.startsWith('https://'))return raw.replace(/^\/+/, '');
  try{
    const url=new URL(raw);
    const marker='/storage/v1/object/public/brand-assets/';
    const index=url.pathname.indexOf(marker);
    return index>=0?decodeURIComponent(url.pathname.slice(index+marker.length)):null;
  }catch{return null;}
}

export async function GET(request:Request){
 try{
  const path=extractPath(new URL(request.url).searchParams.get('path')||'');
  if(!path)return NextResponse.json({error:'Logo nicht gefunden.'},{status:404});
  const parts=path.split('/');
  if(parts.length!==3||!parts[0]||!parts[1]||!parts[2]||parts.some(part=>part==='.'||part==='..'))return NextResponse.json({error:'Logo nicht gefunden.'},{status:404});
  const [workspaceId,brandId]=parts;
  const supabase=await createClient();
  if(!supabase)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Nicht angemeldet.'},{status:401});
  const {data:brand}=await supabase.from('brands').select('id').eq('id',brandId).eq('workspace_id',workspaceId).maybeSingle();
  if(!brand){
   const admin=createAdminClient();
   const {data:role}=await admin.from('platform_user_roles').select('id').eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
   if(!role)return NextResponse.json({error:'Logo nicht gefunden.'},{status:404});
   const {data:quarantine}=await admin.from('workspace_downgrade_events').select('id').eq('workspace_id',workspaceId).in('status',['pending','purging','failed','completed']).limit(1).maybeSingle();
   if(quarantine)return NextResponse.json({error:'Logo nicht verfügbar.'},{status:404});
  }
  const admin=createAdminClient();
  const {data,error}=await admin.storage.from('brand-assets').createSignedUrl(path,60);
  if(error||!data?.signedUrl)return NextResponse.json({error:'Logo nicht verfügbar.'},{status:404});
  const response=await fetch(data.signedUrl,{cache:'no-store'});
  if(!response.ok)return NextResponse.json({error:'Logo nicht verfügbar.'},{status:404});
  return new NextResponse(await response.arrayBuffer(),{headers:{'Content-Type':response.headers.get('content-type')||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(error){
  console.error('[brand-asset] read failed',error instanceof Error?error.message:'unknown');
  return NextResponse.json({error:'Logo konnte nicht geladen werden.'},{status:500});
 }
}
