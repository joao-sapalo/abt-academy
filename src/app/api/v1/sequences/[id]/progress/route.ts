import { route, readJson, ok, badRequest, fail } from '@/lib/api';
import { recordVideoProgress } from '@/lib/learning';

/**
 * Progresso do vídeo: posição atual, duração e mapa dos segundos vistos
 * (1 bit por segundo, base64, como o leitor do site). Enviar a cada 15 s, na pausa e no fim.
 */
export const PUT = route<{ id: string }>(async ({ req, user }, { id }) => {
  const b = await readJson(req, 8000);
  if (!b || typeof b.watchedMap !== 'string') return badRequest();
  const r = await recordVideoProgress(user.id, id, Number(b.positionSec), Number(b.durationSec), b.watchedMap);
  if (!r) return fail(422, 'rejected', 'Progresso não guardado (vídeo desconhecido, dados inválidos ou demasiados envios).');
  return ok({ completed: r.completed, watchedSec: r.watchedSec, durationSec: r.durationSec });
});
