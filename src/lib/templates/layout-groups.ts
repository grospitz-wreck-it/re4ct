export type LayoutGroupGeometry={x:number;y:number;width:number;height:number;fontScale:number};
export type LayoutGroupMember={id:string;type:string;x:number;y:number;width:number;height:number;fontSize?:number;groupId?:string;groupRole?:'container'|'content';groupLayout?:LayoutGroupGeometry};

function bounds(layers:LayoutGroupMember[]){const left=Math.min(...layers.map(l=>l.x)),top=Math.min(...layers.map(l=>l.y)),right=Math.max(...layers.map(l=>l.x+l.width)),bottom=Math.max(...layers.map(l=>l.y+l.height));return {x:left,y:top,width:Math.max(1,right-left),height:Math.max(1,bottom-top)};}

/** Creates persistent local coordinates. If a shape is selected, it becomes the group's container. */
export function createLayoutGroup<T extends LayoutGroupMember>(layers:T[],ids:string[],groupId:string):T[]{
 const selected=layers.filter(layer=>ids.includes(layer.id));
 if(selected.length<2)return layers;
 const container=selected.find(layer=>layer.groupRole==='container'||layer.type==='shape'||layer.type==='rect'||layer.type==='image'||(layer.type==='cta'&&!(layer as any).text?.trim()&&typeof (layer as any).background==='string'&&(layer as any).background!=='transparent'));
 const frame=container?{x:container.x,y:container.y,width:Math.max(1,container.width),height:Math.max(1,container.height)}:bounds(selected);
 return layers.map(layer=>{
  if(!ids.includes(layer.id))return layer;
  return {...layer,groupId,groupRole:container?(layer.id===container.id?'container':'content'): 'content',groupLayout:{
   x:(layer.x-frame.x)/frame.width,y:(layer.y-frame.y)/frame.height,
   width:layer.width/frame.width,height:layer.height/frame.height,
   fontScale:layer.fontSize?layer.fontSize/Math.sqrt(frame.width*frame.height):1,
  }};
 });
}

/** Rebuilds child geometry from the resized container, preserving authored proportions. */
export function applyLayoutGroupFrame<T extends LayoutGroupMember>(layers:T[],groupId:string,frame:{x:number;y:number;width:number;height:number}):T[]{
 const members=layers.filter(layer=>layer.groupId===groupId&&layer.groupLayout);
 const container=members.find(layer=>layer.type==='shape'||layer.type==='rect'||layer.type==='image');
 if(!container)return layers;
 const sx=frame.width/Math.max(1,container.width),sy=frame.height/Math.max(1,container.height),fontScale=Math.sqrt(sx*sy);
 return layers.map(layer=>{
  if(layer.groupId!==groupId||!layer.groupLayout)return layer;
  const local=layer.groupLayout;
  return {...layer,x:frame.x+local.x*frame.width,y:frame.y+local.y*frame.height,width:local.width*frame.width,height:local.height*frame.height,...(typeof layer.fontSize==='number'?{fontSize:Math.max(8,layer.fontSize*fontScale)}:{})};
 });
}
