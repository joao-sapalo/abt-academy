import { route, ok } from '@/lib/api';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';

/** Biblioteca de prompts para começar, dos percursos abertos. */
export const GET = route(async ({ locale }) => {
  const open = await db.track.findMany({ where: { status: 'AVAILABLE' }, orderBy: { order: 'asc' }, select: { slug: true, title: true } });
  const all = await db.starterPrompt.findMany({ where: { track: { in: open.map((t) => t.slug) } }, orderBy: [{ module: 'asc' }] });
  return ok({
    tracks: open.map((t) => ({
      slug: t.slug,
      title: tr<string>(t.title, locale),
      prompts: all.filter((p) => p.track === t.slug).map((p) => ({ id: p.id, title: tr<string>(p.title, locale), category: p.category, module: p.module, text: tr<string>(p.text, locale) })),
    })),
  });
});
