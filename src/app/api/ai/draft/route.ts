import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';

export const runtime='nodejs';

type JsonRecord=Record<string,unknown>;
type CanvasFormat='portrait'|'square'|'landscape'|'story';
type CanvasMode='single'|'carousel';
type CanvasElement=JsonRecord&{id:string;assetId:string;x:number;y:number;width:number;height:number;scale:number;rotation:number;type:'image'};
type CanvasLayer=JsonRecord&{id:string;type:'text'|'cta'|'sticker'|'image'|'pixelate';text:string;color:string;background:string;x:number;y:number;width:number;height:number;rotation:number;zIndex:number;fontSize:number};
type CanvasDocument=JsonRecord&{format:CanvasFormat;mode:CanvasMode;width:number;height:number;elements:CanvasElement[];layers:CanvasLayer[]};
const dimensions:Record<CanvasFormat,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};

function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function isFiniteNumber(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value);}
function isCanvasElement(value:unknown):value is CanvasElement{
 return isRecord(value)&&typeof value.id==='string'&&typeof value.assetId==='string'&&value.type==='image'&&
  [value.x,value.y,value.width,value.height,value.scale,value.rotation].every(isFiniteNumber);
}
function isCanvasLayer(value:unknown):value is CanvasLayer{
 if(!isRecord(value)||typeof value.id!=='string'||!['text','cta','sticker','image','pixelate'].includes(String(value.type))||
  typeof value.text!=='string'||value.text.length>120)return false;
 if(value.type==='image'&&(typeof value.imageUrl!=='string'||!/^https:\/\//i.test(value.imageUrl)))return false;
 if(typeof value.color!=='string'||!/^#[0-9a-f]{6}$/i.test(value.color))return false;
 if(typeof value.background!=='string'||(value.type==='text'?value.background!=='transparent'&&!/^#[0-9a-f]{6}$/i.test(value.background):!/^#[0-9a-f]{6}$/i.test(value.background)))return false;
 if(![value.x,value.y,value.width,value.height,value.rotation,value.zIndex,value.fontSize].every(isFiniteNumber))return false;
 if(value.colorOpacity!==undefined&&(!isFiniteNumber(value.colorOpacity)||value.colorOpacity<0||value.colorOpacity>100))return false;
 if(value.backgroundOpacity!==undefined&&(!isFiniteNumber(value.backgroundOpacity)||value.backgroundOpacity<0||value.backgroundOpacity>100))return false;
 return true;
}
function isCanvasDocument(value:unknown):value is CanvasDocument{
 if(!isRecord(value)||typeof value.format!=='string'||!(value.format in dimensions)||
  (value.mode!=='single'&&value.mode!=='carousel')||!isFiniteNumber(value.width)||!isFiniteNumber(value.height)||
  !Array.isArray(value.elements)||!Array.isArray(value.layers)||value.elements.length>10||value.layers.length>40)return false;
 const size=dimensions[value.format as CanvasFormat];
 return value.width===size[0]&&value.height===size[1]&&value.elements.every(isCanvasElement)&&value.layers.every(isCanvasLayer);
}
function sanitizeHashtags(value:unknown):string[]{
 if(!Array.isArray(value))return [];
 return value.filter((tag:unknown):tag is string=>typeof tag==='string').slice(0,30)
  .map(tag=>tag.replace(/^#/,'').replace(/[^a-zA-Z0-9_äöüÄÖÜß]/g,'').slice(0,60)).filter(Boolean);
}
function readText(value:unknown,fallback:string,max:number):string{
 return typeof value==='string'?value.trim().slice(0,max):fallback;
}

export async function POST(request:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Server nicht verfügbar.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Bitte melde dich erneut an.'},{status:401});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung zum Erstellen von Entwürfen.'},{status:403});
 let body:unknown;try{body=await request.json() as unknown;}catch{return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});}
 if(!isRecord(body))return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});
 if(body.initialize===true){
  const {data:brand}=await supabase.from('brands').select('id').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}).limit(1).maybeSingle();
  const {data:piece,error}=await supabase.from('content_pieces').insert({
   workspace_id:membership.workspace_id,created_by:user.id,brand_id:brand?.id||null,title:'KI-Entwurf',
   content_type:'text_post',hook:'',caption:'Entwurf wird erstellt …',cta:'',hashtags:[],status:'draft',
   canvas_document:{version:3,format:'portrait',mode:'single',width:1080,height:1350,elements:[],layers:[]}
  }).select('id').single();
  if(error||!piece){console.error('[ai.draft] initialize failed',error?.code||'unknown');return NextResponse.json({error:'Der Entwurf konnte nicht vorbereitet werden.'},{status:500});}
  return NextResponse.json({id:piece.id,workspaceId:membership.workspace_id,brandId:brand?.id||null});
 }
 const title=readText(body.title,'KI-Entwurf',160)||'KI-Entwurf';
 const hook=readText(body.hook,'',500),caption=readText(body.caption,'',10000),cta=readText(body.cta,'',500);
 const hashtags=sanitizeHashtags(body.hashtags);
 const canvasDocument=body.canvasDocument;
 if(!caption||!isCanvasDocument(canvasDocument))return NextResponse.json({error:'Der Entwurf enthält keine gültigen Inhalte oder Designdaten.'},{status:400});
 const {data:brand}=await supabase.from('brands').select('id').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}).limit(1).maybeSingle();
 const {data:piece,error}=await supabase.from('content_pieces').insert({
  workspace_id:membership.workspace_id,created_by:user.id,brand_id:brand?.id||null,title,
  content_type:'text_post',hook,caption,cta,hashtags,status:'draft',canvas_document:canvasDocument
 }).select('id').single();
 if(error||!piece){console.error('[ai.draft] create failed',error?.code||'unknown');return NextResponse.json({error:'Der Entwurf konnte nicht angelegt werden.'},{status:500});}
 return NextResponse.json({id:piece.id,workspaceId:membership.workspace_id,brandId:brand?.id||null});
}

export async function PATCH(request:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Server nicht verfügbar.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Bitte melde dich erneut an.'},{status:401});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung.'},{status:403});
 let body:unknown;try{body=await request.json() as unknown;}catch{return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});}
 if(!isRecord(body)||typeof body.id!=='string'||!isCanvasDocument(body.canvasDocument))return NextResponse.json({error:'Ungültige Designdaten.'},{status:400});
 const canvasDocument=body.canvasDocument;
 const ids=canvasDocument.elements.map(item=>item.assetId);
 if(ids.length){
  const {data:assets}=await supabase.from('content_media_assets').select('id').eq('workspace_id',membership.workspace_id).eq('content_piece_id',body.id).in('id',ids);
  if((assets||[]).length!==ids.length)return NextResponse.json({error:'Ein Bild konnte dem Entwurf nicht zugeordnet werden.'},{status:400});
 }
 const updates:{
  canvas_document:CanvasDocument;content_type:'image_post'|'text_post';brand_id?:string|null;
  title?:string;hook?:string;caption?:string;cta?:string;hashtags?:string[];
 }={canvas_document:canvasDocument,content_type:ids.length?'image_post':'text_post'};
 if(typeof body.brandId==='string'&&body.brandId){
  const {data:brand}=await supabase.from('brands').select('id').eq('id',body.brandId).eq('workspace_id',membership.workspace_id).maybeSingle();
  if(!brand)return NextResponse.json({error:'Die ausgewählte Marke gehört nicht zu diesem Workspace.'},{status:400});
  updates.brand_id=brand.id;
 }else if(body.brandId===null)updates.brand_id=null;
 for(const field of ['title','hook','caption','cta'] as const){
  if(typeof body[field]==='string')updates[field]=body[field].trim().slice(0,field==='caption'?10000:field==='hook'||field==='cta'?500:160);
 }
 if(Array.isArray(body.hashtags))updates.hashtags=sanitizeHashtags(body.hashtags);
 const {error}=await supabase.from('content_pieces').update(updates).eq('id',body.id).eq('workspace_id',membership.workspace_id).eq('status','draft');
 if(error)return NextResponse.json({error:'Das Design konnte nicht gespeichert werden.'},{status:500});
 return NextResponse.json({ok:true});
}
