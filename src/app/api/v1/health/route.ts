import { ok } from '@/lib/api';

/** Verificação simples de que a API responde (sem tocar na base de dados). */
export const GET = async () => ok({ ok: true, api: 'v1' });
