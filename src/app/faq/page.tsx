import { PageTitle } from '@/components/ui';
import { supportWhatsapp } from '@/lib/validate';
import { getT, pageMetadata } from '@/lib/i18n';
export const generateMetadata = pageMetadata('meta.faq', {}, { path: '/faq', description: 'seo.faqDesc' });
// O número de WhatsApp vem de SUPPORT_WHATSAPP, lido no servidor em cada pedido (não no build)
export const dynamic = 'force-dynamic';
const QA = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export default async function Page() {
  const t = await getT();
  const wa = supportWhatsapp(t('faq.waMessage'));
  return (
    <div className="wrap max-w-3xl py-10">
      <PageTitle title={t('meta.faq')} />
      <div className="space-y-3">{QA.map((n) => <details key={n} className="card p-5"><summary className="cursor-pointer font-extrabold">{t(`faq.q${n}`)}</summary><p className="mt-2">{t(`faq.a${n}`)}</p></details>)}</div>
      {wa && (
        <div className="card mt-6 p-5">
          <p className="font-extrabold">{t('faq.more')}</p>
          <p className="mt-1">{t('faq.moreText')}</p>
          <a className="btn-secondary mt-3" href={wa.href} target="_blank" rel="noopener noreferrer">WhatsApp · {wa.display}</a>
        </div>
      )}
    </div>
  );
}
