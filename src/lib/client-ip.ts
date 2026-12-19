import 'server-only';
import { headers } from 'next/headers';
import { rateLimit } from './ratelimit';

/**
 * Endereço IP do visitante a partir dos cabeçalhos do pedido. null = desconhecido.
 * Em produção, app.js calcula-o a partir da ligação e grava-o em x-abt-client-ip (substituindo o que o visitante enviar).
 * Sem app.js (npm run dev), usa a última entrada de X-Forwarded-For, a que o proxy acrescentou.
 * Nunca a primeira entrada: essa é escrita pelo próprio visitante e serviria para contornar os limites.
 */
export function ipFromHeaders(h: Pick<Headers, 'get'>): string | null {
  const set = h.get('x-abt-client-ip');
  if (set) return set === 'unknown' ? null : set;
  const xff = h.get('x-forwarded-for');
  return xff?.split(',').map((s) => s.trim()).filter(Boolean).pop() || null;
}

export async function clientIp(): Promise<string | null> {
  return ipFromHeaders(await headers());
}

/**
 * Limite de tentativas por IP. Se o IP não for conhecido, usa um contador comum com um teto 20 vezes maior,
 * para não bloquear todos os visitantes ao mesmo tempo (os limites por conta continuam a valer).
 */
export async function limitForIp(ip: string | null, name: string, max: number, windowSec: number): Promise<boolean> {
  return ip ? rateLimit(`${name}:${ip}`, max, windowSec) : rateLimit(`${name}:*`, max * 20, windowSec);
}

export async function ipLimit(name: string, max: number, windowSec: number): Promise<boolean> {
  return limitForIp(await clientIp(), name, max, windowSec);
}
