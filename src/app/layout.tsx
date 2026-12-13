import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { Header, Footer, BottomNav } from '@/components/chrome';
import { getLocale } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { SwRegister, OfflineBanner } from '@/components/client/pwa';

const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '500', '700', '800'], variable: '--font-montserrat', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'ABT Academy — Aprende. Cria. Transforma.', template: '%s · ABT Academy' },
  description: 'Formação gratuita da ABT Foundation: inteligência artificial e competências digitais, no telemóvel, ao teu ritmo.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/brand/abt-academy_icone-app.svg', apple: '/icons/icon-192.png' },
};
export const viewport: Viewport = { themeColor: '#1F7A5C', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, u] = await Promise.all([getLocale(), currentUser()]);
  return (
    <html lang={locale === 'pt' ? 'pt-AO' : locale} className={montserrat.variable}>
      <body className={`min-h-screen font-sans ${u?.dataSaver ? 'data-saver' : ''}`}>
        <OfflineBanner />
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer />
        <BottomNav />
        <SwRegister />
      </body>
    </html>
  );
}
