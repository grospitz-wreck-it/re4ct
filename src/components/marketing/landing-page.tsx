import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {ArrowRight, ArrowUpRight, Check, InstagramLogo, LinkedinLogo, Play, Sparkle, YoutubeLogo} from '@phosphor-icons/react/dist/ssr';
import {Button} from '@/components/ui/button';

export function LandingPage() {
  const t = useTranslations();
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-14">
        <Link href="/" className="group flex items-center gap-2" aria-label="re4ct home">
          <span className="text-[29px] font-black tracking-[-.09em]">re4ct<span className="text-[#ff2e93]">.</span></span>
          <span className="hidden rounded-full border border-black/10 px-2.5 py-1 text-[9px] font-bold tracking-[.18em] text-black/45 sm:inline">BETA SOON</span>
        </Link>
        <nav className="hidden items-center gap-9 text-[13px] font-semibold text-black/55 md:flex">
          <a className="transition hover:text-black" href="#product">{t('nav.product')}</a>
          <a className="transition hover:text-black" href="#studio">{t('nav.studio')}</a>
          <a className="transition hover:text-black" href="#workflow">{t('nav.workflow')}</a>
          <a className="transition hover:text-black" href="#pricing">{t('nav.pricing')}</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/en" className="hidden text-[11px] f¶»§q«^