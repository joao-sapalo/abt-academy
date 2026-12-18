import { getT, pageMetadata } from '@/lib/i18n';
import { FoundationLogo, Bandeau, ButtonLink } from '@/components/ui';
export const generateMetadata = pageMetadata('meta.about', {}, { path: '/sobre', description: 'seo.aboutDesc' });
export default async function Page() {
  const t = await getT();
  return (
    <div className="wrap max-w-3xl py-10">
      <p className="eyebrow">ABT Academy</p>
      <h1 className="h2 mt-2">{t('brand.initiative')}</h1>
      <p className="mt-4 text-[17px]">{t('about.p1')}</p>
      <p className="mt-4 text-[17px]">{t('about.p2')}</p>
      <h2 className="h3 mt-10">ABT Foundation</h2>
      <ul className="mt-3 space-y-2">
        <li className="flex items-center gap-3"><Bandeau tone="malaquite">Academy</Bandeau> {t('about.academy')}</li>
        <li className="flex items-center gap-3"><Bandeau tone="filete">Accelerator</Bandeau> {t('about.accelerator')}</li>
        <li className="flex items-center gap-3"><Bandeau tone="filete">{t('about.desafiosName')}</Bandeau> {t('about.desafios')}</li>
      </ul>
      <div className="mt-10 rounded-3xl bg-noite p-6"><FoundationLogo variant="dark" className="h-10 w-auto" /><p className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-areia/80">{t('brand.signature')}</p></div>
      <ButtonLink href="/registo" className="mt-8">{t('home.ctaStart')}</ButtonLink>
    </div>
  );
}
