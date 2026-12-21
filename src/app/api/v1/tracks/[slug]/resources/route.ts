import { route, ok, notFound } from '@/lib/api';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';

/** Modelos e casos práticos do percurso (sem o texto completo). */
export const GET = route<{ slug: string }>(async ({ locale }, { slug }) => {
  const track = await db.track.findUnique({ where: { slug }, include: { resources: { orderBy: [{ kind: 'desc' }, { order: 'asc' }] } } });
  if (!track || track.status === 'HIDDEN') return notFound();
  return ok({
    resources: track.resources.map((r) => ({ slug: r.slug, kind: r.kind, order: r.order, module: r.module, title: tr<string>(r.title, locale), description: tr<string>(r.description, locale) })),
  });
});
