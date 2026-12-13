import { db } from '@/lib/db';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { trackProgress } from '@/lib/rules';
import { TrackCard } from '@/components/track-card';
import { PageTitle } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.tracks');
export default async function Page() {
  const [t, locale, u] = await Promise.all([getT(), getLocale(), currentUser()]);
  const tracks = await db.track.findMany({ where: { status: { not: 'HIDDEN' } }, orderBy: { order: 'asc' }, include: { _count: { select: { modules: true } } } });
  const percents = new Map<string, number>();
  if (u) for (const x of tracks.filter((x) => x.status === 'AVAILABLE')) percents.set(x.id, (await trackProgress(u.id, x.id)).percent);
  return (
    <div className="wrap py-10">
      <PageTitle eyebrow={t('brand.slogan')} title={t('nav.tracks')} lead={t('track.freeAccess')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.map((x) => <TrackCard key={x.id} track={x} locale={locale} t={t} moduleCount={x._count.modules} percent={percents.get(x.id) ?? null} />)}
      </div>
    </div>
  );
}
