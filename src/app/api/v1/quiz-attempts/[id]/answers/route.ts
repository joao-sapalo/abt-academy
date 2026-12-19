import { route, readJson, ok, badRequest, fail } from '@/lib/api';
import { storeQuizAnswer } from '@/lib/learning';

/** Guarda uma resposta (índices ORIGINAIS das opções). */
export const PUT = route<{ id: string }>(async ({ req, user }, { id }) => {
  const b = await readJson(req, 2000);
  if (!b || typeof b.questionId !== 'string') return badRequest();
  const saved = await storeQuizAnswer(user.id, id, b.questionId, b.answer ?? null);
  return saved ? ok({ ok: true }) : fail(409, 'not_saved', 'Tentativa terminada, desconhecida ou pergunta fora da tentativa.');
});
