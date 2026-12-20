'use client';

import {useMemo,useRef,useState} from 'react';
import {Link} from '@/i18n/navigation';
import {ArrowLeft,ArrowRight,CalendarBlank,ArrowUpRight,FacebookLogo,InstagramLogo} from '@phosphor-icons/react';

type Planned={id:string;title:string;scheduled_at:string;status:'scheduled'|'publishing'|'published'|'failed';targets:{social_account:{account_type:string}|null}[]};
const pad=(n:number)=>String(n).padStart(2,'0');
const dayKey=(d:Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const monday=(d:Date)=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x;};
const dotColor=(status:Planned['status'])=>status==='published'?'bg-[#08bd83]':status==='publishing'?'bg-[#ffe500]':status==='failed'?'bg-[#f04452]':'bg-[#ff1687]';
const monthNamesDE=['JAN','FEB','MÄR','APR','MAI','JUN','JUL','AUG','SEP','OKT','NOV','DEZ'];
const monthNamesEN=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const weekdaysDE=['MO','DI','MI','DO','FR','SA','SO'];
const weekdaysEN=['MO','TU','WE','TH','FR','SA','SU'];

export function DashboardWeek({items,language='de'}:{items:Planned[];language?:'de'|'en'}){
 const en=language==='en',dateLocale=en?'en-US':'de-DE';
 const t=(de:string,eng:string)=>en?eng:de;
 const [weekOffset,setWeekOffset]=useState(0);
 const [active,setActive]=useState<string|null>(null);
 const [slide,setSlide]=useState<'prev'|'next'|null>(null);
 const pointer=useRef<{x:number;y:number;id:number}|null>(null);
 const suppressClick=useRef(false);
 const today=new Date();
 const base=monday(today);
 const weekStart=(offset:number)=>{const d=new Date(base);d.setDate(d.getDate()+offset*7);return d;};
 const weeks=useMemo(()=>[-1,0,1].map(offset=>{const d=weekStart(weekOffset+offset);return Array.from({length:7},(_,i)=>{const day=new Date(d);day.setDate(d.getDate()+i);return day;});}),[weekOffset]);
 const monthAnchor=weekStart(weekOffset);monthAnchor.setDate(monthAnchor.getDate()+3);
 const monthNumber=pad(monthAnchor.getMonth()+1);
 const monthLabel=(en?monthNamesEN:monthNamesDE)[monthAnchor.getMonth()];
 const list=(d:Date)=>items.filter(p=>dayKey(new Date(p.scheduled_at))===dayKey(d)).sort((a,b)=>a.scheduled_at.localeCompare(b.scheduled_at));
 const selected=weeks[1].find(d=>dayKey(d)===active);
 function finishSlide(){if(!slide)return;setWeekOffset(v=>v+(slide==='next'?1:-1));setActive(null);setSlide(null);}
 function shiftWeek(direction:'prev'|'next'){if(slide)return;setSlide(direction);}
 function pointerDown(e:React.PointerEvent<HTMLDivElement>){if(e.pointerType==='mouse')return;pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);}
 function pointerUp(e:React.PointerEvent<HTMLDivElement>){const p=pointer.current;if(!p||p.id!==e.pointerId)return;pointer.current=null;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25){suppressClick.current=true;shiftWeek(dx<0?'next':'prev');window.setTimeout(()=>{suppressClick.current=false;},450);}}
 function chooseDay(key:string){if(suppressClick.current||slide)return;setActive(active===key?null:key);}
 return <section className="comic-card relative isolate overflow-hidden rounded-[30px] border-2 border-[#171717] bg-[#101114] p-4 text-white shadow-[5px_5px_0_#171717] sm:rounded-[34px] sm:p-6">
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
   <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 520" preserveAspectRatio="none">
    <path d="M360 520C415 445 460 415 520 405C585 394 645 414 700 455V520Z" fill="#f00078"/>
    <path d="M0 430C90 390 170 395 245 430C285 450 320 485 345 520H0Z" fill="#191a1e"/>
   </svg>
  </div>
  <div className="relative flex min-h-[112px] items-start justify-between gap-2 sm:min-h-[132px]">
   <div className="relative z-10 min-w-0 pt-1">
    <p className="text-[11px] font-black tracking-[.2em] text-[#ffe500] sm:text-xs" >{t('DEINE WOCHE','YOUR WEEK')}</p>
    <h2 className="mt-1 text-[25px] font-black leading-none tracking-[-.055em] sm:text-[30px]" >{t('Redaktionsplan','Editorial calendar')}</h2>
   </div>
   <span aria-hidden="true" className="pointer-events-none absolute left-[49%] top-[-39px] z-0 select-none text-[174px] font-black leading-[.9] tracking-[-.12em] text-white/[.14] [mask-image:linear-gradient(to_bottom,#000_0%,#000_54%,transparent_100%)] sm:left-[50%] sm:top-[-52px] sm:text-[218px]">{monthNumber}</span>
   <div className="relative z-10 flex h-[76px] shrink-0 items-center gap-2 sm:h-[96px]">
    <span className="relative mt-4 text-[20px] font-black italic tracking-[-.05em] text-white/85 sm:mt-6 sm:text-[25px]">{monthLabel}</span>
    <Link href="/workspace/planner" aria-label={t("Gesamten Kalender öffnen","Open full calendar")} className="relative ml-1 grid size-12 place-items-center rounded-[17px] bg-white text-[#171717] shadow-lg transition hover:scale-105 sm:size-[58px] sm:rounded-[20px]"><CalendarBlank size={25} weight="bold"/></Link>
   </div>
  </div>
  <div className="relative mt-3 overflow-hidden sm:mt-4" aria-label="Woche – horizontal wischen zum Wechseln" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={()=>{pointer.current=null;}}>
   <div className="flex w-[300%] touch-pan-y" style={{transform:slide==='next'?'translateX(-66.6667%)':slide==='prev'?'translateX(0%)':'translateX(-33.3333%)',transition:slide?'transform 280ms cubic-bezier(.22,.75,.25,1)':'none'}} onTransitionEnd={finishSlide}>
    {weeks.map((week,weekIndex)=><div key={weekIndex} className="grid w-1/3 shrink-0 grid-cols-7 gap-1.5 px-0 sm:gap-2">
     {week.map((d,i)=>{const posts=list(d),k=dayKey(d),isActive=active===k,isToday=k===dayKey(today);return <button key={k} type="button" onClick={()=>chooseDay(k)} aria-pressed={isActive} aria-label={d.toLocaleDateString(dateLocale,{weekday:'long',day:'numeric',month:'long'})+', '+posts.length+(en?' posts':' Beiträge')} className={'relative flex min-w-0 min-h-[112px] flex-col items-center rounded-[19px] px-0.5 py-3 text-center transition-colors duration-200 sm:min-h-[132px] sm:rounded-[22px] sm:py-4 '+(isActive||(!active&&isToday)?'bg-[#ffe500] text-[#101114] shadow-[0_8px_24px_rgba(255,229,0,.2)]':'bg-white/[.105] text-white/80 hover:bg-white/[.16]')}>
      <span className="text-[10px] font-black uppercase tracking-wide opacity-75 sm:text-xs">{(en?weekdaysEN:weekdaysDE)[i]}</span>
      <span className="mt-2 text-[25px] font-black leading-none tracking-[-.05em] sm:mt-3 sm:text-[30px]">{d.getDate()}</span>
      <span className="mt-auto flex min-h-3 items-center justify-center gap-1 pt-3">{posts.slice(0,3).map(p=><i key={p.id} title={p.status==='published'?t('Veröffentlicht','Published'):p.status==='publishing'?t('Wird veröffentlicht','Publishing'):p.status==='failed'?t('Fehler','Failed'):t('Geplant','Scheduled')} className={'size-2 rounded-full '+dotColor(p.status)}/>)}</span>
     </button>;})}
    </div>)}
   </div>
  </div>
  <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-3">
   <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold text-white/85 sm:gap-x-5 sm:text-xs">
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#ff1687]"/ >{t('Geplant','Scheduled')}</span>
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#08bd83]"/ >{t('Veröffentlicht','Published')}</span>
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#ffe500]"/ >{t('In Veröffentlichung','Publishing')}</span>
    <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#f04452]"/ >{t('Fehler','Failed')}</span>
   </div>
   <div className="ml-auto flex shrink-0 items-center gap-1">
    <button type="button" onClick={()=>shiftWeek('prev')} aria-label={t("Vorherige Woche","Previous week")} className="grid size-8 place-items-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"><ArrowLeft size={15}/></button>
    <button type="button" onClick={()=>shiftWeek('next')} aria-label={t("Nächste Woche","Next week")} className="grid size-8 place-items-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"><ArrowRight size={15}/></button>
   </div>
  </div>
  {selected&&<div className="relative mt-3 rounded-2xl border border-white/10 bg-white/[.08] p-3 backdrop-blur-sm">
   <div className="mb-2 flex items-center justify-between"><p className="text-xs font-black">{selected.toLocaleDateString(dateLocale,{weekday:'long',day:'numeric',month:'long'})}</p><span className="text-[10px] font-bold text-white/45">{list(selected).length} {en?'posts':'Beiträge'}</span></div>
   {list(selected).length?list(selected).map(p=><Link key={p.id} href={'/workspace/studio?id='+p.id} className="flex items-center gap-3 border-t border-white/10 py-2.5 first:border-0"><span className="w-11 text-xs font-black tabular-nums">{new Date(p.scheduled_at).toLocaleTimeString(dateLocale,{hour:'2-digit',minute:'2-digit'})}</span><span className="flex items-center gap-1 text-white/55">{(p.targets||[]).map((t,i)=>t.social_account?.account_type==='instagram_professional'?<InstagramLogo key={i} size={14}/>:<FacebookLogo key={i} size={14}/>)}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold">{p.title}</span><span className={'size-2 shrink-0 rounded-full '+dotColor(p.status)}/><ArrowUpRight size={13}/></Link>):<p className="py-2 text-xs text-white/50">{t('Noch keine Inhalte für diesen Tag geplant.','No content scheduled for this day yet.')}</p>}
  </div>}
  <p className="relative mt-2 text-center text-[9px] font-semibold tracking-wide text-white/35 sm:hidden">{t('Wischen, um die Woche zu wechseln','Swipe to change week')}</p>
 </section>;
}
