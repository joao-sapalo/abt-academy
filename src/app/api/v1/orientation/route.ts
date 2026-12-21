import { route, readJson, ok, badRequest, fail } from '@/lib/api';
import { recordOrientation } from '@/lib/student';

/** Próximos passos escolhidos no fim do percurso: { choices: ['EMPREGO', …], note? }. */
export const POST = route(async ({ req, user }) => {
  const b = await readJson(req, 4000);
  if (!b || !Array.isArray(b.choices)) return badRequest();
  const o = await recordOrientation(user.id, b.choices, b.note);
  return o ? ok({ ok: true }, 201) : fail(422, 'required', 'Escolha pelo menos uma opção.');
});
