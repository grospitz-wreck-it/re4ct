'use client';

import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {FacebookLogo,InstagramLogo,LinkSimple,X,CheckCircle,XCircle,ArrowSquareOut,PlugsConnected,TiktokLogo,YoutubeLogo,LinkedinLogo} from '@phosphor-icons/react';
import {disconnectSocialAccount,setSocialAccountEnabled} from '@/app/[locale]/workspace/social-accounts/actions';

type SocialAccount = {id:string;account_type:string;name:string;username:string|null;is_enabled:boolean};
type Props = {accounts:SocialAccount[];initialOpen?:boolean;status?:string;error?:string;canManage:boolean;loadError?:boolean;hideTrigger?:boolean};

const errorText:Record<string,string> = {
  config:'Die Verbindung ist gerade nicht verfügbar.',
  forbidden:'Dir fehlen die Rechte für diese Aktion.',
  meta_config:'Die Meta-App ist noch nicht vollständig konfiguriert.',
  oauth_state:'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte erneut verbinden.',
  no_pages:'Meta hat keine verwaltbaren Facebook-Seiten gefunden.',
  meta_exchange:'Meta konnte die Verbindung nicht abschließen. Prüfe App-Modus und Berechtigungen.',
  save:'Die Änderung konnte nicht gespeichert werden.',
  disconnect:'Das Konto konnte nicht getrennt werden.',
  not_found:'Das Konto wurde nicht gefunden.'
};

export function SocialAccountsDialog({accounts,initialOpen=false,status,error,canManage,loadError=false,hideTrigger=false}:Props) {
  const [open,setOpen]=useState(initialOpen);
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
    if(status||error) router.replace('/workspace',{scroll:false});
  }
  return <>
    {!hideTrigger&&<button type="button" onClick={()=>setOpen(true)} className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold text-black/50 transition hover:bg-black/5 hover:text-black" aria-haspopup="dialog" aria-expanded={open}><PlugsConnected size={17}/>Social accounts{accounts.length>0&&<span className="ml-auto rounded-full bg-black/[.06] px-2 py-0.5 text-[9px] font-bold text-black/55">{accounts.length}</span>}</button>}
    {open&&<div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]" onMouseDown={event=>{if(event.target===event.currentTarget)close();}}>
      <section role="dialog" aria-modal="true" aria-labelledby="social-dialog-title" className="w-full max-w-[760px] max-h-[88dvh] overflow-y-auto rounded-[28px] border border-black/10 bg-[#fffefa] shadow-[0_24px_90px_rgba(0,0,0,.22)]">
        <header className="flex items-center justify-between border-b border-black/[.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-[#ffe500]"><PlugsConnected size={19}/></div>
            <div><h2 id="social-dialog-title" className="text-xl font-black sm:text-2xl">Social accounts</h2><p className="mt-1 text-sm text-black/45">{accounts.length} verbundene Konten</p></div>
          </div>
          <button type="button" onClick={close} aria-label="Schließen" className="grid size-8 place-items-center rounded-full text-black/45 hover:bg-black/5"><X size={17}/></button>
        </header>
        <div className="px-7 py-6 sm:px-9 sm:py-8">
          {(status==='connected'||status==='saved'||status==='disconnected')&&<p role="status" className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">{status==='connected'?'Meta-Konten erfolgreich verbunden.':status==='saved'?'Änderung gespeichert.':'Konto getrennt.'}</p>}
          {error&&<p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">{errorText[error]||'Die Verbindung ist fehlgeschlagen.'}</p>}
          {loadError&&<p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">Konten konnten nicht geladen werden.</p>}
          {accounts.length>0?<div className="max-h-[min(52vh,520px)] divide-y divide-black/[.07] overflow-y-auto">
            {accounts.map(account=><div key={account.id} className="flex items-center gap-4 py-5">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f3f1eb]">{account.account_type==='instagram_professional'?<InstagramLogo size={29} weight="fill" className={account.is_enabled?'text-[#d62976]':'text-black/25'}/>:<FacebookLogo size={29} weight="fill" className={account.is_enabled?'text-[#1877f2]':'text-black/25'}/>}</div>
              <div className="min-w-0 flex-1"><p className="truncate text-base font-bold">{account.name}</p><p className="mt-1 text-sm text-black/45">{account.account_type==='instagram_professional'?'Instagram Professional':'Facebook-Seite'}{account.username?' · @'+account.username:''}</p></div>
              <span className={account.is_enabled?'text-emerald-700':'text-black/35'} title={account.is_enabled?'Aktiv':'Pausiert'}>{account.is_enabled?<CheckCircle size={16}/>:<XCircle size={16}/>}</span>
              {canManage&&<div className="flex shrink-0 items-center gap-1">
                <form action={setSocialAccountEnabled}><input type="hidden" name="account_id" value={account.id}/><input type="hidden" name="enabled" value={String(!account.is_enabled)}/><button type="submit" className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-black/50 hover:bg-black/5">{account.is_enabled?'Pausieren':'Aktivieren'}</button></form>
                <form action={disconnectSocialAccount}><input type="hidden" name="account_id" value={account.id}/><button type="submit" aria-label={account.name+' trennen'} title="Trennen" className="grid size-7 place-items-center rounded-lg text-black/35 hover:bg-red-50 hover:text-red-600"><X size={14}/></button></form>
              </div>}
            </div>)}
          </div>:<div className="rounded-xl border border-dashed border-black/10 bg-[#f7f5f0]/70 px-4 py-6 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl bg-[#ffe500]"><LinkSimple size={19}/></div>
            <p className="mt-3 text-xs font-bold">Noch keine Konten verbunden</p>
            <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-black/45">Verbinde Meta einmalig. Wir übernehmen deine verwaltbaren Facebook-Seiten und verknüpften Instagram-Professional-Konten.</p>
          </div>}
          <div className="mt-6 border-t border-black/[.07] pt-5"><p className="mb-3 text-xs font-black uppercase tracking-[.14em] text-black/40">Plattformen</p><div className="grid grid-cols-5 gap-2 sm:gap-3">{[{key:'instagram_professional',label:'Instagram',Icon:InstagramLogo,active:accounts.some(a=>a.account_type==='instagram_professional'&&a.is_enabled),color:'text-[#d62976]'},{key:'facebook_page',label:'Facebook',Icon:FacebookLogo,active:accounts.some(a=>a.account_type==='facebook_page'&&a.is_enabled),color:'text-[#1877f2]'},{key:'tiktok',label:'TikTok',Icon:TiktokLogo,active:false,color:'text-black'},{key:'youtube',label:'YouTube',Icon:YoutubeLogo,active:false,color:'text-[#e62117]'},{key:'linkedin',label:'LinkedIn',Icon:LinkedinLogo,active:false,color:'text-[#0a66c2]'}].map(({key,label,Icon,active,color})=><div key={key} className={'flex min-w-0 flex-col items-center gap-2 rounded-2xl p-3 '+(active?'bg-[#f7f5f0]':'bg-[#f7f5f0] text-black/25')}><Icon size={28} weight="fill" className={active?color:'text-black/25'}/><span className="text-[10px] font-semibold">{label}</span><span className={'text-[9px] font-bold '+(active?'text-emerald-600':'text-black/30')}>{active?'Connected':'Demnächst'}</span></div>)}</div></div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/[.07] pt-4">
            <p className="max-w-[230px] text-[9px] leading-4 text-black/35">Nur Facebook-Seiten und Instagram Business-/Creator-Konten.</p>
            {canManage?<a href="/api/social/meta/connect" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#ff2e93] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#e91e83]"><LinkSimple size={14}/>Meta verbinden <ArrowSquareOut size={13}/></a>:<span className="text-[10px] text-black/40">Nur Owner, Admins und Editors können verbinden.</span>}
          </div>
        </div>
      </section>
    </div>}
  </>;
}
