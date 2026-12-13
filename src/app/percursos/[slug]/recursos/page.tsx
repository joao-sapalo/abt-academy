import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { Icon, Bandeau } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.resources');
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const track = await db.track.findUnique({ where: { slug }, include: { resources: { orderBy: [{ kind: 'desc' }, { order: 'asc' }] } } });
  if (!track || track.status !== 'AVAILABLE' || !track.resources.length) notFound();
  const groups = [
    { kind: 'TEMPLATE', title: t('resources.templates'), lead: t('resources.templatesLead') },
    { kind: 'CASE', title: t('resources.cases'), lead: t('resources.casesLead') },
  ];
  return (
    <div className="wrap max-w-3xl py-8">
      <Link href={`/percursos/${slug}`} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{tr(track.title, locale)}</Link>
      <h1 className="h2">{t('resources.title')}</h1>
      {!track.isCore && (
        <Link href="/kit/calculadora" className="mt-6 flex items-center gap-4 rounded-3xl bg-malaquite p-5 text-areia">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-areia/15 text-xl font-extrabold">Kz</span>
          <span className="flex-1 font-extrabold">{t('calc.title')}</span><Icon name="arrow" />
        </Link>
      )}
      {groups.map((g) => {
        const items = track.resources.filter((r) => r.kind === g.kind);
        if (!items.length) return null;
        return (
          <section key={g.kind} className="mt-8">
            <h2 className="h3">{g.title}</h2>
            <p className="muted mt-1 text-sm">{g.lead}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {items.map((r) => (
                <li key={r.id}>
                  <Link href={`/percursos/${slug}/recursos/${r.slug}`} className="card flex h-full items-start gap-3 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-noite text-sm font-extrabold text-areia">{r.order}</span>
                    <span className="flex-1"><span className="block font-bold">{tr(r.title, locale)}</span><span className="text-sm muted">{tr(r.description, locale)}</span>
                      {r.module && <Bandeau tone="filete" className="mt-2">{t('module.module', { n: r.module })}</Bandeau>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
