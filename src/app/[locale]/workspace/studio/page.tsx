import {redirect,notFound} from 'next/navigation';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {createClient} from '@/lib/supabase/server';
import {ContentStudio} from '@/components/workspace/content-studio';
import {createR2ReadUrl} from '@/lib/r2';
import {createAdminClient} from '@/lib/supabase/admin';
import type {CanvasLayer,ImageAdjustments} from '@/components/workspace/canvas-effects-panel';

type PostFormat='portrait'|'square'|'landscape'|'story';
type CanvasElement={assetId:string;scale?:number;rotation?:number;x?:number;y?:number;adjustments?:ImageAdjustments;focalPoint?:{x:number;y:number}};
type StudioCanvasDocument={format?:PostFormat;mode?:'single'|'carousel';layers:CanvasLayer[];elements:CanvasElement[];templateId?:string|null;templateSource?:{id:string;format:PostFormat;document:unknown}|null};
type StudioPiece={id:string;title:string;brand_id:string|null;hook:string;caption:string;cta:string;hashtags:string[];status:string;scheduled_at?:string|null;canvas_document?:StudioCanvasDocument|null};
type MediaAssetRow={id:string;storage_path:string;storage_provider:string;mime_type:string;byte_size:number|string;width:number;height:number;duration_ms:number|null;created_at:string};
type InitialMedia={id:string;url:string;mimeType:string;byteSize:number;width:number;height:number;durationMs:number|null;scale:number;rotation:number;x:number;y:number;adjustments?:ImageAdjustments;focalPoint?:{x:number;y:number}};
function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function isImageAdjustments(value:unknown):value is ImageAdjustments{return isRecord(value)&&typeof value.brightness==='number'&&typeof value.contrast==='number'&&typeof value.saturation==='number'&&typeof value.warmth==='number'&&typeof value.vignette==='number'&&typeof value.preset==='string';}
function canvasElements(value:unknown):CanvasElement[]{if(!isRecord(value)||!Array.isArray(value.elements))return [];return value.elements.flatMap((entry):CanvasElement[]=>{if(!isRecord(entry)||typeof entry.assetId!=='string')return [];const point=isRecord(entry.focalPoint)&&typeof entry.focalPoint.x==='number'&&typeof entry.focalPoint.y==='number'?{x:entry.focalPoint.x,y:entry.focalPoint.y}:undefined;return [{assetId:entry.assetId,...(typeof entry.scale==='number'?{scale:entry.scale}:{}),...(typeof entry.rotation==='number'?{rotation:entry.rotation}:{}),...(typeof entry.x==='number'?{x:entry.x}:{}),...(typeof entry.y==='number'?{y:entry.y}:{}),...(isImageAdjustments(entry.adjustments)?{adjustments:entry.adjustments}:{}),...(point?{focalPoint:point}:{})}];});}

export default async function ContentStudioPage({searchParams}:{searchParams:Promise<{id?:string;saved?:string;deleted?:string;error?:string;scheduled_at?:string}>}){
 const params=await searchParams,supabase=await createClient();
 if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership)redirect('/workspace');
 const workspaceId=membership.workspace_id,canEdit=['owner','admin','editor'].includes(membership.role),admin=createAdminClient();
 const [{data:brands},{data:accounts},{data:recent},{data:trash},{data:platformTemplates},{data:templateAssignments},{data:platformRoles}]=await Promise.all([
  supabase.from('brands').select('id,name,primary_color,secondary_color,accent_color,background_color,logo_url,heading_font,body_font').eq('workspace_id',workspaceId).order('created_at',{ascending:false}),
  supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',workspaceId).eq('is_enabled',true).order('created_at',{ascending:false}),
  supabase.from('content_pieces').select('id,title,status,updated_at,caption').eq('workspace_id',workspaceId).eq('status','draft').is('deleted_at',null).is('archived_at',null).order('updated_at',{ascending:false}).limit(8),
  supabase.from('content_pieces').select('id,title,status,updated_at,caption,deleted_at').eq('workspace_id',workspaceId).eq('status','draft').not('deleted_at','is',null).order('deleted_at',{ascending:false}).limit(50),
 admin.from('platform_templates').select('id,name,format,document,status').eq('status','published').order('name'),
 admin.from('platform_template_assignments').select('template_id,target_type,target_value').or(`target_type.eq.all,and(target_type.eq.workspace,target_value.eq.${workspaceId}),and(target_type.eq.social_account_type,target_value.in.(facebook_page,instagram_professional,linkedin_member)),and(target_type.eq.platform_role,target_value.eq.publisher)`),
 admin.from('platform_user_roles').select('role').eq('user_id',user.id)
 ]);
 const accountIds=(accounts||[]).map(account=>account.id),accountTypes=(accounts||[]).map(account=>account.account_type),roles=(platformRoles||[]).map(item=>item.role);const abyssTemplates=(platformTemplates||[]).filter(template=>(templateAssignments||[]).some(a=>a.template_id===template.id&&((a.target_type==='all'&&a.target_value==='*')||(a.target_type==='workspace'&&a.target_value===workspaceId)||(a.target_type==='social_account'&&accountIds.includes(a.target_value))||(a.target_type==='social_account_type'&&accountTypes.includes(a.target_value))||(a.target_type==='platform_role'&&roles.includes(a.target_value))))).map(template=>({id:template.id,name:template.name,format:template.format,document:template.document}));
 let initialPiece:StudioPiece|null=null,initialTargetIds:string[]=[],initialMedia:InitialMedia[]=[];
 if(params.id){
  const {data:piece}=await supabase.from('content_pieces').select('*').eq('id',params.id).eq('workspace_id',workspaceId).is('deleted_at',null).maybeSingle();
  if(!piece)notFound();
  const pieceRow=piece as unknown as Omit<StudioPiece,'canvas_document'>&{canvas_document:unknown};
  const rawCanvas=pieceRow.canvas_document;
  const normalizedCanvas:StudioCanvasDocument|null=isRecord(rawCanvas)?{...(rawCanvas as unknown as Omit<StudioCanvasDocument,'layers'|'elements'>),layers:Array.isArray(rawCanvas.layers)?rawCanvas.layers as CanvasLayer[]:[],elements:canvasElements(rawCanvas)}:null;
  initialPiece={...pieceRow,canvas_document:normalizedCanvas};
  const [{data:targets},{data:assets}]=await Promise.all([
   supabase.from('content_piece_targets').select('social_account_id').eq('content_piece_id',piece.id),
   supabase.from('content_media_assets').select('id,storage_path,storage_provider,mime_type,byte_size,width,height,duration_ms,created_at').eq('content_piece_id',piece.id).eq('workspace_id',workspaceId).order('created_at',{ascending:true})
  ]);
  initialTargetIds=(targets||[]).map(t=>t.social_account_id);
  const elements=normalizedCanvas?.elements||[];
  const order=elements.map(element=>element.assetId);
  const assetRows=(assets||[]) as unknown as MediaAssetRow[];
  initialMedia=await Promise.all(assetRows.map(async(asset)=>{
   let url='';
   try{url=asset.storage_provider==='r2'?await createR2ReadUrl(asset.storage_path):(await supabase.storage.from('content-media').createSignedUrl(asset.storage_path,3600)).data?.signedUrl||'';}catch{}
   const element=elements.find(candidate=>candidate.assetId===asset.id);
   return {id:asset.id,url,mimeType:asset.mime_type,byteSize:Number(asset.byte_size),width:asset.width,height:asset.height,durationMs:asset.duration_ms||null,scale:element?.scale||1,rotation:element?.rotation||0,x:element?.x||0,y:element?.y||0,adjustments:element?.adjustments,focalPoint:element?.focalPoint};
  }));
  if(order.length)initialMedia.sort((a,b)=>{const ai=order.indexOf(a.id),bi=order.indexOf(b.id);return (ai<0?999:ai)-(bi<0?999:bi);});
 }
 return <ContentStudio now={new Date().getTime()} key={params.id||'new'} abyssTemplates={abyssTemplates} workspaceName={(membership.workspace as unknown as {name:string}|null)?.name||'Workspace'} brands={brands||[]} accounts={accounts||[]} recent={recent||[]} trash={trash||[]} initialPiece={initialPiece} initialMedia={initialMedia} initialTargetIds={initialTargetIds} workspaceId={workspaceId} initialScheduledAt={params.scheduled_at||initialPiece?.scheduled_at||null} canEdit={canEdit} saved={params.saved==='1'} deleted={params.deleted==='1'} error={params.error}/>;
}