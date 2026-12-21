import { route, ok, fail } from '@/lib/api';
import { adoptStarterPrompt } from '@/lib/student';

/** Copiar um prompt da biblioteca para os do jovem. */
export const POST = route<{ id: string }>(async ({ user, locale }, { id }) => {
  const p = await adoptStarterPrompt(user.id, id, locale);
  return p ? ok({ id: p.id, title: p.title, category: p.category, text: p.text, favorite: p.favorite, updatedAt: p.updatedAt }, 201) : fail(404, 'not_found', 'Prompt desconhecido ou limite atingido.');
});
