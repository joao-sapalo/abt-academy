// Carga dos percursos de especialização (Gestor de Redes Sociais, Design e Conteúdo).
import type { PrismaClient, Prisma } from '@prisma/client';
import { readFileSync } from 'fs';
import path from 'path';
import { REDES_MODULES } from './modules-redes';
import { DESIGN_MODULES } from './modules-design';

const pt = <T,>(v: T) => ({ pt: v }) as Prisma.InputJsonValue;
const loadFrom = (dir: string) => (f: string) => JSON.parse(readFileSync(path.join(__dirname, 'seed-data', dir, f), 'utf8'));
const TYPE = { single: 'SINGLE', multi: 'MULTI', order: 'ORDER' } as const;
type SQ = { module?: number; type: keyof typeof TYPE; prompt: string; options: string[]; correct: number | number[] | null; explanation: string };

export const REDES_TRACK = {
  tagline: 'Aprende a gerir redes sociais, atrair clientes, desenvolver negócios e transformar as tuas competências numa profissão.',
  description:
    'Formamos gestores da presença digital de pequenos negócios: pessoas capazes de assumir um cliente, fazê-lo ser visto, trazer-lhe contactos, contribuir para as vendas, medir e faturar o seu trabalho.\n\nEm 8 módulos com o Elísio, o teu formador virtual, e um projeto final, «O Meu Primeiro Cliente», constróis o teu Social Media Kit: 15 modelos de trabalho, uma calculadora de preços e um portefólio. Só precisas de um telemóvel. Pré-requisito: o tronco comum IA no Dia a Dia.',
  hoursEssential: '9 a 12 h',
  hoursComplete: '18 a 24 h',
  competencies: [
    'Diagnosticar a presença digital de um negócio e a sua concorrência',
    'Construir uma estratégia digital ligada às vendas',
    'Configurar, gerir e proteger as contas de um cliente',
    'Planear e produzir 30 dias de conteúdos em lote com a IA',
    'Escrever, gravar e montar vídeos curtos',
    'Transformar conversas em vendas e gerir crises',
    'Medir, testar e simular uma campanha paga',
    'Construir ofertas, prospetar, contratualizar e gerir vários clientes',
  ],
};

const n = (v: number) => (Number.isInteger(v) ? String(v) : String(v).replace('.', ',')).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const LABEL: Record<string, string> = { publicacoes: 'Publicações', alcance: 'Alcance', interacoes: 'Interações', mensagens: 'Mensagens', encomendas: 'Encomendas' };
function table(rows: Record<string, unknown>[], first: string, firstLabel: string) {
  const cols = Object.keys(rows[0]).filter((k) => k !== first && typeof rows[0][k] === 'number');
  return [`| ${firstLabel} | ${cols.map((c) => LABEL[c] ?? c).join(' | ')} |`, `|${' --- |'.repeat(cols.length + 1)}`, ...rows.map((r) => `| ${r[first]} | ${cols.map((c) => n(r[c] as number)).join(' | ')} |`)].join('\n');
}
function caseMarkdown(c: any) {
  const d = c.dadosMes ?? {};
  const totals = Object.fromEntries(Object.keys(LABEL).filter((k) => typeof d[k] === 'number').map((k) => [k, d[k]]));
  const parts = [
    `**Setor:** ${c.setor} · **Competência trabalhada:** ${c.competencia}`,
    `**Responsável:** ${c.responsavel}`,
    `**Localização:** ${c.localizacao}`,
    `### A oferta\n\n${c.oferta}`,
    `### Os clientes\n\n${c.clientes}`,
    `### Os canais hoje\n\n${c.canais}`,
    `### O problema\n\n${c.problema}`,
    `### Os dados de um mês (valores fictícios)\n\n${d.periodo ?? ''}${d.encomendasSignificam ? `\n\n«Encomendas» = ${d.encomendasSignificam}.` : ''}`,
  ];
  if (Object.keys(totals).length) parts.push(table([{ p: 'Total do mês', ...totals }, ...(d.mesAnterior ? [{ p: 'Mês anterior', ...d.mesAnterior }] : [])], 'p', 'Período'));
  if (d.semanas?.length) parts.push(table(d.semanas.map((s: any) => ({ ...s, semana: `Semana ${s.semana}` })), 'semana', 'Semana'));
  if (d.porFormato?.length) parts.push(`#### Por formato\n\n${table(d.porFormato, 'formato', 'Formato')}${d.notaAlcance ? `\n\n${d.notaAlcance}` : ''}`);
  if (d.detalheInteracoes) parts.push(`**Detalhe das interações:** ${Object.entries(d.detalheInteracoes).map(([k, v]) => `${k} ${n(v as number)}`).join(' · ')}`);
  if (d.tempoMedioResposta) parts.push(`**Tempo médio de resposta:** ${d.tempoMedioResposta}${d.mensagensSemResposta != null ? ` · **Mensagens sem resposta:** ${d.mensagensSemResposta}` : ''}`);
  if (c.semanasProjetoFinal?.semanas?.length) parts.push(`### Para o projeto final (orientação E)\n\n${c.semanasProjetoFinal.descricao}\n\n${table(c.semanasProjetoFinal.semanas.map((s: any) => ({ ...s, semana: `Semana ${s.semana}` })), 'semana', 'Semana')}`);
  parts.push(`> ${c.aviso}`);
  return parts.join('\n\n');
}

type TrackInfo = { tagline: string; description: string; hoursEssential: string; hoursComplete: string; competencies: string[] };
type Mod = { slug: string; title: string; hook: string; competency: string; objectives: string[]; process: string; deliverable: string; summary: string; sequences: { title: string; durationSec: number }[] };

/** Carrega um percurso de especialização a partir de prisma/seed-data/<dir>/ (casos: pasta dos casos fictícios). */
export async function seedTrack(db: PrismaClient, slug: string, info: TrackInfo, modules: readonly Mod[], dir: string, casesDir = dir) {
  const load = loadFrom(dir);
  const track = await db.track.update({
    where: { slug },
    data: { status: 'AVAILABLE', tagline: pt(info.tagline), description: pt(info.description), hoursEssential: info.hoursEssential, hoursComplete: info.hoursComplete, competencies: pt(info.competencies) },
  });
  const questions: SQ[] = load('questions.json');
  const exercises: { module: number; order: number; title: string; kind: string; instructions: string; questions: SQ[] }[] = load('exercises.json');
  const challenges: any[] = load('challenges.json');
  const prompts: { title: string; category: string; module: number; text: string }[] = load('prompts.json');
  const kit: any[] = load('kit.json');
  const casos: any[] = loadFrom(casesDir)('casos.json');

  for (const [i, m] of modules.entries()) {
    const order = i + 1;
    const data = { slug: m.slug, title: pt(m.title), hook: pt(m.hook), competency: pt(m.competency), objectives: pt(m.objectives), process: pt(m.process), deliverable: pt(m.deliverable), summary: pt(m.summary) };
    const mod = await db.module.upsert({ where: { trackId_order: { trackId: track.id, order } }, create: { trackId: track.id, order, ...data }, update: data });
    for (const [k, s] of m.sequences.entries())
      await db.sequence.upsert({ where: { moduleId_order: { moduleId: mod.id, order: k + 1 } }, create: { moduleId: mod.id, order: k + 1, title: pt(s.title), durationSec: s.durationSec }, update: { title: pt(s.title), durationSec: s.durationSec } });

    await db.question.deleteMany({ where: { moduleId: mod.id } });
    await db.question.createMany({ data: questions.filter((q) => q.module === order).map((q) => ({ moduleId: mod.id, type: TYPE[q.type], prompt: pt(q.prompt), options: pt(q.options), correct: q.correct as Prisma.InputJsonValue, explanation: pt(q.explanation) })) });
    await db.exercise.deleteMany({ where: { moduleId: mod.id } });
    for (const e of exercises.filter((x) => x.module === order))
      await db.exercise.create({ data: { moduleId: mod.id, order: e.order, kind: e.kind, title: pt(e.title), instructions: pt(e.instructions), questions: e.questions.map((q) => ({ type: TYPE[q.type], prompt: pt(q.prompt), options: pt(q.options), correct: q.correct, explanation: pt(q.explanation) })) as Prisma.InputJsonValue } });

    const c = challenges.find((x) => x.module === order);
    if (c) {
      const f = (fs: any[]) => fs.map((x) => ({ key: x.key, type: x.type, minLength: x.minLength, label: pt(x.label), help: pt(x.help) }));
      const cd = { title: pt(c.title), instructions: pt(c.instructions), essential: { minutes: c.essential.minutes, fields: f(c.essential.fields) }, complete: { minutes: c.complete.minutes, fields: f(c.complete.fields) }, checklist: pt(c.checklist), reference: pt(c.reference), kitType: c.kitItem.type, kitTitle: pt(c.kitItem.title) } as never;
      await db.challenge.upsert({ where: { moduleId: mod.id }, create: { moduleId: mod.id, ...(cd as object) } as never, update: cd });
    }
  }

  await db.starterPrompt.deleteMany({ where: { track: slug } });
  await db.starterPrompt.createMany({ data: prompts.map((p) => ({ track: slug, title: pt(p.title), category: p.category, module: p.module, text: pt(p.text) })) });

  await db.trackResource.deleteMany({ where: { trackId: track.id } });
  await db.trackResource.createMany({
    data: [
      ...kit.map((k) => ({ trackId: track.id, kind: 'TEMPLATE', order: Number(k.numero), slug: k.slug, module: Number(k.module) || null, title: pt(k.title), description: pt(`${k.format} · ${k.description}`), body: pt(String(k.template).replace(/^# .*\n+/, '')) })),
      ...casos.map((c, i) => ({ trackId: track.id, kind: 'CASE', order: i + 1, slug: c.slug, module: null, title: pt(c.nome), description: pt(`${c.setor} · ${c.competencia}`), body: pt(caseMarkdown(c)) })),
    ],
  });
  return { modules: modules.length, questions: questions.length, exercises: exercises.length, challenges: challenges.length, prompts: prompts.length, templates: kit.length, cases: casos.length };
}

export const seedRedes = (db: PrismaClient) => seedTrack(db, 'gestor-de-redes-sociais', REDES_TRACK, REDES_MODULES, 'redes');

export const DESIGN_TRACK = {
  tagline: 'Aprende a criar marcas, fotografias, vídeos e conteúdos profissionais com o teu telemóvel e a inteligência artificial. Transforma a tua criatividade em oportunidades de trabalho e de rendimento.',
  description:
    'Formamos criadores iniciantes capazes de imaginar, produzir, apresentar e vender a imagem de uma pequena marca: direção artística, identidade, design gráfico, fotografia, vídeo e criação com IA, só com um telemóvel e aplicações gratuitas.\n\nEm 8 módulos com a Gabriela e um projeto final, «A Minha Primeira Marca», constróis o teu Creative Kit e um dossiê de agência criativa que podes mostrar a um cliente. Pré-requisito: o tronco comum IA no Dia a Dia.',
  hoursEssential: '10 a 15 h',
  hoursComplete: '25 a 35 h',
  competencies: [
    'Analisar uma peça visual, construir um moodboard e um briefing criativo',
    'Criar a identidade visual simples e coerente de uma marca',
    'Compor peças gráficas legíveis e entregar os ficheiros certos',
    'Fotografar produtos, pratos e retratos num estúdio improvisado e editar com sobriedade',
    'Conceber, filmar, montar e animar um vídeo curto',
    'Gerar, editar e compor imagens com IA de forma responsável',
    'Construir uma campanha criativa coerente e acessível',
    'Apresentar um portefólio, orçamentar, gerir revisões e entregar',
  ],
};
export const seedDesign = (db: PrismaClient) => seedTrack(db, 'design-e-conteudo', DESIGN_TRACK, DESIGN_MODULES, 'design', 'redes');
