import { route, ok, notFound } from '@/lib/api';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';

export const GET = route<{ slug: string; r: string }>(async ({ locale }, { slug, r }) => {
  const track = await db.track.findUnique({ where: { slug } });
  if (!track || track.status === 'HIDDEN') return notFound();
  const res = await db.trackResource.findUnique({ where: { trackId_slug: { trackId: track.id, slug: r } } });
  if (!res) return notFound();
  return ok({ slug: res.slug, kind: res.kind, module: res.module, title: tr<string>(res.title, locale), description: tr<string>(res.description, locale), bodyMarkdown: tr<string>(res.body, locale) });
});
