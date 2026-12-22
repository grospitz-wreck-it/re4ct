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

/** Pointer/touch gesture engine. Frames update only the preview DOM; document state commits once per completed gesture. */
export function useImageComposerGestures<T extends ComposerMedia>({active,media,setMedia,checkpoint}:Props<T>){
 const pointers=useRef<Map<number,Point>>(new Map());
 const gesture=useRef<Gesture|null>(null);
 const frame=useRef<number|null>(null);
 const originMedia=useRef<T[]|null>(null);
 const previewMedia=useRef<T|null>(null);
 const changed=useRef(false);

 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);

 function writePreview(next:T){
  previewMedia.current=next;
  const image=document.querySelector<HTMLElement>('[data-composer-image]');
  if(image)image.style.transform=`translate(${next.x}px, ${next.y}px) scale(${next.scale}) rotate(${next.rotation}deg)`;
 }
 function pointerDown(event:React.PointerEvent<HTMLDivElement>){
  const current=previewMedia.current||media[active];
  if(!current)return;
  event.preventDefault();
  if(!originMedia.current)originMedia.current=media.map((item,index)=>index===active?{...current}:{...item});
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
   const g=gesture.current;
   if(!g)return;
   const points=[...pointers.current.values()],base=previewMedia.current||media[active];
   if(!base)return;
   let next:T|undefined;
   if(points.length===1&&g.mode==='drag'){
    const point=points[0];
    if(Math.hypot(point.x-g.startX,point.y-g.startY)>2){
     next={...base,x:g.originX+(point.x-g.startX),y:g.originY+(point.y-g.startY)};
    }
   }else if(points.length>=2){
    const dx=points[1].x-points[0].x,dy=points[1].y-points[0].y,distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
    if(g.mode!=='transform'){gesture.current={...g,mode:'transform',distance,angle,scale:base.scale,rotation:base.rotation};return;}
    next={...base,scale:Math.min(3,Math.max(.5,g.scale*(distance/Math.max(1,g.distance)))),rotation:g.rotation+angle-g.angle};
   }
   if(next){changed.current=true;writePreview(next);}
  });
 }
 function pointerUp(event:React.PointerEvent<HTMLDivElement>){
  if(!pointers.current.has(event.pointerId))return;
  pointers.current.delete(event.pointerId);
  if(pointers.current.size===0){
   if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}
   if(changed.current&&previewMedia.current){
    checkpoint();
    const committed=previewMedia.current;
    setMedia(old=>old.map((item,index)=>index===active?committed:item));
   }
   gesture.current=null;originMedia.current=null;previewMedia.current=null;changed.current=false;
  }else{
   const point=[...pointers.current.values()][0],latest=previewMedia.current||media[active];
   if(latest){gesture.current={mode:'drag',startX:point.x,startY:point.y,originX:latest.x,originY:latest.y,distance:0,angle:0,scale:latest.scale,rotation:latest.rotation};}
  }
 }
 return {pointerDown,pointerMove,pointerUp};
}
