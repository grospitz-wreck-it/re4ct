import {Link} from '@/i18n/navigation';
import {ChartLineUp,ChatCircleDots,ArrowUpRight,UsersThree,CheckCircle} from '@phosphor-icons/react/dist/ssr';

function ModuleCard({children,className=''}:{children:React.ReactNode;className?:string}){
 return <section className={'comic-card flex min-h-[260px] flex-col rounded-[26px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 '+className}>{children}</section>;
}
export function PerformanceQuickModule({locale,followers,accounts,publishedPosts}:{locale:string;followers:number|null;accounts:number;publishedPosts:number|null}){
 const en=locale==='en';
 return <ModuleCard>
  <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ffe500]"><ChartLineUp size={21} weight="bold"/></span><div><p className="text-[9px] font-black uppercase tracking-[.18em] text-[#e9167b]">QUICK INSIGHT</p><h2 className="text-lg font-black tracking-[-.045em]">{en?'Performance':'Performance'}</h2></div></div><Link href="/workspace/performance" aria-label={en?'Open performance':'Performance öffnen'} className="grid size-8 place-items-center rounded-full bg-black/[.05] transition hover:bg-[#ffe500]"><ArrowUpRight size={16}/></Link></div>
  <div className="mt-6 grid grid-cols-2 gap-3">
   <div className="rounded-2xl bg-[#f7f5f0] p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-black/40">{en?'Followers':'Follower'}</p><p className="mt-1 text-[27px] font-black leading-none tracking-[-.06em] tabular-nums">{followers===null?'—':new Intl.NumberFormat(en?'en-US':'de-DE',{notation:'compact',maximumFractionDigits:1}).format(followers)}</p><p className="mt-1 text-[9px] font-semibold text-black/40">{en?'Latest available snapshot':'Letzter verfügbarer Stand'}</p></div>
   <div className="rounded-2xl bg-[#f7f5f0] p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-black/40">{en?'Published':'Veröffentlicht'}</p><p className="mt-1 text-[27px] font-black leading-none tracking-[-.06em] tabular-nums">{publishedPosts===null?'—':publishedPosts}</p><p className="mt-1 text-[9px] font-semibold text-black/40">{en?'Posts in workspace':'Beiträge im Workspace'}</p></div>
  </div>
  <div className="mt-auto flex items-center justify-between border-t border-black/[.07] pt-4"><span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-black/45"><UsersThree size={14}/>{accounts} {en?'connected accounts':'verbundene Konten'}</span><Link href="/workspace/performance" className="text-[10px] font-black text-[#e9167b]">{en?'Details':'Details'} <ArrowUpRight className="inline" size={12}/></Link></div>
 </ModuleCard>;
}
export function CommentsQuickModule({locale,unread,open}:{locale:string;unread:number|null;open:number|null}){
 const en=locale==='en';
 return <ModuleCard>
  <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ff2e93] text-white"><ChatCircleDots size={21} weight="bold"/></span><div><p className="text-[9px] font-black uppercase tracking-[.18em] text-[#e9167b]">COMMUNITY</p><h2 className="text-lg font-black tracking-[-.045em]">{en?'Comments':'Kommentare'}</h2></div></div><Link href="/workspace/comments" aria-label={en?'Open comments':'Kommentare öffnen'} className="grid size-8 place-items-center rounded-full bg-black/[.05] transition hover:bg-[#ffe500]"><ArrowUpRight size={16}/></Link></div>
  <div className="mt-6 space-y-3">
   <div className="flex items-center justify-between rounded-2xl bg-[#fff0f7] px-4 py-3"><span className="text-[11px] font-bold text-[#9f1457]">{en?'Unread':'Ungelesen'}</span><strong className="text-2xl font-black tabular-nums text-[#9f1457]">{unread===null?'—':unread}</strong></div>
   <div className="flex items-center justify-between rounded-2xl bg-[#fff8d8] px-4 py-3"><span className="inline-flex items-center gap-2 text-[11px] font-bold text-[#7d6500]"><CheckCircle size={15}/>{en?'Open':'Offen'}</span><strong className="text-2xl font-black tabular-nums text-[#7d6500]">{open===null?'—':open}</strong></div>
  </div>
  <div className="mt-auto flex items-center justify-between border-t border-black/[.07] pt-4"><span className="text-[10px] font-semibold text-black/45">{en?'Inbox overview':'Inbox-Überblick'}</span><Link href="/workspace/comments" className="text-[10px] font-black text-[#e9167b]">{en?'Open inbox':'Inbox öffnen'} <ArrowUpRight className="inline" size={12}/></Link></div>
 </ModuleCard>;
}
