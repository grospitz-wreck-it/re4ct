import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';

export const runtime='nodejs';

function validCanvas(value:any){
 if(!value||typeof value!=='object'||!Array.isArray(value.elements)||!Array.isArray(value.layers)||value.elements.length>10||value.layers.length>40)return false;
 const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
 const size=dimensions[value.format];
 if(!size||value.width!==size[0]||value.height!==size[1]||!['single','carousel'].includes(value.mode))return false;
 if(value.elements.some((item:any)=>!item||typeof item.id!=='string'||typeof item.assetId!=='string'||item.type!=='image'||![item.x,item.y,item.width,item.height,item.scale,item.rotation].every(Number.isFinite)))return false;
 if(value.layers.some((item:any)=>!item||typeof item.id!=='string'||!['text','cta','sticker','image','pixelate'].includes(item.type)||typeof item.text!=='string'||item.text.length>120||(item.type==='image'&&(typeof item.imageUrl!=='string'||!/^https:\/\//i.test(item.imageUrl)))||!/^#[0-9a-f]{6}$/i.test(item.color)||(item.type==='text'?item.background!=='transparent'&&!/^#[0-9a-f]{6}$/i.test(item.background):!/^#[0-9a-f]{6}$/i.test(item.background))||![item.x,item.y,item.width,item.height,item.rotation,item.zIndex,item.fontSize].every(Number.isFinite)||(item.colorOpacity!==undefined&&(!Number.isFinite(item.colorOpacity)||item.colorOpacity<0||item.colorOpacity>100))||(item.backgroundOpacity!==undefined&&(!Number.isFinite(item.backgroundOpacity)||item.backgroundOpacity<0||item.backgroundOpacity>100))))return false;
 return true;
}

export async function POST(request:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Server nicht verfügbar.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Bitte melde dich erneut an.'},{status:401});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Keine Berechtigung zum Erstellen von Entwürfen.'},{status:403});
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});}
 if(body?.initialize===true){
  const {data:brand}=await supabase.from('brands').select('id').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}).limit(1).maybeSingle();
  const {data:piece,error}=await supabase.from('content_pieces').insert({
   workspace_id:membership.workspace_id,created_by:user.id,brand_id:brand?.id||null,title:'KI-Entwurf',
   content_type:'text_post',hook:'',caption:'Entwurf wird erstellt …',cta:'',hashtags:[],status:'draft',
   canvas_document:{version:3,format:'portrait',mode:'single',width:1080,height:1350,elements:[],layers:[]}
  }).select('id').single();
  if(error||!piece){console.error('[ai.draft] initialize failed',error?.code||'unknown');return NextResponse.json({error:'Der Entwurf konnte nicht vorbereitet werden.'},{status:500});}
  return NextResponse.json({id:piece.id,workspaceId:membership.workspace_id,brandId:brand?.id||null});
 }
 const title=typeof body.title==='string'?body.title.trim().slice(0,160):'KI-Entwurf';
 const hook=typeof body.hook==='string'?body.hook.trim().slice(0,500):'';
 const caption=typeof body.caption==='string'?body.caption.trim().slice(0,10000):'';
 const cta=typeof body.cta==='string'?body.cta.trim().slice(0,500):'';
 const hashtags=Array.isArray(body.hashtags)?body.hashtags.filter((tag:unknown)=>typeof tag==='string').slice(0,30).map((tag:string)=>tag.replace(/^#/,'').replace(/[^a-zA-Z0-9_äöüÄÖÜß]/g,'').slice(0,60)).filter(Boolean):[];
 const canvasDocument=body.canvasDocument;
 if(!caption||!validCanvas(canvasDocument))return NextResponse.json({error:'Der Entwurf enthält keine gültigen Inhalte oder Designdaten.'},{status:400});
 const {data:brand}=await supabase.from('brands').select('id').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}).limit(1).maybeSingle();
 const {data:piece,error}=await supabase.from('content_pieces').insert({
  workspace_id:membership.workspace_id,created_by:user.id,brand_id:brand?.id||null,title:title||'KI-Entwurf',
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
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});}
 if(typeof body.id!=='string'||!validCanvas(body.canvasDocument))return NextResponse.json({error:'Ungültige Designdaten.'},{status:400});
 const ids=body.canvasDocument.elements.map((item:any)=>item.assetId);
 if(ids.length){const {data:assets}=await supabase.from('content_media_assets').select('id').eq('workspace_id',membership.workspace_id).eq('content_piece_id',body.id).in('id',ids);if((assets||[]).length!==ids.length)return NextResponse.json({error:'Ein Bild konnte dem Entwurf nicht zugeordnet werden.'},{status:400});}
 const updates:any={canvas_document:body.canvasDocument,content_type:ids.length?'image_post':'text_post'};
 if(typeof body.brandId==='string'&&body.brandId){const {data:brand}=await supabase.from('brands').select('id').eq('id',body.brandId).eq('workspace_id',membership.workspace_id).maybeSingle();if(!brand)return NextResponse.json({error:'Die ausgewählte Marke gehört nicht zu diesem Workspace.'},{status:400});updates.brand_id=brand.id;}
 else if(body.brandId===null)updates.brand_id=null;
 for(const field of ['title','hook','caption','cta'])if(typeof body[field]==='string')updates[field]=body[field].trim().slice(0,field==='caption'?10000:field==='hook'||field==='cta'?500:160);
 if(Array.isArray(body.hashtags))updates.hashtags=body.hashtags.filter((tag:unknown)=>typeof tag==='string').slice(0,30).map((tag:string)=>tag.replace(/^#/,'').replace(/[^a-zA-Z0-9_äöüÄÖÜß]/g,'').slice(0,60)).filter(Boolean);
 const {error}=await supabase.from('content_pieces').update(updates).eq('id',body.id).eq('workspace_id',membership.workspace_id).eq('status','draft');
 if(error)return NextResponse.json({error:'Das Design konnte nicht gespeichert werden.'},{status:500});
 return NextResponse.json({ok:true});
}
