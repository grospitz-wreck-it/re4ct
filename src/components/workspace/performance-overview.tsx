'use client';
import {useMemo,useState} from 'react';
import {CalendarBlank,ChartLineUp,ArrowUpRight,InstagramLogo,FacebookLogo,LinkedinLogo,UsersThree,Info,TrendUp,ShareNetwork,WarningCircle,Lightning,Layers} from '@phosphor-icons/react';
import {Link} from '@/i18n/navigation';

type Snapshot={social_account_id:string;snapshot_date:string;followers_count:number|null;sync_status:'ok'|'missing_scope'|'error';sync_error:string|null};
type Account={id:string;provider:string;account_type:string;name:string;username:string|null;is_enabled:boolean;snapshots:Snapshot[]};
type Post={id:string;publishedAt:string;account:{id:string;account_type:string;provider?:string;name:string;username:string|null};piece:{id:string;title:string|null;caption:string|null;content_type:string}};
type PlatformMeta={label:string;Icon:typeof InstagramLogo;accent:string;connect:string};
const palette={pink:'#ff2e93',yellow:'#ffe500',ink:'#171717',paper:'#fffefa',purple:'#a855f7',teal:'#19bdb0'};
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
function number(value:number|null|undefined){return typeof value==='number'?new Intl.NumberFormat('de-DE').format(value):'—';}
function date(value:string,options:Intl.DateTimeFormatOptions={day:'2-digit',month:'short'}){return new Intl.DateTimeFormat('de-DE',options).format(new Date(value+'T12:00:00'));}
function BrandMark(){return <svg aria-hidden="true" viewBox="0 0 58 34" className="h-7 w-12" fill="none"><path d="M17 2h24L25 32H1L17 2Z" fill={palette.pink}/><path d="M37 2h20L41 32H21L37 2Z" fill={palette.yellow}/></svg>;}
function EmptyState({children}:{children:string}){return <div className="flex min-h-32 items-center justify-center rounded-xl bg-[#f7f5f0] px-5 text-center text-xs text-black/45">{children}</div>;}
function FollowerChart({accounts,cutoff}:{accounts:Account[];cutoff:string}){
 const series=accounts.map(a=>({account:a,meta:platform(a.account_type,a.provider),points:a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null&&s.snapshot_date>=cutoff)})).filter(s=>s.points.length);
 const values=series.flatMap(s=>s.points.map(p=>p.followers_count as number));
 if(!series.length||values.length<2)return <EmptyState>Der Follower-Verlauf erscheint, sobald mindestens zwei erfolgreiche Messungen vorliegen.</EmptyState>;
 const min=Math.min(...values),max=Math.max(...values),spread=Math.max(1,max-min),start=new Date(cutoff+'T00:00:00').getTime(),end=Date.now(),span=Math.max(1,end-start);
 const x=(d:string)=>42+(new Date(d+'T12:00:00').getTime()-start)/span*570;
 const y=(v:number)=>174-(v-min)/spread*142;
 return <div className="w-full">
  <svg viewBox="0 0 640 218" role="img" aria-label="Follower-Entwicklung je verbundenem Kanal" className="h-[210px] w-full overflow-visible">
   {[0,1,2,3].map(i=><g key={i}><line x1="42" x2="612" y1={28+i*48} y2={28+i*48} stroke="#e9e6df" strokeWidth="1"/><text x="34" y={32+i*48} textAnchor="end" fontSize="10" fill="#96928a">{number(Math.round(max-(max-min)*i/3))}</text></g>)}
   {series.map(s=>{const points=s.points.map(p=>String(x(p.snapshot_date))+','+String(y(p.followers_count as number))).join(' ');return <g key={s.account.id}><polyline points={points} fill="none" stroke={s.meta.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{s.points.length===1&&<circle cx={x(s.points[0].snapshot_date)} cy={y(s.points[0].followers_count as number)} r="4" fill={s.meta.accent}/>}</g>})}
   <text x="42" y="204" fontSize="10" fill="#96928a">{date(cutoff)}</text><text x="612" y="204" textAnchor="end" fontSize="10" fill="#96928a">Heute</text>
  </svg>
  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2">{series.map(s=><span key={s.account.id} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-black/65"><i className="size-2.5 rounded-full" style={{background:s.meta.accent}}/>{s.meta.label} <b className="text-black">{number(s.points[s.points.length-1].followers_count)}</b></span>)}</div>
 </div>;
}
function CommunityMix({accounts}:{accounts:Account[]}){
 const rows=accounts.map(a=>({...a,meta:platform(a.account_type,a.provider),count:(a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null).slice(-1)[0]?.followers_count)||0})).filter(a=>a.count>0);
 const total=rows.reduce((n,a)=>n+a.count,0);
 if(!total)return <EmptyState>Der Community-Mix wird angezeigt, sobald Followerstände verfügbar sind.</EmptyState>;
 let offset=0;const stops=rows.map(a=>{const from=offset;offset+=a.count/total*100;return a.meta.accent+' '+from+'% '+offset+'%';}).join(', ');
 return <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
  <div className="relative size-40 shrink-0 rounded-full" style={{background:'conic-gradient('+stops+')'}}><div className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full bg-[#fffefa]"><b className="text-2xl font-black tracking-tight">{number(total)}</b><span className="text-[10px] text-black/45">Follower</span></div></div>
  <div className="w-full space-y-3">{rows.map(a=><div key={a.id} className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{background:a.meta.accent}}/><span className="min-w-0 flex-1 truncate text-xs font-semibold">{a.meta.label}</span><span className="text-xs tabular-nums text-black/55">{number(a.count)}</span><b className="w-12 text-right text-xs">{(a.count/total*100).toLocaleString('de-DE',{maximumFractionDigits:1})}%</b></div>)}</div>
 </div>;
}
function PublicationBars({accounts,posts,cutoff}:{accounts:Account[];posts:Post[];cutoff:string}){
 const end=Date.now(),start=new Date(cutoff+'T00:00:00').getTime(),span=Math.max(1,end-start),count=6;
 const buckets=Array.from({length:count},(_,i)=>{const from=start+span*i/count,to=start+span*(i+1)/count;return {label:new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'short'}).format(new Date(from)),from,to,values:accounts.map(a=>({id:a.id,label:platform(a.account_type,a.provider).label,color:platform(a.account_type,a.provider).accent,count:posts.filter(p=>p.account?.id===a.id&&new Date(p.publishedAt).getTime()>=from&&new Date(p.publishedAt).getTime()<to).length}))};});
 const max=Math.max(1,...buckets.flatMap(b=>b.values.map(v=>v.count)));
 if(!posts.length)return <EmptyState>In diesem Zeitraum wurden noch keine Beiträge veröffentlicht.</EmptyState>;
 return <div><div className="flex h-40 items-end justify-around gap-2 border-b border-black/10 px-2">{buckets.map((b,i)=><div key={i} className="flex h-full flex-1 items-end justify-center gap-1">{b.values.map(v=><div key={v.id} title={v.label+': '+v.count} className="w-3 max-w-[22%] rounded-t-sm" style={{height:Math.max(v.count?4:0,v.count/max*100)+'%',background:v.color}}/>)}</div>)}</div><div className="mt-2 flex justify-around gap-2">{buckets.map((b,i)=><span key={i} className="flex-1 text-center text-[9px] text-black/45">{b.label}</span>)}</div><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{accounts.map(a=>{const meta=platform(a.account_type,a.provider);return <span key={a.id} className="inline-flex items-center gap-1.5 text-[10px] text-black/60"><i className="size-2 rounded-full" style={{background:meta.accent}}/>{meta.label}</span>})}</div></div>;
}
export function PerformanceOverview({accounts,posts,loadError}:{accounts:Account[];posts:Post[];loadError:boolean}){
 const [range,setRange]=useState('30'),[accountFilter,setAccountFilter]=useState('all');
 const cutoff=useMemo(()=>{const d=new Date();d.setDate(d.getDate()-Number(range));return d.toISOString().slice(0,10);},[range]);
 const selectedAccounts=accounts.filter(a=>accountFilter==='all'||a.id===accountFilter);
 const selectedIds=new Set(selectedAccounts.map(a=>a.id));
 const filteredPosts=posts.filter(p=>new Date(p.publishedAt)>=new Date(cutoff)&&selectedIds.has(p.account?.id));
 const rows=selectedAccounts.map(a=>{const valid=a.snapshots.filter(s=>s.sync_status==='ok'&&s.followers_count!==null),inRange=valid.filter(s=>s.snapshot_date>=cutoff),latest=valid[valid.length-1]||null,first=inRange[0]||null,last=inRange[inRange.length-1]||null,delta=first&&last&&first.snapshot_date!==last.snapshot_date?(last.followers_count||0)-(first.followers_count||0):null;return {...a,meta:platform(a.account_type,a.provider),valid,latest,delta,lastStatus:a.snapshots[a.snapshots.length-1]||null};});
 const followerTotal=rows.reduce((n,a)=>n+(a.latest?.followers_count||0),0),growth=rows.reduce((n,a)=>n+(a.delta||0),0),hasFollowers=rows.some(a=>a.latest!==null),hasGrowth=rows.some(a=>a.delta!==null);
 const recent=filteredPosts.slice().sort((a,b)=>new Date(b.publishedAt).getTime()-new Date(a.publishedAt).getTime()).slice(0,3);
 const kpis=[
  {label:'Follower',value:hasFollowers?number(followerTotal):'—',note:hasGrowth?(growth>0?'+':'')+number(growth)+' im Zeitraum':'Messung läuft an',color:palette.pink,Icon:UsersThree},
  {label:'Wachstum',value:hasGrowth?(growth>0?'+':'')+number(growth):'—',note:'Follower im Zeitraum',color:palette.yellow,Icon:TrendUp},
  {label:'Beiträge',value:number(filteredPosts.length),note:'veröffentlicht',color:palette.purple,Icon:ShareNetwork},
  {label:'Kanäle',value:number(selectedAccounts.filter(a=>a.is_enabled).length),note:'aktiv verbunden',color:palette.teal,Icon:Lightning}
 ];
 return <main className="min-h-[calc(100vh-76px)] px-4 pb-12 pt-6 text-[#171717] sm:px-7 lg:px-9"><div className="mx-auto max-w-[1500px]">
  <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
   <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-[#ffe500] text-[#171717] shadow-[4px_4px_0_#ff2e93]"><ChartLineUp size={23} weight="bold"/></span><h1 className="text-[2rem] font-black leading-none tracking-[-.065em] sm:text-4xl">Performance<span className="text-[#ff2e93]">!</span></h1></div>
   <div className="flex flex-wrap items-center gap-2">
    <label className="flex h-10 items-center gap-2 rounded-full border border-black/10 bg-[#fffefa] px-3 text-xs font-bold shadow-sm"><CalendarBlank size={16}/><span className="sr-only">Zeitraum</span><select value={range} onChange={e=>setRange(e.target.value)} className="bg-transparent outline-none"><option value="7">Letzte 7 Tage</option><option value="30">Letzte 30 Tage</option><option value="90">Letzte 90 Tage</option><option value="365">Letzte 12 Monate</option></select></label>
    <label className="flex h-10 items-center gap-2 rounded-full border border-black/10 bg-[#fffefa] px-3 text-xs font-bold shadow-sm"><Layers size={16}/><span className="sr-only">Kanal</span><select value={accountFilter} onChange={e=>setAccountFilter(e.target.value)} className="max-w-40 bg-transparent outline-none"><option value="all">Alle Kanäle</option>{accounts.map(a=><option key={a.id} value={a.id}>{platform(a.account_type,a.provider).label} · {a.name}</option>)}</select></label>
   </div>
  </div>
  {loadError&&<div role="status" className="mb-4 rounded-xl border border-[#ff2e93]/35 bg-[#fff0f7] p-3 text-xs font-semibold text-[#9d1558]">Ein Teil der Performance-Daten konnte gerade nicht geladen werden.</div>}
  <section aria-label="Performance-Kennzahlen" className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
   {kpis.map(k=><article key={k.label} className="relative overflow-hidden rounded-xl border border-black/[.08] bg-[#fffefa] px-3.5 py-3 shadow-sm"><span className="absolute inset-y-0 left-0 w-1" style={{background:k.color}}/><div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.12em] text-black/45"><k.Icon size={15} style={{color:k.color}}/>{k.label}</div><div className="mt-1 text-2xl font-black leading-none tracking-[-.05em] tabular-nums">{k.value}</div><p className="mt-1 text-[9px] font-semibold text-black/40">{k.note}</p></article>)}
  </section>
  <div className="mb-4 grid gap-4 xl:grid-cols-12">
   <section className="rounded-2xl border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-5 xl:col-span-8">
    <div className="mb-3 flex items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#e9167b]">Community</p><h2 className="mt-1 text-lg font-black tracking-[-.04em]">Community-Wachstum</h2><p className="mt-0.5 text-[11px] text-black/45">Follower-Entwicklung im gewählten Zeitraum</p></div><BrandMark/></div>
    <FollowerChart accounts={selectedAccounts} cutoff={cutoff}/>
   </section>
   <section className="rounded-2xl border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-5 xl:col-span-4">
    <div className="mb-4"><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#e9167b]">Verteilung</p><h2 className="mt-1 text-lg font-black tracking-[-.04em]">Community-Mix</h2><p className="mt-0.5 text-[11px] text-black/45">Follower nach Plattform</p></div><CommunityMix accounts={selectedAccounts}/>
   </section>
  </div>
  <div className="mb-4 grid gap-4 xl:grid-cols-12">
   <section className="rounded-2xl border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-5 xl:col-span-7">
    <div className="mb-4"><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#e9167b]">Publishing</p><h2 className="mt-1 text-lg font-black tracking-[-.04em]">Veröffentlichungen</h2><p className="mt-0.5 text-[11px] text-black/45">Beiträge je Kanal im Zeitraum</p></div><PublicationBars accounts={selectedAccounts} posts={filteredPosts} cutoff={cutoff}/>
   </section>
   <section className="rounded-2xl border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-5 xl:col-span-5">
    <div className="mb-3"><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#e9167b]">Content</p><h2 className="mt-1 text-lg font-black tracking-[-.04em]">Zuletzt veröffentlicht</h2><p className="mt-0.5 text-[11px] text-black/45">Deine aktuellen Beiträge</p></div>
    {recent.length?<div className="divide-y divide-black/[.07]">{recent.map(post=>{const meta=platform(post.account?.account_type||'',post.account?.provider),Icon=meta.Icon;return <div key={post.id} className="flex items-center gap-3 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f5f3ed]" style={{color:meta.accent}}><Icon size={20} weight="fill"/></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{post.piece?.title||post.piece?.caption?.slice(0,80)||'Unbenannter Beitrag'}</p><p className="mt-1 text-[10px] text-black/45">{meta.label} · {date(post.publishedAt,{day:'2-digit',month:'short',year:'numeric'})}</p></div><ArrowUpRight size={16} className="shrink-0 text-black/30"/></div>})}</div>:<EmptyState>In diesem Zeitraum gibt es noch keine veröffentlichten Beiträge.</EmptyState>}
    <div className="mt-3 flex items-start gap-2 rounded-lg border-l-4 border-[#ffe500] bg-[#f7f5f0] p-3"><Info size={15} className="mt-0.5 shrink-0 text-[#9d1558]"/><p className="text-[10px] leading-4 text-black/55">Post-Reichweite und Interaktionen werden ergänzt, sobald die jeweilige Plattform diese Insights freigibt.</p></div>
   </section>
  </div>
  <section className="overflow-hidden rounded-2xl border border-black/[.07] bg-[#fffefa] shadow-sm">
   <div className="flex flex-wrap items-end justify-between gap-3 border-b border-black/[.07] p-4 sm:px-5"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#e9167b]">Content Intelligence</p><h2 className="mt-1 text-lg font-black tracking-[-.04em]">Letzte Beiträge</h2><p className="mt-0.5 text-[11px] text-black/45">Veröffentlichungen im gewählten Zeitraum</p></div><span className="rounded-full bg-[#ffe500] px-3 py-1.5 text-[10px] font-black">{filteredPosts.length} Beiträge</span></div>
   {filteredPosts.length?<div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="bg-[#f7f5f0] text-[9px] font-black uppercase tracking-[.12em] text-black/45"><tr><th className="px-5 py-3">Beitrag</th><th className="px-4 py-3">Plattform</th><th className="px-4 py-3">Veröffentlicht</th><th className="px-4 py-3 text-right">Insights</th></tr></thead><tbody className="divide-y divide-black/[.06]">{filteredPosts.slice().sort((a,b)=>new Date(b.publishedAt).getTime()-new Date(a.publishedAt).getTime()).map(post=>{const meta=platform(post.account?.account_type||'',post.account?.provider),Icon=meta.Icon;return <tr key={post.id} className="hover:bg-[#faf9f5]"><td className="max-w-[420px] px-5 py-3"><p className="truncate text-xs font-bold">{post.piece?.title||post.piece?.caption?.slice(0,100)||'Unbenannter Beitrag'}</p><p className="mt-1 text-[10px] text-black/40">{post.piece?.content_type==='video_post'?'Video':'Beitrag'}</p></td><td className="px-4 py-3"><span className="inline-flex items-center gap-2 text-xs font-semibold"><Icon size={17} weight="fill" style={{color:meta.accent}}/>{meta.label}</span></td><td className="whitespace-nowrap px-4 py-3 text-xs text-black/55">{date(post.publishedAt,{day:'2-digit',month:'short',year:'numeric'})}</td><td className="px-4 py-3 text-right text-[10px] text-black/35">Noch nicht verfügbar</td></tr>})}</tbody></table></div>:<div className="p-8 text-center"><div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#171717] text-[#ffe500]"><ChartLineUp size={22}/></div><h3 className="mt-3 text-sm font-black">Noch keine veröffentlichten Beiträge</h3><p className="mx-auto mt-1 max-w-sm text-[11px] leading-5 text-black/45">Sobald du über re4ct veröffentlichst, erscheinen deine Beiträge hier.</p><Link href="/workspace/studio" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#ff2e93] px-4 py-2 text-[11px] font-black text-white">Beitrag erstellen <ArrowUpRight size={14}/></Link></div>}
  </section>
  <p className="mt-4 flex items-center gap-2 text-[10px] leading-5 text-black/40"><WarningCircle size={13}/> Followerstände stammen direkt aus Plattform-APIs. Historische Verläufe beginnen mit der ersten erfolgreichen Messung. Unbekannte Plattformen werden automatisch mit generischem Icon und deterministischer Farbe dargestellt.</p>
 </div></main>;
}
