'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {CalendarBlank,House,List,ShareNetwork,Sparkle,X,BookOpen} from '@phosphor-icons/react';
const items=[{label:'Overview',href:'/workspace',Icon:House},{label:'Content Studio',href:'/workspace/studio',Icon:Sparkle},{label:'Planner',href:'/workspace/planner',Icon:CalendarBlank},{label:'Brandbook',href:'/workspace/brandbook',Icon:BookOpen},{label:'Social Accounts',href:'/workspace?open_social=1',Icon:ShareNetwork}];
export function WorkspaceMobileNav({workspaceName}:{workspaceName:string}){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};},[]);
 return <div ref={root} className="relative flex w-full min-w-0 items-center justify-between gap-3 lg:hidden">
  <Link href="/workspace" aria-label="re4ct Workspace" className="flex min-w-0 items-center"><Image src="/brand/react-logo.webp" alt="re4ct" width={180} height={58} priority className="h-[44px] w-auto object-contain"/></Link>
  <div className="flex min-w-0 items-center gap-3"><span className="max-w-[116px] truncate text-[11px] font-bold tracking-[.04em] text-black/40">{workspaceName}</span><button type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?'Navigation schließen':'Navigation öffnen'} aria-expanded={open} className={'grid size-[52px] shrink-0 place-items-center rounded-[17px] transition '+(open?'bg-[#171717] text-white':'bg-[#f3f1ec] text-[#171717] hover:bg-[#ebe8e1]')}>{open?<X size={25} weight="bold"/>:<List size={27} weight="bold"/>}</button></div>
  {open&&<><button type="button" aria-label="Menü schließen" onClick={()=>setOpen(false)} className="fixed inset-0 z-40 cursor-default bg-black/15 backdrop-blur-[2px]"/><nav className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(300px,calc(100vw-28px))] overflow-hidden rounded-[24px] border border-black/[.07] bg-[#fffefa] p-2.5 shadow-[0_24px_70px_rgba(20,16,10,.2)]"><div className="px-3 pb-3 pt-2"><p className="text-[9px] font-black tracking-[.2em] text-[#e9167b]">YOUR CREATIVE HQ</p><p className="mt-1 truncate text-sm font-black">{workspaceName}</p></div>{items.map(({label,href,Icon})=><Link key={href} href={href} onClick={()=>setOpen(false)} className="flex h-12 items-center gap-3 rounded-2xl px-3 text-xs font-bold text-black/70 transition hover:bg-[#f5f2ec] hover:text-black"><span className="grid size-8 place-items-center rounded-xl bg-[#fff0f7] text-[#e9167b]"><Icon size={17}/></span>{label}</Link>)}</nav></>}
 </div>;
}
