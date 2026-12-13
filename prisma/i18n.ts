// Traduções dos conteúdos (francês, inglês).
//
// O português é a fonte: ficheiros JSON em seed-data/ e módulos em TypeScript.
// Cada tradução é um ficheiro paralelo com a MESMA estrutura, em seed-data/i18n/<língua>/<caminho>:
// as mesmas chaves, as mesmas listas com o mesmo número de elementos, os mesmos valores não textuais,
// e os identificadores (PROTECTED) iguais ao português. Só mudam os textos.
// Verificação: npm run i18n:check. Na carga (seed), cada texto passa a { pt, fr, en }.
import { existsSync, readFileSync, readdirSync, statSync } from 'fs';
import path from 'path';
import type { Prisma } from '@prisma/client';
import { IA_MODULES, SEQUENCE_TITLES } from './modules-ia';
import { REDES_MODULES } from './modules-redes';
import { DESIGN_MODULES } from './modules-design';
import { TRACKS } from './tracks';
import { REDES_TRACK, DESIGN_TRACK } from './seed-tracks-text';
import { RUBRIC, PROJECT_FIELDS } from '../src/lib/project';
import { REDES_PROJECT } from '../src/lib/project-redes';
import { DESIGN_PROJECT } from '../src/lib/project-design';

export const TR_LOCALES = ['fr', 'en'] as const;
export type TrLocale = (typeof TR_LOCALES)[number];

const ROOT = path.join(__dirname, '..');
const DATA = path.join(__dirname, 'seed-data');
export const I18N_DIR = path.join(DATA, 'i18n');
/** Traduções lidas pela aplicação (não pela carga): ficam junto do código. */
export const APP_I18N_DIR = path.join(ROOT, 'src', 'lib', 'i18n-content');

/** Chaves cujo valor é um identificador ou um número: igual em todas as línguas. */
export const PROTECTED = new Set([
  'type', 'key', 'slug', 'kind', 'category', 'module', 'modules', 'modulos', 'numero', 'challengeKitType',
  'letra', 'minLength', 'min', 'max', 'minutes', 'durationSec', 'correct', 'pontos', 'icon', 'order',
]);

/** Fontes em português, por caminho relativo (o mesmo caminho da tradução). */
export function sources(): Record<string, { pt: unknown; dir: string }> {
  const out: Record<string, { pt: unknown; dir: string }> = {};
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const full = path.join(dir, f);
      if (statSync(full).isDirectory()) {
        if (full !== I18N_DIR) walk(full);
      } else if (f.endsWith('.json') && f !== 'projeto.json') {
        out[path.relative(DATA, full).replaceAll('\\', '/')] = { pt: JSON.parse(readFileSync(full, 'utf8')), dir: I18N_DIR };
      }
    }
  };
  walk(DATA);
  out['tracks.json'] = { pt: trackTexts(), dir: I18N_DIR };
  out['modules-ia.json'] = { pt: { modules: IA_MODULES, sequenceTitles: SEQUENCE_TITLES }, dir: I18N_DIR };
  out['modules-redes.json'] = { pt: REDES_MODULES, dir: I18N_DIR };
  out['modules-design.json'] = { pt: DESIGN_MODULES, dir: I18N_DIR };
  out['project.json'] = { pt: { ia: { fields: PROJECT_FIELDS, rubric: RUBRIC }, redes: REDES_PROJECT, design: DESIGN_PROJECT }, dir: APP_I18N_DIR };
  return out;
}

/** Textos dos percursos: { slug: { tagline, description?, competencies? } } (os de especialização vêm de seed-tracks-text). */
export function trackTexts() {
  const out: Record<string, { tagline: string; description?: string; competencies?: readonly string[] }> = {};
  for (const t of TRACKS) {
    out[t.slug] = { tagline: t.tagline };
    if ('description' in t) out[t.slug].description = t.description;
    if ('competencies' in t) out[t.slug].competencies = t.competencies;
  }
  for (const [slug, t] of [['gestor-de-redes-sociais', REDES_TRACK], ['design-e-conteudo', DESIGN_TRACK]] as const)
    out[slug] = { tagline: t.tagline, description: t.description, competencies: t.competencies };
  return out;
}

export function overlayPath(rel: string, locale: TrLocale, dir = I18N_DIR) {
  return path.join(dir, locale, rel);
}
export function loadOverlay(rel: string, locale: TrLocale, dir = I18N_DIR): unknown {
  const f = overlayPath(rel, locale, dir);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : undefined;
}

// ---- Junção na carga ----------------------------------------------------------------------

const TR = Symbol('traducoes');
type Node = Record<string | number, unknown>;
type Tr = Partial<Record<TrLocale, unknown>>;

/** Liga a cada objeto ou lista do português os nós correspondentes das traduções. Devolve o próprio português. */
export function withTr<T>(pt: T, tr: Tr): T {
  if (pt && typeof pt === 'object') {
    Object.defineProperty(pt, TR, { value: tr, enumerable: false, configurable: true, writable: true });
    const keys = Array.isArray(pt) ? pt.map((_, i) => i) : Object.keys(pt);
    for (const k of keys) {
      const child = (pt as Node)[k];
      if (child && typeof child === 'object') {
        const sub: Tr = {};
        for (const l of TR_LOCALES) {
          const n = tr[l] as Node | undefined;
          if (n && typeof n === 'object') sub[l] = n[k];
        }
        withTr(child, sub);
      }
    }
  }
  return pt;
}
/** Carrega o português e liga-lhe as traduções existentes. */
export function withOverlays<T>(rel: string, pt: T): T {
  return withTr(pt, Object.fromEntries(TR_LOCALES.map((l) => [l, loadOverlay(rel, l)])));
}

const sameShape = (a: unknown, b: unknown): boolean =>
  typeof a === 'string' ? typeof b === 'string' && b.trim() !== '' : Array.isArray(a) ? Array.isArray(b) && b.length === a.length && a.every((x, i) => sameShape(x, b[i])) : a === null || typeof a !== 'object' ? true : !!b && typeof b === 'object';

/** Nó traduzido correspondente (ou undefined). */
export function trOf<T>(node: T, locale: TrLocale): T | undefined {
  const tr = (node as { [TR]?: Tr } | null)?.[TR];
  return tr?.[locale] as T | undefined;
}

/** Campo multilingue { pt, fr, en } a partir do campo `key` de um nó (objeto ou lista). */
export function L(node: object, key: string | number): Prisma.InputJsonValue {
  const v = (node as Node)[key];
  const out: Record<string, unknown> = { pt: v };
  for (const l of TR_LOCALES) {
    const t = trOf(node, l) as Node | undefined;
    const tv = t?.[key];
    if (tv !== undefined && sameShape(v, tv)) out[l] = tv;
  }
  return out as Prisma.InputJsonValue;
}

/** Campo multilingue calculado: f(nó na língua, língua). */
export function per(node: object, f: (n: never, locale: 'pt' | TrLocale) => unknown): Prisma.InputJsonValue {
  const out: Record<string, unknown> = { pt: f(node as never, 'pt') };
  for (const l of TR_LOCALES) {
    const t = trOf(node, l);
    if (t && typeof t === 'object') out[l] = f(t as never, l);
  }
  return out as Prisma.InputJsonValue;
}
