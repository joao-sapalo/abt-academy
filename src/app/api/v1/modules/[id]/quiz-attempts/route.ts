import { route, ok, fail } from '@/lib/api';
import { openQuiz } from '@/lib/learning';
import { attemptView } from '@/lib/api-views';

/** Começa uma tentativa do quiz do módulo, ou devolve a que está em curso. */
export const POST = route<{ id: string }>(async ({ user, locale }, { id }) => {
  const a = await openQuiz(user.id, id);
  if (!a) return fail(404, 'no_quiz', 'Este módulo não tem quiz.');
  return ok(await attemptView(a, locale), 201);
});
