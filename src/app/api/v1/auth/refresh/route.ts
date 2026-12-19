import { publicRoute, readJson, ok, fail, badRequest } from '@/lib/api';
import { refreshAppSession, pruneAppSessions } from '@/lib/api-auth';

/** Troca o token de renovação por um par novo (o antigo deixa de valer). */
export const POST = publicRoute(async (req) => {
  const b = await readJson(req, 2000);
  if (!b) return badRequest();
  const pair = await refreshAppSession(String(b.refreshToken ?? ''));
  if (Math.random() < 0.01) await pruneAppSessions();
  return pair ? ok(pair) : fail(401, 'invalid_refresh_token', 'Sessão expirada. Entre de novo.');
});
