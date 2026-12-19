import { publicRoute, ok } from '@/lib/api';
import { endAppSession } from '@/lib/api-auth';

/** Sair neste aparelho: o token de acesso e o de renovação deixam de valer. */
export const POST = publicRoute(async (req) => {
  await endAppSession(req.headers);
  return ok({ ok: true });
});
