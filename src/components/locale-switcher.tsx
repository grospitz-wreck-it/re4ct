'use client';

import {useLocale} from 'next-intl';
import {usePathname,useRouter} from '@/i18n/navigation';

export function LocaleSwitcher({className=''}:{className?:string}) {
  const locale=useLocale();
  const pathname=usePathname();
  const router=useRouter();
  const nextLocale=locale==='de'?'en':'de';
  const flag=locale==='de'?'🇩🇪':'🇬🇧';
  const label=locale==='de'?'Switch language to English':'Sprache auf Deutsch wechseln';
  return <button
    type="button"
    onClick={()=>router.replace(pathname,{locale:nextLocale})}
    aria-label={label}
    title={label}
    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-black/10 bg-white px-3 text-sm font-bold text-black/70 shadow-sm transition hover:border-black/25 hover:bg-[#fff7cf] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9167b] ${className}`}
  >
    <span aria-hidden="true" className="text-lg leading-none">{flag}</span>
    <span className="text-[11px] uppercase tracking-wide">{nextLocale}</span>
  </button>;
}
