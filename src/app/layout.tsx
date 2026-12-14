import type {Metadata} from 'next';
import {Geist, Geist_Mono} from 'next/font/google';
import {getLocale} from 'next-intl/server';
import './globals.css';

const geist = Geist({variable: '--font-geist-sans', subsets: ['latin']});
const geistMono = Geist_Mono({variable: '--font-geist-mono', subsets: ['latin']});

export const metadata: Metadata = {
  metadataBase: new URL('https://re4ct.app'),
  title: {default: 're4ct — Social Content, Reacted.', template: '%s — re4ct'},
  description: 'The AI-native content performance platform. Create once. Adapt everywhere. Learn from performance.',
  icons: {
    icon: [{url: '/brand/react-logo-icon.webp', type: 'image/webp'}],
    shortcut: ['/brand/react-logo-icon.webp'],
    apple: [{url: '/brand/react-logo-icon.webp', type: 'image/webp'}]
  }
};

export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const locale = await getLocale();
  return <html lang={locale === 'en' ? 'en' : 'de'} suppressHydrationWarning><body className={`${geist.variable} ${geistMono.variable}`}>{children}</body></html>;
}
