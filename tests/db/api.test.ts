import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { db, resetDb, birthFor } from './helpers';
import { sha256, recoveryHash } from '../../src/lib/crypto';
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
import * as recoveryCode from '../../src/app/api/v1/me/recovery-code/route';
import * as android from '../../src/app/api/v1/app/android/route';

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

// ---------- Starter Kit, prompts, projeto, perfil, contestações ----------
import * as kit from '../../src/app/api/v1/kit/route';
import * as kitItem from '../../src/app/api/v1/kit/items/[id]/route';
import * as prompts from '../../src/app/api/v1/prompts/route';
import * as promptOne from '../../src/app/api/v1/prompts/[id]/route';
import * as project from '../../src/app/api/v1/tracks/[slug]/project/route';
import * as appeals from '../../src/app/api/v1/appeals/route';
import * as password from '../../src/app/api/v1/me/password/route';

test('prompts: criar, alterar, apagar, e só os do próprio jovem', async () => {
  const s = await signUp();
  const o = await signUp('923000222');
  assert.equal((await call(prompts.POST, 'POST', { token: s.accessToken, body: { text: '' } })).status, 422);
  const p = await call(prompts.POST, 'POST', { token: s.accessToken, body: { title: 'CV', category: 'Emprego', text: 'Escreve o meu CV' } });
  assert.equal(p.status, 201);
  assert.equal((await call(promptOne.PUT, 'PUT', { token: o.accessToken, params: { id: p.body.id }, body: { text: 'roubado' } })).status, 404);
  assert.equal((await call(promptOne.DELETE, 'DELETE', { token: o.accessToken, params: { id: p.body.id } })).status, 404);
  const u = await call(promptOne.PUT, 'PUT', { token: s.accessToken, params: { id: p.body.id }, body: { text: 'Novo texto', favorite: true } });
  assert.equal(u.body.favorite, true);
  const l = await call(prompts.GET, 'GET', { token: s.accessToken });
  assert.equal(l.body.prompts.length, 1);
  assert.equal((await call(prompts.GET, 'GET', { token: o.accessToken })).body.prompts.length, 0);
  assert.equal((await call(promptOne.DELETE, 'DELETE', { token: s.accessToken, params: { id: p.body.id } })).status, 200);
});

test('Kit: lugar por desafio e edição só da própria peça', async () => {
  const mod = await makeContent();
  await db.challenge.create({ data: { moduleId: mod.id, title: L('D'), instructions: L(''), essential: { minutes: 10, fields: [] }, complete: { minutes: 20, fields: [] }, checklist: { pt: [] }, reference: L(''), kitType: 'cv', kitTitle: L('O meu CV') } });
  const s = await signUp();
  const o = await signUp('923000222');
  const item = await db.kitItem.create({ data: { userId: s.user.id, type: 'cv', title: 'CV', content: 'a' } });
  const k = await call(kit.GET, 'GET', { token: s.accessToken });
  assert.equal(k.body.tracks[0].slots[0].title, 'O meu CV');
  assert.equal(k.body.tracks[0].slots[0].item.id, item.id);
  assert.equal((await call(kitItem.PUT, 'PUT', { token: o.accessToken, params: { id: item.id }, body: { content: 'x' } })).status, 404);
  assert.equal((await call(kitItem.PUT, 'PUT', { token: s.accessToken, params: { id: item.id }, body: { content: 'novo' } })).status, 200);
  assert.equal((await db.kitItem.findUnique({ where: { id: item.id } }))!.content, 'novo');
});

test('projeto final: rascunho sim, entrega só com o percurso concluído; nota escondida até avaliar', async () => {
  await makeContent();
  const s = await signUp();
  const g = await call(project.GET, 'GET', { token: s.accessToken, params: { slug: 'ia-teste' } });
  assert.equal(g.status, 200);
  assert.equal(g.body.canSubmit, false);
  const orientation = g.body.orientations[0].key;
  const fields = Object.fromEntries(g.body.fields.map((f: { key: string; min: number }) => [f.key, 'x'.repeat(f.min)]));
  assert.equal((await call(project.PUT, 'PUT', { token: s.accessToken, params: { slug: 'ia-teste' }, body: { intent: 'draft', orientation, fields } })).status, 200);
  const sub = await call(project.PUT, 'PUT', { token: s.accessToken, params: { slug: 'ia-teste' }, body: { intent: 'submit', orientation, fields } });
  assert.equal(sub.status, 422);
  assert.equal(sub.body.error.code, 'requires_conclusion');
  assert.equal((await call(project.PUT, 'PUT', { token: s.accessToken, params: { slug: 'ia-teste' }, body: { intent: 'draft', orientation: 'NADA', fields } })).body.error.code, 'orientation');
  const again = await call(project.GET, 'GET', { token: s.accessToken, params: { slug: 'ia-teste' } });
  assert.equal(again.body.project.status, 'DRAFT');
  assert.equal(again.body.project.total, null);
});

test('contestação só sobre uma nota do próprio jovem', async () => {
  const mod = await makeContent();
  const s = await signUp();
  const o = await signUp('923000222');
  const a = await call(quizStart.POST, 'POST', { token: s.accessToken, params: { id: mod.id } });
  const msg = 'A pergunta 1 tinha duas respostas certas.';
  assert.equal((await call(appeals.POST, 'POST', { token: o.accessToken, body: { targetType: 'QUIZ', targetId: a.body.id, message: msg } })).status, 422);
  assert.equal((await call(appeals.POST, 'POST', { token: s.accessToken, body: { targetType: 'QUIZ', targetId: a.body.id, message: 'curto' } })).status, 422);
  assert.equal((await call(appeals.POST, 'POST', { token: s.accessToken, body: { targetType: 'QUIZ', targetId: a.body.id, message: msg } })).status, 201);
  assert.equal((await call(appeals.GET, 'GET', { token: s.accessToken })).body.appeals.length, 1);
});

test('perfil: nome, lembretes só para maiores, mudar palavra-passe e apagar conta', async () => {
  const s = await signUp();
  const p = await call(me.PATCH, 'PATCH', { token: s.accessToken, body: { displayName: 'Djamila S.', remindersOptIn: true } });
  assert.equal(p.status, 200);
  assert.equal(p.body.displayName, 'Djamila S.');
  assert.equal(p.body.remindersOptIn, true);
  await db.user.update({ where: { id: s.user.id }, data: { birthDate: new Date(birthFor(16)) } });
  assert.equal((await call(me.PATCH, 'PATCH', { token: s.accessToken, body: { remindersOptIn: true } })).status, 403);

  // Segunda sessão noutro aparelho: termina com a mudança de palavra-passe
  const other = await call(login.POST, 'POST', { body: { identifier: '923000111', password: PW } });
  assert.equal((await call(password.POST, 'POST', { token: s.accessToken, body: { current: 'errada-000', password: 'nova-palavra-1' } })).status, 401);
  const np = await call(password.POST, 'POST', { token: s.accessToken, body: { current: PW, password: 'nova-palavra-1' } });
  assert.equal(np.status, 200);
  assert.equal((await call(me.GET, 'GET', { token: other.body.accessToken })).status, 401);
  assert.equal((await call(me.GET, 'GET', { token: np.body.accessToken })).status, 200);

  assert.equal((await call(me.DELETE, 'DELETE', { token: np.body.accessToken, body: { password: 'nova-palavra-1', confirm: 'apagar' } })).status, 422);
  assert.equal((await call(me.DELETE, 'DELETE', { token: np.body.accessToken, body: { password: 'nova-palavra-1', confirm: 'APAGAR' } })).status, 200);
  assert.equal(await db.user.count({ where: { id: s.user.id } }), 0);
  assert.equal((await call(me.GET, 'GET', { token: np.body.accessToken })).status, 401);
});

test('novo código de recuperação só com a palavra-passe; o anterior deixa de valer', async () => {
  const s = await signUp();
  assert.equal((await call(recoveryCode.POST, 'POST', { token: s.accessToken, body: { current: 'errada-000' } })).status, 401);
  const r = await call(recoveryCode.POST, 'POST', { token: s.accessToken, body: { current: PW } });
  assert.equal(r.status, 200);
  assert.match(r.body.recoveryCode, /^\S{4}-\S{4}-\S{4}$/);
  const u = await db.user.findUniqueOrThrow({ where: { id: s.user.id } });
  assert.equal(u.recoveryHash, recoveryHash(r.body.recoveryCode));
  assert.notEqual(u.recoveryHash, recoveryHash(s.recoveryCode));
});

test('atualização Android: nada sem configuração, opcional e obrigatória conforme a versão instalada', async () => {
  const get = (v: number) => android.GET(new Request(`http://localhost/api/v1/app/android?versionCode=${v}`)).then((r) => r.json());
  assert.deepEqual(await get(1), { update: 'none', release: null });
  Object.assign(process.env, { ANDROID_VERSION_CODE: '5', ANDROID_MIN_VERSION_CODE: '3', ANDROID_APK_URL: 'https://academy.example/app.apk' });
  try {
    assert.equal((await get(2)).update, 'required');
    assert.equal((await get(4)).update, 'optional');
    assert.equal((await get(5)).update, 'none');
  } finally {
    for (const k of ['ANDROID_VERSION_CODE', 'ANDROID_MIN_VERSION_CODE', 'ANDROID_APK_URL']) delete process.env[k];
  }
});
