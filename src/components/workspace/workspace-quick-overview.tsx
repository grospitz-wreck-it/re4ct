import {Link} from '@/i18n/navigation';
import {useTranslations} from 'next-intl';
import {ChartLineUp,ChatCircleDots,ArrowUpRight,UsersThree,CheckCircle} from '@phosphor-icons/react/dist/ssr';

function ModuleCard({children,className=''}:{children:React.ReactNode;className?:string}){
 return <section className={'comic-card flex min-h-[260px] flex-col rounded-[26px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 '+className}>{children}</section>;
}
export function PerformanceQuickModule({locale,followers,accounts,publishedPosts}:{locale:string;followers:number|null;accounts:number;publishedPosts:number|null}){
 const t=useTranslations('workspaceOverview');
 return <ModuleCard>
  <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ffe500]"><ChartLineUp size={21} weight="bold"/></span><div><p className="text-[9px] font-black uppercase tracking-[.18em] text-[#e9167b]">{t('performanceEyebrow')}</p><h2 className="text-lg font-black tracking-[-.045em]">{t('performanceTitle')}</h2></div></div><Link href="/workspace/performance" aria-label={t('openPerformance')} className="grid size-8 place-items-center rounded-full bg-black/[.05] transition hover:bg-[#ffe500]"><ArrowUpRight size={16}/></Link></div>
  <div className="mt-6 grid grid-cols-2 gap-3">
   <div className="rounded-2xl bg-[#f7f5f0] p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-black/40">{t('followers')}</p><p className="mt-1 text-[27px] font-black leading-none tracking-[-.06em] tabular-nums">{followers===null?'—':new Intl.NumberFormat(locale==='en'?'en-US':'de-DE',{notation:'compact',maximumFractionDigits:1}).format(followers)}</p><p className="mt-1 text-[9px] font-semibold text-black/40">{t('latestSnapshot')}</p></div>
   <div className="rounded-2xl bg-[#f7f5f0] p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-black/40">{t('published')}</p><p className="mt-1 text-[27px] font-black leading-none tracking-[-.06em] tabular-nums">{publishedPosts===null?'—':publishedPosts}</p><p className="mt-1 text-[9px] font-semibold text-black/40">{t('postsInWorkspace')}</p></div>
  </div>
  <div className="mt-auto flex items-center justify-between border-t border-black/[.07] pt-4"><span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-black/45"><UsersThree size={14}/>{accounts} {t('connectedAccounts')}</span><Link href="/workspace/performance" className="text-[10px] font-black text-[#e9167b]">{t('details')} <ArrowUpRight className="inline" size={12}/></Link></div>
 </ModuleCard>;
}
export function CommentsQuickModule({locale,unread,open}:{locale:string;unread:number|null;open:number|null}){
 const t=useTranslations('workspaceOverview');
 return <ModuleCard>
  <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ff2e93] text-white"><ChatCircleDots size={21} weight="bold"/></span><div><p className="text-[9px] font-black uppercase tracking-[.18em] text-[#e9167b]">{t('commentsEyebrow')}</p><h2 className="text-lg font-black tracking-[-.045em]">{t('commentsTitle')}</h2></div></div><Link href="/workspace/comments" aria-label={t('openComments')} className="grid size-8 place-items-center rounded-full bg-black/[.05] transition hover:bg-[#ffe500]"><ArrowUpRight size={16}/></Link></div>
  <div className="mt-6 space-y-3">
   <div className="flex items-center justify-between rounded-2xl bg-[#fff0f7] px-4 py-3"><span className="text-[11px] font-bold text-[#9f1457]">{t('unread')}</span><strong className="text-2xl font-black tabular-nums text-[#9f1457]">{unread===null?'—':unread}</strong></div>
   <div className="flex items-center justify-between rounded-2xl bg-[#fff8d8] px-4 py-3"><span className="inline-flex items-center gap-2 text-[11px] font-bold text-[#7d6500]"><CheckCircle size={15}/>{t('open')}</span><strong className="text-2xl font-black tabular-nums text-[#7d6500]">{open===null?'—':open}</strong></div>
  </div>
  <div className="mt-auto flex items-center justify-between border-t border-black/[.07] pt-4"><span className="text-[10px] font-semibold text-black/45">{t('inboxOverview')}</span><Link href="/workspace/comments" className="text-[10px] font-black text-[#e9167b]">{t('openInbox')} <ArrowUpRight className="inline" size={12}/></Link></div>
 </ModuleCard>;
}
