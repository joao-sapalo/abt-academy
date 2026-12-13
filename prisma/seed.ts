import { PrismaClient, type Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import path from 'path';
import { IA_MODULES, SEQUENCE_TITLES } from './modules-ia';
import { seedRedes, seedDesign } from './seed-tracks';

const db = new PrismaClient();
const pt = <T,>(v: T) => ({ pt: v }) as Prisma.InputJsonValue;
const load = (f: string) => JSON.parse(readFileSync(path.join(__dirname, 'seed-data', f), 'utf8'));
const TYPE = { single: 'SINGLE', multi: 'MULTI', order: 'ORDER' } as const;

type SQ = { module?: number; type: keyof typeof TYPE; prompt: string; options: string[]; correct: number | number[] | null; explanation: string };

const TRACKS = [
  { slug: 'ia-no-dia-a-dia', icon: 'ia', order: 1, isCore: true, status: 'AVAILABLE',
    title: { pt: 'IA no Dia a Dia', fr: "L'IA au quotidien", en: 'AI in Everyday Life' },
    tagline: 'Usa a IA no telemóvel para estudar, trabalhar, encontrar emprego, criar e empreender.',
    description: 'O tronco comum da ABT Academy. Em 8 módulos e um projeto final, aprendes a usar a inteligência artificial como colaboradora, com o método CRIA: Contexto, Resultado, Instruções, Avaliar e Ajustar.\n\nCada módulo produz uma peça do teu ABT AI Starter Kit: as tuas ferramentas de trabalho, para guardares e usares depois da formação.',
    hoursEssential: '6 a 9 h', hoursComplete: '12 a 15 h',
    competencies: ['Escolher e usar as capacidades da IA com espírito crítico', 'Comunicar com a IA pelo método CRIA', 'Aprender de forma autónoma com a IA', 'Produzir documentos e tabelas profissionais', 'Preparar uma candidatura direcionada', 'Planear e produzir uma comunicação digital', 'Calcular custos e preços e construir uma oferta', 'Resolver um problema com um processo reproduzível'] },
  { slug: 'gestor-de-redes-sociais', icon: 'redes', order: 2, status: 'COMING_SOON', title: { pt: 'Gestor de Redes Sociais', fr: 'Gestionnaire de réseaux sociaux', en: 'Social Media Manager' }, tagline: 'Aprende a gerir redes sociais, atrair clientes, desenvolver negócios e transformar as tuas competências numa profissão.' },
  { slug: 'design-e-conteudo', icon: 'design', order: 3, status: 'COMING_SOON', title: { pt: 'Design e Conteúdo', fr: 'Design et création de contenu', en: 'Design & Content Creation' }, tagline: 'Cria cartazes, identidades visuais, fotografias e vídeos com o telemóvel.' },
  { slug: 'atendimento-e-vendas-digitais', icon: 'atendimento', order: 4, status: 'COMING_SOON', title: { pt: 'Atendimento e Vendas Digitais', fr: 'Relation client et vente digitale', en: 'Digital Customer Service & Sales' }, tagline: 'Atende e vende pelos canais digitais.' },
  { slug: 'assistente-administrativo-digital', icon: 'administrativo', order: 5, status: 'COMING_SOON', title: { pt: 'Assistente Administrativo Digital', fr: 'Assistant administratif digital', en: 'Digital Administrative Assistant' }, tagline: 'Organiza documentos, agendas e processos de uma organização.' },
  { slug: 'analise-de-dados-e-automacao', icon: 'dados', order: 6, status: 'COMING_SOON', title: { pt: 'Análise de Dados e Automação', fr: 'Analyse de données et automatisation', en: 'Data Analysis & Automation' }, tagline: 'Lê os números e automatiza as tarefas repetitivas.' },
  { slug: 'desenvolvimento-web', icon: 'web', order: 7, status: 'COMING_SOON', title: { pt: 'Desenvolvimento Web', fr: 'Développement web', en: 'Web Development' }, tagline: 'Cria sites e aplicações web.' },
  { slug: 'programacao-com-python', icon: 'python', order: 8, status: 'COMING_SOON', title: { pt: 'Programação com Python', fr: 'Programmation Python', en: 'Python Programming' }, tagline: 'Aprende a programar com Python.' },
  { slug: 'empreendedorismo', icon: 'empreendedorismo', order: 9, status: 'COMING_SOON', title: { pt: 'Empreendedorismo', fr: 'Entrepreneuriat', en: 'Entrepreneurship' }, tagline: 'Da ideia ao primeiro cliente.' },
] as const;

async function main() {
  const questions: SQ[] = load('questions.json');
  const exercises: { module: number; order: number; title: string; kind: string; instructions: string; questions: SQ[] }[] = load('exercises.json');
  const challenges: any[] = load('challenges.json');
  const prompts: { title: string; category: string; module: number; text: string }[] = load('prompts.json');

  for (const t of TRACKS) {
    const data = {
      title: t.title, icon: t.icon, order: t.order, isCore: 'isCore' in t ? t.isCore : false, status: t.status,
      tagline: pt(t.tagline), description: pt('description' in t ? t.description : t.tagline),
      hoursEssential: 'hoursEssential' in t ? t.hoursEssential : null, hoursComplete: 'hoursComplete' in t ? t.hoursComplete : null,
      competencies: 'competencies' in t ? pt(t.competencies) : undefined,
    };
    await db.track.upsert({ where: { slug: t.slug }, create: { slug: t.slug, ...data } as never, update: data as never });
  }
  const core = await db.track.findUniqueOrThrow({ where: { slug: 'ia-no-dia-a-dia' } });

  for (const [i, m] of IA_MODULES.entries()) {
    const order = i + 1;
    const data = { slug: m.slug, title: pt(m.title), hook: pt(m.hook), competency: pt(m.competency), objectives: pt(m.objectives), process: pt(m.process), deliverable: pt(m.deliverable), summary: pt(m.summary) };
    const mod = await db.module.upsert({ where: { trackId_order: { trackId: core.id, order } }, create: { trackId: core.id, order, ...data }, update: data });

    if ((await db.sequence.count({ where: { moduleId: mod.id } })) === 0)
      await db.sequence.createMany({ data: SEQUENCE_TITLES.map((title, k) => ({ moduleId: mod.id, order: k + 1, title: pt(title), durationSec: [90, 120, 240, 150][k] })) });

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

  await db.question.deleteMany({ where: { placement: true } });
  await db.question.createMany({ data: questions.filter((q) => q.module === 0).map((q) => ({ placement: true, type: TYPE[q.type], prompt: pt(q.prompt), options: pt(q.options), correct: q.correct as Prisma.InputJsonValue, explanation: pt(q.explanation) })) });

  await db.starterPrompt.deleteMany({ where: { track: 'ia-no-dia-a-dia' } });
  await db.starterPrompt.createMany({ data: prompts.map((p) => ({ title: pt(p.title), category: p.category, module: p.module, text: pt(p.text) })) });

  // Contas de demonstração (personagens fictícias). Em produção: SEED_DEMO=false, nenhuma conta é criada.
  if (process.env.SEED_DEMO !== 'false') {
    const pw = await bcrypt.hash(process.env.SEED_PASSWORD || 'Academy2027!', 11);
    const base = { passwordHash: pw, termsVersion: '2027-01', privacyVersion: '2027-01', status: 'ACTIVE' as const, onboardedAt: new Date(), goal: 'EMPREGO' };
    await db.user.upsert({ where: { email: 'admin@abt.academy.local' }, create: { ...base, email: 'admin@abt.academy.local', displayName: 'Administração ABT', birthDate: new Date('1990-01-01'), role: 'ADMIN' }, update: {} });
    await db.user.upsert({ where: { email: 'formador@abt.academy.local' }, create: { ...base, email: 'formador@abt.academy.local', displayName: 'Formador ABT', birthDate: new Date('1988-01-01'), role: 'TRAINER' }, update: {} });
    await db.user.upsert({ where: { phone: '+244900000001' }, create: { ...base, phone: '+244900000001', displayName: 'Djamila', birthDate: new Date('2004-05-12'), province: 'Luanda' }, update: {} });
  }
  console.log('Gestor de Redes Sociais:', await seedRedes(db));
  console.log('Design e Conteúdo:', await seedDesign(db));
  console.log('Seed concluído:', { modules: IA_MODULES.length, questions: questions.length, exercises: exercises.length, challenges: challenges.length, prompts: prompts.length });
}

main().finally(() => db.$disconnect());
