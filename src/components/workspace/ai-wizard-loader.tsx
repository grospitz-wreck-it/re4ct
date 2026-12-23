'use client';

import {useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import dynamic from 'next/dynamic';
import {MagicWand,Sparkle} from '@phosphor-icons/react';

const AiWizard=dynamic(
  ()=>import('@/components/workspace/ai-wizard').then(module=>module.AiWizard),
  {ssr:false}
);

export function AiWizardLoader({canImportWiki=false}:{canImportWiki?:boolean}){
  const pathname=usePathname();
  const [loaded,setLoaded]=useState(false);
  const [wizardPosition,setWizardPosition]=useState<'mini'|'normal'>('normal');
  const [wizardSnapBack,setWizardSnapBack]=useState(false);
  const wizardPointer=useRef<{x:number;y:number;dragged:boolean;startWidth:number}|null>(null);
  const suppressWizardClick=useRef(false);

  function handleWizardPointerDown(event:React.PointerEvent<HTMLButtonElement>){
    if(event.button!==0&&event.pointerType==='mouse')return;
    const button=event.currentTarget;
    wizardPointer.current={x:event.clientX,y:event.clientY,dragged:false,startWidth:button.getBoundingClientRect().width};
    suppressWizardClick.current=false;
    button.style.transition='none';
    button.setPointerCapture(event.pointerId);
  }

  function handleWizardPointerMove(event:React.PointerEvent<HTMLButtonElement>){
    const start=wizardPointer.current;
    if(!start)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(Math.abs(dx)>7||Math.abs(dy)>12)start.dragged=true;
    if(!start.dragged||Math.abs(dx)<Math.abs(dy))return;
    const pull=Math.max(-42,Math.min(112,-dx));
    const resistance=pull>0?pull*.86:pull*.72;
    event.currentTarget.style.width=Math.max(48,start.startWidth+resistance)+'px';
    event.currentTarget.style.transform=pull>0?'translateX(-1px) scaleX(1.015)':'translateX(0) scaleX(.985)';
  }

  function finishWizardPointer(event?:React.PointerEvent<HTMLButtonElement>){
    const start=wizardPointer.current;
    wizardPointer.current=null;
    if(start?.dragged){
      suppressWizardClick.current=true;
      if(event){event.preventDefault();event.stopPropagation();}
      const delta=(event?.clientX??start.x)-start.x;
      if(delta>42||(delta< -88&&wizardPosition==='normal')){
        setWizardPosition('mini');
        setWizardSnapBack(true);
        window.setTimeout(()=>setWizardSnapBack(false),720);
      }else if(delta< -42){
        setWizardPosition('normal');
        setWizardSnapBack(false);
      }
    }
    if(event){
      event.currentTarget.style.transition='';
      event.currentTarget.style.width='';
      event.currentTarget.style.transform='';
    }
  }

  function handleWizardPointerUp(event:React.PointerEvent<HTMLButtonElement>){
    finishWizardPointer(event);
  }

  function handleLauncherClick(){
    if(suppressWizardClick.current){
      suppressWizardClick.current=false;
      return;
    }
    setLoaded(true);
  }

  if(pathname.includes('/workspace/studio'))return null;
  if(loaded)return <AiWizard canImportWiki={canImportWiki} initialOpen showLauncher={false}/>;

  return <button type="button" onClick={handleLauncherClick}
    onPointerDown={handleWizardPointerDown} onPointerMove={handleWizardPointerMove}
    onPointerUp={handleWizardPointerUp} onPointerCancel={()=>finishWizardPointer()}
    aria-label="re4ct Wizard öffnen; nach rechts schieben zum Einklappen"
    title="Ziehen oder antippen"
    style={{width:wizardPosition==='normal'?150:64,animation:wizardSnapBack?'wizard-rubberband 720ms ease-out':''}}
    className="fixed bottom-[calc(22px+env(safe-area-inset-bottom))] right-0 z-[60] inline-flex h-[70px] items-center justify-start gap-2.5 overflow-hidden rounded-l-[22px] rounded-r-none border border-r-0 border-white/60 bg-[#171717] py-2.5 pl-2.5 pr-3 text-sm font-black text-white shadow-[0_12px_35px_rgba(20,16,10,.24)] transition-[width,transform,background-color] duration-300 [transition-timing-function:cubic-bezier(.2,.85,.25,1)] hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]">
    <span className="relative grid size-[45px] shrink-0 place-items-center rounded-[14px] bg-[#ffe500] text-[#171717] transition-transform duration-500 [transition-timing-function:cubic-bezier(.18,1.55,.38,1)]"
      style={{transform:wizardPosition==='normal'?'rotate(-15deg) scale(1.08)':'rotate(0deg)'}}>
      <MagicWand size={26} weight="fill" className="animate-[wizard-wand_2.8s_ease-in-out_infinite] motion-reduce:animate-none"/>
      <Sparkle size={15} weight="fill" className="absolute -right-1.5 -top-1.5 text-[#ff2e93] animate-[wizard-spark_1.8s_ease-in-out_infinite] motion-reduce:animate-none"/>
    </span>
    {wizardPosition==='normal'&&<span className="whitespace-nowrap">Wizard</span>}
    <style jsx>{`@keyframes wizard-rubberband{0%{transform:translateX(0) scaleX(1)}18%{transform:translateX(3px) scaleX(.9)}38%{transform:translateX(-2px) scaleX(1.055)}58%{transform:translateX(1px) scaleX(.975)}76%{transform:translateX(-.5px) scaleX(1.018)}100%{transform:translateX(0) scaleX(1)}}@keyframes wizard-wand{0%,82%,100%{transform:rotate(0) scale(1)}88%{transform:rotate(-13deg) scale(1.08)}94%{transform:rotate(7deg) scale(1.02)}}@keyframes wizard-spark{0%,100%{opacity:.35;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(35deg)}}`}</style>
  </button>;
}
