import { route, readJson, ok, badRequest, notFound } from '@/lib/api';
import { upsertPrompt, removePrompt } from '@/lib/student';

export const PUT = route<{ id: string }>(async ({ req, user }, { id }) => {
  const b = await readJson(req, 20_000);
  if (!b) return badRequest();
  const p = await upsertPrompt(user.id, id, b);
  return p ? ok({ id: p.id, title: p.title, category: p.category, text: p.text, favorite: p.favorite, updatedAt: p.updatedAt }) : notFound();
});

export const DELETE = route<{ id: string }>(async ({ user }, { id }) => ((await removePrompt(user.id, id)) ? ok({ ok: true }) : notFound()));
