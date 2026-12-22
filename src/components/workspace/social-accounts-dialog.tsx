'use client';

import {useEffect,useState,useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {useRouter} from 'next/navigation';
import {
  FacebookLogo,InstagramLogo,LinkSimple,X,CheckCircle,XCircle,
  PlugsConnected,TiktokLogo,YoutubeLogo,LinkedinLogo,LinkBreak,ClockCountdown
} from '@phosphor-icons/react';
import {
  disconnectMetaConnection,disconnectSocialAccount,setSocialAccountEnabled
} from '@/app/[locale]/workspace/social-accounts/actions';

type SocialAccount = {
  id:string;
  account_type:string;
  name:string;
  username:string|null;
  is_enabled:boolean;
};
type Props = {
  locale?:string;
  accounts:SocialAccount[];
  linkedinCommunityConnected?:boolean;
  initialOpen?:boolean;
  status?:string;
  error?:string;
  errorDetail?:string;
  canManage:boolean;
  loadError?:boolean;
  hideTrigger?:boolean;
};

const errorTextDE:Record<string,string> = {
  config:'Die Verbindung ist gerade nicht verfügbar.',
  forbidden:'Dir fehlen die Rechte für diese Aktion.',
  meta_config:'Die Meta-App ist noch nicht vollständig konfiguriert.',
  linkedin_config:'Die LinkedIn-App ist noch nicht vollständig konfiguriert.',
  linkedin_community_config:'Die separate LinkedIn-Community-App ist noch nicht vollständig konfiguriert.',
  linkedin_community_denied:'Die LinkedIn-Analytics-Berechtigung wurde nicht erteilt.',
  linkedin_community_exchange:'Die LinkedIn-Community-Verbindung konnte nicht abgeschlossen werden. Prüfe App-Zugang und Redirect-URL.',
  linkedin_community_profile:'LinkedIn hat kein Profil für die Community-Verbindung zurückgegeben.',linkedin_member_missing:'Verbinde zuerst dein persönliches LinkedIn-Konto über die normale LinkedIn-Verbindung.',
  linkedin_denied:'Die LinkedIn-Verbindung wurde abgebrochen.',
  linkedin_exchange:'LinkedIn konnte die Verbindung nicht abschließen. Prüfe Client-Daten und Redirect-URL.',
  linkedin_profile:'LinkedIn hat kein Profil für die Verbindung zurückgegeben.',
  oauth_state:'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte erneut verbinden.',
  oauth_state_store:'Die sichere Verbindung konnte nicht gestartet werden. Bitte erneut versuchen.',
  meta_permissions:'Meta hat nicht alle erforderlichen Veröffentlichungsrechte freigegeben. Bitte Berechtigungen prüfen.',
  no_pages:'Meta hat keine verwaltbaren Facebook-Seiten gefunden.',
  meta_exchange:'Meta konnte die Verbindung nicht abschließen. Prüfe App-Modus und Berechtigungen.',
  save:'Die Änderung konnte nicht gespeichert werden.',
  disconnect:'Das Konto konnte nicht getrennt werden.',
  not_found:'Das Konto wurde nicht gefunden.'
};

const platforms = [
  {key:'meta',label:'Meta',detail:'Facebook & Instagram',Icon:PlugsConnected,iconClass:'text-[#1877f2]',iconBg:'bg-[#eaf2ff]',accent:'from-[#1877f2] to-[#8b5cf6]',available:true},
  {key:'tiktok',label:'TikTok',detail:'Videos & Kurzformate',Icon:TiktokLogo,iconClass:'text-black',iconBg:'bg-[#f0f0f0]',accent:'from-[#171717] to-[#5b5b5b]',available:false},
  {key:'youtube',label:'YouTube',detail:'Videos & Shorts',Icon:YoutubeLogo,iconClass:'text-[#e62117]',iconBg:'bg-[#fff0ef]',accent:'from-[#ff3b30] to-[#e62117]',available:false},
  {key:'linkedin',label:'LinkedIn',detail:'Persönliches Profil',Icon:LinkedinLogo,iconClass:'text-[#0a66c2]',iconBg:'bg-[#e8f3ff]',accent:'from-[#0a66c2] to-[#39a3e8]',available:true}
];

export function SocialAccountsDialog({
  accounts,linkedinCommunityConnected=false,initialOpen=false,status,error,errorDetail,canManage,loadError=false,hideTrigger=false,locale='de'
}:Props) {
  const en=locale==='en',t=(de:string,eng:string)=>en?eng:de;
  const errorText:Record<string,string> = en?{config:'The connection is currently unavailable.',forbidden:'You do not have permission for this action.',meta_config:'The Meta app is not fully configured yet.',linkedin_config:'The LinkedIn app is not fully configured yet.',linkedin_community_config:'The separate LinkedIn Community app is not fully configured yet.',linkedin_community_denied:'LinkedIn Analytics permission was not granted.',linkedin_community_exchange:'The LinkedIn Community connection could not be completed. Check app access and redirect URL.',linkedin_community_profile:'LinkedIn did not return a profile for the Community connection.',linkedin_member_missing:'Connect your personal LinkedIn account first using the regular LinkedIn connection.',linkedin_denied:'The LinkedIn connection was cancelled.',linkedin_exchange:'LinkedIn could not complete the connection. Check client settings and redirect URL.',linkedin_profile:'LinkedIn did not return a profile.',oauth_state:'The security check failed. Please reconnect.',oauth_state_store:'The secure connection could not be started. Please try again.',meta_permissions:'Meta did not grant all required publishing permissions. Please review permissions.',no_pages:'Meta did not find any manageable Facebook Pages.',meta_exchange:'Meta could not complete the connection. Check app mode and permissions.',save:'The change could not be saved.',disconnect:'The account could not be disconnected.',not_found:'The account was not found.'}:errorTextDE;
  const [open,setOpen]=useState(initialOpen);
  const portalReady=useSyncExternalStore(()=>()=>{},()=>true,()=>false);
  const router=useRouter();

  useEffect(()=>{
    if(initialOpen)setOpen(true);
  },[initialOpen]);

  function close(){
    setOpen(false);
    router.replace('/workspace',{scroll:false});
  }

  useEffect(()=>{
    if(!open)return;
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);router.replace('/workspace',{scroll:false});}};
    const previousOverflow=document.body.style.overflow;
    document.addEventListener('keydown',onKey);
    document.body.style.overflow='hidden';
    return ()=>{
      document.removeEventListener('keydown',onKey);
      document.body.style.overflow=previousOverflow;
    };
  },[open,router]);

  const metaAccounts=accounts.filter(account=>['facebook_page','instagram_professional'].includes(account.account_type));
  const linkedinAccounts=accounts.filter(account=>account.account_type==='linkedin_member');
  const metaConnected=metaAccounts.length>0;
  const linkedinConnected=linkedinAccounts.length>0;
  const connectedPlatformCount=Number(metaConnected)+Number(linkedinConnected);

  return <>
    {!hideTrigger&&<button
      type="button" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-expanded={open}
      className="group flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-bold text-black/55 transition hover:bg-[#ffe500] hover:text-black"
    >
      <span className="grid size-8 place-items-center rounded-lg bg-[#ffe500] text-black transition group-hover:bg-white"><PlugsConnected size={17} weight="fill"/></span>
      Social Accounts
      {accounts.length>0&&<span className="ml-auto rounded-full bg-black/[.06] px-2.5 py-1 text-[10px] font-black text-black/60">{accounts.length}</span>}
    </button>}

    {open&&portalReady&&createPortal(
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-[#111]/60 p-3 backdrop-blur-md sm:p-6"
        onMouseDown={event=>{if(event.target===event.currentTarget)close();}}
      >
        <section
          role="dialog" aria-modal="true" aria-labelledby="social-dialog-title"
          className="relative my-auto w-full max-w-[900px] overflow-hidden rounded-[30px] border border-white/70 bg-[#fffefa] shadow-[0_30px_120px_rgba(0,0,0,.35)] sm:rounded-[36px]"
        >
          <div className="relative isolate overflow-hidden bg-[#171717] px-5 pb-7 pt-6 text-white sm:px-8 sm:pb-8 sm:pt-7">
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-24 -z-10 size-64 rounded-full bg-[#ffe500] opacity-95"/>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-20 -z-10 h-48 w-[65%] -rotate-[13deg] rounded-[50%] bg-gradient-to-r from-[#f00078] to-[#ff4aa3]"/>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#ffe500] text-black shadow-[0_5px_0_rgba(0,0,0,.18)] sm:size-14">
                  <PlugsConnected size={27} weight="fill"/>
                </div>
                <div className="min-w-0">
                  <p className="mb-1 text-[9px] font-black uppercase tracking-[.22em] text-[#ffe500] sm:text-[10px]">re4ct · channel control</p>
                  <h2 id="social-dialog-title" className="text-[23px] font-black leading-none tracking-[-.045em] sm:text-[30px]">Social Connector<span className="text-[#ff2e93]">.</span></h2>
                  <p className="mt-2 text-[11px] font-medium text-white/60 sm:text-sm">{t("Alle Kanäle. Ein gemeinsamer Workflow.","All channels. One shared workflow.")}</p>
                </div>
              </div>
              <button
                type="button" onClick={close} aria-label={t("Schließen","Close")}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white/75 transition hover:rotate-90 hover:bg-[#f00078] hover:text-white"
              ><X size={19} weight="bold"/></button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/85 backdrop-blur">
                <span className="size-2 rounded-full bg-[#ffe500] shadow-[0_0_0_3px_rgba(255,229,0,.15)]"/>
                {connectedPlatformCount} {connectedPlatformCount===1?'Plattform':'Plattformen'} verbunden
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/85">
                <span className="size-1.5 rounded-full bg-[#ff2e93]"/>
                {accounts.length} {accounts.length===1?'Konto':'Konten'} im Workspace
              </span>
            </div>
          </div>

          <div className="max-h-[min(68dvh,720px)] overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
            {(status==='connected'||status==='linkedin_connected'||status==='linkedin_community_connected'||status==='saved'||status==='disconnected')&&
              <div role="status" className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-[#e9fff5] px-4 py-3 text-[11px] font-bold text-emerald-900">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-emerald-600"><CheckCircle size={19} weight="fill"/></span>
                {status==='connected'?t('Meta-Konten erfolgreich verbunden.','Meta accounts connected successfully.'):status==='linkedin_connected'?t('LinkedIn-Profil erfolgreich verbunden.','LinkedIn profile connected successfully.'):status==='linkedin_community_connected'?t('LinkedIn-Analytics erfolgreich mit dem Social Connector verbunden.','LinkedIn Analytics connected successfully to the Social Connector.'):status==='saved'?t('Änderung gespeichert.','Changes saved.'):t('Konto getrennt.','Account disconnected.')}
              </div>}
            {status==='connected_comment_permissions_missing'&&<div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] font-bold text-amber-900"><ClockCountdown size={19} className="mt-0.5 shrink-0"/>{t('Meta hat die Verbindung erneuert, aber nicht alle Instagram-Kommentarrechte zurückgegeben. Prüfe im Meta Developer Dashboard den Advanced Access für instagram_manage_comments und verbinde die Konten danach erneut.','Meta refreshed the connection but did not return all Instagram comment permissions. Check Advanced Access for instagram_manage_comments in the Meta Developer Dashboard, then reconnect your accounts.')}</div>}
            {error&&<div role="alert" className="mb-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[11px] font-bold text-red-800"><XCircle size={20} weight="fill"/>{errorText[error]||t('Die Verbindung ist fehlgeschlagen.','The connection failed.')}{errorDetail&&<span className="mt-1 block break-words font-medium">{t('LinkedIn-Details: ','LinkedIn details: ')}{errorDetail}</span>}</div>}
            {loadError&&<div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[11px] font-bold text-red-800">Konten konnten nicht geladen werden.</div>}

            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#e9167b]">{t("Deine Verbindungen","Your connections")}</p>
                <h3 className="mt-1 text-[21px] font-black tracking-[-.04em] sm:text-2xl">{t("Plattformen verwalten","Manage platforms")}</h3>
              </div>
              <span className="rounded-full bg-[#ffe500] px-3 py-1.5 text-[9px] font-black uppercase tracking-[.08em] text-black">Connect your world</span>
            </div>

            <div className="overflow-hidden rounded-[22px] border border-black/10 bg-white">
              {platforms.map(({key,label,detail,Icon,iconClass,iconBg,available},index)=>{
                const platformAccounts=key==='meta'?metaAccounts:key==='linkedin'?linkedinAccounts:[];
                const connected=platformAccounts.length>0;
                const enabledCount=platformAccounts.filter(account=>account.is_enabled).length;
                const pausedCount=platformAccounts.length-enabledCount;
                const connectHref=key==='meta'?'/api/social/meta/connect':'/api/social/linkedin/connect';
                const unlinkAccount=key==='linkedin'?platformAccounts[0]:null;
                return <div
                  key={key}
                  className={'flex min-h-[76px] items-center gap-3 px-3 py-3 sm:gap-4 sm:px-5 '+(index?'border-t border-black/[.07]':'')}
                >
                  <div className={'grid size-11 shrink-0 place-items-center rounded-[15px] '+iconBg}>
                    <Icon size={25} weight="fill" className={iconClass}/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[13px] font-black tracking-[-.02em] sm:text-sm">{label}</h4>
                      {connected&&<span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#087a4b]">
                        <CheckCircle size={13} weight="fill"/>{t('Verknüpft','Connected')}
                      </span>}
                    </div>
                    <p className="mt-0.5 text-[10px] font-medium text-black/45 sm:text-[11px]" >{t(detail,detail==='Videos & Kurzformate'?'Videos & short-form content':detail==='Persönliches Profil'?'Personal profile':detail)}</p>
                    {connected&&<p className="mt-1 text-[9px] font-semibold text-black/50">
                      {platformAccounts.length} {platformAccounts.length===1?'Konto':'Konten'} · {enabledCount} aktiv{pausedCount>0?' · '+pausedCount+' pausiert':''}
                    </p>}
                  </div>
                  {connected
                    ?key==='meta'&&canManage
                      ?<div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
                        <a href={connectHref} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#ffe500] px-3 text-[10px] font-black text-black transition hover:bg-[#ffed36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4bd00]">
                          <ClockCountdown size={14} weight="bold"/>Berechtigungen erneuern
                        </a>
                        <form action={disconnectMetaConnection} onSubmit={event=>{if(!window.confirm(t('Die Meta-Verbindung und alle zugehörigen Facebook- und Instagram-Konten in diesem Workspace wirklich trennen?','Really disconnect the Meta connection and all associated Facebook and Instagram accounts in this workspace?')))event.preventDefault();}}>
                          <button type="submit" className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#f00078] px-3 text-[10px] font-black text-white transition hover:bg-[#d9006c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f00078]">
                            <LinkBreak size={14} weight="bold"/>Entkoppeln
                          </button>
                        </form>
                      </div>
                      :key==='linkedin'&&canManage&&unlinkAccount
                        ?<div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <button type="button" onClick={()=>window.location.assign(new URL('/api/social/linkedin/community/connect',window.location.origin).toString())} className={'inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3 text-[10px] font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 '+(linkedinCommunityConnected?'bg-[#e9fff5] text-[#087a4b] hover:bg-[#d9f8e9]':'bg-[#0a66c2] text-white shadow-[2px_2px_0_#ffe500] hover:bg-[#084f96]')}>
                              <LinkedinLogo size={14} weight="fill"/>{linkedinCommunityConnected?'Analytics verbunden':'Analytics verbinden'}
                            </button>
                            <a href={connectHref} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#ffe500] px-3 text-[10px] font-black text-black transition hover:bg-[#ffed36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4bd00]">
                              <ClockCountdown size={14} weight="bold"/>Publishing erneuern
                            </a>
                          </div>
                          <form action={disconnectSocialAccount} onSubmit={event=>{if(!window.confirm('Das LinkedIn-Profil wirklich von diesem Workspace trennen?'))event.preventDefault();}}>
                            <input type="hidden" name="account_id" value={unlinkAccount.id}/>
                            <button type="submit" className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#f00078] px-3 text-[10px] font-black text-white transition hover:bg-[#d9006c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f00078]">
                              <LinkBreak size={14} weight="bold"/>Entkoppeln
                            </button>
                          </form>
                        </div>
                        :<span className="inline-flex h-10 w-[132px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#f00078]/10 px-3 text-[10px] font-black text-[#d9006c]">
                          <CheckCircle size={15} weight="fill"/>{t('Verknüpft','Connected')}
                        </span>
                    :available&&canManage
                      ?<a href={connectHref} className="inline-flex h-10 w-[132px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#ffe500] px-3 text-[10px] font-black text-black transition hover:bg-[#ffed36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4bd00]">
                        <LinkSimple size={15} weight="bold"/>{t('Verknüpfen','Connect')}
                      </a>
                      :!available
                        ?<span className="inline-flex h-10 w-[132px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#171717] px-3 text-[10px] font-black text-white">
                          <ClockCountdown size={15} weight="bold"/>{t('Demnächst','Coming soon')}
                        </span>
                        :<span className="inline-flex h-10 w-[132px] shrink-0 items-center justify-center gap-2 rounded-full bg-black/[.06] px-3 text-[10px] font-bold text-black/40">
                          <XCircle size={15}/>Keine Rechte
                        </span>}
                </div>;
              })}
            </div>

            <div className="mt-8">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#e9167b]">{t("Deine Accounts","Your accounts")}</p>
                  <h3 className="mt-1 text-lg font-black tracking-[-.035em]">{t("Verbundene Konten","Connected accounts")}</h3>
                </div>
                <span className="text-[9px] font-bold text-black/35">{t("Aktivieren · Pausieren · Trennen","Enable · Pause · Disconnect")}</span>
              </div>

              {accounts.length>0
                ?<div className="overflow-hidden rounded-[22px] border border-black/[.08] bg-white">
                  {accounts.map((account,index)=>{
                    const isInstagram=account.account_type==='instagram_professional';
                    const isLinkedIn=account.account_type==='linkedin_member';
                    const AccountIcon=isInstagram?InstagramLogo:isLinkedIn?LinkedinLogo:FacebookLogo;
                    const iconColor=isInstagram?'text-[#d62976]':isLinkedIn?'text-[#0a66c2]':'text-[#1877f2]';
                    const iconBackground=isInstagram?'bg-[#fff0f6]':isLinkedIn?'bg-[#eaf4ff]':'bg-[#edf4ff]';
                    return <div key={account.id} className={'flex items-center gap-3 px-3 py-3.5 sm:gap-4 sm:px-4 '+(index?'border-t border-black/[.06]':'')}>
                      <div className={'grid size-11 shrink-0 place-items-center rounded-[15px] '+iconBackground}>
                        <AccountIcon size={24} weight="fill" className={iconColor}/>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-black">{account.name}</p>
                        <p className="mt-0.5 truncate text-[10px] font-medium text-black/40">
                          {isInstagram?'Instagram Professional':isLinkedIn?'LinkedIn-Profil':'Facebook-Seite'}{account.username?' · @'+account.username:''}
                        </p>
                      </div>
                      <span title={account.is_enabled?'Aktiv':'Pausiert'} className={'hidden items-center gap-1 rounded-full px-2 py-1 text-[8px] font-black uppercase tracking-[.06em] sm:inline-flex '+(account.is_enabled?'bg-[#e8fff3] text-[#087a4b]':'bg-[#fff5d8] text-[#946200]')}>
                        <span className={'size-1.5 rounded-full '+(account.is_enabled?'bg-[#08a66a]':'bg-[#e5a000]')}/>{account.is_enabled?'Aktiv':'Pausiert'}
                      </span>
                      {canManage&&<div className="flex shrink-0 items-center gap-1">
                        <form action={setSocialAccountEnabled}>
                          <input type="hidden" name="account_id" value={account.id}/>
                          <input type="hidden" name="enabled" value={String(!account.is_enabled)}/>
                          <button type="submit" title={account.is_enabled?'Konto pausieren':'Konto aktivieren'} aria-label={account.is_enabled?'Konto pausieren':'Konto aktivieren'} className="grid size-9 place-items-center rounded-xl text-black/45 transition hover:bg-[#fff3c2] hover:text-black">
                            {account.is_enabled?<XCircle size={19}/>:<CheckCircle size={19}/>}
                          </button>
                        </form>
                        <form action={disconnectSocialAccount} onSubmit={event=>{if(!window.confirm('Dieses Social-Media-Konto wirklich trennen?'))event.preventDefault();}}>
                          <input type="hidden" name="account_id" value={account.id}/>
                          <button type="submit" title="Konto trennen" aria-label={account.name+' trennen'} className="grid size-9 place-items-center rounded-xl text-black/35 transition hover:bg-[#ffe7f1] hover:text-[#e00070]"><X size={17} weight="bold"/></button>
                        </form>
                      </div>}
                    </div>;
                  })}
                </div>
                :<div className="relative overflow-hidden rounded-[22px] border border-dashed border-black/15 bg-[#f8f6f0] px-5 py-8 text-center">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-32 rounded-full bg-[#ffe500]/70"/>
                  <div className="relative mx-auto grid size-12 place-items-center rounded-2xl bg-[#171717] text-[#ffe500]"><PlugsConnected size={23} weight="fill"/></div>
                  <p className="relative mt-3 text-[12px] font-black">{t("Noch keine Konten verbunden","No accounts connected yet")}</p>
                  <p className="relative mx-auto mt-1 max-w-sm text-[10px] leading-5 text-black/45">{t("Verbinde Meta oder LinkedIn, um deine verfügbaren Social-Media-Konten zu übernehmen.","Connect Meta or LinkedIn to import your available social media accounts.")}</p>
                </div>}
            </div>

            <div className="mt-6 flex items-start gap-2 rounded-2xl bg-[#f5f3ed] px-3.5 py-3 text-[9px] leading-5 text-black/45">
              <PlugsConnected size={15} weight="fill" className="mt-0.5 shrink-0 text-[#e9167b]"/>
              {t('Weitere Plattformen folgen. Verfügbare Veröffentlichungsziele hängen von den jeweiligen API-Berechtigungen ab.','More platforms are coming. Available publishing destinations depend on each platform’s API permissions.')}
            </div>
          </div>
        </section>
      </div>,
      document.body
    )}
  </>;
}
