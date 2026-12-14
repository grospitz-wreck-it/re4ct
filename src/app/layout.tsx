import type {Metadata} from 'next';
import {Geist, Geist_Mono} from 'next/font/google';
import {getLocale} from 'next-intl/server';
import './globals.css';
import {PwaRegister} from '@/components/pwa-register';

const geist = Geist({variable: '--font-geist-sans', subsets: ['latin']});
const geistMono = Geist_Mono({variable: '--font-geist-mono', subsets: ['latin']});

export const metadata: Metadata = {
  metadataBase: new URL('https://re4ct.app'),
  title: {default: 're4ct — Social Content, Reacted.', template: '%s — re4ct'},
  description: 'The AI-native content performance platform. Create once. Adapt everywhere. Learn from performance.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 're4ct' },
  icons: {
    icon: [{url: '/brand/react-logo-icon.webp', type: 'image/webp'}],
    shortcut: ['/brand/react-logo-icon.webp'],
    apple: [{url: '/brand/react-logo-icon.webp', type: 'image/webp'}]
  }
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' as const, themeColor: '#f7f5f0' };

export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const locale = await getLocale();
  return <html lang={locale === 'en' ? 'en' : 'de'} suppressHydrationWarning><body className={`${geist.variable} ${geistMono.variable}`}>{children}<PwaRegister/></body></html>;
}
