import 'server-only';
import { db } from './db';

export const getTrack = (slug: string) =>
  db.track.findUnique({
    where: { slug },
    include: {
      modules: {
        where: { published: true },
        orderBy: { order: 'asc' },
        include: { sequences: { orderBy: { order: 'asc' } }, exercises: { orderBy: { order: 'asc' } }, challenge: true, _count: { select: { questions: true } } },
      },
    },
  });

export async function getModule(trackSlug: string, order: number) {
  const track = await db.track.findUnique({ where: { slug: trackSlug } });
  if (!track) return null;
  const mod = await db.module.findUnique({
    where: { trackId_order: { trackId: track.id, order } },
    include: { sequences: { orderBy: { order: 'asc' } }, exercises: { orderBy: { order: 'asc' } }, challenge: true },
  });
  if (!mod || !mod.published) return null;
  const count = await db.module.count({ where: { trackId: track.id, published: true } });
  return { track, mod, count };
}
