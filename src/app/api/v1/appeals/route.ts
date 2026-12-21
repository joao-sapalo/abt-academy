import { route, readJson, ok, badRequest, fail, tooMany } from '@/lib/api';
import { db } from '@/lib/db';
import { rateLimit } from '@/lib/ratelimit';
import { createAppeal } from '@/lib/student';

/** As contestações do jovem e as respostas. */
export const GET = route(async ({ user }) => {
  const rows = await db.appeal.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  return ok({ appeals: rows.map((a) => ({ id: a.id, targetType: a.targetType, targetId: a.targetId, message: a.message, response: a.response, resolvedAt: a.resolvedAt, createdAt: a.createdAt })) });
});

/** Contestar uma nota: { targetType: 'QUIZ' | 'PROJECT' | 'CHALLENGE', targetId, message } (mínimo 10 caracteres). */
export const POST = route(async ({ req, user }) => {
  if (!(await rateLimit(`appeal:${user.id}`, 10, 86400))) return tooMany();
  const b = await readJson(req, 6000);
  if (!b) return badRequest();
  const a = await createAppeal(user.id, String(b.targetType ?? ''), String(b.targetId ?? ''), String(b.message ?? ''));
  return a ? ok({ id: a.id }, 201) : fail(422, 'rejected', 'Pedido inválido: escolha uma nota sua e explique em pelo menos 10 caracteres.');
});
