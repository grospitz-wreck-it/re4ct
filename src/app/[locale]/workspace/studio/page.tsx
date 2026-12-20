import {redirect,notFound} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ContentStudio} from '@/components/workspace/content-studio';
import {createR2ReadUrl} from '@/lib/r2';
import {createAdminClient} from '@/lib/supabase/admin';

export default async function ContentStudioPage({searchParams}:{searchParams:Promise<{id?:string;saved?:string;deleted?:string;error?:string;scheduled_at?:string}>}){
 const params=await searchParams,supabase=await createClient();
 if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role,workspace:workspaces(name)').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership)redirect('/workspace');
 const workspaceId=membership.workspace_id,canEdit=['owner','admin','editor'].includes(membership.role),admin=createAdminClient();
 const [{data:brands},{data:accounts},{data:recent},{data:trash},{data:platformTemplates},{data:templateAssignments},{data:platformRoles}]=await Promise.all([
  supabase.from('brands').select('id,name,primary_color,secondary_color,accent_color,background_color,logo_url,heading_font,body_font').eq('workspace_id',workspaceId).order('created_at',{ascending:false}),
  supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',workspaceId).eq('is_enabled',true).order('created_at',{ascending:false}),
  supabase.from('content_pieces').select('id,title,status,updated_at,caption').eq('workspace_id',workspaceId).eq('status','draft').is('deleted_at',null).is('archived_at',null).order('updated_at',{ascending:false}).limit(8),
  supabase.from('content_pieces').select('id,title,status,updated_at,caption,deleted_at').eq('workspace_id',workspaceId).eq('status','draft').not('deleted_at','is',null).order('deleted_at',{ascending:false}).limit(50),
 admin.from('platform_templates').select('id,name,format,document,status').eq('status','published').order('name'),
 admin.from('platform_template_assignments').select('template_id,target_type,target_value'),
 admin.from('platform_user_roles').select('role').eq('user_id',user.id)
 ]);
 const accountIds=(accounts||[]).map(account=>account.id),accountTypes=(accounts||[]).map(account=>account.account_type),roles=(platformRoles||[]).map(item=>item.role);const abyssTemplates=(platformTemplates||[]).filter(template=>(templateAssignments||[]).some(a=>a.template_id===template.id&&((a.target_type==='all'&&a.target_value==='*')||(a.target_type==='workspace'&&a.target_value===workspaceId)||(a.target_type==='social_account'&&accountIds.includes(a.target_value))||(a.target_type==='social_account_type'&&accountTypes.includes(a.target_value))||(a.target_type==='platform_role'&&roles.includes(a.target_value))))).map(template=>({id:template.id,name:template.name,format:template.format,document:template.document}));
 let initialPiece:any=null,initialTargetIds:string[]=[],initialMedia:any[]=[];
 if(params.id){
  const {data:piece}=await supabase.from('content_pieces').select('*').eq('id',params.id).eq('workspace_id',workspaceId).is('deleted_at',null).maybeSingle();
  if(!piece)notFound();initialPiece=piece;
  const [{data:targets},{data:assets}]=await Promise.all([
   supabase.from('content_piece_targets').select('social_account_id').eq('content_piece_id',piece.id),
   supabase.from('content_media_assets').select('id,storage_path,storage_provider,mime_type,byte_size,width,height,duration_ms,created_at').eq('content_piece_id',piece.id).eq('workspace_id',workspaceId).order('created_at',{ascending:true})
  ]);
  initialTargetIds=(targets||[]).map(t=>t.social_account_id);
  const order=(piece.canvas_document?.elements||[]).map((el:any)=>el.assetId);
  initialMedia=await Promise.all((assets||[]).map(async(asset:any)=>{
   let url='';
   try{url=asset.storage_provider==='r2'?await createR2ReadUrl(asset.storage_path):(await supabase.storage.from('content-media').createSignedUrl(asset.storage_path,3600)).data?.signedUrl||'';}catch{}
   const element=(piece.canvas_document?.elements||[]).find((el:any)=>el.assetId===asset.id);
   return {id:asset.id,url,mimeType:asset.mime_type,byteSize:Number(asset.byte_size),width:asset.width,height:asset.height,durationMs:asset.duration_ms||null,scale:element?.scale||1,rotation:element?.rotation||0,x:element?.x||0,y:element?.y||0,adjustments:element?.adjustments,focalPoint:element?.focalPoint};
  }));
  if(order.length)initialMedia.sort((a,b)=>{const ai=order.indexOf(a.id),bi=order.indexOf(b.id);return (ai<0?999:ai)-(bi<0?999:bi);});
 }
 return <ContentStudio now={new Date().getTime()} key={params.id||'new'} abyssTemplates={abyssTemplates} workspaceName={(membership.workspace as unknown as {name:string}|null)?.name||'Workspace'} brands={brands||[]} accounts={accounts||[]} recent={recent||[]} trash={trash||[]} initialPiece={initialPiece} initialMedia={initialMedia} initialTargetIds={initialTargetIds} workspaceId={workspaceId} initialScheduledAt={params.scheduled_at||initialPiece?.scheduled_at||null} canEdit={canEdit} saved={params.saved==='1'} deleted={params.deleted==='1'} error={params.error}/>;
}