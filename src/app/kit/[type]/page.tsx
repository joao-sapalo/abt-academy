import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { KitEditor } from '@/components/client/kit';
import { Icon } from '@/components/ui';

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const u = await requireUser();
  const t = await getT();
  const item = await db.kitItem.findUnique({ where: { userId_type: { userId: u.id, type } } });
  if (!item) notFound();
  return (
    <div className="wrap max-w-3xl py-8">
      <Link href="/kit" className="no-print mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('kit.title')}</Link>
      <h1 className="h2">{item.title}</h1>
      {item.moduleOrder && <p className="muted no-print mt-1 text-sm">{t('kit.fromChallenge', { n: item.moduleOrder })}</p>}
      <KitEditor id={item.id} title={item.title} initial={item.content} labels={{ edit: t('kit.edit'), save: t('kit.save'), saved: t('kit.saved'), download: t('kit.download'), print: t('kit.print') }} />
    </div>
  );
}
