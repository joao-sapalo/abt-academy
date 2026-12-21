import { route, readJson, ok, badRequest, notFound } from '@/lib/api';
import { updateKitItem } from '@/lib/student';

/** Editar o texto de uma peça do Starter Kit. */
export const PUT = route<{ id: string }>(async ({ req, user }, { id }) => {
  const b = await readJson(req, 120_000);
  if (!b || typeof b.content !== 'string') return badRequest();
  return (await updateKitItem(user.id, id, b.content)) ? ok({ ok: true }) : notFound();
});
