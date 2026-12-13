// Conteúdos multilingues guardados como { pt, fr, en }
export type ML<T = string> = Partial<Record<'pt' | 'fr' | 'en', T>>;

export function tr<T = string>(v: unknown, locale: string): T {
  if (v == null) return '' as T;
  if (typeof v !== 'object' || Array.isArray(v)) return v as T;
  const o = v as Record<string, T>;
  return (o[locale] ?? o.pt ?? Object.values(o)[0] ?? '') as T;
}
export const ml = <T,>(pt: T): ML<T> => ({ pt });

/** Duração escrita no painel em português («6 a 9 h») mostrada na língua escolhida. */
export function hours(v: string | null | undefined, locale: string) {
  if (!v) return '';
  const to = locale === 'fr' ? ' à ' : locale === 'en' ? ' to ' : ' a ';
  return v.replace(/\s+a\s+/g, to);
}
