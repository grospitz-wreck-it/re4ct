'use client';
import {useState} from 'react';
import {Link} from '@/i18n/navigation';
import Image from 'next/image';
import {ArrowLeft, ArrowRight, Eye, EyeSlash, Sparkle} from '@phosphor-icons/react';
import {createClient} from '@/lib/supabase/client';
import {Button} from '@/components/ui/button';

export function AuthForm({mode,nextPath,locale}: {mode: 'login' | 'register';nextPath?:string;locale:string}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isRegister = mode === 'register';
  const isWorkspaceDestination=!!nextPath&&(nextPath==='/workspace'||nextPath.startsWith('/workspace/')||nextPath.startsWith('/workspace?')||nextPath==='/en/workspace'||nextPath.startsWith('/en/workspace/')||nextPath.startsWith('/en/workspace?'));
  const destination=isWorkspaceDestination?nextPath!:(locale==='en'?'/en/workspace':'/workspace');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const supabase = createClient();
      if (isRegister) {
        const callbackUrl=new URL('/auth/callback',window.location.origin); callbackUrl.searchParams.set('next',destination);
        const redirectTo=callbackUrl.toString();
        const {data, error: authError} = await supabase.auth.signUp({email, password, options: {emailRedirectTo: redirectTo, data: {full_name: name}}});
        if (authError) throw authError;
        if (data.session) window.location.assign(destination);
        else setMessage('Fast geschafft! Bitte bestätige deine E-Mail-Adresse.');
      } else {
        const {error: authError} = await supabase.auth.signInWithPassword({email, password});
        if (authError) throw authError;
        window.location.assign(destination);
      }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Das hat leider nicht funktioniert.'); }
    finally { setBusy(false); }
  }
  return <main className="grid min-h-screen bg-[#f7f5f0] lg:grid-cols-[1fr_.92fr]">
    <section className="relative flex min-h-[420px] flex-col overflow-hidden bg-[#171717] px-7 py-7 text-white sm:px-12 lg:min-h-screen lg:px-16 lg:py-12">
      <Link href="/" className="relative z-10 inline-flex w-fit items-center" aria-label="re4ct home"><Image src="/brand/react-logo.webp" alt="re4ct" width={156} height={48} priority className="h-10 w-auto object-contain" /></Link>
      <div className="relative z-10 my-auto max-w-xl py-16"><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-white/55"><Sparkle size={14} weight="fill" className="text-[#ffe500]"/> MAKE IT REACT</div><h1 className="whitespace-pre-line text-6xl font-black leading-[.9] tracking-[-.075em] sm:text-7xl">{isRegister ? 'Your ideas.\nYour impact.' : 'Good to\nhave you\nback.'}</h1><p className="mt-7 max-w-sm text-base leading-7 text-white/50">{isRegister ? 'Ein klarer Flow für alles, was du auf Social Media bewegst.' : 'Dein Content Studio wartet auf dich. Lass uns weitermachen.'}</p></div>
      <div className="relative z-10 flex items-center justify-between text-[10px] font-bold tracking-[.16em] text-white/30"><span>IDEA IN. IMPACT OUT.</span><span>© 2026 re4ct</span></div><div className="pointer-events-none absolute -bottom-36 -right-32 size-[440px] rounded-full border-[65px] border-[#ff2e93] opacity-90"/><div className="pointer-events-none absolute -bottom-12 -right-12 size-[230px] rounded-full border border-[#ffe500]/50"/>
    </section>
    <section className="flex items-center justify-center px-6 py-14 sm:px-12"><div className="w-full max-w-[420px]"><Link href="/" className="mb-12 inline-flex items-center gap-2 text-xs font-bold text-black/40 transition hover:text-black"><ArrowLeft size={15}/> Zurück zur Startseite</Link><p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">{isRegister ? 'START SOMETHING GOOD' : 'WELCOME BACK'}</p><h2 className="mt-3 text-4xl font-black tracking-[-.065em]">{isRegister ? 'Let’s get you started.' : 'Sign in to re4ct.'}</h2><p className="mt-3 text-sm leading-6 text-black/45">{isRegister ? 'Erstelle deinen Account. Dein Workspace ist nur ein paar Klicks entfernt.' : 'Melde dich an und mach dort weiter, wo du aufgehört hast.'}</p>
      <form onSubmit={submit} className="mt-9 space-y-5">{isRegister && <label className="block"><span className="mb-2 block text-xs font-bold text-black/65">Dein Name</span><input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="h-12 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10" placeholder="Wie sollen wir dich nennen?"/></label>}
      <label className="block"><span className="mb-2 block text-xs font-bold text-black/65">E-Mail-Adresse</span><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10" placeholder="du@beispiel.de"/></label>
      <label className="block"><span className="mb-2 block text-xs font-bold text-black/65">Passwort</span><span className="relative block"><input required minLength={8} type={showPassword?'text':'password'} autoComplete={isRegister?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-black/10 bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10" placeholder="Mindestens 8 Zeichen"/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Passwort verbergen':'Passwort anzeigen'} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-black/35 transition hover:bg-black/5 hover:text-black">{showPassword?<EyeSlash size={18}/>:<Eye size={18}/>}</button></span></label>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>}{message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{message}</p>}
      <Button type="submit" size="lg" disabled={busy} className="h-13 w-full justify-between px-5">{busy?'Einen Moment …':isRegister?'Account erstellen':'Anmelden'} <span className="grid size-8 place-items-center rounded-full bg-white/20"><ArrowRight size={17} weight="bold"/></span></Button></form>
      <p className="mt-7 text-center text-xs text-black/45">{isRegister?'Du hast schon einen Account?':'Noch kein re4ct Account?'} <Link className="font-bold text-[#e9167b] hover:underline" href={(isRegister?'/login':'/register')+(nextPath?'?next='+encodeURIComponent(nextPath):'')}>{isRegister?'Anmelden':'Jetzt registrieren'}</Link></p><p className="mt-12 text-center text-[10px] leading-5 text-black/30">Mit der Nutzung stimmst du unseren Nutzungsbedingungen und Datenschutzbestimmungen zu.</p>
    </div></section>
  </main>;
}
