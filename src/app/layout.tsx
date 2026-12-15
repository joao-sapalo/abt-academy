import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { Header, Footer, BottomNav } from '@/components/chrome';
import { getLocale, getT } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { appUrl } from '@/lib/validate';
import { SwRegister, OfflineBanner } from '@/components/client/pwa';

const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '500', '700', '800'], variable: '--font-montserrat', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return {
    metadataBase: new URL(appUrl()),
    title: { default: t('meta.default'), template: '%s · ABT Academy' },
    description: t('meta.description'),
    applicationName: 'ABT Academy',
    openGraph: {
      type: 'website',
      siteName: 'ABT Academy',
      title: t('meta.default'),
      description: t('meta.description'),
      locale: { pt: 'pt_AO', fr: 'fr_FR', en: 'en_GB' }[locale] ?? 'pt_AO',
      images: [{ url: '/icons/icon-512.png', width: 512, height: 512, alt: 'ABT Academy' }],
    },
    twitter: { card: 'summary', title: t('meta.default'), description: t('meta.description'), images: ['/icons/icon-512.png'] },
    manifest: '/manifest.webmanifest',
    icons: { icon: '/brand/abt-academy_icone-app.svg', apple: '/icons/icon-192.png' },
  };
}
export const viewport: Viewport = { themeColor: '#1F7A5C', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, u, t] = await Promise.all([getLocale(), currentUser(), getT()]);
  return (
    <html lang={locale === 'pt' ? 'pt-AO' : locale} className={montserrat.variable}>
      <body className={`min-h-screen font-sans ${u?.dataSaver ? 'data-saver' : ''}`}>
        <OfflineBanner text={t('offline.banner')} />
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer />
        <BottomNav />
        <SwRegister />
      </body>
    </html>
  );
}
