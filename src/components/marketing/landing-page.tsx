import {Link} from '@/i18n/navigation';
import Image from 'next/image';
import {useTranslations,useLocale} from 'next-intl';
import {ArrowRight, ArrowUpRight, Check, InstagramLogo, LinkedinLogo, Play, Sparkle, YoutubeLogo} from '@phosphor-icons/react/dist/ssr';
import {LandingAuthTrigger} from '@/components/marketing/landing-auth-provider';
import {LocaleSwitcher} from '@/components/locale-switcher';

export function LandingPage() {
  const t = useTranslations();
  const en = useLocale()==='en';
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5f0] text-[#171717]">
      <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between border-b-2 border-[#171717] px-5 py-5 sm:px-8 lg:px-14">
        <Link href="/" className="group flex items-center gap-2" aria-label="re4ct home">
          <Image src="/brand/react-logo.webp" alt="re4ct" width={156} height={48} priority className="h-9 w-auto object-contain" />
          <span className="hidden rounded-full border border-black/10 px-2.5 py-1 text-[9px] font-bold tracking-[.18em] text-black/45 sm:inline">{en?'BETA SOON':'BALD IN DER BETA'}</span>
        </Link>
        <nav className="hidden items-center gap-9 text-[13px] font-semibold text-black/55 md:flex">
          <a className="transition hover:text-black" href="#product">{t('nav.product')}</a>
          <a className="transition hover:text-black" href="#studio">{t('nav.studio')}</a>
          <a className="transition hover:text-black" href="#workflow">{t('nav.workflow')}</a>
          <a className="transition hover:text-black" href="#pricing">{t('nav.pricing')}</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitcher />
          <LandingAuthTrigger mode="login" variant="ghost" size="sm" className="hidden sm:inline-flex">{t('nav.login')}</LandingAuthTrigger>
          <LandingAuthTrigger mode="register" size="sm" className="h-10 px-4">{t('nav.start')} <ArrowUpRight size={16} weight="bold" /></LandingAuthTrigger>
        </div>
      </header>

      <section id="product" className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:min-h-[690px] lg:grid-cols-[1.03fr_.97fr] lg:gap-8 lg:px-14 lg:pb-28 lg:pt-12">
        <div className="pointer-events-none absolute -left-44 top-16 size-[470px] rounded-full bg-[#ff2e93]/[.07] blur-[90px]" />
        <div className="relative z-10 max-w-[690px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-2 text-[10px] font-extrabold tracking-[.16em] text-black/55 shadow-sm">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#ff2e93] opacity-50"/><span className="relative inline-flex size-2 rounded-full bg-[#ff2e93]"/></span>
            {t('home.pill')}
          </div>
          <p className="mb-4 text-[11px] font-black tracking-[.24em] text-[#e9167b]">{t('home.eyebrow')}</p>
          <h1 className="max-w-[740px] whitespace-pre-line text-[clamp(3.5rem,7.2vw,7.3rem)] font-black leading-[.88] tracking-[-.085em]">{t('home.headline').split('\n').map((line, i) => <span key={line} className="block">{i === 1 ? <span className="relative inline-block">{line}<span className="absolute -bottom-1 left-0 -z-10 h-[.22em] w-full -rotate-1 bg-[#ffe500]"/></span> : line}</span>)}</h1>
          <p className="mt-8 max-w-[510px] text-[16px] leading-7 text-[#66615d] sm:text-[18px] sm:leading-8">{t('home.sub')}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LandingAuthTrigger mode="register" size="lg" className="group h-[56px] justify-between gap-8 rounded-full px-6">{t('home.cta')} <span className="grid size-8 place-items-center rounded-full bg-white/20 transition group-hover:translate-x-1"><ArrowRight size={18} weight="bold"/></span></LandingAuthTrigger>
            <a href="#workflow" className="inline-flex h-12 items-center gap-2 px-2 text-sm font-bold text-black/55 transition hover:text-black"><span className="grid size-8 place-items-center rounded-full border border-black/15"><Play size={12} weight="fill"/></span>{t('home.secondary')}</a>
          </div>
          <div className="mt-10 flex items-center gap-3 text-[11px] font-semibold text-black/40"><span className="flex -space-x-2"><span className="grid size-7 place-items-center rounded-full border-2 border-[#f7f5f0] bg-[#ffe500] text-[9px] font-black">AI</span><span className="grid size-7 place-items-center rounded-full border-2 border-[#f7f5f0] bg-[#ff2e93] text-[9px] font-black text-white">✳</span><span className="grid size-7 place-items-center rounded-full border-2 border-[#f7f5f0] bg-[#242424] text-[9px] font-black text-white">↗</span></span>{t('home.note')}</div>
        </div>

        <div id="studio" className="relative mx-auto w-full max-w-[620px] lg:ml-auto">
          <div className="absolute -right-4 -top-8 z-20 hidden rotate-6 rounded-2xl bg-[#ffe500] px-4 py-3 shadow-[0_12px_30px_rgba(0,0,0,.12)] sm:block animate-float-soft"><div className="flex items-center gap-2 text-[11px] font-black tracking-wide"><Sparkle size={16} weight="fill"/> IDEAS, MEET IMPACT.</div></div>
          <div className="relative overflow-hidden rounded-[30px] border-2 border-[#171717] bg-[#171717] p-4 shadow-[9px_9px_0_#171717] sm:rounded-[36px] sm:p-5">
            <div className="flex items-center justify-between border-b border-white/10 px-2 pb-4">
              <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-[#ff2e93]"/><span className="text-[10px] font-extrabold tracking-[.2em] text-white/55">{t('home.studioLabel')}</span></div>
              <div className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-white/25"/><span className="size-1.5 rounded-full bg-white/25"/><span className="size-1.5 rounded-full bg-[#ffe500]"/></div>
            </div>
            <div className="grid gap-3 pt-4 sm:grid-cols-[1fr_132px]">
              <div className="relative flex min-h-[370px] flex-col overflow-hidden rounded-[24px] border-2 border-[#171717] bg-[#ff2e93] p-6 sm:min-h-[420px] sm:p-8">
                <div className="relative z-10 flex items-center justify-between"><span className="rounded-full bg-black/10 px-3 py-1.5 text-[9px] font-black tracking-[.16em] text-[#2a1020]">NEW DROP / 04</span><span className="grid size-8 place-items-center rounded-full bg-[#ffe500] text-black"><ArrowUpRight size={16} weight="bold"/></span></div>
                <div className="relative z-10 mt-auto"><p className="mb-3 text-[10px] font-black tracking-[.2em] text-[#381329]/65">{t('home.proof')}</p><h2 className="whitespace-pre-line text-[clamp(2.5rem,5vw,4.7rem)] font-black leading-[.88] tracking-[-.08em] text-[#171717]">{t('home.previewTitle')}</h2><p className="mt-5 max-w-[220px] text-[12px] font-semibold leading-5 text-[#3a172b]/70">{t('home.previewCaption')}</p></div>
                <div className="pointer-events-none absolute -bottom-16 -right-14 size-64 rounded-full border-[34px] border-[#ffe500] sm:size-72"/><div className="pointer-events-none absolute -bottom-8 -right-7 size-44 rounded-full border-[1px] border-black/20 sm:size-52"/>
                <div className="absolute right-7 top-24 grid size-14 rotate-12 place-items-center rounded-2xl bg-[#ffe500] text-black shadow-lg animate-float-soft"><Sparkle size={28} weight="fill"/></div>
              </div>
              <div className="flex flex-row gap-3 sm:flex-col">
                <div className="flex flex-1 flex-col justify-between rounded-[22px] bg-[#292929] p-4 text-white sm:min-h-[190px]"><span className="text-[9px] font-bold tracking-[.16em] text-white/40">CHANNELS</span><div className="flex gap-2"><span className="grid size-8 place-items-center rounded-xl bg-white/10"><InstagramLogo size={17}/></span><span className="grid size-8 place-items-center rounded-xl bg-white/10"><LinkedinLogo size={17}/></span><span className="grid size-8 place-items-center rounded-xl bg-white/10"><YoutubeLogo size={17}/></span></div><p className="text-[11px] font-bold leading-4 text-white/75">One idea.<br/>Everywhere it matters.</p></div>
                <div className="flex flex-1 flex-col justify-between rounded-[22px] bg-[#ffe500] p-4 text-[#171717] sm:min-h-[190px]"><span className="text-[9px] font-black tracking-[.16em] text-black/45">AI COPILOT</span><Sparkle className="animate-pulse-pink" size={30} weight="fill"/><p className="text-[11px] font-extrabold leading-4">Sharper hooks.<br/>Stronger stories.</p><span className="flex items-center gap-1 text-[9px] font-black tracking-wide">MAKE IT REACT <ArrowRight size={12}/></span></div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3"><div className="flex items-center gap-2 text-[10px] font-semibold text-white/55"><span className="size-1.5 rounded-full bg-[#ffe500]"/> LIVE PREVIEW <span className="text-white/20">/</span> ALWAYS IN SYNC</div><div className="flex items-center gap-1 text-[10px] font-bold text-[#ffe500]">READY TO REACT <ArrowUpRight size={13}/></div></div>
          </div>
          <div className="absolute -bottom-7 -left-6 z-20 hidden rotate-[-5deg] items-center gap-2 rounded-2xl border border-black/5 bg-white px-4 py-3 shadow-[0_14px_35px_rgba(0,0,0,.12)] sm:flex"><span className="grid size-8 place-items-center rounded-xl bg-[#ffe500]"><Check size={17} weight="bold"/></span><div><p className="text-[10px] font-black">ONE CONTENT FLOW</p><p className="text-[9px] font-semibold text-black/40">{en?'Idea → Create → Publish → Learn':'Idee → Erstellen → Veröffentlichen → Lernen'}</p></div></div>
        </div>
      </section>

      <section id="workflow" className="border-y-2 border-[#171717] bg-[#fffefa] px-5 py-16 sm:px-8 lg:px-14 lg:py-20">
        <div className="mx-auto max-w-[1296px]"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="mb-3 text-[10px] font-black tracking-[.22em] text-[#e9167b]">{en?'LESS TOOL CHAOS. MORE GOOD CONTENT.':'WENIGER TOOL-CHAOS. MEHR GUTER CONTENT.'}</p><h2 className="max-w-[650px] text-4xl font-black leading-[.98] tracking-[-.065em] sm:text-6xl">{en?'Everything connected.':'Alles verbunden.'}<br/><span className="text-[#ff2e93]">{en?'Nothing in the way.':'Nichts steht im Weg.'}</span></h2></div><p className="max-w-[330px] text-sm leading-6 text-black/50">{en?'One clear flow instead of ten disconnected tools. Your ideas stay together – from the first thought to the result.':'Ein klarer Flow statt zehn verschiedener Tools. Deine Ideen bleiben zusammen – vom ersten Gedanken bis zum Ergebnis.'}</p></div>
          <div className="mt-12 grid gap-3 md:grid-cols-4">{[{n:'01',title:'Create',desc:en?'Turn an idea into a standout post.':'Aus einer Idee wird ein starker Beitrag.',icon:'✳',color:'bg-[#ffe500]'},{n:'02',title:'Adapt',desc:en?'One master. Tailored versions for every channel.':'Ein Master. Passende Varianten für jeden Kanal.',icon:'↗',color:'bg-[#ff2e93]'},{n:'03',title:'Publish',desc:en?'Approve, schedule and publish reliably.':'Freigeben, planen und zuverlässig veröffentlichen.',icon:'◷',color:'bg-[#171717]'},{n:'04',title:'Learn',desc:en?'Understand performance and create better content.':'Performance verstehen und bessere Inhalte machen.',icon:'↗',color:'bg-[#e9e5df]'}].map((item)=><div key={item.n} className="comic-card group rounded-[24px] bg-[#f7f5f0] p-5 transition duration-300 hover:-translate-y-1"><div className="flex items-center justify-between"><span className="text-[10px] font-black tracking-[.16em] text-black/35">{item.n} / FLOW</span><span className={`grid size-11 place-items-center rounded-2xl text-xl font-black ${item.color} ${item.color==='bg-[#171717]'?'text-white':'text-black'}`}>{item.icon}</span></div><h3 className="mt-12 text-2xl font-black tracking-[-.05em]">{item.title}</h3><p className="mt-2 max-w-[220px] text-sm leading-6 text-black/50">{item.desc}</p></div>)}</div>
        </div>
      </section>
      <footer id="pricing" className="mx-auto flex max-w-[1440px] flex-col gap-4 border-t-2 border-[#171717] px-5 py-8 text-[11px] font-semibold text-black/40 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-14"><Image src="/brand/react-logo.webp" alt="re4ct" width={156} height={48} className="h-8 w-auto object-contain" /><span>© 2026 re4ct · Create once. Adapt everywhere. Learn from performance.</span><div className="flex flex-wrap items-center gap-x-5 gap-y-2"><a href="mailto:hello@re4ct.app" className="hover:text-black">{en?"Contact":"Kontakt"}</a><Link href={en?"/terms":"/agb"} className="hover:text-black">{en?"Terms of use":"Nutzungsbedingungen"}</Link><Link href="/datenschutz" className="hover:text-black">{en?"Privacy":"Datenschutz"}</Link><Link href="/impressum" className="hover:text-black">{en?"Legal notice":"Impressum"}</Link></div></footer>
    </main>
  );
}
