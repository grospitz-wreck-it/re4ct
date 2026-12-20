'use client';
import {useState} from 'react';
import {Link} from '@/i18n/navigation';
import Image from 'next/image';
import {ArrowLeft, ArrowRight, Eye, EyeSlash, Sparkle} from '@phosphor-icons/react';
import {createClient} from '@/lib/supabase/client';
import {Button} from '@/components/ui/button';

export function AuthForm({mode,nextPath,locale}: {mode:'login'|'register';nextPath?:string;locale:string}) {
 const [activeMode,setActiveMode]=useState<'login'|'register'>(mode);
 const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [name,setName]=useState('');
 const [showPassword,setShowPassword]=useState(false); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState('');
 const isRegister=activeMode==='register';
 const en=locale==='en';
 const c={back:en?'Back to home':'Zur Startseite',regTitle:en?'Your next chapter.':'Dein nächstes Kapitel.',loginTitle:en?'Good to see you.':'Schön, dass du da bist.',regIntro:en?'Create your account and bring your content ideas to life.':'Erstelle deinen Account und bring deine Content-Ideen in Bewegung.',loginIntro:en?'Sign in and pick up where you left off.':'Melde dich an und mach dort weiter, wo du aufgehört hast.',name:en?'Your name':'Dein Name',nameHint:en?'What should we call you?':'Wie sollen wir dich nennen?',email:en?'Email address':'E-Mail-Adresse',password:en?'Password':'Passwort',passwordHint:en?'At least 8 characters':'Mindestens 8 Zeichen',hide:en?'Hide password':'Passwort verbergen',show:en?'Show password':'Passwort anzeigen',busy:en?'One moment …':'Einen Moment …',create:en?'Create account':'Account erstellen',login:en?'Sign in':'Anmelden',has:en?'Already have an account?':'Du hast schon einen Account?',none:en?'New to re4ct?':'Noch kein re4ct Account?',register:en?'Create an account':'Jetzt registrieren',terms:en?'By using re4ct, you agree to our Terms and Privacy Policy.':'Mit der Nutzung stimmst du unseren Nutzungsbedingungen und Datenschutzbestimmungen zu.',panelReg:en?'A clear flow for everything you create on social media.':'Ein klarer Flow für alles, was du auf Social Media bewegst.',panelLogin:en?'Your content studio is waiting. Let’s keep going.':'Dein Content Studio wartet auf dich. Lass uns weitermachen.'};
 const safeNext=!!nextPath&&(nextPath==='/workspace'||nextPath.startsWith('/workspace/')||nextPath.startsWith('/workspace?')||nextPath==='/en/workspace'||nextPath.startsWith('/en/workspace/')||nextPath.startsWith('/en/workspace?'));
 const destination=safeNext?nextPath!:(locale==='en'?'/en/workspace':'/workspace');
 function switchMode(next:'login'|'register') { setActiveMode(next); setError(''); setMessage(''); setShowPassword(false); const route=(locale==='en'?'/en':'')+(next==='login'?'/login':'/register')+(nextPath?'?next='+encodeURIComponent(nextPath):''); window.history.replaceState(null,'',route); }
 async function submit(event:React.FormEvent<HTMLFormElement>) {
  event.preventDefault(); setBusy(true); setError(''); setMessage('');
  try { const supabase=createClient();
   if(isRegister) { const callbackUrl=new URL('/auth/callback',window.location.origin); callbackUrl.searchParams.set('next',destination); const {data,error:authError}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:callbackUrl.toString(),data:{full_name:name}}}); if(authError)throw authError; if(data.session)window.location.assign(destination); else setMessage(en?'Almost there! Please confirm your email address.':'Fast geschafft! Bitte bestätige deine E-Mail-Adresse.'); }
   else { const {error:authError}=await supabase.auth.signInWithPassword({email,password}); if(authError)throw authError; window.location.assign(destination); }
  } catch(caught) { setError(caught instanceof Error?caught.message:en?'Something went wrong.':'Das hat leider nicht funktioniert.'); } finally { setBusy(false); }
 }
 return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f5f0] px-4 py-10 sm:px-8">
  <div className="pointer-events-none absolute -left-36 top-12 size-[420px] rounded-full bg-[#ff2e93]/10 blur-[100px]"/><div className="pointer-events-none absolute -bottom-48 -right-32 size-[520px] rounded-full bg-[#ffe500]/25 blur-[100px]"/>
  <div className="relative z-10 w-full max-w-[1040px]">
   <div className="mb-6 flex items-center justify-between"><Link href="/" aria-label="re4ct Startseite"><Image src="/brand/react-logo.webp" alt="re4ct" width={156} height={48} priority className="h-9 w-auto object-contain"/></Link><Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-black/45 hover:text-black"><ArrowLeft size={15}/> {c.back}</Link></div>
   <section className="relative min-h-[650px] overflow-hidden rounded-[30px] border-2 border-[#171717] bg-white shadow-[9px_9px_0_#171717] md:grid md:min-h-[610px] md:grid-cols-2">
    <div className="relative z-10 flex items-center px-6 py-10 sm:px-12 md:col-start-2 md:px-12 lg:px-16"><div className="w-full max-w-[390px]">
     <div className="mb-7 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#ffe500] px-3 py-2 text-[9px] font-black tracking-[.17em] shadow-[3px_3px_0_#171717]"><Sparkle size={13} weight="fill"/> MAKE IT REACT</div>
     <p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">{isRegister?'START SOMETHING GOOD':'WELCOME BACK'}</p><h1 className="mt-3 text-4xl font-black leading-[.96] tracking-[-.07em] sm:text-5xl">{isRegister?c.regTitle:c.loginTitle}</h1>
     <p className="mt-4 max-w-sm text-sm leading-6 text-black/50">{isRegister?c.regIntro:c.loginIntro}</p>
     <form onSubmit={submit} className="mt-8 space-y-4">
      {isRegister&&<label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{c.name}</span><input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder={c.nameHint}/></label>}
      <label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{c.email}</span><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder="du@beispiel.de"/></label>
      <label className="block"><span className="mb-2 block text-xs font-bold text-black/70">{c.password}</span><span className="relative block"><input required minLength={8} type={showPassword?'text':'password'} autoComplete={isRegister?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-xl border-2 border-[#171717]/15 bg-[#f7f5f0] px-4 pr-12 text-sm outline-none transition focus:border-[#ff2e93] focus:shadow-[3px_3px_0_#ff2e93]" placeholder={c.passwordHint}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?c.hide:c.show} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-black/40 hover:bg-black/5">{showPassword?<EyeSlash size={18}/>:<Eye size={18}/>}</button></span></label>
      {error&&<p role="alert" className="rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{message}</p>}
      <Button type="submit" size="lg" disabled={busy} className="h-14 w-full justify-between rounded-xl border-2 border-[#171717] px-5 shadow-[4px_4px_0_#171717]">{busy?c.busy:isRegister?c.create:c.login}<span className="grid size-8 place-items-center rounded-full bg-white/20"><ArrowRight size={17} weight="bold"/></span></Button>
     </form>
     <p className="mt-6 text-center text-xs text-black/50">{isRegister?c.has:c.none} <button type="button" onClick={()=>switchMode(isRegister?'login':'register')} className="font-black text-[#e9167b] underline decoration-2 underline-offset-4">{isRegister?c.login:c.register}</button></p>
     <p className="mt-8 text-center text-[10px] leading-5 text-black/30">{c.terms}</p>
    </div></div>
    <div className={'absolute inset-y-0 left-0 hidden w-1/2 overflow-hidden bg-[#171717] text-white transition-transform duration-700 [transition-timing-function:cubic-bezier(.22,1,.36,1)] md:block '+(isRegister?'translate-x-full':'')}>
     <div className="relative flex h-full flex-col justify-between overflow-hidden p-10 lg:p-14"><div className="relative z-10 flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-white/45"><span className="size-2 rounded-full bg-[#ff2e93]"/> IDEA IN. IMPACT OUT.</div>
      <div className="relative z-10"><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-2 text-[10px] font-bold tracking-[.16em] text-white/65"><Sparkle size={14} weight="fill" className="text-[#ffe500]"/> YOUR CONTENT STUDIO</div><h2 className="whitespace-pre-line text-5xl font-black leading-[.9] tracking-[-.075em] lg:text-6xl">{isRegister?'Your ideas.\\nYour impact.':'Good to\\nhave you\\nback.'}</h2><p className="mt-7 max-w-[310px] text-sm leading-7 text-white/55">{isRegister?c.panelReg:c.panelLogin}</p><div className="mt-9 flex gap-2"><span className="h-2 w-10 rounded-full bg-[#ff2e93]"/><span className="h-2 w-2 rounded-full bg-white/25"/><span className="h-2 w-2 rounded-full bg-white/25"/></div></div>
      <div className="relative z-10 text-[9px] font-bold tracking-[.18em] text-white/30">CREATE ONCE. ADAPT EVERYWHERE.</div><div className="pointer-events-none absolute -bottom-32 -right-28 size-[360px] rounded-full border-[55px] border-[#ff2e93]"/><div className="pointer-events-none absolute -bottom-10 -right-8 size-[210px] rounded-full border border-[#ffe500]/60"/>
     </div>
    </div>
    <div className="border-t-2 border-[#171717] bg-[#171717] px-6 py-5 text-white md:hidden"><p className="text-[9px] font-black tracking-[.18em] text-[#ffe500]">{isRegister?'YOUR IDEAS. YOUR IMPACT.':'WELCOME BACK.'}</p><p className="mt-1 text-xs text-white/65">{isRegister?'Ein klarer Flow für alles, was du auf Social Media bewegst.':'Dein Content Studio wartet auf dich.'}</p></div>
   </section><p className="mt-7 text-center text-[10px] font-semibold tracking-[.14em] text-black/30">RE4CT · CONTENT PERFORMANCE PLATFORM</p>
  </div>
 </main>;
}