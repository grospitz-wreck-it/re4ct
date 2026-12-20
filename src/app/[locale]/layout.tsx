import {NextIntlClientProvider} from 'next-intl';
import {getMessages,setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {createAdminClient} from '@/lib/supabase/admin';

export const dynamic='force-dynamic';

export function generateStaticParams(){
 return routing.locales.map(locale=>({locale}));
}

export default async function LocaleLayout({children,params}:Readonly<{children:React.ReactNode;params:Promise<{locale:string}>}>){
 const {locale}=await params;
 if(!routing.locales.includes(locale as (typeof routing.locales)[number])){
  if(!/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale))notFound();
  try{
   const admin=createAdminClient();
   const {data}=await admin.from('platform_localization_languages').select('locale').eq('locale',locale).eq('enabled',true).maybeSingle();
   if(!data)notFound();
  }catch{notFound();}
 }
 setRequestLocale(locale);
 const messages=await getMessages();
 return <NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider>;
}
