import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';

export default function PrivacyPage() {
  const t=useTranslations('privacy');
  const legal=useTranslations('terms');
  const locale=useLocale();
  const en=locale==='en';
  const sections=['controller','account','content','ai','purpose','recipients','rights','contact'] as const;
  return <main className="min-h-screen bg-[#f7f5f0] px-5 py-12 text-[#171717] sm:px-8 lg:px-14">
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm font-bold text-[#e9167b] hover:underline">← re4ct</Link>
      <p className="mt-10 text-[10px] font-black tracking-[.2em] text-[#e9167b]">RE4CT / PRIVACY</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-6xl">{t('title')}</h1>
      <p className="mt-5 text-lg leading-8 text-black/60">{t('intro')}</p>
      <div role="note" className="mt-8 rounded-2xl border-2 border-[#171717] bg-[#fff3bf] p-5 text-sm font-semibold leading-6 shadow-[4px_4px_0_#171717]">{t('draft')}</div>
      <div className="mt-10 space-y-8">{sections.map(section=><section key={section} className="border-b border-black/10 pb-7">
        <h2 className="text-xl font-black tracking-tight">{t(`${section}Title`)}</h2>
        <p className="mt-3 text-[15px] leading-7 text-black/65">{t(section)}</p>
      </section>)}</div>
      <footer className="mt-14 flex flex-wrap gap-x-6 gap-y-3 border-t border-black/10 pt-6 text-xs font-bold text-black/45"><Link href={en?"/terms":"/agb"} className="hover:text-[#e9167b]">{legal("termsLink")}</Link><Link href="/datenschutz" className="hover:text-[#e9167b]">{legal("privacy")}</Link><Link href="/impressum" className="hover:text-[#e9167b]">{legal("imprintLink")}</Link></footer>
    </div>
  </main>;
}
