import 'server-only';
import type { User } from '@prisma/client';
import { db } from './db';
import { sha256, token } from './crypto';

// Sessões da aplicação móvel (API /api/v1).
// Guardadas na tabela Session (kind = 'app'), como as do site: mudar a palavra-passe, suspender a conta
// ou retirar o consentimento apaga todas as sessões do jovem, também as da aplicação.
// Token de acesso curto (1 h) enviado em "Authorization: Bearer …"; token de renovação longo (60 dias),
// trocado a cada uso. Na base só ficam os hashes.

export const ACCESS_TTL_SEC = 3600;
export const REFRESH_TTL_SEC = 60 * 86400;

const PREFIX_ACCESS = 'abt_at_';
const PREFIX_REFRESH = 'abt_rt_';

export type TokenPair = { accessToken: string; refreshToken: string; tokenType: 'Bearer'; expiresIn: number; refreshExpiresIn: number };

export async function issueAppSession(userId: string, device?: string | null): Promise<TokenPair> {
  const access = PREFIX_ACCESS + token();
  const refresh = PREFIX_REFRESH + token();
  const now = Date.now();
  await db.session.create({
    data: {
      id: sha256(access),
      userId,
      kind: 'app',
      expiresAt: new Date(now + ACCESS_TTL_SEC * 1000),
      refreshHash: sha256(refresh),
      refreshExpiresAt: new Date(now + REFRESH_TTL_SEC * 1000),
      device: device ? String(device).slice(0, 80) : null,
    },
  });
  return { accessToken: access, refreshToken: refresh, tokenType: 'Bearer', expiresIn: ACCESS_TTL_SEC, refreshExpiresIn: REFRESH_TTL_SEC };
}

/**
 * Troca um token de renovação por um par novo. O antigo deixa de valer (e o token de acesso que o acompanhava).
 * A troca é atómica: dois pedidos com o mesmo token não obtêm dois pares.
 */
export async function refreshAppSession(refreshToken: string): Promise<TokenPair | null> {
  if (typeof refreshToken !== 'string' || !refreshToken.startsWith(PREFIX_REFRESH) || refreshToken.length > 100) return null;
  const s = await db.session.findUnique({ where: { refreshHash: sha256(refreshToken) }, include: { user: true } });
  if (!s || s.kind !== 'app' || !s.refreshExpiresAt || s.refreshExpiresAt < new Date() || s.user.deletedAt) return null;
  const gone = await db.session.deleteMany({ where: { id: s.id } });
  if (!gone.count) return null;
  return issueAppSession(s.userId, s.device);
}

const bearer = (h: Pick<Headers, 'get'>) => {
  const m = /^Bearer\s+(\S+)$/i.exec(h.get('authorization') ?? '');
  return m && m[1].startsWith(PREFIX_ACCESS) && m[1].length <= 100 ? m[1] : null;
};

/** Jovem dono do token de acesso, ou null (token em falta, desconhecido ou expirado). */
export async function appUser(h: Pick<Headers, 'get'>): Promise<User | null> {
  const t = bearer(h);
  if (!t) return null;
  const s = await db.session.findUnique({ where: { id: sha256(t) }, include: { user: true } });
  if (!s || s.kind !== 'app' || s.expiresAt < new Date() || s.user.deletedAt) return null;
  if (!s.user.lastSeenAt || Date.now() - s.user.lastSeenAt.getTime() > 3600e3) {
    await db.user.update({ where: { id: s.user.id }, data: { lastSeenAt: new Date() } });
  }
  return s.user;
}

/** Termina a sessão do token de acesso enviado (sair, neste aparelho). */
export async function endAppSession(h: Pick<Headers, 'get'>) {
  const t = bearer(h);
  if (t) await db.session.deleteMany({ where: { id: sha256(t), kind: 'app' } });
}

/** Limpeza das sessões da aplicação cuja renovação já expirou (chamada de vez em quando). */
export async function pruneAppSessions() {
  await db.session.deleteMany({ where: { kind: 'app', refreshExpiresAt: { lt: new Date() } } });
}
