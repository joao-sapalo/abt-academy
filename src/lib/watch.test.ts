import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeMap, encodeMap, countBits, mergeWatch, isWatched } from './watch';

const mapOf = (seconds: number, from: number, to: number) => {
  const m = new Uint8Array(Math.ceil(seconds / 8));
  for (let s = from; s < to; s++) m[s >> 3] |= 1 << (s & 7);
  return encodeMap(m);
};

test('conta só os segundos dentro do vídeo', () => {
  const m = decodeMap(Buffer.from([0xff, 0xff]).toString('base64'), 10);
  assert.equal(countBits(m), 10);
});

test('junta sessões sem contar duas vezes o mesmo segundo', () => {
  const r1 = mergeWatch(null, mapOf(100, 0, 40), 100, 40);
  const r2 = mergeWatch(r1.map, mapOf(100, 20, 60), 100, 40);
  assert.equal(r2.watched, 60);
});

test('recusa ganhos impossíveis (saltar para o fim ou mapa forjado)', () => {
  const r = mergeWatch(null, mapOf(480, 0, 480), 480, 10);
  assert.equal(r.rejected, true);
  assert.equal(r.watched, 0);
});

test('vídeo visto com 90%', () => {
  assert.equal(isWatched(431, 480), false);
  assert.equal(isWatched(432, 480), true);
  assert.equal(isWatched(0, 0), false);
});

test('base64 inválido não rebenta', () => {
  assert.equal(countBits(decodeMap('%%%', 50)), 0);
});
