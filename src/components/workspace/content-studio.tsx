'use client';
import {useMemo,useState} from 'react';
import {useFormStatus} from 'react-dom';
import Link from 'next/link';
import {ArrowLeft,ArrowUpRight,Check,CheckCircle,CaretDown,DeviceMobile,FacebookLogo,FloppyDisk,Hash,Image as ImageIcon,InstagramLogo,MagicWand,Plus,SlidersHorizontal,Sparkle,TextT} from '@phosphor-icons/react';
import {saveContentPiece} from '@/app/[locale]/workspace/studio/actions';
import {ImageComposer} from '@/components/workspace/image-composer';

type Brand={id:string;name:string;primary_color:string;secondary_color:string;accent_color:string;background_color:string;logo_url:string|null};
type Account={id:string;account_type:'facebook_page'|'instagram_professional';name:string;username:string|null;is_enabled:boolean};
type Piece={id:string;title:string;brand_id:string|null;hook:string;caption:string;cta:string;hashtags:string[];status:string};
type Recent={id:string;title:string;status:string;updated_at:string;caption:string};
const field='w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10 disabled:opacity-50';
const label='mb-2 block text-[11px] font-bold text-black/55';
function SaveButton({mobile=false,disabled=false}:{mobile?:boolean;disabled?:boolean}) {
 const {pending}=useFormStatus();
 return <button type="submit" form="content-form" disabled={disabled||pending} className={mobile?"flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff2e93] text-sm font-black text-white shadow-lg disabled:opacity-50":"inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#ff2e93] px-4 text-xs font-black text-white shadow-sm disabled:opacity-50"}>
  {pending?<><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"/>Wird gespeichert …</>:<><FloppyDisk size={mobile?17:16}/>{mobile?'Entwurf speichern':'Speichern'}</>}
 </button>;
}
const accountName=(a:Account)=>a.account_type==='instagram_professional'?'@'+(a.username||a.name):a.name;

export function ContentStudio({workspaceName,workspaceId,userId,brands,accounts,recent,initialPiece,initialTargetIds,canEdit,saved,error}:{
 workspaceId:string;userId:string;
 workspaceName:string;brands:Brand[];accounts:Account[];recent:Recent[];initialPiece:Piece|null;initialTargetIds:string[];canEdit:boolean;saved:boolean;error?:string;
}) {
 const [title,setTitle]=useState(initialPiece?.title||'Neuer Beitrag');
 const [hook,setHook]=useState(initialPiece?.hook||'');
 const [caption,setCaption]=useState(initialPiece?.caption||'');
 const [cta,setCta]=useState(initialPiece?.cta||'');
 const [hashtags,setHashtags]=useState((initialPiece?.hashtags||[]).map(t=>'#'+t).join(' '));
 const [brandId,setBrandId]=useState(initialPiece?.brand_id||brands[0]?.id||'');
 const [targets,setTargets]=useState<string[]>(initialTargetIds);
 const [preview,setPreview]=useState<'instagram'|'facebook'>('instagram');
 const [imageComposerOpen,setImageComposerOpen]=useState(false);
 const brand=brands.find(b=>b.id===brandId);
 const tags=useMemo(()=>hashtags.split(/[\s,;]+/).map(t=>t.trim()).filter(Boolean),[hashtags]);
 const errorText=error==='empty_caption'?'Schreib zuerst einen Beitragstext.':error==='read_only'?'Du hast nur Leserechte.':error==='invalid_brand'?'Diese Marke gehört nicht zu deinem Workspace.':error==='invalid_target'?'Ein ausgewähltes Konto ist nicht mehr verfügbar.':error==='targets_failed'?'Der Beitrag wurde gespeichert, aber die Zielkonten konnten nicht gespeichert werden.':error?'Speichern fehlgeschlagen. Bitte versuche es erneut.':'';
 const toggle=(id:string)=>setTargets(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 return <div className="min-h-screen bg-[#f7f5f0] text-[#171717]">
  <main className="mx-auto max-w-none px-3 pb-24 pt-4 sm:px-5 sm:pt-5">
   <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[9px] font-black tracking-[.22em] text-[#e9167b]">CREATE SOMETHING THAT MOVES</p><h1 className="mt-1 text-3xl font-black tracking-[-.065em] sm:text-4xl">{initialPiece?'Beitrag bearbeiten':'Deine nächste Idee.'}</h1><p className="mt-2 text-xs text-black/40">Wie bei einer Smartphone-Kamera: das Wichtigste direkt erreichbar, Details bei Bedarf.</p></div><Link href="/workspace/studio" className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2.5 text-[11px] font-bold"><Plus size={15}/> Neuer Entwurf</Link></div>
   {saved&&<div role="status" className="mb-5 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800"><CheckCircle size={17}/> Entwurf gespeichert.</div>}
   {errorText&&<div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{errorText}</div>}
   {!canEdit&&<div className="mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-900">Du hast in diesem Workspace nur Lesezugriff.</div>}
   <form id="content-form" action={saveContentPiece} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_390px]">
    <input type="hidden" name="id" value={initialPiece?.id||''}/>
    <div className="space-y-5">
     <section className="rounded-[28px] border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.2em] text-black/30">CAPTURE MODE</p><h2 className="mt-1 text-sm font-black">Was möchtest du erstellen?</h2></div><span className="rounded-full bg-[#ffe500] px-3 py-1.5 text-[9px] font-black">01 / 03</span></div>
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#f3f1ec] p-1.5"><button type="button" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#171717] text-[11px] font-black text-white"><TextT size={16}/> Textpost</button><button type="button" onClick={()=>setImageComposerOpen(true)} disabled={!canEdit} className="flex h-12 items-center justify-center gap-2 rounded-xl text-[11px] font-bold text-black/65 transition hover:bg-white"><ImageIcon size={16}/> Bildpost</button><button type="button" disabled className="flex h-12 items-center justify-center gap-2 rounded-xl text-[11px] font-bold text-black/25">▦ Carousel</button></div>
     </section>
     <section className="rounded-[28px] border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.2em] text-black/30">YOUR CONTENT</p><h2 className="mt-1 text-sm font-black">Sag, was du erzählen willst.</h2></div><MagicWand size={20} className="text-[#ff2e93]"/></div>
      <label className="block"><span className={label}>Interner Titel</span><input name="title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={160} className={field} placeholder="z. B. Launch-Kampagne" disabled={!canEdit}/></label>
      <label className="mt-4 block"><span className={label}>Caption</span><textarea name="caption" value={caption} onChange={e=>setCaption(e.target.value)} maxLength={10000} rows={4} className={field+' min-h-[104px] resize-none leading-6'} placeholder="Dein Text für den Beitrag …" disabled={!canEdit}/></label>
      <div className="mt-1.5 flex justify-between text-[10px] text-black/35"><span>Die Vorschau aktualisiert sich direkt.</span><span>{caption.length.toLocaleString('de-DE')} Zeichen</span></div>
      <details className="group mt-5 overflow-hidden rounded-2xl border border-black/[.07] bg-[#faf9f6]">
       <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-xs font-bold"><span className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-[#e9167b]"/> Caption-Optionen <span className="rounded-full bg-white px-2 py-0.5 text-[9px] text-black/35">Hook · CTA · Hashtags</span></span><CaretDown size={16} className="transition group-open:rotate-180"/></summary>
       <div className="grid gap-3 border-t border-black/[.06] p-4 sm:grid-cols-2">
        <label><span className={label}>Hook / Einstieg</span><input name="hook" value={hook} onChange={e=>setHook(e.target.value)} maxLength={500} className={field} placeholder="Der erste Satz, der hängen bleibt." disabled={!canEdit}/></label>
        <label><span className={label}>Call to action</span><input name="cta" value={cta} onChange={e=>setCta(e.target.value)} maxLength={500} className={field} placeholder="Was sollen Leser tun?" disabled={!canEdit}/></label>
        <label className="sm:col-span-2"><span className={label}>Hashtags</span><div className="relative"><Hash size={16} className="absolute left-4 top-3.5 text-black/30"/><input name="hashtags" value={hashtags} onChange={e=>setHashtags(e.target.value)} className={field+' pl-10'} placeholder="#deinemarke #socialmedia" disabled={!canEdit}/></div></label>
       </div>
      </details>
     </section>
     <section className="rounded-[28px] border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.2em] text-black/30">DESTINATIONS</p><h2 className="mt-1 text-sm font-black">Wohin soll der Beitrag?</h2></div><span className="rounded-full bg-[#f3f1ec] px-3 py-1.5 text-[9px] font-bold text-black/45">{targets.length} ausgewählt</span></div>
      {accounts.length?<div className="grid gap-2 sm:grid-cols-2">{accounts.map(a=>{const checked=targets.includes(a.id);const ig=a.account_type==='instagram_professional';const Icon=ig?InstagramLogo:FacebookLogo;return <label key={a.id} className={'flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition '+(checked?'border-[#ff2e93]/40 bg-[#fff4f9]':'border-black/[.07] bg-white hover:border-black/20')}><input className="sr-only" type="checkbox" name="target_account_ids" value={a.id} checked={checked} onChange={()=>toggle(a.id)} disabled={!canEdit}/><span className={'grid size-10 place-items-center rounded-xl '+(ig?'bg-[#f3eaf0]':'bg-[#edf1f8]')}><Icon size={21}/></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-black">{accountName(a)}</span><span className="mt-0.5 block text-[10px] text-black/40">{ig?'Instagram Professional':'Facebook-Seite'}</span></span><span className={'grid size-5 place-items-center rounded-full border '+(checked?'border-[#ff2e93] bg-[#ff2e93] text-white':'border-black/15 text-transparent')}><Check size={12}/></span></label>})}</div>:<div className="rounded-2xl border border-dashed border-black/15 bg-white/60 p-5 text-center"><p className="text-xs font-bold">Noch keine Konten verbunden.</p><Link href="/workspace?open_social=1" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#171717] px-4 py-2.5 text-[10px] font-bold text-white">Social accounts verbinden <ArrowUpRight size={13}/></Link></div>}
     </section>
     <section className="rounded-[28px] border border-black/[.07] bg-[#fffefa] p-4 shadow-sm sm:p-6"><div className="mb-4 flex items-center gap-2"><span className="grid size-8 place-items-center rounded-xl bg-[#ffe500]"><Sparkle size={16}/></span><div><p className="text-[9px] font-black tracking-[.2em] text-black/30">BRAND CONTEXT</p><h2 className="mt-0.5 text-sm font-black">Mit welcher Marke?</h2></div></div><select name="brand_id" value={brandId} onChange={e=>setBrandId(e.target.value)} className={field} disabled={!canEdit}><option value="">Ohne Marke</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>{brand&&<div className="mt-3 flex items-center gap-2">{[brand.primary_color,brand.secondary_color,brand.accent_color,brand.background_color].map((c,i)=><span key={i} className="size-6 rounded-lg border border-black/10" style={{backgroundColor:c}}/>)}<span className="ml-1 text-[10px] text-black/40">{brand.name} Brand Kit aktiv</span></div>}</section>
    </div>
    <aside className="space-y-4 xl:sticky xl:top-[84px]">
     <section className="overflow-hidden rounded-[30px] border border-black/[.08] bg-[#e9e6df] p-3 shadow-xl sm:p-4">
      <div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2 text-[10px] font-black text-black/45"><DeviceMobile size={15}/> LIVE PREVIEW</div><span className="rounded-full bg-white/75 px-2.5 py-1 text-[9px] font-bold text-black/40">4:5 FEED</span></div>
      <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-xl">
       <div className="flex items-center justify-between border-b border-black/[.06] px-4 py-3"><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-full text-xs font-black" style={{backgroundColor:brand?.secondary_color||'#ffe500'}}>{brand?.name.slice(0,1).toUpperCase()||'R'}</span><div><p className="text-[11px] font-black">{brand?.name||'Deine Marke'}</p><p className="text-[9px] text-black/35">{preview==='instagram'?'Instagram':'Facebook'}</p></div></div><span className="text-lg font-black">···</span></div>
       <div className="flex aspect-[4/5] flex-col justify-between p-5" style={{backgroundColor:brand?.background_color||'#f7f5f0',color:'#171717'}}><div className="flex items-center justify-between"><span className="rounded-full bg-white/75 px-2.5 py-1 text-[8px] font-black tracking-[.16em]">YOUR NEXT POST</span><span className="size-2 rounded-full" style={{backgroundColor:brand?.primary_color||'#ff2e93'}}/></div><div><p className="whitespace-pre-wrap break-words text-[clamp(18px,3vw,26px)] font-black leading-[1.08] tracking-[-.045em]">{hook||caption||'Deine Idee beginnt hier.'}</p>{hook&&caption&&<p className="mt-4 line-clamp-5 whitespace-pre-wrap break-words text-xs leading-5 text-black/65">{caption}</p>}{cta&&<span className="mt-5 inline-flex max-w-full rounded-full px-4 py-2 text-[10px] font-black text-white" style={{backgroundColor:brand?.primary_color||'#ff2e93'}}>{cta}</span>}</div><div className="flex items-end justify-between"><span className="text-[8px] font-black tracking-[.2em] text-black/35">{brand?.name||'RE4CT'}</span><span className="text-[8px] font-semibold text-black/35">01 / 01</span></div></div>
       <div className="border-t border-black/[.06] px-4 py-3"><div className="mb-2 flex items-center gap-4 text-lg"><span>♡</span><span>◯</span><span>↗</span></div><p className="line-clamp-3 whitespace-pre-wrap text-[10px] leading-4"><strong>{brand?.name||'deinemarke'}</strong> {caption||'Dein Beitragstext erscheint hier in der Vorschau.'}</p>{tags.length>0&&<p className="mt-1 line-clamp-2 text-[9px] text-[#3267a8]">{tags.map(t=>t.startsWith('#')?t:'#'+t).join(' ')}</p>}</div>
      </div>
      <div className="mx-auto mt-3 flex max-w-[360px] items-center justify-center gap-1 rounded-full bg-white/75 p-1"><button type="button" onClick={()=>setPreview('instagram')} aria-pressed={preview==='instagram'} className={'flex h-9 flex-1 items-center justify-center gap-2 rounded-full text-[10px] font-black '+(preview==='instagram'?'bg-[#171717] text-white':'text-black/45')}><InstagramLogo size={15}/> Instagram</button><button type="button" onClick={()=>setPreview('facebook')} aria-pressed={preview==='facebook'} className={'flex h-9 flex-1 items-center justify-center gap-2 rounded-full text-[10px] font-black '+(preview==='facebook'?'bg-[#171717] text-white':'text-black/45')}><FacebookLogo size={15}/> Facebook</button></div>
      <p className="mt-3 text-center text-[9px] leading-4 text-black/35">Gestalterische Vorschau – noch keine native Plattformvorschau.</p>
     </section>
     <details className="group rounded-[24px] border border-black/[.07] bg-[#fffefa]"><summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-xs font-bold"><span className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-[#e9167b]"/> Weitere Einstellungen</span><CaretDown size={16} className="transition group-open:rotate-180"/></summary><div className="border-t border-black/[.06] px-5 py-4"><p className="text-[11px] font-bold">Format</p><p className="mt-1 text-[10px] leading-4 text-black/40">Textbeitrag · 4:5 Vorschau. Bild und Carousel folgen im nächsten Ausbauschritt.</p><p className="mt-4 text-[11px] font-bold">Veröffentlichung</p><p className="mt-1 text-[10px] leading-4 text-black/40">Dieser Beitrag wird zunächst als Entwurf gespeichert. Planung und Veröffentlichung kommen später.</p></div></details>
     <div className="rounded-[24px] bg-[#171717] p-5 text-white"><div className="flex items-center gap-2 text-[#ffe500]"><Sparkle size={16}/><span className="text-[9px] font-black tracking-[.18em]">CREATOR TIP</span></div><p className="mt-3 text-sm font-bold">Erst die Idee. Dann der letzte Schliff.</p><p className="mt-1 text-[10px] leading-5 text-white/45">Schreib frei los. Hook, CTA und Hashtags kannst du jederzeit ergänzen.</p></div>
    </aside>
   </form>
   {recent.length>0&&<section className="mt-10"><div className="mb-4"><p className="text-[9px] font-black tracking-[.2em] text-black/30">PICK UP WHERE YOU LEFT OFF</p><h2 className="mt-1 text-lg font-black">Deine letzten Entwürfe</h2></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{recent.map(item=><Link key={item.id} href={'/workspace/studio?id='+item.id} className="group rounded-2xl border border-black/[.07] bg-[#fffefa] p-4 hover:border-[#ff2e93]/40"><div className="flex justify-between"><span className="rounded-full bg-[#f3f1ec] px-2.5 py-1 text-[9px] font-bold text-black/45">Entwurf</span><ArrowUpRight size={15}/></div><p className="mt-3 truncate text-xs font-black">{item.title}</p><p className="mt-1 line-clamp-2 min-h-8 text-[10px] leading-4 text-black/40">{item.caption||'Noch kein Text'}</p><p className="mt-3 text-[9px] text-black/30">{new Date(item.updated_at).toLocaleDateString('de-DE')}</p></Link>)}</div></section>}
  </main>
  <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/[.08] bg-[#f7f5f0]/95 p-3 backdrop-blur-xl sm:hidden"><SaveButton mobile disabled={!canEdit||!caption.trim()}/></div>
  {imageComposerOpen&&<ImageComposer workspaceId={workspaceId} userId={userId} onClose={()=>setImageComposerOpen(false)}/>}
 </div>;
}