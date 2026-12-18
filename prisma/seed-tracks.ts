// Carga dos percursos de especialização (Gestor de Redes Sociais, Design e Conteúdo).
import type { PrismaClient, Prisma } from '@prisma/client';
import { readFileSync } from 'fs';
import path from 'path';
import { REDES_MODULES } from './modules-redes';
import { DESIGN_MODULES } from './modules-design';
import { REDES_TRACK, DESIGN_TRACK } from './seed-tracks-text';
import { L, per, withOverlays, trackTexts } from './i18n';
import { hasWholeVideo } from './sequences';

// Ficheiros em português com as traduções ligadas (seed-data/i18n/<língua>/<dir>/): L(nó, campo) → { pt, fr, en }
const loadFrom = (dir: string) => (f: string) => withOverlays(`${dir}/${f}`, JSON.parse(readFileSync(path.join(__dirname, 'seed-data', dir, f), 'utf8')));
const TYPE = { single: 'SINGLE', multi: 'MULTI', order: 'ORDER' } as const;
type SQ = { module?: number; type: keyof typeof TYPE; prompt: string; options: string[]; correct: number | number[] | null; explanation: string };
const question = (q: SQ) => ({ type: TYPE[q.type], prompt: L(q, 'prompt'), options: L(q, 'options'), correct: q.correct as Prisma.InputJsonValue, explanation: L(q, 'explanation') });


type Loc = 'pt' | 'fr' | 'en';
// Rótulos fixos das fichas dos casos, por língua
const CASE_T = {
  pt: { publicacoes: 'Publicações', alcance: 'Alcance', interacoes: 'Interações', mensagens: 'Mensagens', encomendas: 'Encomendas', setor: 'Setor', competencia: 'Competência trabalhada', responsavel: 'Responsável', localizacao: 'Localização', oferta: 'A oferta', clientes: 'Os clientes', canais: 'Os canais hoje', problema: 'O problema', dados: 'Os dados de um mês (valores fictícios)', encomendasLabel: 'Encomendas', total: 'Total do mês', anterior: 'Mês anterior', periodo: 'Período', semana: 'Semana', porFormato: 'Por formato', formato: 'Formato', detalhe: 'Detalhe das interações', tempo: 'Tempo médio de resposta', semResposta: 'Mensagens sem resposta', projeto: 'Para o projeto final (orientação E)' },
  fr: { publicacoes: 'Publications', alcance: 'Portée', interacoes: 'Interactions', mensagens: 'Messages', encomendas: 'Commandes', setor: 'Secteur', competencia: 'Compétence travaillée', responsavel: 'Responsable', localizacao: 'Localisation', oferta: "L'offre", clientes: 'Les clients', canais: "Les canaux aujourd'hui", problema: 'Le problème', dados: "Les données d'un mois (valeurs fictives)", encomendasLabel: 'Commandes', total: 'Total du mois', anterior: 'Mois précédent', periodo: 'Période', semana: 'Semaine', porFormato: 'Par format', formato: 'Format', detalhe: 'Détail des interactions', tempo: 'Délai moyen de réponse', semResposta: 'Messages sans réponse', projeto: 'Pour le projet final (orientation E)' },
  en: { publicacoes: 'Posts', alcance: 'Reach', interacoes: 'Interactions', mensagens: 'Messages', encomendas: 'Orders', setor: 'Sector', competencia: 'Skill practised', responsavel: 'Owner', localizacao: 'Location', oferta: 'The offer', clientes: 'The customers', canais: 'Channels today', problema: 'The problem', dados: "One month's data (fictitious figures)", encomendasLabel: 'Orders', total: 'Month total', anterior: 'Previous month', periodo: 'Period', semana: 'Week', porFormato: 'By format', formato: 'Format', detalhe: 'Interaction breakdown', tempo: 'Average response time', semResposta: 'Unanswered messages', projeto: 'For the final project (option E)' },
} as const;
const METRICS = ['publicacoes', 'alcance', 'interacoes', 'mensagens', 'encomendas'] as const;
const n = (v: number, l: Loc = 'pt') =>
  l === 'en' ? v.toLocaleString('en-GB') : (Number.isInteger(v) ? String(v) : String(v).replace('.', ',')).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function table(rows: Record<string, unknown>[], first: string, firstLabel: string, l: Loc = 'pt') {
  const LABEL: Record<string, string> = CASE_T[l];
  const cols = Object.keys(rows[0]).filter((k) => k !== first && typeof rows[0][k] === 'number');
  return [`| ${firstLabel} | ${cols.map((c) => LABEL[c] ?? c).join(' | ')} |`, `|${' --- |'.repeat(cols.length + 1)}`, ...rows.map((r) => `| ${r[first]} | ${cols.map((c) => n(r[c] as number, l)).join(' | ')} |`)].join('\n');
}
function caseMarkdown(c: any, l: Loc = 'pt') {
  const T = CASE_T[l];
  const d = c.dadosMes ?? {};
  const totals = Object.fromEntries(METRICS.filter((k) => typeof d[k] === 'number').map((k) => [k, d[k]]));
  const parts = [
    `**${T.setor}:** ${c.setor} · **${T.competencia}:** ${c.competencia}`,
    `**${T.responsavel}:** ${c.responsavel}`,
    `**${T.localizacao}:** ${c.localizacao}`,
    `### ${T.oferta}\n\n${c.oferta}`,
    `### ${T.clientes}\n\n${c.clientes}`,
    `### ${T.canais}\n\n${c.canais}`,
    `### ${T.problema}\n\n${c.problema}`,
    `### ${T.dados}\n\n${d.periodo ?? ''}${d.encomendasSignificam ? `\n\n«${T.encomendasLabel}» = ${d.encomendasSignificam}.` : ''}`,
  ];
  if (Object.keys(totals).length) parts.push(table([{ p: T.total, ...totals }, ...(d.mesAnterior ? [{ p: T.anterior, ...d.mesAnterior }] : [])], 'p', T.periodo, l));
  if (d.semanas?.length) parts.push(table(d.semanas.map((s: any) => ({ ...s, semana: `${T.semana} ${s.semana}` })), 'semana', T.semana, l));
  if (d.porFormato?.length) parts.push(`#### ${T.porFormato}\n\n${table(d.porFormato, 'formato', T.formato, l)}${d.notaAlcance ? `\n\n${d.notaAlcance}` : ''}`);
  if (d.detalheInteracoes) parts.push(`**${T.detalhe}:** ${Object.entries(d.detalheInteracoes).map(([k, v]) => `${k} ${n(v as number, l)}`).join(' · ')}`);
  if (d.tempoMedioResposta) parts.push(`**${T.tempo}:** ${d.tempoMedioResposta}${d.mensagensSemResposta != null ? ` · **${T.semResposta}:** ${d.mensagensSemResposta}` : ''}`);
  if (c.semanasProjetoFinal?.semanas?.length) parts.push(`### ${T.projeto}\n\n${c.semanasProjetoFinal.descricao}\n\n${table(c.semanasProjetoFinal.semanas.map((s: any) => ({ ...s, semana: `${T.semana} ${s.semana}` })), 'semana', T.semana, l)}`);
  parts.push(`> ${c.aviso}`);
  return parts.join('\n\n');
}

type TrackInfo = { tagline: string; description: string; hoursEssential: string; hoursComplete: string; competencies: string[] };
type Mod = { slug: string; title: string; hook: string; competency: string; objectives: string[]; process: string; deliverable: string; summary: string; sequences: { title: string; durationSec: number }[] };

/** Carrega um percurso de especialização a partir de prisma/seed-data/<dir>/ (casos: pasta dos casos fictícios). */
export async function seedTrack(db: PrismaClient, slug: string, info: TrackInfo, modules: readonly Mod[], dir: string, casesDir = dir) {
  const load = loadFrom(dir);
  const tx = withOverlays('tracks.json', trackTexts())[slug];
  const track = await db.track.update({
    where: { slug },
    data: { status: 'AVAILABLE', tagline: L(tx, 'tagline'), description: L(tx, 'description'), hoursEssential: info.hoursEssential, hoursComplete: info.hoursComplete, competencies: L(tx, 'competencies') },
  });
  modules = withOverlays(`modules-${dir}.json`, modules);
  const questions: SQ[] = load('questions.json');
  const exercises: { module: number; order: number; title: string; kind: string; instructions: string; questions: SQ[] }[] = load('exercises.json');
  const challenges: any[] = load('challenges.json');
  const prompts: { title: string; category: string; module: number; text: string }[] = load('prompts.json');
  const kit: any[] = load('kit.json');
  const casos: any[] = loadFrom(casesDir)('casos.json');

  for (const [i, m] of modules.entries()) {
    const order = i + 1;
    const data = { slug: m.slug, title: L(m, 'title'), hook: L(m, 'hook'), competency: L(m, 'competency'), objectives: L(m, 'objectives'), process: L(m, 'process'), deliverable: L(m, 'deliverable'), summary: L(m, 'summary') };
    const mod = await db.module.upsert({ where: { trackId_order: { trackId: track.id, order } }, create: { trackId: track.id, order, ...data }, update: data });
    // Vídeo inteiro numa só sequência (npm run videos:import): não recriar as outras nem mexer na primeira
    if (!(await hasWholeVideo(db, mod.id))) for (const [k, s] of m.sequences.entries())
      await db.sequence.upsert({ where: { moduleId_order: { moduleId: mod.id, order: k + 1 } }, create: { moduleId: mod.id, order: k + 1, title: L(s, 'title'), durationSec: s.durationSec }, update: { title: L(s, 'title'), durationSec: s.durationSec } });

    await db.question.deleteMany({ where: { moduleId: mod.id } });
    await db.question.createMany({ data: questions.filter((q) => q.module === order).map((q) => ({ moduleId: mod.id, ...question(q) })) });
    await db.exercise.deleteMany({ where: { moduleId: mod.id } });
    for (const e of exercises.filter((x) => x.module === order))
      await db.exercise.create({ data: { moduleId: mod.id, order: e.order, kind: e.kind, title: L(e, 'title'), instructions: L(e, 'instructions'), questions: e.questions.map(question) as Prisma.InputJsonValue } });

    const c = challenges.find((x) => x.module === order);
    if (c) {
      const f = (fs: any[]) => fs.map((x) => ({ key: x.key, type: x.type, minLength: x.minLength, label: L(x, 'label'), help: L(x, 'help') }));
      const cd = { title: L(c, 'title'), instructions: L(c, 'instructions'), essential: { minutes: c.essential.minutes, fields: f(c.essential.fields) }, complete: { minutes: c.complete.minutes, fields: f(c.complete.fields) }, checklist: L(c, 'checklist'), reference: L(c, 'reference'), kitType: c.kitItem.type, kitTitle: L(c.kitItem, 'title') } as never;
      await db.challenge.upsert({ where: { moduleId: mod.id }, create: { moduleId: mod.id, ...(cd as object) } as never, update: cd });
    }
  }

  await db.starterPrompt.deleteMany({ where: { track: slug } });
  await db.starterPrompt.createMany({ data: prompts.map((p) => ({ track: slug, title: L(p, 'title'), category: p.category, module: p.module, text: L(p, 'text') })) });

  await db.trackResource.deleteMany({ where: { trackId: track.id } });
  await db.trackResource.createMany({
    data: [
      ...kit.map((k) => ({ trackId: track.id, kind: 'TEMPLATE', order: Number(k.numero), slug: k.slug, module: Number(k.module) || null, title: L(k, 'title'), description: per(k, (x: any) => `${x.format} · ${x.description}`), body: per(k, (x: any) => String(x.template).replace(/^# .*\n+/, '')) })),
      ...casos.map((c, i) => ({ trackId: track.id, kind: 'CASE', order: i + 1, slug: c.slug, module: null, title: L(c, 'nome'), description: per(c, (x: any) => `${x.setor} · ${x.competencia}`), body: per(c, (x: any, l) => caseMarkdown(x, l)) })),
    ],
  });
  return { modules: modules.length, questions: questions.length, exercises: exercises.length, challenges: challenges.length, prompts: prompts.length, templates: kit.length, cases: casos.length };
}

export const seedRedes = (db: PrismaClient) => seedTrack(db, 'gestor-de-redes-sociais', REDES_TRACK, REDES_MODULES, 'redes');

export const seedDesign = (db: PrismaClient) => seedTrack(db, 'design-e-conteudo', DESIGN_TRACK, DESIGN_MODULES, 'design', 'redes');
