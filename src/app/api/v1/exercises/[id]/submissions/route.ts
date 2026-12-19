import { route, readJson, ok, badRequest } from '@/lib/api';
import { gradeExercise } from '@/lib/learning';

/** Corrige um exercício. answers[i] responde à pergunta i, em índices ORIGINAIS das opções. */
export const POST = route<{ id: string }>(async ({ req, user, locale }, { id }) => {
  const b = await readJson(req, 8000);
  if (!b || !Array.isArray(b.answers)) return badRequest();
  const r = await gradeExercise(user.id, id, b.answers, locale);
  return r ? ok(r) : badRequest('Exercício desconhecido ou respostas inválidas.');
});
