import { route, readJson, ok, badRequest, notFound } from '@/lib/api';
import { closeQuiz } from '@/lib/learning';

/** Termina e corrige a tentativa. Pode levar as últimas respostas em { answers: { [questionId]: resposta } }. */
export const POST = route<{ id: string }>(async ({ req, user, locale }, { id }) => {
  const b = await readJson(req, 8000);
  if (!b) return badRequest();
  const answers = b.answers && typeof b.answers === 'object' && !Array.isArray(b.answers) ? (b.answers as Record<string, unknown>) : undefined;
  const r = await closeQuiz(user.id, id, locale, answers);
  return r ? ok(r) : notFound();
});
