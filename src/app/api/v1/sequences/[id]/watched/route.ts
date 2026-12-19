import { route, readJson, ok, badRequest, notFound } from '@/lib/api';
import { setSequenceWatched } from '@/lib/learning';

/** Marcar (ou desmarcar) o vídeo como visto à mão, como o botão do site. */
export const PUT = route<{ id: string }>(async ({ req, user }, { id }) => {
  const b = await readJson(req, 500);
  if (!b || typeof b.completed !== 'boolean') return badRequest();
  const r = await setSequenceWatched(user.id, id, b.completed);
  return r ? ok(r) : notFound();
});
