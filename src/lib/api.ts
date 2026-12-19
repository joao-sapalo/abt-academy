import 'server-only';
import type { User } from '@prisma/client';
import { appUser } from './api-auth';
import { LOCALES, DEFAULT_LOCALE, type Locale } from './i18n';
import { ipFromHeaders } from './client-ip';

// Utilitários das rotas da API /api/v1 (aplicação móvel).
// Respostas em JSON, nunca guardadas em cache; erros no formato { error: { code, message } }.
// Sem cookies: a autenticação é só por "Authorization: Bearer", por isso não há risco de CSRF
// e não se ativa CORS (uma aplicação nativa não precisa; um site de terceiros não deve poder chamar a API).

const NO_STORE = { 'Cache-Control': 'no-store' };

export const ok = (data: unknown, status = 200) => Response.json(data, { status, headers: NO_STORE });
export const fail = (status: number, code: string, message: string, extra?: Record<string, unknown>) =>
  Response.json({ error: { code, message, ...extra } }, { status, headers: NO_STORE });

export const notFound = () => fail(404, 'not_found', 'Não encontrado.');
export const badRequest = (message = 'Pedido inválido.') => fail(400, 'bad_request', message);
export const tooMany = () => fail(429, 'too_many_requests', 'Demasiadas tentativas. Tente mais tarde.');

/** Corpo JSON (objeto), com limite de tamanho. null se não for JSON válido. */
export async function readJson(req: Request, max = 64_000): Promise<Record<string, unknown> | null> {
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > max) return null;
  try {
    const text = await req.text();
    if (text.length > max) return null;
    const v = text ? JSON.parse(text) : {};
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Língua: ?lang=, depois Accept-Language, depois a do jovem, depois português. */
export function localeOf(req: Request, user?: Pick<User, 'locale'> | null): Locale {
  const pick = (v?: string | null) => (v && (LOCALES as readonly string[]).includes(v) ? (v as Locale) : null);
  const q = pick(new URL(req.url).searchParams.get('lang'));
  const h = pick(req.headers.get('accept-language')?.split(',')[0]?.trim().slice(0, 2).toLowerCase());
  return q ?? h ?? pick(user?.locale) ?? DEFAULT_LOCALE;
}

export const ipOf = (req: Request) => ipFromHeaders(req.headers);

/** Endereço absoluto de um ficheiro do site (vídeos, imagens), para a aplicação. */
export function absolute(req: Request, path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const base = process.env.APP_URL?.replace(/\/$/, '') || new URL(req.url).origin;
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}

export type Ctx = { req: Request; user: User; locale: Locale };
type Params = Record<string, string>;

function guard(e: unknown) {
  console.error('[api/v1]', e);
  return fail(500, 'server_error', 'Erro no servidor. Tente de novo.');
}

/** Rota pública (sem sessão). */
export function publicRoute<P extends Params = Params>(handler: (req: Request, params: P) => Promise<Response>) {
  return async (req: Request, ctx: { params: Promise<P> }) => {
    try {
      return await handler(req, await (ctx?.params ?? Promise.resolve({} as P)));
    } catch (e) {
      return guard(e);
    }
  };
}

/** Rota com sessão da aplicação: 401 sem token válido, 403 se a conta estiver suspensa ou à espera de autorização parental. */
export function route<P extends Params = Params>(handler: (ctx: Ctx, params: P) => Promise<Response>, opts: { allowPending?: boolean } = {}) {
  return publicRoute<P>(async (req, params) => {
    const user = await appUser(req.headers);
    if (!user) return fail(401, 'unauthorized', 'Sessão em falta ou expirada.');
    if (user.status === 'SUSPENDED') return fail(403, 'suspended', 'Conta suspensa.');
    if (user.status === 'PENDING_CONSENT' && !opts.allowPending) return fail(403, 'consent_required', 'A conta aguarda a autorização do encarregado de educação.');
    return handler({ req, user, locale: localeOf(req, user) }, params);
  });
}
