'use client';

import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {useRouter} from 'next/navigation';
import {FacebookLogo,InstagramLogo,LinkSimple,X,CheckCircle,XCircle,ArrowSquareOut,PlugsConnected,TiktokLogo,YoutubeLogo,LinkedinLogo} from '@phosphor-icons/react';
import {disconnectMetaConnection,disconnectSocialAccount,setSocialAccountEnabled} from '@/app/[locale]/workspace/social-accounts/actions';

type SocialAccount = {id:string;account_type:string;name:string;username:string|null;is_enabled:boolean};
type Props = {accounts:SocialAccount[];initialOpen?:boolean;status?:string;error?:string;canManage:boolean;loadError?:boolean;hideTrigger?:boolean};

const errorText:Record<string,string> = {
  config:'Die Verbindung ist gerade nicht verfügbar.',
  forbidden:'Dir fehlen die Rechte für diese Aktion.',
  meta_config:'Die Meta-App ist noch nicht vollständig konfiguriert.',
  linkedin_config:'Die LinkedIn-App ist noch nicht vollständig konfiguriert.',
  linkedin_denied:'Die LinkedIn-Verbindung wurde abgebrochen.',
  linkedin_exchange:'LinkedIn konnte die Verbindung nicht abschließen. Prüfe Client-Daten und Redirect-URL.',
  linkedin_profile:'LinkedIn hat kein Profil für die Verbindung zurückgegeben.',
  oauth_state:'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte erneut verbinden.',
  no_pages:'Meta hat keine verwaltbaren Facebook-Seiten gefunden.',
  meta_exchange:'Meta konnte die Verbindung nicht abschließen. Prüfe App-Modus und Berechtigungen.',
  save:'Die Änderung konnte nicht gespeichert werden.',
  disconnect:'Das Konto konnte nicht getrennt werden.',
  not_found:'Das Konto wurde nicht gefunden.'
};

const platforms = [
  {key:'meta',label:'Meta',detail:'Facebook & Instagram',Icon:PlugsConnected,color:'text-[#1877f2]',available:true},
  {key:'tiktok',label:'TikTok',detail:'Videos & Kurzformate',Icon:TiktokLogo,color:'text-black',available:false},
  {key:'youtube',label:'YouTube',detail:'Videos & Shorts',Icon:YoutubeLogo,color:'text-[#e62117]',available:false},
  {key:'linkedin',label:'LinkedIn',detail:'Persönliches Profil',Icon:LinkedinLogo,color:'text-[#0a66c2]',available:true}
];

export function SocialAccountsDialog({accounts,initialOpen=false,status,error,canManage,loadError=false,hideTrigger=false}:Props) {
  const [open,setOpen]=useState(initialOpen);
  const [portalReady,setPortalReady]=useState(false);
  useEffect(()=>setPortalReady(true),[]);
  const router=useRouter();
  useEffect(()=>{
    if(initialOpen) setOpen(true);
  },[initialOpen]);
  useEffect(()=>{
    if(!open) return;
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};
    document.addEventListener('keydown',onKey);
    document.body.style.overflow='hidden';
    return ()=>{document.removeEventListener('keydown',onKey);document.body.style.overflow='';};
  },[open]);
  function close(){
    setOpen(false);
    router.replace('/workspace',{scroll:false});
  }
  const metaConnected=accounts.some(account=>['facebook_page','instagram_professional'].includes(account.account_type));
  const linkedinConnected=accounts.some(account=>account.account_type==='linkedin_member');
  
  return <>
    {!hideTrigger&&<button type="button" onClick={()=>setOpen(true)} className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold text-black/50 transition hover:bg-black/5 hover:text-black" aria-haspopup="dialog" aria-expanded={open}><PlugsConnected size={17}/>Social accounts{accounts.length>0&&<span className="ml-auto rounded-full bg-black/[.06] px-2 py-0.5 text-[9px] font-bold text-black/55">{accounts.length}</span>}</button>}
    {open&&portalReady&&createPortal(<div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]" onMouseDown={event=>{if(event.target===event.currentTarget)close();}}>
      <section role="dialog" aria-modal="true" aria-labelledby="social-dialog-title" className="w-full max-w-[820px] max-h-[90dvh] overflow-y-auto rounded-[28px] border border-black/10 bg-[#fffefa] shadow-[0_24px_90px_rgba(0,0,0,.22)]">
        <header className="flex items-center justify-between border-b border-black/[.07] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-[#ffe500]"><PlugsConnected size={20}/></div>
            <div><h2 id="social-dialog-title" className="text-xl font-black sm:text-2xl">Social Connector</h2><p className="mt-1 text-sm text-black/45">Deine Kanäle. Ein gemeinsamer Workflow.</p></div>
          </div>
          <button type="button" onClick={close} aria-label="Schließen" className="grid size-9 place-items-center rounded-full text-black/45 transition hover:bg-black/5"><X size={17}/></button>
        </header>
        <div className="px-5 py-6 sm:px-7 sm:py-7">
          {(status==='connected'||status==='linkedin_connected'||status==='saved'||status==='disconnected')&&<p role="status" className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">{status==='connected'?'Meta-Konten erfolgreich verbunden.':status==='linkedin_connected'?'LinkedIn-Profil erfolgreich verbunden.':status==='saved'?'Änderung gespeichert.':'Konto getrennt.'}</p>}
          {error&&<p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">{errorText[error]||'Die Verbindung ist fehlgeschlagen.'}</p>}
          {loadError&&<p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">Konten konnten nicht geladen werden.</p>}

          <div className="mb-7 flex flex-wrap items-end justify-between gap-2">
            <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-black/35">Deine Verbindungen</p><h3 className="mt-1 text-lg font-black tracking-tight">Plattformen verwalten</h3></div>
            <span className="rounded-full bg-[#f3f1eb] px-3 py-1.5 text-[10px] font-bold text-black/50">{accounts.length} {accounts.length===1?'Konto':'Konten'} verbunden</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {platforms.map(({key,label,detail,Icon,color,available})=>{
              const connected=key==='meta'?metaConnected:key==='linkedin'?linkedinConnected:false;
              return <article key={key} className={'relative overflow-hidden rounded-2xl border p-4 transition '+(available?'border-black/10 bg-white shadow-[0_2px_12px_rgba(0,0,0,.035)]':'border-black/[.07] bg-[#f7f6f2]/75')}>
                <div className="flex items-start gap-3">
                  <div className={'grid size-11 shrink-0 place-items-center rounded-xl '+(available?'bg-[#f3f1eb]':'bg-black/[.035]')}><Icon size={24} weight="fill" className={available?color:'text-black/25'}/></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h4 className="text-sm font-extrabold">{label}</h4>{connected&&<span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">Verbunden</span>}{!available&&<span className="rounded-full bg-black/[.05] px-2 py-0.5 text-[9px] font-bold text-black/35">In Vorbereitung</span>}</div>
                    <p className="mt-1 text-xs text-black/45">{detail}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/[.07] pt-3">
                  <p className="text-[10px] text-black/40">{connected?'Konten sind einsatzbereit':available?'Einmal verbinden, Kanäle auswählen':'Wird als Nächstes ergänzt'}</p>
                  {available&&canManage&&!connected?<a href={key==='meta'?'/api/social/meta/connect':'/api/social/linkedin/connect'} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#ffe500] px-4 text-[11px] font-extrabold text-[#171717] transition hover:bg-[#f4d900]"><LinkSimple size={13}/>Verbinden <ArrowSquareOut size={11}/></a>:key==='meta'&&available&&canManage&&connected?<form action={disconnectMetaConnection} onSubmit={event=>{if(!window.confirm('Die Meta-Verbindung und alle zugehörigen Facebook- und Instagram-Konten in diesem Workspace wirklich trennen?'))event.preventDefault();}}><button type="submit" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#f00078] px-4 text-[11px] font-extrabold text-white transition hover:bg-[#d9006c]"><X size={13}/>Entkoppeln</button></form>:key==='linkedin'&&available&&canManage&&connected?<span className="text-[10px] font-semibold text-emerald-700">Profil verbunden</span>:!canManage&&available?<span className="text-[10px] text-black/35">Keine Berechtigung</span>:<button type="button" disabled className="h-9 shrink-0 cursor-not-allowed rounded-full border border-black/[.08] bg-[#ecebe7] px-4 text-[10px] font-bold text-[#77756f]">Demnächst</button>}
                </div>
              </article>;
            })}
          </div>

          <div className="mt-7 border-t border-black/[.07] pt-5">
            <div className="mb-2 flex items-center justify-between gap-3"><h3 className="text-xs font-black uppercase tracking-[.14em] text-black/45">Verbundene Konten</h3>{accounts.length>0&&<span className="text-[10px] text-black/35">Aktivieren oder pausieren</span>}</div>
            {accounts.length>0?<div className="divide-y divide-black/[.07]">
              {accounts.map(account=><div key={account.id} className="flex items-center gap-3 py-4 sm:gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f3f1eb]">{account.account_type==='instagram_professional'?<InstagramLogo size={24} weight="fill" className={account.is_enabled?'text-[#d62976]':'text-black/25'}/>:account.account_type==='linkedin_member'?<LinkedinLogo size={24} weight="fill" className={account.is_enabled?'text-[#0a66c2]':'text-black/25'}/>:<FacebookLogo size={24} weight="fill" className={account.is_enabled?'text-[#1877f2]':'text-black/25'}/>}</div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{account.name}</p><p className="mt-0.5 text-xs text-black/40">{account.account_type==='instagram_professional'?'Instagram Professional':account.account_type==='linkedin_member'?'LinkedIn-Profil':'Facebook-Seite'}{account.username?' · @'+account.username:''}</p></div>
                <span className={account.is_enabled?'text-emerald-700':'text-black/35'} title={account.is_enabled?'Aktiv':'Pausiert'}>{account.is_enabled?<CheckCircle size={16}/>:<XCircle size={16}/>}</span>
                {canManage&&<div className="flex shrink-0 items-center gap-1">
                  <form action={setSocialAccountEnabled}><input type="hidden" name="account_id" value={account.id}/><input type="hidden" name="enabled" value={String(!account.is_enabled)}/><button type="submit" className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-black/50 hover:bg-black/5">{account.is_enabled?'Pausieren':'Aktivieren'}</button></form>
                  <form action={disconnectSocialAccount}><input type="hidden" name="account_id" value={account.id}/><button type="submit" aria-label={account.name+' trennen'} title="Trennen" className="grid size-8 place-items-center rounded-lg text-black/35 hover:bg-red-50 hover:text-red-600"><X size={14}/></button></form>
                </div>}
              </div>)}
            </div>:<div className="rounded-xl border border-dashed border-black/10 bg-[#f7f5f0]/70 px-4 py-5 text-center"><p className="text-xs font-bold">Noch keine Konten verbunden</p><p className="mx-auto mt-1 max-w-sm text-[11px] leading-5 text-black/45">Verbinde Meta oder LinkedIn, um deine verfügbaren Social-Media-Konten zu übernehmen.</p></div>}
          </div>
          <p className="mt-5 text-[10px] leading-5 text-black/35">Weitere Plattformen folgen. Verfügbare Veröffentlichungsziele hängen von den jeweiligen API-Berechtigungen ab.</p>
        </div>
      </section>
    </div>,document.body)}
  </>;
}
