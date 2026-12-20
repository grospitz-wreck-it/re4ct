'use client';

import {useMemo,useState} from 'react';
import {
  CalendarBlank,ChartLineUp,ArrowUpRight,InstagramLogo,FacebookLogo,LinkedinLogo,
  UsersThree,Info,TrendUp,ShareNetwork,WarningCircle
} from '@phosphor-icons/react';
import {Link} from '@/i18n/navigation';

type Snapshot={social_account_id:string;snapshot_date:string;followers_count:number|null;sync_status:'ok'|'missing_scope'|'error';sync_error:string|null};
type Account={id:string;provider:string;account_type:string;name:string;username:string|null;is_enabled:boolean;snapshots:Snapshot[]};
type Post={id:string;publishedAt:string;account:{id:string;account_type:string;provider?:string;name:string;username:string|null};piece:{id:string;title:string|null;caption:string|null;content_type:string}};
type PlatformMeta={label:string;Icon:typeof InstagramLogo;accent:string;connect:string};
const brand={pink:'#ff2e93',yellow:'#ffe500',ink:'#171717',paper:'#fffefa',purple:'#a855f7',teal:'#19bdb0'};
const knownPlatforms:Record<string,PlatformMeta>={
  instagram_professional:{label:'Instagram',Icon:InstagramLogo,accent:'#e9167b',connect:'/api/social/meta/connect'},
  facebook_page:{label:'Facebook',Icon:FacebookLogo,accent:'#1877f2',connect:'/api/social/meta/connect'},
  linkedin_member:{label:'LinkedIn',Icon:LinkedinLogo,accent:'#0a66c2',connect:'/api/social/linkedin/connect'}
};
const fallbackColors=['#ff2e93','#ffe500','#171717','#a855f7','#19bdb0','#1877f2','#f97316','#8b5cf6'];
function platform(type:string,provider?:string):PlatformMeta{
  const known=knownPlatforms[type];if(known)return known;
  const raw=type||provider||'social';
  const label=raw.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  let hash=0;for(let i=0;i<raw.length;i++)hash=(hash*31+raw.charCodeAt(i))>>>0;
  return {label,Icon:ShareNetwork,accent:fallbackColors[hash%fallbackColors.length],connect:'/workspace/social-accounts'};
}
function number(value:number|null|undefined,locale='de'){return new Intl.NumberFormat(locale==='en'?'en-US':'de-DE').format(typeof value==='number'&&Number.isFinite(value)?value:0);}
function date(value:string,options:Intl.DateTimeFormatOptions={day:'2-digit',month:'short'},locale='de'){return new Intl.DateTimeFormat(locale==='en'?'en-US':'de-DE',options).format(new Date(value+'T12:00:00'));}
function BrandMark(){return <svg aria-hidden="true" viewBox="0 0 58 34" className="h-7 w-12" fill="none"><path d="M17 2h24L25 32H1L17 2Z" fill={brand.pink}/><path d="M37 2h20L41 32H21L37 2Z" fill={brand.yellow}/></svg>;}
function PanelHeading({eyebrow,title,subtitle,icon:Icon,accent=brand.pink}:{eyebrow:string;title:string;subtitle:string;icon:typeof ChartLineUp;accent?:string}){
  return <div className="mb-4 flex items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{background:accent+'18',color:accent}}><Icon size={21} weight="bold"/></span><div className="min-w-0"><p className="text-[9px] font-black uppercase tracking-[.2em]" style={{color:accent}}>{eyebrow}</p><h2 className="mt-0.5 text-lg font-black tracking-[-.045em]">{title}</h2><p className="mt-0.5 text-[11px] text-black/45">{subtitle}</p></div></div><BrandMark/></div>;
}
function FollowerChart({accounts,cutoff,now,locale='de'}:{accounts:Account[];cutoff:string;now:number;locale?:string}){
  const series=accounts.map(a=>({account:a,meta:platform(a.account_type,a.provider),points:a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null&&s.snapshot_date>=cutoff)}));
  const values=series.flatMap(s=>s.points.map(p=>p.followers_count as number));
  const max=Math.max(10,...values),spread=max;
  const start=new Date(cutoff+'T00:00:00').getTime(),end=now,span=Math.max(1,end-start);
  const x=(d:string)=>42+(new Date(d+'T12:00:00').getTime()-start)/span*570;
  const y=(v:number)=>174-(v/spread)*142;
  return <div>
    <div className="relative overflow-hidden rounded-xl bg-[#faf8f3] px-2 pt-3">
      <svg viewBox="0 0 640 218" role="img" aria-label={locale==="en"?"Follower growth by connected channel":"Follower-Entwicklung je verbundenem Kanal"} className="h-[220px] w-full">
        {[0,1,2,3].map(i=>{const val=max*(1-i/3);return <g key={i}><line x1="42" x2="612" y1={28+i*48} y2={28+i*48} stroke="#dedbd3" strokeWidth="1" strokeDasharray="3 4"/><text x="34" y={32+i*48} textAnchor="end" fontSize="10" fill="#96928a">{number(Math.round(val),locale)}</text></g>;})}
        {series.map(s=>{const pts=s.points.length?s.points.map(p=>[x(p.snapshot_date),y(p.followers_count||0)] as [number,number]):[[42,174],[612,174]];const points=pts.map(p=>p.join(',')).join(' ');const last=pts[pts.length-1];return <g key={s.account.id}><polyline points={points} fill="none" stroke={s.meta.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx={last[0]} cy={last[1]} r="5" fill={s.meta.accent} stroke="#fffefa" strokeWidth="2.5"/></g>;})}
        <text x="42" y="204" fontSize="10" fill="#96928a">{date(cutoff,undefined,locale)}</text><text x="612" y="204" textAnchor="end" fontSize="10" fill="#96928a" >{locale==='en'?'Today':'Heute'}</text>
      </svg>
      {values.length<2&&<span className="absolute right-4 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold text-black/45 shadow-sm" >{locale==='en'?'History starts with the first measurement':'Verlauf startet mit der ersten Messung'}</span>}
    </div>
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{series.map(s=>{const Icon=s.meta.Icon;const last=s.points[s.points.length-1]?.followers_count||0;return <span key={s.account.id} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-black/65"><Icon size={15} weight="fill" style={{color:s.meta.accent}}/>{s.meta.label}<b className="text-black">{number(last,locale)}</b></span>;})}</div>
  </div>;
}
function CommunityMix({accounts,locale='de'}:{accounts:Account[];locale?:string}){
  const rows=accounts.map(a=>({...a,meta:platform(a.account_type,a.provider),count:a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null).slice(-1)[0]?.followers_count||0}));
  const total=rows.reduce((n,a)=>n+a.count,0);
  let offset=0;
  const stops=rows.map(a=>{const from=offset;offset+=total?a.count/total*100:0;return a.meta.accent+' '+from+'% '+offset+'%';}).join(', ');
  return <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
    <div className="relative size-40 shrink-0 rounded-full shadow-[0_8px_24px_rgba(0,0,0,.07)]" style={{background:total?'conic-gradient('+stops+')':'conic-gradient(#e9e6df 0% 100%)'}}><div className="absolute inset-[17px] flex flex-col items-center justify-center rounded-full border border-black/[.04] bg-[#fffefa]"><b className="text-2xl font-black tracking-tight">{number(total,locale)}</b><span className="text-[10px] font-semibold text-black/45">{locale==='en'?'Followers':'Follower'}</span><span className="mt-1 rounded-full bg-[#ffe500] px-2 py-0.5 text-[8px] font-black">COMMUNITY</span></div></div>
    <div className="w-full space-y-2.5">{rows.map(a=>{const Icon=a.meta.Icon;return <div key={a.id} className="flex items-center gap-2 border-b border-black/[.06] pb-2"><span className="grid size-7 shrink-0 place-items-center rounded-lg" style={{background:a.meta.accent+'16',color:a.meta.accent}}><Icon size={16} weight="fill"/></span><span className="min-w-0 flex-1 truncate text-xs font-bold">{a.meta.label}</span><span className="text-xs tabular-nums text-black/55">{number(a.count,locale)}</span><b className="w-12 text-right text-xs">{total?(a.count/total*100).toLocaleString(locale==='en'?'en-US':'de-DE',{maximumFractionDigits:1}):'0'}%</b></div>;})}</div>
  </div>;
}
function PublicationBars({accounts,posts,cutoff,now,locale='de'}:{accounts:Account[];posts:Post[];cutoff:string;now:number;locale?:string}){
  const end=now,start=new Date(cutoff+'T00:00:00').getTime(),span=Math.max(1,end-start),count=6;
  const buckets=Array.from({length:count},(_,i)=>{const from=start+span*i/count,to=start+span*(i+1)/count;return {label:new Intl.DateTimeFormat(locale==='en'?'en-US':'de-DE',{day:'2-digit',month:'short'}).format(new Date(from)),from,to,values:accounts.map(a=>({id:a.id,label:platform(a.account_type,a.provider).label,color:platform(a.account_type,a.provider).accent,count:posts.filter(p=>p.account?.id===a.id&&new Date(p.publishedAt).getTime()>=from&&new Date(p.publishedAt).getTime()<to).length}))};});
  const max=Math.max(1,...buckets.flatMap(b=>b.values.map(v=>v.count)));
  const totals=accounts.map(a=>({account:a,count:posts.filter(p=>p.account?.id===a.id).length}));
  return <div>
    <div className="rounded-xl bg-[#faf8f3] px-3 pt-3">
      <div className="flex h-40 items-end justify-around gap-2 border-b border-black/10 px-2">{buckets.map((b,i)=><div key={i} className="flex h-full flex-1 items-end justify-center gap-1">{b.values.map(v=><div key={v.id} title={v.label+': '+v.count} className="w-3 max-w-[24%] rounded-t-md opacity-95" style={{height:Math.max(3,v.count/max*100)+'%',background:v.color}}/>)}</div>)}</div>
      <div className="flex justify-around gap-2 py-2">{buckets.map((b,i)=><span key={i} className="flex-1 text-center text-[9px] font-semibold text-black/45">{b.label}</span>)}</div>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">{totals.map(({account,count})=>{const meta=platform(account.account_type,account.provider),Icon=meta.Icon;return <span key={account.id} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-black/65"><Icon size={15} weight="fill" style={{color:meta.accent}}/>{meta.label}<b className="text-black">{number(count,locale)}</b></span>;})}<span className="ml-auto rounded-full bg-[#ffe500] px-2.5 py-1 text-[9px] font-black">GESAMT {number(posts.length,locale)}</span></div>
  </div>;
}
function TopPosts({posts,locale='de'}:{posts:Post[];locale?:string}){
  return <div className="flex min-h-[205px] flex-col">
    {posts.length?posts.slice(0,3).map((post,i)=>{const meta=platform(post.account?.account_type||'',post.account?.provider),Icon=meta.Icon;return <div key={post.id} className="flex items-center gap-3 border-b border-black/[.06] py-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#ffe500] text-xs font-black">{i+1}</span><span className="grid size-10 shrink-0 place-items-center rounded-lg" style={{background:meta.accent+'18',color:meta.accent}}><Icon size={21} weight="fill"/></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{post.piece?.title||post.piece?.caption?.slice(0,75)||(locale==='en'?'Untitled post':(locale==='en'?'Untitled post':'Unbenannter Beitrag'))}</p><p className="mt-1 text-[10px] text-black/45">{meta.label} · {date(post.publishedAt,{day:'2-digit',month:'short'})}</p></div><span className="rounded-full bg-[#f4f1eb] px-2 py-1 text-[9px] font-bold text-black/40" >{locale==='en'?'Insights pending':'Insights offen'}</span></div>;})
    :<div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-[#faf8f3] px-4 py-6 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-[#ffe500] text-black shadow-[4px_4px_0_#ff2e93]"><TrendUp size={23} weight="bold"/></span><p className="mt-3 text-xs font-black" >{locale==='en'?'No top posts yet':'Noch keine Top-Beiträge'}</p><p className="mt-1 max-w-xs text-[10px] leading-4 text-black/45">{locale==='en'?'Your strongest content will appear here once posts are published and insights become available.':'Sobald Beiträge veröffentlicht und Insights verfügbar sind, erscheinen hier deine stärksten Inhalte.'}</p></div>}
  </div>;
}
export function PerformanceOverview({accounts,posts,loadError,linkedinCommunityConnected,now,locale='de'}:{accounts:Account[];posts:Post[];loadError:boolean;linkedinCommunityConnected:boolean;now:number;locale?:string}){
  const en=locale==='en',t=(de:string,eng:string)=>en?eng:de;
  const [range,setRange]=useState('30'),[accountFilter,setAccountFilter]=useState('all');
  const cutoff=useMemo(()=>{const d=new Date(now);d.setDate(d.getDate()-Number(range));return d.toISOString().slice(0,10);},[range,now]);
  const selectedAccounts=accounts.filter(a=>accountFilter==='all'||a.id===accountFilter);
  const selectedIds=new Set(selectedAccounts.map(a=>a.id));
  const filteredPosts=posts.filter(p=>new Date(p.publishedAt)>=new Date(cutoff)&&selectedIds.has(p.account?.id));
  const rows=selectedAccounts.map(a=>{const valid=a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null),inRange=valid.filter(s=>s.snapshot_date>=cutoff),latest=valid[valid.length-1]||null,first=inRange[0]||null,last=inRange[inRange.length-1]||null,delta=first&&last&&first.snapshot_date!==last.snapshot_date?(last.followers_count||0)-(first.followers_count||0):0;return {...a,meta:platform(a.account_type,a.provider),latest,delta};});
  const followerTotal=rows.reduce((n,a)=>n+(a.latest?.followers_count||0),0),growth=rows.reduce((n,a)=>n+a.delta,0);
  const kpis=[
    {label:t('Follower','Followers'),value:number(followerTotal,locale),note:t('Community gesamt','Total community'),color:brand.pink,Icon:UsersThree,change:(growth>0?'+':'')+number(growth,locale)},
    {label:t('Reichweite','Reach'),value:'0',note:t('Noch keine Insights','No insights yet'),color:brand.yellow,Icon:ChartLineUp,change:'0 %'},
    {label:t('Interaktionen','Interactions'),value:'0',note:t('Noch keine Insights','No insights yet'),color:brand.purple,Icon:Info,change:'0 %'},
    {label:t('Beiträge','Posts'),value:number(filteredPosts.length,locale),note:t('veröffentlicht','published'),color:brand.teal,Icon:ShareNetwork,change:number(filteredPosts.length)+' gesamt'}
  ];
  const topPosts=filteredPosts.slice().sort((a,b)=>new Date(b.publishedAt).getTime()-new Date(a.publishedAt).getTime());
  return <main className="relative min-h-[calc(100vh-76px)] overflow-hidden px-4 pb-14 pt-6 text-[#171717] sm:px-7 lg:px-9">
    <div className="pointer-events-none absolute right-0 top-[420px] -z-0 h-72 w-40 rounded-l-[80px] bg-[#ffe500]/80 blur-[1px]"/>
    <div className="pointer-events-none absolute bottom-0 left-0 -z-0 h-36 w-1/3 -skew-y-6 bg-[#ff2e93]"/>
    <div className="relative z-10 mx-auto max-w-[1500px]">
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-[#ffe500] text-[#171717] shadow-[5px_5px_0_#ff2e93]"><ChartLineUp size={25} weight="bold"/></span><div><h1 className="text-[2rem] font-black leading-none tracking-[-.065em] sm:text-4xl">Performance<span className="text-[#ff2e93]">!</span></h1><p className="mt-1 text-[10px] font-bold uppercase tracking-[.16em] text-black/35">{t('Deine Social-Performance auf einen Blick','Your social performance at a glance')}</p></div></div>
        <div className="flex flex-wrap items-center gap-2">
                  <label className="flex h-10 items-center gap-2 rounded-full border border-black/10 bg-[#fffefa] px-3 text-xs font-bold shadow-sm"><CalendarBlank size={16}/><span className="sr-only" >{t('Zeitraum','Date range')}</span><select value={range} onChange={e=>setRange(e.target.value)} className="bg-transparent outline-none"><option value="7">Letzte 7 Tage</option><option value="30">Letzte 30 Tage</option><option value="90">Letzte 90 Tage</option><option value="365">Letzte 12 Monate</option></select></label>
          <label className="flex h-10 items-center gap-2 rounded-full border border-black/10 bg-[#fffefa] px-3 text-xs font-bold shadow-sm"><ShareNetwork size={16}/><span className="sr-only" >{t('Kanal','Channel')}</span><select value={accountFilter} onChange={e=>setAccountFilter(e.target.value)} className="max-w-40 bg-transparent outline-none"><option value="all">{locale==='en'?'All channels':'Alle Kanäle'}</option>{accounts.map(a=><option key={a.id} value={a.id}>{platform(a.account_type,a.provider).label} · {a.name}</option>)}</select></label>
        </div>
      </div>
      {loadError&&<div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-[#ffe500] bg-[#fffbea] p-3 text-[10px] font-semibold text-black/65"><WarningCircle size={16} className="shrink-0 text-[#9d1558]"/>Einige Datenquellen antworten gerade nicht. Fehlende Werte werden vorerst mit 0 angezeigt.</div>}
      <section aria-label="Performance-Kennzahlen" className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((k,i)=><article key={k.label} className="comic-card group relative overflow-hidden rounded-2xl border-2 border-[#171717] bg-[#fffefa] px-3.5 py-3.5 shadow-[5px_5px_0_#171717] transition-transform hover:-translate-y-0.5 sm:px-4"><span className="absolute inset-y-0 left-0 w-1.5" style={{background:k.color}}/><span className="absolute -bottom-5 -right-2 h-16 w-10 -skew-x-[28deg] opacity-20" style={{background:k.color}}/><div className="relative flex items-center justify-between gap-2"><div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.12em] text-black/45"><k.Icon size={17} weight="fill" style={{color:k.color}}/>{k.label}</div><span className="rounded-full bg-[#e6f8ed] px-2 py-1 text-[9px] font-black text-[#159447]">{i===0?(growth>=0?'+':'')+number(growth):k.change}</span></div><div className="relative mt-2 text-[2rem] font-black leading-none tracking-[-.06em] tabular-nums">{k.value}</div><p className="relative mt-1.5 text-[9px] font-semibold text-black/40">{k.note}</p></article>)}
      </section>
      <div className="mb-4 grid gap-4 lg:grid-cols-12">
        <section className="comic-card rounded-2xl border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 lg:col-span-8">
          <PanelHeading eyebrow="Community" title={locale==='en'?'Community growth':'Community-Wachstum'} subtitle={locale==='en'?'Follower growth during the selected period':'Entwicklung deiner Follower im gewählten Zeitraum'} icon={UsersThree}/>
          <FollowerChart accounts={selectedAccounts} cutoff={cutoff} now={now} locale={locale}/>
        </section>
        <section className="comic-card rounded-2xl border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 lg:col-span-4">
          <PanelHeading eyebrow="Verteilung" title="Community-Mix" subtitle="Follower nach Plattform" icon={ShareNetwork} accent={brand.purple}/>
          <CommunityMix accounts={selectedAccounts} locale={locale}/>
        </section>
      </div>
      <div className="mb-4 grid gap-4 lg:grid-cols-12">
        <section className="comic-card rounded-2xl border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 lg:col-span-7">
          <PanelHeading eyebrow="Publishing" title={locale==='en'?'Published posts':'Veröffentlichungen'} subtitle={locale==='en'?'Posts per channel during the selected period':'Anzahl der Beiträge je Kanal im Zeitraum'} icon={CalendarBlank} accent={brand.teal}/>
          <PublicationBars accounts={selectedAccounts} posts={filteredPosts} cutoff={cutoff} now={now} locale={locale}/>
        </section>
        <section className="comic-card rounded-2xl border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5 lg:col-span-5">
          <PanelHeading eyebrow="Content Intelligence" title={locale==='en'?'Top posts':'Top-Beiträge'} subtitle={locale==='en'?'Best-performing posts':'Beiträge mit der besten Performance'} icon={TrendUp} accent={brand.pink}/>
          <TopPosts posts={topPosts} locale={locale}/>
          <div className="mt-3 flex items-start gap-2 rounded-lg border-l-4 border-[#ffe500] bg-[#faf8f3] p-3"><Info size={15} className="mt-0.5 shrink-0 text-[#9d1558]"/><p className="text-[10px] leading-4 text-black/55" >{t('Reichweite und Interaktionen werden mit den Insights der Plattformen ergänzt. Bis dahin stehen diese Kennzahlen auf 0.','Reach and interactions will be supplemented with platform insights. Until then, these metrics remain at 0.')}</p></div>
        </section>
      </div>
      <section className="comic-card overflow-hidden rounded-2xl border-2 border-[#171717] bg-[#fffefa] shadow-[5px_5px_0_#171717]">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-black/[.07] p-4 sm:px-5"><div><p className="text-[9px] font-black uppercase tracking-[.2em] text-[#e9167b]">Content Intelligence</p><h2 className="mt-1 flex items-center gap-2 text-lg font-black tracking-[-.04em]"><ShareNetwork size={20} weight="fill" className="text-[#a855f7]"/>{t('Letzte Beiträge','Latest posts')}</h2><p className="mt-0.5 text-[11px] text-black/45" >{t('Aktuelle Veröffentlichungen und ihre Performance','Recent posts and their performance')}</p></div><span className="rounded-full bg-[#ffe500] px-3 py-1.5 text-[10px] font-black">{number(filteredPosts.length,locale)} {t('Beiträge','posts')}</span></div>
        {filteredPosts.length?<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-[#faf8f3] text-[9px] font-black uppercase tracking-[.12em] text-black/45"><tr><th className="px-5 py-3">{locale==='en'?'Post':'Beitrag'}</th><th className="px-4 py-3">{locale==='en'?'Platform':'Plattform'}</th><th className="px-4 py-3">{locale==='en'?'Date':'Datum'}</th><th className="px-4 py-3 text-right">{locale==='en'?'Reach':'Reichweite'}</th><th className="px-4 py-3 text-right">{locale==='en'?'Interactions':'Interaktionen'}</th><th className="px-4 py-3 text-right">{locale==='en'?'Engagement':'Engagement'}</th></tr></thead><tbody className="divide-y divide-black/[.06]">{filteredPosts.slice().sort((a,b)=>new Date(b.publishedAt).getTime()-new Date(a.publishedAt).getTime()).map(post=>{const meta=platform(post.account?.account_type||'',post.account?.provider),Icon=meta.Icon;return <tr key={post.id} className="transition-colors hover:bg-[#fff9fc]"><td className="max-w-[360px] px-5 py-3"><p className="truncate text-xs font-bold">{post.piece?.title||post.piece?.caption?.slice(0,100)||(locale==='en'?'Untitled post':'Unbenannter Beitrag')}</p><p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-black/35">{post.piece?.content_type==='video_post'?'Video':(locale==='en'?'Post':'Beitrag')}</p></td><td className="px-4 py-3"><span className="inline-flex items-center gap-2 text-xs font-semibold"><span className="grid size-7 place-items-center rounded-lg" style={{background:meta.accent+'16',color:meta.accent}}><Icon size={16} weight="fill"/></span>{meta.label}</span></td><td className="whitespace-nowrap px-4 py-3 text-xs text-black/55">{date(post.publishedAt,{day:'2-digit',month:'short',year:'numeric'},locale)}</td><td className="px-4 py-3 text-right text-xs font-bold tabular-nums">0</td><td className="px-4 py-3 text-right text-xs font-bold tabular-nums">0</td><td className="px-4 py-3 text-right"><span className="inline-flex items-center gap-2 text-xs font-bold tabular-nums">0 %<i className="h-1.5 w-12 overflow-hidden rounded-full bg-black/10"><i className="block h-full w-0 rounded-full bg-[#ff2e93]"/></i></span></td></tr>;})}</tbody></table></div>:<div className="flex flex-col items-center px-6 py-10 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-[#ffe500] text-black shadow-[4px_4px_0_#ff2e93]"><ChartLineUp size={23} weight="bold"/></span><h3 className="mt-3 text-sm font-black">{locale==='en'?'No published posts yet':'Noch keine veröffentlichten Beiträge'}</h3><p className="mx-auto mt-1 max-w-sm text-[11px] leading-5 text-black/45">{locale==='en'?'Posts you publish through re4ct will appear here.':'Sobald du über re4ct veröffentlichst, erscheinen deine Beiträge hier.'}</p><Link href="/workspace/studio" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#ff2e93] px-4 py-2 text-[11px] font-black text-white shadow-[3px_3px_0_#ffe500]">{locale==='en'?'Create post':'Beitrag erstellen'} <ArrowUpRight size={14}/></Link></div>}
      </section>
      <p className="mt-4 flex items-center gap-2 text-[10px] leading-5 text-black/40"><WarningCircle size={13}/> {locale==='en'?'Follower counts come directly from platform APIs. Missing insights are shown as 0; historical trends start with the first successful measurement. Each platform has its own icon and brand color.':'Followerstände stammen direkt aus Plattform-APIs. Fehlende Insights werden als 0 dargestellt; historische Verläufe beginnen mit der ersten erfolgreichen Messung. Jede Plattform erhält ihr eigenes Icon und ihre Markenfarbe.'}</p>
    </div>
  </main>;
}
