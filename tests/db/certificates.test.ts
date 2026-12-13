import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { db, resetDb, birthFor } from './helpers';
import { evaluateCertificates, trackProgress } from '../../src/lib/rules';

const L = (pt: string) => ({ pt });
let n = 0;

/** Percurso com N módulos, cada um com 1 exercício e 1 desafio. */
async function makeTrack({ isCore = true, modules = 2 } = {}) {
  n++;
  return db.track.create({
    data: {
      slug: `percurso-${n}`, title: L(`Percurso ${n}`), tagline: L(''), description: L(''), icon: 'ia', status: 'AVAILABLE', isCore, order: n,
      competencies: { pt: ['Competência'] },
      modules: {
        create: Array.from({ length: modules }, (_, i) => ({
          order: i + 1, slug: `m${i + 1}`, title: L(`Módulo ${i + 1}`), hook: L(''), competency: L(''), objectives: { pt: [] }, process: L(''), deliverable: L(''),
          exercises: { create: [{ order: 1, kind: 'quiz', title: L('Ex'), instructions: L(''), questions: [] }] },
          challenge: { create: { title: L('Desafio'), instructions: L(''), essential: {}, complete: {}, checklist: { pt: [] }, reference: {}, kitType: 'doc', kitTitle: L('') } },
        })),
      },
    },
    include: { modules: { include: { exercises: true, challenge: true } } },
  });
}
type T = Awaited<ReturnType<typeof makeTrack>>;

async function makeUser(name = 'Djamila') {
  n++;
  return db.user.create({
    data: { displayName: name, phone: `+24490000${String(n).padStart(4, '0')}`, passwordHash: 'x', birthDate: new Date(birthFor(20)), termsVersion: '2027-01', privacyVersion: '2027-01' },
  });
}

/** Faz o percurso: exercícios, melhor quiz e desafio em todos os módulos (ou só em alguns). */
async function study(userId: string, t: T, { quiz = 90, level = 'COMPLETE' as 'COMPLETE' | 'ESSENTIAL', only = t.modules.length } = {}) {
  for (const m of t.modules.slice(0, only)) {
    await db.exerciseResult.create({ data: { userId, exerciseId: m.exercises[0].id, score: 100, answers: [] } });
    await db.quizAttempt.create({ data: { userId, moduleId: m.id, questionIds: [], score: quiz, finishedAt: new Date() } });
    await db.challengeSubmission.create({ data: { userId, challengeId: m.challenge!.id, level, data: {}, checklist: {}, complete: true, contentHash: `${userId}-${m.id}` } });
  }
}
const project = (userId: string, trackId: string, total: number | null, status: 'SUBMITTED' | 'GRADED' = 'GRADED') =>
  db.finalProject.create({ data: { userId, trackId, orientation: 'EMPREGO', data: {}, status, total } });
const certs = async (userId: string, trackId: string) =>
  (await db.certificate.findMany({ where: { userId, trackId }, orderBy: { level: 'asc' } })).map((c) => c.level);

beforeEach(resetDb);
after(() => db.$disconnect());

test('sem módulos realizados: nenhum certificado', async () => {
  const t = await makeTrack();
  const u = await makeUser();
  await study(u.id, t, { only: 1 });
  assert.deepEqual(await evaluateCertificates(u.id, t.id), []);
  assert.equal((await trackProgress(u.id, t.id)).percent, 50);
});

test('Conclusão: todos os módulos realizados (quiz ≥ 60, desafio essencial); sem projeto não há Competência', async () => {
  const t = await makeTrack();
  const u = await makeUser();
  await study(u.id, t, { quiz: 60, level: 'ESSENTIAL' });
  assert.deepEqual(await evaluateCertificates(u.id, t.id), ['CONCLUSAO']);
  assert.deepEqual(await certs(u.id, t.id), ['CONCLUSAO']);
});

test('Competência: média ≥ 80, desafios completos e projeto avaliado ≥ 70; emissão idempotente', async () => {
  const t = await makeTrack();
  const u = await makeUser('Djamila Teste');
  await study(u.id, t, { quiz: 80 });
  await project(u.id, t.id, 70);
  assert.deepEqual(await evaluateCertificates(u.id, t.id), ['CONCLUSAO', 'COMPETENCIA']);
  await evaluateCertificates(u.id, t.id);
  assert.deepEqual(await certs(u.id, t.id), ['CONCLUSAO', 'COMPETENCIA']);
  const c = await db.certificate.findFirstOrThrow({ where: { userId: u.id, level: 'COMPETENCIA' } });
  assert.equal(c.holderName, 'Djamila Teste');
  assert.match(c.code, /^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
});

test('Competência recusada: projeto 69, projeto por avaliar, média 79 ou desafio só essencial', async () => {
  const casos: [string, (u: string, t: T) => Promise<unknown>][] = [
    ['projeto 69', (u, t) => study(u, t).then(() => project(u, t.id, 69))],
    ['projeto por avaliar', (u, t) => study(u, t).then(() => project(u, t.id, 95, 'SUBMITTED'))],
    ['média 79', (u, t) => study(u, t, { quiz: 79 }).then(() => project(u, t.id, 95))],
    ['desafios essenciais', (u, t) => study(u, t, { level: 'ESSENTIAL' }).then(() => project(u, t.id, 95))],
  ];
  for (const [nome, prepara] of casos) {
    const t = await makeTrack();
    const u = await makeUser();
    await prepara(u.id, t);
    assert.deepEqual(await evaluateCertificates(u.id, t.id), ['CONCLUSAO'], nome);
  }
});

test('abertura progressiva: com um módulo por publicar não há certificados', async () => {
  const t = await makeTrack({ modules: 3 });
  const u = await makeUser();
  await db.module.update({ where: { id: t.modules[2].id }, data: { published: false } });
  await study(u.id, t, { only: 2 });
  await project(u.id, t.id, 95);
  const p = await trackProgress(u.id, t.id);
  assert.equal(p.total, 2);
  assert.equal(p.allOpen, false);
  assert.deepEqual(await evaluateCertificates(u.id, t.id), []);
});

test('especialização: Competência só depois da Competência do tronco comum', async () => {
  const core = await makeTrack({ isCore: true });
  const esp = await makeTrack({ isCore: false });
  const u = await makeUser();
  await study(u.id, esp);
  await project(u.id, esp.id, 90);
  assert.deepEqual(await evaluateCertificates(u.id, esp.id), ['CONCLUSAO']);
  await study(u.id, core);
  await project(u.id, core.id, 80);
  assert.deepEqual(await evaluateCertificates(u.id, core.id), ['CONCLUSAO', 'COMPETENCIA']);
  assert.deepEqual(await evaluateCertificates(u.id, esp.id), ['CONCLUSAO', 'COMPETENCIA']);
});

test('especialização: certificado do tronco comum revogado não dispensa', async () => {
  const core = await makeTrack({ isCore: true });
  const esp = await makeTrack({ isCore: false });
  const u = await makeUser();
  await study(u.id, core);
  await project(u.id, core.id, 80);
  await evaluateCertificates(u.id, core.id);
  await db.certificate.updateMany({ where: { userId: u.id, trackId: core.id }, data: { revokedAt: new Date() } });
  await study(u.id, esp);
  await project(u.id, esp.id, 90);
  assert.deepEqual(await evaluateCertificates(u.id, esp.id), ['CONCLUSAO']);
});
