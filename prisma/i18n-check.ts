// Verifica as traduções (seed-data/i18n/<língua>/ e src/lib/i18n-content/<língua>/) contra o português.
// Uso:
//   npm run i18n:check                      todas as línguas e ficheiros; falha se faltar algum
//   npm run i18n:check -- --only redes/     só os caminhos que começam por "redes/"
//   npm run i18n:check -- --partial         ignora os ficheiros ainda não traduzidos
//   npm run i18n:check -- --export <pasta>  escreve as fontes portuguesas em JSON (para tradução)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { parseArgs } from 'node:util';
import { sources, overlayPath, TR_LOCALES, PROTECTED, type TrLocale } from './i18n';

const { values } = parseArgs({ options: { only: { type: 'string' }, partial: { type: 'boolean', default: false }, export: { type: 'string' }, locale: { type: 'string' } } });
const all = sources();

if (values.export) {
  for (const [rel, s] of Object.entries(all)) {
    const f = path.join(values.export, 'pt', rel);
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(f, JSON.stringify(s.pt, null, 2) + '\n');
  }
  console.log(`${Object.keys(all).length} fontes escritas em ${values.export}/pt`);
  process.exit(0);
}

const errors: string[] = [];
const warnings: string[] = [];

function compare(pt: unknown, tr: unknown, where: string, key: string) {
  if (typeof pt === 'string') {
    if (typeof tr !== 'string') return errors.push(`${where}: esperado texto`);
    if (PROTECTED.has(key)) {
      if (tr !== pt) errors.push(`${where}: identificador alterado («${pt}» → «${tr}»)`);
      return;
    }
    if (pt.trim() && !tr.trim()) return errors.push(`${where}: texto vazio`);
    if (pt.length >= 30 && tr === pt) warnings.push(`${where}: igual ao português`);
    const marks = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(',');
    if (marks(pt) !== marks(tr)) errors.push(`${where}: marcadores {…} diferentes`);
    return;
  }
  if (Array.isArray(pt)) {
    if (!Array.isArray(tr)) return errors.push(`${where}: esperada lista`);
    if (tr.length !== pt.length) return errors.push(`${where}: lista com ${tr.length} elementos em vez de ${pt.length}`);
    pt.forEach((x, i) => compare(x, tr[i], `${where}[${i}]`, key));
    return;
  }
  if (pt && typeof pt === 'object') {
    if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return errors.push(`${where}: esperado objeto`);
    const a = Object.keys(pt), b = Object.keys(tr);
    const missing = a.filter((k) => !b.includes(k)), extra = b.filter((k) => !a.includes(k));
    if (missing.length) errors.push(`${where}: faltam as chaves ${missing.join(', ')}`);
    if (extra.length) errors.push(`${where}: chaves a mais ${extra.join(', ')}`);
    for (const k of a) if (b.includes(k)) compare((pt as Record<string, unknown>)[k], (tr as Record<string, unknown>)[k], `${where}.${k}`, k);
    return;
  }
  if (pt !== tr) errors.push(`${where}: valor ${JSON.stringify(tr)} em vez de ${JSON.stringify(pt)}`);
}

const locales = (values.locale ? [values.locale] : TR_LOCALES) as TrLocale[];
let checked = 0, missing = 0;
for (const [rel, s] of Object.entries(all)) {
  if (values.only && !rel.startsWith(values.only)) continue;
  for (const l of locales) {
    const f = overlayPath(rel, l, s.dir);
    if (!existsSync(f)) {
      missing++;
      if (!values.partial) errors.push(`${l}/${rel}: ficheiro em falta`);
      continue;
    }
    let tr: unknown;
    try {
      tr = JSON.parse(readFileSync(f, 'utf8'));
    } catch (e) {
      errors.push(`${l}/${rel}: JSON inválido (${(e as Error).message})`);
      continue;
    }
    checked++;
    compare(JSON.parse(JSON.stringify(s.pt)), tr, `${l}/${rel}`, '');
  }
}

for (const w of warnings.slice(0, 50)) console.log('aviso  ' + w);
if (warnings.length > 50) console.log(`aviso  … e mais ${warnings.length - 50}`);
for (const e of errors.slice(0, 200)) console.log('ERRO   ' + e);
if (errors.length > 200) console.log(`ERRO   … e mais ${errors.length - 200}`);
console.log(`\n${checked} ficheiros verificados, ${missing} em falta, ${errors.length} erros, ${warnings.length} avisos.`);
process.exit(errors.length ? 1 : 0);
