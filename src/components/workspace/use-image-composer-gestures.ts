'use client';
import {useEffect,useRef} from 'react';

type ComposerMedia={x:number;y:number;scale:number;rotation:number};
type Point={x:number;y:number};
type Gesture={mode:'drag'|'transform';startX:number;startY:number;originX:number;originY:number;distance:number;angle:number;scale:number;rotation:number};
type Props<T extends ComposerMedia>={
 active:number;
 media:T[];
 setMedia:React.Dispatch<React.SetStateAction<T[]>>;
 checkpoint:()=>void;
};

/** Pointer/touch gesture engine shared by every image surface in Content Studio. */
export function useImageComposerGestures<T extends ComposerMedia>({active,media,setMedia,checkpoint}:Props<T>){
 const pointers=useRef<Map<number,Point>>(new Map());
 const gesture=useRef<Gesture|null>(null);
 const frame=useRef<number|null>(null);
 const originMedia=useRef<T[]|null>(null);
 const checkpointed=useRef(false);

 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);

 function pointerDown(event:React.PointerEvent<HTMLDivElement>){
  const current=media[active];
  if(!current)return;
  event.preventDefault();
  if(!checkpointed.current){checkpoint();checkpointed.current=true;originMedia.current=media.map(item=>({...item}));}
  event.currentTarget.setPointerCapture(event.pointerId);
  pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const points=[...pointers.current.values()];
  if(points.length===1)gesture.current={mode:'drag',startX:event.clientX,startY:event.clientY,originX:current.x,originY:current.y,distance:0,angle:0,scale:current.scale,rotation:current.rotation};
  else if(points.length===2){
   const dx=points[1].x-points[0].x,dy=points[1].y-points[0].y;
   gesture.current={mode:'transform',startX:0,startY:0,originX:current.x,originY:current.y,distance:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI,scale:current.scale,rotation:current.rotation};
  }
 }
 function pointerMove(event:React.PointerEvent<HTMLDivElement>){
  if(!pointers.current.has(event.pointerId)||!gesture.current)return;
  event.preventDefault();
  pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(frame.current!==null)return;
  frame.current=requestAnimationFrame(()=>{
   frame.current=null;
   const g=gesture.current,base=originMedia.current;
   if(!g||!base)return;
   const points=[...pointers.current.values()],origin=base[active];
   if(!origin)return;
   if(points.length===1&&g.mode==='drag'){
    setMedia(old=>old.map((item,index)=>index===active?{...item,x:g.originX+(points[0].x-g.startX),y:g.originY+(points[0].y-g.startY)}:item));
   }else if(points.length>=2){
    const dx=points[1].x-points[0].x,dy=points[1].y-points[0].y,distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
    if(g.mode!=='transform'){gesture.current={...g,mode:'transform',distance,angle,scale:origin.scale,rotation:origin.rotation};return;}
    setMedia(old=>old.map((item,index)=>index===active?{...item,scale:Math.min(3,Math.max(.5,g.scale*(distance/Math.max(1,g.distance)))),rotation:g.rotation+angle-g.angle}:item));
   }
  });
 }
 function pointerUp(event:React.PointerEvent<HTMLDivElement>){
  pointers.current.delete(event.pointerId);
  if(pointers.current.size===0){
   if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}
   gesture.current=null;checkpointed.current=false;originMedia.current=null;
  }else{
   const point=[...pointers.current.values()][0],latest=media[active];
   if(latest){gesture.current={mode:'drag',startX:point.x,startY:point.y,originX:latest.x,originY:latest.y,distance:0,angle:0,scale:latest.scale,rotation:latest.rotation};originMedia.current=media.map(item=>({...item}));}
  }
 }
 return {pointerDown,pointerMove,pointerUp};
}
