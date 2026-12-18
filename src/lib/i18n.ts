import 'server-only';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import pt from '../../messages/pt.json';
import fr from '../../messages/fr.json';
import en from '../../messages/en.json';
import { db } from './db';

export const LOCALES = ['pt', 'fr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'pt';

type Dict = Record<string, unknown>;
const DICTS: Record<Locale, Dict> = { pt, fr, en };

function lookup(d: Dict, key: string): string | undefined {
  const v = key.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Dict)[k] : undefined), d);
  return typeof v === 'string' ? v : undefined;
}

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get('locale')?.value as Locale | undefined;
  return c && LOCALES.includes(c) ? c : DEFAULT_LOCALE;
}

let overrideCache: { at: number; map: Map<string, string> } | null = null;
async function overrides() {
  if (overrideCache && Date.now() - overrideCache.at < 30_000) return overrideCache.map;
  const rows = await db.labelOverride.findMany().catch(() => []);
  const map = new Map(rows.map((r) => [`${r.locale}:${r.key}`, r.value]));
  overrideCache = { at: Date.now(), map };
  return map;
}
export function clearLabelCache() {
  overrideCache = null;
}

/** Devolve a função de tradução. Ordem: rótulo editado no painel → ficheiro da língua → português. */
export async function getT(locale?: Locale) {
  const l = locale ?? (await getLocale());
  const ov = await overrides();
  return (key: string, vars?: Record<string, string | number>) => {
    let s = ov.get(`${l}:${key}`) ?? lookup(DICTS[l], key) ?? ov.get(`pt:${key}`) ?? lookup(DICTS.pt, key) ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}
export type T = Awaited<ReturnType<typeof getT>>;

/** Rótulo traduzido de um valor guardado em português (categoria, tipo de exercício); o próprio valor se não houver tradução. */
export function labelOf(t: T, prefix: string, value: string) {
  const k = `${prefix}.${value}`;
  const r = t(k);
  return r === k ? value : r;
}

/**
 * Título da página (separador do navegador) na língua escolhida: export const generateMetadata = pageMetadata('meta.x').
 * Páginas públicas: com «path» (endereço canónico) e «description» (chave do texto para o Google e a partilha).
 */
export function pageMetadata(key: string, extra: Metadata = {}, seo?: { path: string; description?: string }) {
  return async (): Promise<Metadata> => {
    const t = await getT();
    if (!seo) return { ...extra, title: t(key) };
    const description = seo.description ? t(seo.description) : undefined;
    return {
      ...extra,
      title: t(key),
      ...(description ? { description } : {}),
      alternates: { canonical: seo.path },
      openGraph: { title: `${t(key)} · ABT Academy`, ...(description ? { description } : {}), url: seo.path, siteName: 'ABT Academy', type: 'website', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'ABT Academy' }] },
      twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
    };
  };
}

export function allKeys(d: Dict = pt, prefix = ''): string[] {
  return Object.entries(d).flatMap(([k, v]) =>
    v && typeof v === 'object' ? allKeys(v as Dict, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}
export function fileValue(locale: Locale, key: string) {
  return lookup(DICTS[locale], key);
}
