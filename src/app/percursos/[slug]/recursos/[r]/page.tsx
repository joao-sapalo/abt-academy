import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { Icon, RichText } from '@/components/ui';
import { PrintButton } from '@/components/client/print';

export const generateMetadata = pageMetadata('meta.resource');
export default async function Page({ params }: { params: Promise<{ slug: string; r: string }> }) {
  const { slug, r } = await params;
  await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const track = await db.track.findUnique({ where: { slug } });
  if (!track || track.status !== 'AVAILABLE') notFound();
  const res = await db.trackResource.findUnique({ where: { trackId_slug: { trackId: track.id, slug: r } } });
  if (!res) notFound();
  return (
    <div className="wrap max-w-3xl py-8">
      <Link href={`/percursos/${slug}/recursos`} className="no-print mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('resources.title')}</Link>
      <h1 className="h2">{tr(res.title, locale)}</h1>
      <p className="muted mt-1">{tr(res.description, locale)}</p>
      <div className="no-print mt-5 flex flex-wrap gap-3">
        <a href={`/percursos/${slug}/recursos/${r}/descarregar`} className="btn-secondary btn-sm">{t('resources.download')}</a>
        <PrintButton label={t('resources.print')} />
      </div>
      <article className="card mt-6 p-5 sm:p-7"><RichText text={tr(res.body, locale)} /></article>
    </div>
  );
}
