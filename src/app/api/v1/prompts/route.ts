import { route, readJson, ok, badRequest, fail } from '@/lib/api';
import { db } from '@/lib/db';
import { upsertPrompt, MAX_PROMPTS } from '@/lib/student';

const view = (p: { id: string; title: string; category: string; text: string; favorite: boolean; updatedAt: Date }) =>
  ({ id: p.id, title: p.title, category: p.category, text: p.text, favorite: p.favorite, updatedAt: p.updatedAt });

/** Os prompts do jovem (filtro opcional ?category=). */
export const GET = route(async ({ req, user }) => {
  const category = new URL(req.url).searchParams.get('category');
  const [prompts, cats] = await Promise.all([
    db.promptItem.findMany({ where: { userId: user.id, ...(category ? { category } : {}) }, orderBy: { updatedAt: 'desc' } }),
    db.promptItem.groupBy({ by: ['category'], where: { userId: user.id }, _count: true }),
  ]);
  return ok({ prompts: prompts.map(view), categories: cats.map((c) => ({ name: c.category, count: c._count })), max: MAX_PROMPTS });
});

/** Novo prompt: { title, category, text, favorite? }. */
export const POST = route(async ({ req, user }) => {
  const b = await readJson(req, 20_000);
  if (!b) return badRequest();
  const p = await upsertPrompt(user.id, null, b);
  return p ? ok(view(p), 201) : fail(422, 'rejected', 'Texto vazio ou limite de prompts atingido.');
});
