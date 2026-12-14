'use client';

import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {CalendarBlank,House,List,ShareNetwork,Sparkle,X} from '@phosphor-icons/react';

const items=[
 {label:'Overview',href:'/workspace',Icon:House},
 {label:'Content Studio',href:'/workspace/studio',Icon:Sparkle},
 {label:'Planner',href:'/workspace/planner',Icon:CalendarBlank},
 {label:'Social Accounts',href:'/workspace?open_social=1',Icon:ShareNetwork}
];

export function WorkspaceMobileNav({workspaceName}:{workspaceName:string}){
 const [open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[]);
 return <div ref={root} className="relative flex min-w-0 items-center gap-2 lg:hidden">
  <Link href="/workspace" aria-label="re4ct Workspace" className="flex min-w-0 items-center gap-2">
   <Image src="/brand/react-logo.webp" alt="re4ct" width={142} height={46} priority className="h-9 w-auto object-contain"/>
   <span className="hidden max-w-[92px] truncate rounded-full border border-black/[.07] bg-white/70 px-2.5 py-1 text-[9px] font-bold text-black/45 min-[390px]:inline">{workspaceName}</span>
  </Link>
  <button type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?'Navigation schließen':'Navigation öffnen'} aria-expanded={open} className={'grid size-10 shrink-0 place-items-center rounded-full border transition '+(open?'border-[#171717] bg-[#171717] text-white':'border-black/10 bg-white text-[#171717] shadow-sm')}>
   {open?<X size={18}/>:<List size={19}/>}
  </button>
  {open&&<><button type="button" aria-label="Menü schließen" onClick={()=>setOpen(false)} className="fixed inset-0 z-40 cursor-default bg-black/10 backdrop-blur-[1px]"/><nav className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(290px,calc(100vw-24px))] overflow-hidden rounded-[24px] border border-black/[.08] bg-[#fffefa] p-2.5 shadow-[0_20px_60px_rgba(20,16,10,.18)]">
   <div className="px-3 pb-2 pt-2"><p className="text-[9px] font-black tracking-[.18em] text-[#e9167b]">RE4CT WORKSPACE</p><p className="mt-1 truncate text-sm font-black">{workspaceName}</p></div>
   {items.map(({label,href,Icon})=><Link key={href} href={href} onClick={()=>setOpen(false)} className="flex h-12 items-center gap-3 rounded-2xl px-3 text-xs font-bold text-black/70 transition hover:bg-[#f5f2ec] hover:text-black"><span className="grid size-8 place-items-center rounded-xl bg-[#f3f1ec] text-[#e9167b]"><Icon size={17}/></span>{label}</Link>)}
  </nav></>}
 </div>;
}
