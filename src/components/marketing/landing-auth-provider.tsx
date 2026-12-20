'use client';
import {createContext,useCallback,useContext,useEffect,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import Image from 'next/image';
import {X,ArrowRight,Sparkle,Eye,EyeSlash} from '@phosphor-icons/react';
import {createClient} from '@/lib/supabase/client';
import {Button} from '@/components/ui/button';

type AuthMode='login'|'register';
type AuthContextValue={open:(mode:AuthMode)=>void};
const AuthContext=createContext<AuthContextValue|null>(null);
function LandingAuthSidebar({mode,onClose}:{mode:AuthMode;onClose:()=>void}){
 const locale=useLocale(),t=useTranslations('auth');
 const [activeMode,setActiveMode]=useState<AuthMode>(mode),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState('');
 const [showPassword,setShowPassword]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 const isRegister=activeMode==='register';
 const destination=locale==='de'?'/workspace':'/'+locale+'/workspace';
 useEffect(()=>{setActiveMode(mode);},[mode]);
 useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow='hidden';const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')onClose();};window.addEventListener('keydown',onKey);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',onKey);};},[onClose]);
 function switchMode(next:AuthMode){setActiveMode(next);setError('');setMessage('');setShowPassword(false);}
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError('');setMessage('');
  try{
   const supabase=createClient();
   if(isRegister){const callbackUrl=new URL('/auth/callback',window.location.origin);callbackUrl.searchParams.set('next',destination);const {data,error:authError}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:callbackUrl.toString(),data:{full_name:name}}});if(authError)throw authError;if(data.session)window.location.assign(destination);else setMessage(t('confirmEmail'));}
   else{const {error:authError}=await supabase.auth.signInWithPassword({email,password});if(authError)throw authError;window.location.assign(destination);}
  }catch(caught){setError(caught instanceof Error?caught.message:t('somethingWentWrong'));}finally{setBusy(false);}
 }
 return <div className="fixed inset-0 z-[100]">
  <button type="button" aria-label={locale==='en'?'Close sign in panel':'Anmeldebereich schließen'} onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-[#171717]/45 backdrop-blur-[3px]"/>
  <aside role="dialog" aria-modal="true" aria-labelledby="landing-auth-title" className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col overflow-y-auto border-l-2 border-[#171717] bg-[#fffefa] shadow-[-18px_0_60px_rgba(0,0,0,.2)]">
   <header className="flex items-center justify-between border-b border-black/[.08] px-6 py-5"><Image src="/brand/react-logo.webp" alt="re4ct" width={156} height={48} priority className="h-9 w-auto object-contain"/><button type="button" onClick={onClose} aria-label={locale==='en'?'Close':'Schließen'} className="grid size-10 place-items-center rounded-full border border-black/10 bg-white transition hover:bg-[#ffe500]"><X size={20}/></button></header>
   <div className="flex flex-1 items-center px-6 py-10 sm:px-10"><div className="mx-auto w-full max-w-[390px]">
    <div className="mb-7 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#ffe500] px-3 py-2 text-[9px] font-black tracking-[.17em] shadow-[3px_3px_0_#171717]"><Sparkle size={13} weight="fill"/> MAKE IT REACT</div>
    <p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">{isRegister?t('registerEyebrow'):t('loginEyebrow')}</p>
    <h2 id="landing-auth-title" className="mt-3 text-4xl font-black leading-[.96] tracking-[-.07em]">{isRegister?t('registerTitle'):t('loginTitle')}</h2>
    <p className="mt-4 text-sm leading-6 text-black/50">{isRegister?t('registerIntro'):t('loginIntro')}</p>
    <form onSubmit={submit} className="mt-8 space-y-4">
     {isRegister&&<label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{t('name')}</span><input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder={t('nameHint')}/></label>}
     <label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{t('email')}</span><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder={t('emailPlaceholder')}/></label>
     <label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{t('password')}</span><span className="relative block"><input required minLength={8} type={showPassword?'text':'password'} autoComplete={isRegister?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 pr-12 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder={t('passwordHint')}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?t('hidePassword'):t('showPassword')} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-black/40 hover:bg-black/5">{showPassword?<EyeSlash size={18}/>:<Eye size={18}/>}</button></span></label>
     {error&&<p role="alert" className="rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>}
     {message&&<p role="status" className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{message}</p>}
     <Button type="submit" size="lg" disabled={busy} className="h-14 w-full justify-between rounded-xl border-2 border-[#171717] px-5 shadow-[4px_4px_0_#171717]">{busy?t('busy'):isRegister?t('createAccount'):t('signIn')}<span className="grid size-8 place-items-center rounded-full bg-white/20"><ArrowRight size={17} weight="bold"/></span></Button>
    </form>
    <p className="mt-6 text-center text-xs text-black/50">{isRegister?t('alreadyHaveAccount'):t('newToRe4ct')} <button type="button" onClick={()=>switchMode(isRegister?'login':'register')} className="font-black text-[#e9167b] underline decoration-2 underline-offset-4">{isRegister?t('signIn'):t('registerLink')}</button></p>
    <p className="mt-8 text-center text-[10px] leading-5 text-black/30">{t('terms')}</p>
   </div></div>
  </aside>
 </div>;
}
export function LandingAuthProvider({children}:{children:React.ReactNode}){
 const [mode,setMode]=useState<AuthMode|null>(null);
 const open=useCallback((next:AuthMode)=>setMode(next),[]);
 const close=useCallback(()=>setMode(null),[]);
 return <AuthContext.Provider value={{open}}>{children}{mode&&<LandingAuthSidebar mode={mode} onClose={close}/>}</AuthContext.Provider>;
}
export function LandingAuthTrigger({mode,children,className,variant='primary',size='md'}:{mode:AuthMode;children:React.ReactNode;className?:string;variant?:'primary'|'dark'|'yellow'|'outline'|'ghost';size?:'sm'|'md'|'lg'}){
 const context=useContext(AuthContext);if(!context)throw new Error('LandingAuthTrigger must be used inside LandingAuthProvider');
 return <Button type="button" variant={variant} size={size} className={className} onClick={()=>context.open(mode)}>{children}</Button>;
}
