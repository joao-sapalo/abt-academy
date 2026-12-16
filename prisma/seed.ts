import { PrismaClient, type Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import path from 'path';
import { IA_MODULES, SEQUENCE_TITLES } from './modules-ia';
import { seedRedes, seedDesign } from './seed-tracks';
import { TRACKS } from './tracks';
import { L, withOverlays, trackTexts } from './i18n';

const db = new PrismaClient();
// Cada ficheiro em português com as traduções ligadas (seed-data/i18n/<língua>/): L(nó, campo) → { pt, fr, en }
const load = (f: string) => withOverlays(f, JSON.parse(readFileSync(path.join(__dirname, 'seed-data', f), 'utf8')));
const TYPE = { single: 'SINGLE', multi: 'MULTI', order: 'ORDER' } as const;

type SQ = { module?: number; type: keyof typeof TYPE; prompt: string; options: string[]; correct: number | number[] | null; explanation: string };
const question = (q: SQ) => ({ type: TYPE[q.type], prompt: L(q, 'prompt'), options: L(q, 'options'), correct: q.correct as Prisma.InputJsonValue, explanation: L(q, 'explanation') });

async function main() {
  const questions: SQ[] = load('questions.json');
  const exercises: { module: number; order: number; title: string; kind: string; instructions: string; questions: SQ[] }[] = load('exercises.json');
  const challenges: any[] = load('challenges.json');
  const prompts: { title: string; category: string; module: number; text: string }[] = load('prompts.json');

  const texts = withOverlays('tracks.json', trackTexts());
  const ia = withOverlays('modules-ia.json', { modules: IA_MODULES, sequenceTitles: SEQUENCE_TITLES });
  for (const t of TRACKS) {
    const tx = texts[t.slug];
    const data = {
      title: t.title, icon: t.icon, order: t.order, isCore: 'isCore' in t ? t.isCore : false, status: t.status,
      tagline: L(tx, 'tagline'), description: L(tx, tx.description ? 'description' : 'tagline'),
      hoursEssential: 'hoursEssential' in t ? t.hoursEssential : null, hoursComplete: 'hoursComplete' in t ? t.hoursComplete : null,
      competencies: tx.competencies ? L(tx, 'competencies') : undefined,
    };
    await db.track.upsert({ where: { slug: t.slug }, create: { slug: t.slug, ...data } as never, update: data as never });
  }
  const core = await db.track.findUniqueOrThrow({ where: { slug: 'ia-no-dia-a-dia' } });

  for (const [i, m] of ia.modules.entries()) {
    const order = i + 1;
    const data = { slug: m.slug, title: L(m, 'title'), hook: L(m, 'hook'), competency: L(m, 'competency'), objectives: L(m, 'objectives'), process: L(m, 'process'), deliverable: L(m, 'deliverable'), summary: L(m, 'summary') };
    const mod = await db.module.upsert({ where: { trackId_order: { trackId: core.id, order } }, create: { trackId: core.id, order, ...data }, update: data });

    // Só o título é atualizado: os vídeos colados no painel ficam.
    // Módulo com o vídeo inteiro numa só sequência (npm run videos:import): não recriar as outras nem mudar o título.
    const whole = await db.sequence.count({ where: { moduleId: mod.id } }) === 1 && !!(await db.sequence.findFirst({ where: { moduleId: mod.id, order: 1, OR: [{ mp4Url360: { not: null } }, { mp4Url240: { not: null } }, { streamUrl: { not: null } }] } }));
    if (!whole) for (const k of ia.sequenceTitles.keys())
      await db.sequence.upsert({ where: { moduleId_order: { moduleId: mod.id, order: k + 1 } }, create: { moduleId: mod.id, order: k + 1, title: L(ia.sequenceTitles, k), durationSec: [90, 120, 240, 150][k] }, update: { title: L(ia.sequenceTitles, k) } });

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

  await db.question.deleteMany({ where: { placement: true } });
  await db.question.createMany({ data: questions.filter((q) => q.module === 0).map((q) => ({ placement: true, ...question(q) })) });

  await db.starterPrompt.deleteMany({ where: { track: 'ia-no-dia-a-dia' } });
  await db.starterPrompt.createMany({ data: prompts.map((p) => ({ title: L(p, 'title'), category: p.category, module: p.module, text: L(p, 'text') })) });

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
