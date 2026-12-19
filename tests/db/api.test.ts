import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { db, resetDb, birthFor } from './helpers';
import { sha256 } from '../../src/lib/crypto';
import * as login from '../../src/app/api/v1/auth/login/route';
import * as register from '../../src/app/api/v1/auth/register/route';
import * as refresh from '../../src/app/api/v1/auth/refresh/route';
import * as logout from '../../src/app/api/v1/auth/logout/route';
import * as me from '../../src/app/api/v1/me/route';
import * as tracks from '../../src/app/api/v1/tracks/route';
import * as moduleRoute from '../../src/app/api/v1/tracks/[slug]/modules/[order]/route';
import * as quizStart from '../../src/app/api/v1/modules/[id]/quiz-attempts/route';
import * as quizAnswer from '../../src/app/api/v1/quiz-attempts/[id]/answers/route';
import * as quizFinish from '../../src/app/api/v1/quiz-attempts/[id]/finish/route';
import * as exercise from '../../src/app/api/v1/exercises/[id]/submissions/route';
import * as progress from '../../src/app/api/v1/sequences/[id]/progress/route';

// Testes da API da aplicação móvel, chamando as rotas diretamente (sem servidor).

const L = (pt: string) => ({ pt });
const PW = 'segredo-de-teste-1';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (req: Request, ctx: { params: Promise<any> }) => Promise<Response>;
async function call(h: Handler, method: string, opts: { token?: string; body?: unknown; params?: Record<string, string>; path?: string } = {}) {
  const headers: Record<string, string> = { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.1' };
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  const req = new Request(`http://localhost/api/v1${opts.path ?? '/'}`, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
  const res = await h(req, { params: Promise.resolve(opts.params ?? {}) });
  return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? await res.json() : null };
}

async function signUp(identifier = '923000111') {
  const r = await call(register.POST, 'POST', { body: { name: 'Djamila', identifier, password: PW, birth: birthFor(20), accepted: true, device: 'Teste' } });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return r.body as { accessToken: string; refreshToken: string; recoveryCode: string; user: { id: string } };
}

async function makeContent() {
  const track = await db.track.create({
    data: {
      slug: 'ia-teste', title: L('IA'), tagline: L(''), description: L(''), icon: 'ia', status: 'AVAILABLE', isCore: true, order: 1,
      modules: {
        create: [{
          order: 1, slug: 'm1', title: L('Módulo 1'), hook: L('Gancho'), competency: L(''), objectives: { pt: ['a'] }, process: L('A → B'), deliverable: L(''),
          sequences: { create: [{ order: 1, title: L('Vídeo'), durationSec: 400, mp4Url360: '/media/v-360p-x.mp4' }] },
          exercises: { create: [{ order: 1, kind: 'quiz', title: L('Ex'), instructions: L(''), questions: [{ type: 'SINGLE', prompt: L('P?'), options: { pt: ['x', 'y', 'z'] }, correct: 2, explanation: L('Porque sim') }] }] },
          questions: { create: [{ type: 'SINGLE', prompt: L('Q?'), options: { pt: ['a', 'b'] }, correct: 1, explanation: L('') }] },
        }],
      },
    },
    include: { modules: { include: { sequences: true, exercises: true } } },
  });
  return track.modules[0];
}

beforeEach(resetDb);
after(() => db.$disconnect());

test('criar conta, entrar, perfil e sair', async () => {
  const s = await signUp();
  assert.match(s.accessToken, /^abt_at_/);
  assert.match(s.recoveryCode, /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.equal((await call(me.GET, 'GET')).status, 401);
  const m = await call(me.GET, 'GET', { token: s.accessToken });
  assert.equal(m.status, 200);
  assert.equal(m.body.displayName, 'Djamila');
  assert.equal(m.body.passwordHash, undefined);

  assert.equal((await call(login.POST, 'POST', { body: { identifier: '923000111', password: 'errada-123' } })).status, 401);
  const l = await call(login.POST, 'POST', { body: { identifier: '923 000 111', password: PW } });
  assert.equal(l.status, 200);

  await call(logout.POST, 'POST', { token: l.body.accessToken });
  assert.equal((await call(me.GET, 'GET', { token: l.body.accessToken })).status, 401);
  assert.equal((await call(refresh.POST, 'POST', { body: { refreshToken: l.body.refreshToken } })).status, 401);
  // A outra sessão (da inscrição) continua
  assert.equal((await call(me.GET, 'GET', { token: s.accessToken })).status, 200);
});

test('renovar troca o par e invalida o anterior', async () => {
  const s = await signUp();
  const r = await call(refresh.POST, 'POST', { body: { refreshToken: s.refreshToken } });
  assert.equal(r.status, 200);
  assert.notEqual(r.body.refreshToken, s.refreshToken);
  assert.equal((await call(refresh.POST, 'POST', { body: { refreshToken: s.refreshToken } })).status, 401);
  assert.equal((await call(me.GET, 'GET', { token: s.accessToken })).status, 401);
  assert.equal((await call(me.GET, 'GET', { token: r.body.accessToken })).status, 200);
});

test('mudar a palavra-passe (todas as sessões apagadas) e suspensão cortam o acesso', async () => {
  const s = await signUp();
  await db.session.deleteMany({ where: { userId: s.user.id } });
  assert.equal((await call(me.GET, 'GET', { token: s.accessToken })).status, 401);

  const l = await call(login.POST, 'POST', { body: { identifier: '923000111', password: PW } });
  await db.user.update({ where: { id: s.user.id }, data: { status: 'SUSPENDED' } });
  const r = await call(tracks.GET, 'GET', { token: l.body.accessToken });
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'suspended');
});

test('token do site não serve na API', async () => {
  const s = await signUp();
  // Sessão do site (cookie) com um valor que até tem o formato de um token da aplicação
  await db.session.create({ data: { id: sha256('abt_at_cookie'), userId: s.user.id, expiresAt: new Date(Date.now() + 864e5) } });
  assert.equal((await call(me.GET, 'GET', { token: 'abt_at_cookie' })).status, 401);
});

test('módulo sem respostas certas, exercício, quiz e vídeo', async () => {
  const mod = await makeContent();
  const s = await signUp();
  const tk = s.accessToken;

  const t = await call(tracks.GET, 'GET', { token: tk });
  assert.equal(t.body.tracks[0].progress.total, 1);

  const m = await call(moduleRoute.GET, 'GET', { token: tk, params: { slug: 'ia-teste', order: '1' } });
  assert.equal(m.status, 200);
  assert.equal(JSON.stringify(m.body).includes('"correct"'), false);
  assert.match(m.body.sequences[0].videoUrl, /^https?:\/\/[^/]+\/media\/v-360p-x\.mp4$/);
  assert.deepEqual(m.body.module.process, ['A', 'B']);
  assert.equal((await call(moduleRoute.GET, 'GET', { token: tk, params: { slug: 'ia-teste', order: '9' } })).status, 404);

  const ex = await call(exercise.POST, 'POST', { token: tk, params: { id: mod.exercises[0].id }, body: { answers: [2] } });
  assert.equal(ex.body.score, 100);
  assert.equal((await call(exercise.POST, 'POST', { token: tk, params: { id: mod.exercises[0].id }, body: { answers: ['x'.repeat(10)] } })).status, 400);

  const a = await call(quizStart.POST, 'POST', { token: tk, params: { id: mod.id } });
  assert.equal(a.status, 201);
  assert.equal(a.body.questions.length, 1);
  assert.equal(a.body.questions[0].correct, undefined);
  const qid = a.body.questions[0].id;
  assert.equal((await call(quizAnswer.PUT, 'PUT', { token: tk, params: { id: a.body.id }, body: { questionId: 'outra', answer: 1 } })).status, 409);
  assert.equal((await call(quizAnswer.PUT, 'PUT', { token: tk, params: { id: a.body.id }, body: { questionId: qid, answer: 1 } })).status, 200);
  // A mesma tentativa é retomada enquanto não terminar
  assert.equal((await call(quizStart.POST, 'POST', { token: tk, params: { id: mod.id } })).body.id, a.body.id);
  const f = await call(quizFinish.POST, 'POST', { token: tk, params: { id: a.body.id }, body: {} });
  assert.equal(f.body.score, 100);
  assert.equal(f.body.pass, true);

  // Outro jovem não vê a tentativa
  const other = await signUp('923000222');
  assert.equal((await call(quizFinish.POST, 'POST', { token: other.accessToken, params: { id: a.body.id }, body: {} })).status, 404);

  // Vídeo: dizer que viu tudo logo no primeiro envio não conta (no máximo 30 s de margem)
  const all = Buffer.alloc(50, 0xff).toString('base64');
  const p = await call(progress.PUT, 'PUT', { token: tk, params: { id: mod.sequences[0].id }, body: { positionSec: 399, durationSec: 400, watchedMap: all } });
  assert.equal(p.status, 200);
  assert.equal(p.body.completed, false);
  assert.equal(p.body.durationSec, 400);
  const first30 = Buffer.alloc(50, 0); first30.fill(0xff, 0, 3);
  const p2 = await call(progress.PUT, 'PUT', { token: tk, params: { id: mod.sequences[0].id }, body: { positionSec: 24, durationSec: 400, watchedMap: first30.toString('base64') } });
  assert.equal(p2.body.watchedSec, 24);
});
