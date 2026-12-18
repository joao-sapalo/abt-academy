// Mapa dos segundos vistos de um vídeo: 1 bit por segundo, em base64.
// Puro (sem base de dados): usado pela ação do servidor e pelos testes.

export const WATCH_DONE = 0.9; // vídeo visto: 90% dos segundos realmente vistos
export const MAX_DURATION = 4 * 3600;

export function decodeMap(b64: string | null | undefined, seconds: number): Uint8Array {
  const out = new Uint8Array(Math.ceil(seconds / 8));
  if (!b64) return out;
  let raw: Buffer;
  try { raw = Buffer.from(b64, 'base64'); } catch { return out; }
  out.set(raw.subarray(0, out.length));
  // Bits para lá do fim do vídeo não contam
  const extra = out.length * 8 - seconds;
  if (extra > 0 && out.length) out[out.length - 1] &= 0xff >> extra;
  return out;
}

export const encodeMap = (m: Uint8Array) => Buffer.from(m).toString('base64');

export function countBits(m: Uint8Array) {
  let n = 0;
  for (const b of m) { let x = b; while (x) { n += x & 1; x >>= 1; } }
  return n;
}

/**
 * Junta o que o aparelho diz ter visto ao que já estava guardado.
 * Recusa ganhos impossíveis: no máximo 2,1 s de vídeo por segundo de relógio (velocidade 2×) e 30 s de margem.
 */
export function mergeWatch(stored: string | null | undefined, reported: string, seconds: number, elapsedSec: number) {
  const a = decodeMap(stored, seconds);
  const b = decodeMap(reported, seconds);
  const before = countBits(a);
  const merged = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) merged[i] = a[i] | b[i];
  const after = countBits(merged);
  const allowed = Math.max(0, elapsedSec) * 2.1 + 30;
  if (after - before > allowed) return { map: encodeMap(a), watched: before, rejected: true };
  return { map: encodeMap(merged), watched: after, rejected: false };
}

export const isWatched = (watched: number, seconds: number) => seconds > 0 && watched >= Math.floor(seconds * WATCH_DONE);
