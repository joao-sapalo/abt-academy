import { route, ok, notFound } from '@/lib/api';
import { db } from '@/lib/db';
import { attemptView } from '@/lib/api-views';

/** Retomar uma tentativa (perguntas e respostas já guardadas). */
export const GET = route<{ id: string }>(async ({ user, locale }, { id }) => {
  const a = await db.quizAttempt.findFirst({ where: { id, userId: user.id } });
  return a ? ok(await attemptView(a, locale)) : notFound();
});
