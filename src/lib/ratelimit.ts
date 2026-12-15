import { db } from './db';

/**
 * Limite de tentativas guardado na base de dados (funciona com várias instâncias).
 * O incremento é atómico: pedidos em paralelo não passam o limite.
 */
export async function rateLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  const now = new Date();
  const inc = await db.rateLimit.updateMany({ where: { key, resetAt: { gt: now }, count: { lt: max } }, data: { count: { increment: 1 } } });
  if (inc.count) return true;
  const row = await db.rateLimit.findUnique({ where: { key } });
  if (row && row.resetAt > now) return false; // janela em curso e limite atingido
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  await db.rateLimit.upsert({ where: { key }, create: { key, count: 1, resetAt }, update: { count: 1, resetAt } });
  // Limpeza ocasional das janelas expiradas
  if (Math.random() < 0.01) await db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } });
  return true;
}
