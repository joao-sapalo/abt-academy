import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { db, resetDb } from './helpers';
import { rateLimit } from '../../src/lib/ratelimit';

beforeEach(async () => {
  await resetDb();
  await db.rateLimit.deleteMany();
});
after(() => db.$disconnect());

test('limite de tentativas: aceita até ao máximo e recusa a seguir', async () => {
  const r = [];
  for (let i = 0; i < 5; i++) r.push(await rateLimit('t:a', 3, 60));
  assert.deepEqual(r, [true, true, true, false, false]);
});

test('limite de tentativas: pedidos em paralelo não passam o máximo', async () => {
  await rateLimit('t:b', 5, 60); // cria a janela
  const r = await Promise.all(Array.from({ length: 20 }, () => rateLimit('t:b', 5, 60)));
  assert.equal(r.filter(Boolean).length, 4);
});

test('limite de tentativas: janela expirada recomeça a contagem', async () => {
  await db.rateLimit.create({ data: { key: 't:c', count: 99, resetAt: new Date(Date.now() - 1000) } });
  assert.equal(await rateLimit('t:c', 3, 60), true);
  assert.equal((await db.rateLimit.findUniqueOrThrow({ where: { key: 't:c' } })).count, 1);
});
