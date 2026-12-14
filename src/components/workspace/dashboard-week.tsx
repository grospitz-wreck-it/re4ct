'use client';

import {useMemo,useRef,useState} from 'react';
import {Link} from '@/i18n/navigation';
import {ArrowLeft,ArrowRight,CalendarBlank,ArrowUpRight,FacebookLogo,InstagramLogo} from '@phosphor-icons/react';

type Planned={id:string;title:string;scheduled_at:string;status:'scheduled'|'publishing'|'published'|'failed';targets:{social_account:{account_type:string}|null}[]};
const pad=(n:number)=>String(n).padStart(2,'0');
const dayKey=(d:Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const monday=(d:Date)=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x;};
const dotColor=(status:Planned['status'])=>status==='published'?'bg-[#08bd83]':status==='publishing'?'bg-[#ffe500]':status==='failed'?'bg-[#f04452]':'bg-[#ff1687]';
const monthNames=['JAN','FEB','MÄR','APR','MAI','JUN','JUL','AUG','SEP','OKT','NOV','DEZ'];

export function DashboardWeek({items}:{items:Planned[]}){
 const [weekOffset,setWeekOffset]=useState(0);
 const [active,setActive]=useState<string|null>(null);
 const pointer=useRef<{x:number;y:number;id:number}|null>(null);
 const today=new Date();
 const start=useMemo(()=>{const d=monday(today);d.setDate(d.getDate()+weekOffset*7);return d;},[weekOffset]);
 const days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d;});
 // ISO weeks are visually assigned to the month containing Thursday.
 const monthAnchor=new Date(start);monthAnchor.setDate(start.getDate()+3);
 const monthNumber=pad(monthAnchor.getMonth()+1);
 const monthLabel=monthNames[monthAnchor.getMonth()];
 const list=(d:Date)=>items.filter(p=>dayKey(new Date(p.scheduled_at))===dayKey(d)).sort((a,b)=>a.scheduled_at.localeCompare(b.scheduled_at));
 const selected=days.find(d=>dayKey(d)===active);
 const selectedDate=selected||days.find(d=>dayKey(d)===dayKey(today))||days[0];
 function shiftWeek(delta:number){setWeekOffset(v=>v+delta);setActive(null);}
 function pointerDown(e:React.PointerEvent<HTMLElement>){if(e.pointerType==='mouse')return;pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};}
 function pointerUp(e:React.PointerEvent<HTMLElement>){const p=pointer.current;if(!p||p.id!==e.pointerId)return;pointer.current=null;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.25)shiftWeek(dx<0?1:-1);}
 return <section className="relative isolate overflow-hidden rounded-[30px] bg-[#101114] p-4 text-white shadow-[0_18px_45px_rgba(16,17,20,.16)] sm:rounded-[34px] sm:p-6"
   onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={()=>{pointer.current=null;}}>
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
   <div className="absolute -right-14 -top-28 h-[270px] w-[270px] rounded-full bg-[#ffe500] opacity-95 blur-[1px]"/>
   <div className="absolute -bottom-36 -right-10 h-[230px] w-[75%] -rotate-[13deg] rounded-[50%] bg-gradient-to-r from-[#b90062] via-[#f00078] to-[#ff1687]"/>
   <div className="absolute -left-20 bottom-[-190px] h-[250px] w-[65%] rounded-full bg-[#17191d]"/>
  </div>
  <div className="relative flex items-start justify-between gap-3">
   <div className="min-w-0 pt-1">
    <p className="text-[11px] font-black tracking-[.2em] text-[#ffe500] sm:text-xs">DEINE WOCHE</p>
    <h2 className="mt-1 text-[25px] font-black leading-none tracking-[-.055em] sm:text-[30px]">Redaktionsplan</h2>
   </div>
   <div className="relative flex shrink-0 items-center gap-2">
    <div className="pointer-events-none absolute -right-1 -top-9 select-none text-[104px] font-black leading-none tracking-[-.11em] text-white/[.10] sm:-top-12 sm:text-[142px]">{monthNumber}</div>
    <span className="relative mt-3 text-[19px] font-black italic tracking-[-.04em] text-white/75 sm:mt-4 sm:text-[23px]">{monthLabel}</span>
    <Link href="/workspace/planner" aria-label="Gesamten Kalender öffnen" className="relative ml-1 grid size-12 place-items-center rounded-[17px] bg-white text-[#171717] shadow-lg transition hover:scale-105 sm:size-[58px] sm:rounded-[20px]"><CalendarBlank size={25} weight="bold"/></Link>
   </div>
  </div>
  <div className="relative mt-5 grid grid-cols-7 gap-1.5 sm:mt-7 sm:gap-2" aria-label="Woche – horizontal wischen zum Wechseln">
   {days.map((d,i)=>{const posts=list(d),k=dayKey(d),isActive=active===k,isToday=k===dayKey(today);return <button key={k} type="button" onClick={()=>setActive(isActive?null:k)} aria-pressed={isActive} aria-label={d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})+', '+posts.length+' Beiträge'} className={'relative flex min-w-0 min-h-[112px] flex-col items-center rounded-[19px] px-0.5 py-3 text-center transition-all duration-200 sm:min-h-[132px] sm:rounded-[22px] sm:py-4 '+(isActive||(!active&&isToday)?'bg-[#ffe500] text-[#101114] shadow-[0_8px_24px_rgba(255,229,0,.2)]':'bg-white/[.105] text-white/80 hover:bg-white/[.16]')}>
    <span className="text-[10px] font-black uppercase tracking-wide opacity-75 sm:text-xs">{['MO','DI','MI','DO','FR','SA','SO'][i]}</span>
    <span className="mt-2 text-[25px] font-black leading-none tracking-[-.05em] sm:mt-3 sm:text-[30px]">{d.getDate()}</span>
    <span className="mt-auto flex min-h-3 items-center justify-center gap-1 pt-3">{posts.slice(0,3).map(p=><i key={p.id} title={p.status==='published'?'Veröffentlicht':p.status==='publishing'?'Wird veröffentlicht':p.status==='failed'?'Fehler':'Geplant'} className={'size-2 rounded-full '+dotColor(p.status)+(isActive||(!active&&isToday)?' ring-1 ring-black/10':'')}/>)}</span>
   </button>;})}
  </div>
  <div className="relative mt-4 flex items-center justify-between border-t border-white/20 pt-3">
   <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold text-white/80 sm:gap-x-5 sm:text-xs">
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#ff1687]"/>Geplant</span>
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#08bd83]"/>Veröffentlicht</span>
    <span className="hidden items-center gap-1.5 min-[390px]:inline-flex"><i className="size-2.5 rounded-full bg-[#ffe500]"/>In Veröffentlichung</span>
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#f04452]"/>Fehler</span>
   </div>
   <div className="ml-2 flex shrink-0 items-center gap-1">
    <button type="button" onClick={()=>shiftWeek(-1)} aria-label="Vorherige Woche" className="grid size-8 place-items-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/20"><ArrowLeft size={15}/></button>
    <button type="button" onClick={()=>shiftWeek(1)} aria-label="Nächste Woche" className="grid size-8 place-items-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/20"><ArrowRight size={15}/></button>
   </div>
  </div>
  {selected&&<div className="relative mt-3 rounded-2xl border border-white/10 bg-white/[.08] p-3 backdrop-blur-sm">
   <div className="mb-2 flex items-center justify-between"><p className="text-xs font-black">{selected.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</p><span className="text-[10px] font-bold text-white/45">{list(selected).length} Beiträge</span></div>
   {list(selected).length?list(selected).map(p=><Link key={p.id} href={'/workspace/studio?id='+p.id} className="flex items-center gap-3 border-t border-white/10 py-2.5 first:border-0"><span className="w-11 text-xs font-black tabular-nums">{new Date(p.scheduled_at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}</span><span className="flex items-center gap-1 text-white/55">{(p.targets||[]).map((t,i)=>t.social_account?.account_type==='instagram_professional'?<InstagramLogo key={i} size={14}/>:<FacebookLogo key={i} size={14}/>)}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold">{p.title}</span><span className={'size-2 shrink-0 rounded-full '+dotColor(p.status)}/><ArrowUpRight size={13}/></Link>):<p className="py-2 text-xs text-white/50">Noch keine Inhalte für diesen Tag geplant.</p>}
  </div>}
  <p className="relative mt-2 text-center text-[9px] font-semibold tracking-wide text-white/35 sm:hidden">Wischen, um die Woche zu wechseln</p>
 </section>;
}
