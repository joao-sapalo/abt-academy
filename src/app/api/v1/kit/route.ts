import { route, ok } from '@/lib/api';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';
import { kitName } from '@/lib/tracks';
import { MAX_PROMPTS } from '@/lib/student';

/**
 * O Starter Kit do jovem: um lugar por desafio de cada percurso aberto (com a peça, se já existir),
 * as peças guardadas e o número de prompts.
 */
export const GET = route(async ({ user, locale }) => {
  const [items, promptCount, tracks] = await Promise.all([
    db.kitItem.findMany({ where: { userId: user.id }, orderBy: [{ moduleOrder: 'asc' }, { createdAt: 'asc' }] }),
    db.promptItem.count({ where: { userId: user.id } }),
    db.track.findMany({ where: { status: 'AVAILABLE' }, orderBy: { order: 'asc' }, include: { modules: { where: { published: true }, orderBy: { order: 'asc' }, include: { challenge: true } } } }),
  ]);
  const item = (type: string) => {
    const i = items.find((x) => x.type === type);
    return i ? { id: i.id, type: i.type, title: i.title, content: i.content, moduleOrder: i.moduleOrder, updatedAt: i.updatedAt } : null;
  };
  return ok({
    tracks: tracks.map((t) => ({
      slug: t.slug,
      title: tr<string>(t.title, locale),
      kitName: kitName(t.slug),
      slots: t.modules.filter((m) => m.challenge).map((m) => ({ moduleOrder: m.order, moduleTitle: tr<string>(m.title, locale), type: m.challenge!.kitType, title: tr<string>(m.challenge!.kitTitle, locale), item: item(m.challenge!.kitType) })),
    })),
    items: items.map((i) => item(i.type)),
    promptCount,
    maxPrompts: MAX_PROMPTS,
  });
});
