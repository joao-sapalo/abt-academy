// Conteúdos multilingues guardados como { pt, fr, en }
export type ML<T = string> = Partial<Record<'pt' | 'fr' | 'en', T>>;

export function tr<T = string>(v: unknown, locale: string): T {
  if (v == null) return '' as T;
  if (typeof v !== 'object' || Array.isArray(v)) return v as T;
  const o = v as Record<string, T>;
  return (o[locale] ?? o.pt ?? Object.values(o)[0] ?? '') as T;
}
export const ml = <T,>(pt: T): ML<T> => ({ pt });
