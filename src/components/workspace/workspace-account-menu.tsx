'use client';

import {useEffect,useRef,useState} from 'react';
import {useLocale} from 'next-intl';
import {usePathname,useRouter} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/client';
import {CaretDown,Globe,SignOut,UserCircle} from '@phosphor-icons/react';

function Flag({locale}:{locale:string}) {
  if(locale==='de') return <svg aria-hidden="true" viewBox="0 0 24 16" className="h-4 w-6 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,.14)]"><path fill="#171717" d="M0 0h24v5.34H0z"/><path fill="#DD0000" d="M0 5.33h24v5.34H0z"/><path fill="#FFCE00" d="M0 10.67h24V16H0z"/></svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 16" className="h-4 w-6 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,.14)]"><path fill="#B22234" d="M0 0h24v16H0z"/><path fill="#fff" d="M0 2h24v2H0zM0 6h24v2H0zM0 10h24v2H0zM0 14h24v2H0z"/><path fill="#3C3B6E" d="M0 0h11v9H0z"/><g fill="#fff"><circle cx="2" cy="2" r=".55"/><circle cx="5" cy="2" r=".55"/><circle cx="8" cy="2" r=".55"/><circle cx="3.5" cy="4.5" r=".55"/><circle cx="6.5" cy="4.5" r=".55"/><circle cx="2" cy="7" r=".55"/><circle cx="5" cy="7" r=".55"/><circle cx="8" cy="7" r=".55"/></g></svg>;
}

export function WorkspaceAccountMenu({fullName,email,inline=false}:{fullName:string;email:string;inline?:boolean}) {
  const [open,setOpen]=useState(false);
  const [signingOut,setSigningOut]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const locale=useLocale();
  const pathname=usePathname();
  const router=useRouter();
  const nextLocale=locale==='de'?'en':'de';
  const en=locale==='en';
  useEffect(()=>{
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};
    document.addEventListener('pointerdown',outside); document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[]);
  async function signOut(){
    if(signingOut)return; setSigningOut(true);
    const supabase=createClient(); if(supabase) await supabase.auth.signOut();
    router.replace('/login'); router.refresh();
  }
  return <div ref={root} className={inline?'relative mt-3 border-t border-black/[.08] pt-3':'relative mt-auto border-t border-black/[.07] pt-4'}>
    {open&&<div className={inline?'absolute bottom-[calc(100%+10px)] right-0 z-[70] w-full overflow-hidden rounded-[18px] border-2 border-[#171717] bg-[#fffefa] shadow-[3px_3px_0_#171717]':'absolute bottom-[calc(100%+12px)] left-0 z-[70] w-[min(280px,calc(100vw-32px))] overflow-hidden rounded-[20px] border-2 border-[#171717] bg-[#fffefa] shadow-[5px_5px_0_#171717]'}>
      <div className="border-b border-black/[.08] bg-[#ffe500] px-4 py-3"><p className="text-[9px] font-black tracking-[.18em] text-[#e9167b]" >{en?'YOUR ACCOUNT':'DEIN ACCOUNT'}</p><p className="mt-1 truncate text-sm font-black text-[#171717]">{fullName}</p><p className="truncate text-[10px] font-medium text-black/55">{email}</p></div>
      <div className="p-2"><p className="px-2 pb-1 pt-1 text-[9px] font-black tracking-[.16em] text-black/35" >{en?'PREFERENCES':'EINSTELLUNGEN'}</p>
        <button type="button" onClick={()=>{router.push('/workspace/account');setOpen(false);}} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-bold text-black/75 transition hover:bg-[#fff3bf]"><UserCircle size={17} weight="bold"/><span className="flex-1">{en?'Account settings':'Account-Einstellungen'}</span></button>
        <button type="button" onClick={()=>{router.replace(pathname,{locale:nextLocale});setOpen(false);}} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-bold text-black/75 transition hover:bg-[#fff3bf]"><Globe size={17} weight="bold"/><span className="flex-1" >{en?'Language':'Sprache'}</span><Flag locale={nextLocale}/><span className="text-[10px] font-black uppercase">{nextLocale}</span></button>
      </div>
      <div className="border-t border-black/[.08] p-2"><button type="button" onClick={signOut} disabled={signingOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-extrabold text-[#d11b64] transition hover:bg-[#fff0f6] disabled:opacity-50"><SignOut size={17} weight="bold"/>{signingOut?(en?'Signing out…':'Abmelden…'):(en?'Sign out':'Abmelden')}</button></div>
    </div>}
    <button type="button" onClick={()=>setOpen(value=>!value)} aria-expanded={open} aria-haspopup="menu" className="group flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-black/[.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9167b]">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl border-2 border-[#171717] bg-[#ff2e93] text-[11px] font-black text-white shadow-[2px_2px_0_#171717]">{(fullName||email||'R').slice(0,1).toUpperCase()}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-black text-[#171717]">{fullName||(en?'Your account':'Dein Account')}</span><span className="mt-0.5 block truncate text-[9px] text-black/45">{email}</span></span>
      <CaretDown size={16} weight="bold" className={'shrink-0 text-black/40 transition '+(open?'rotate-180':'')}/>
    </button>
  </div>;
}
