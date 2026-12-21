import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';

export const runtime='nodejs';
export const maxDuration=15;
const MAX_IMAGE_BYTES=10*1024*1024;

export async function GET(request:Request){
 const supabase=await createClient();
 if(!supabase)return NextResponse.json({error:'Server configuration unavailable.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Authentication required.'},{status:401});
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Editor permission required.'},{status:403});
 let entitlements;try{entitlements=await getWorkspaceEntitlements(supabase,membership.workspace_id);}catch{return NextResponse.json({error:'Workspace-Berechtigungen nicht verfügbar.'},{status:503});}
 if(!hasWorkspaceFeature(entitlements,'publisher.access'))return NextResponse.json({error:'Publisher ist für diesen Workspace nicht freigeschaltet.'},{status:403});
 const raw=new URL(request.url).searchParams.get('url')||'';
 let url:URL;try{url=new URL(raw);}catch{return NextResponse.json({error:'Invalid image URL.'},{status:400});}
 if(url.protocol!=='https:'||url.username||url.password||url.port||!['upload.wikimedia.org','commons.wikimedia.org'].includes(url.hostname.toLowerCase()))return NextResponse.json({error:'Image host is not allowed.'},{status:400});
 try{
  const response=await fetch(url,{headers:{accept:'image/jpeg,image/png,image/webp'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!response.ok)return NextResponse.json({error:'Image source unavailable.'},{status:502});
  const mime=(response.headers.get('content-type')||'').split(';')[0].toLowerCase();
  if(!['image/jpeg','image/png','image/webp'].includes(mime))return NextResponse.json({error:'Unsupported image format.'},{status:415});
  const length=Number(response.headers.get('content-length')||0);if(length>MAX_IMAGE_BYTES)return NextResponse.json({error:'Image is too large.'},{status:413});
  const buffer=await response.arrayBuffer();if(buffer.byteLength<1||buffer.byteLength>MAX_IMAGE_BYTES)return NextResponse.json({error:'Image is too large.'},{status:413});
  return new NextResponse(buffer,{status:200,headers:{'Content-Type':mime,'Content-Length':String(buffer.byteLength),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return NextResponse.json({error:'Image could not be fetched.'},{status:502});}
}
