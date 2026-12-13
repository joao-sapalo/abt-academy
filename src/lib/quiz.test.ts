import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draw, isCorrect, gradeOriginal, pct, type Q } from './quiz';

test('sorteio: número pedido, sem repetições, permutação válida', () => {
  const ids = Array.from({ length: 15 }, (_, i) => ({ id: `q${i}`, n: 4 }));
  for (let k = 0; k < 50; k++) {
    const d = draw(ids, 6);
    assert.equal(d.length, 6);
    assert.equal(new Set(d.map((x) => x.qid)).size, 6);
    for (const x of d) assert.deepEqual([...x.perm].sort(), [0, 1, 2, 3]);
  }
});

test('sorteio: nunca mostra as opções na ordem original', () => {
  for (let k = 0; k < 200; k++) {
    const [d] = draw([{ id: 'q', n: 3 }], 1);
    assert.notDeepEqual(d.perm, [0, 1, 2]);
  }
});

test('correção com opções baralhadas', () => {
  const perm = [2, 0, 3, 1]; // posição mostrada → índice original
  const single: Q = { id: 's', type: 'SINGLE', options: ['a', 'b', 'c', 'd'], correct: 3 };
  assert.equal(isCorrect(single, { qid: 's', perm }, 2), true);
  assert.equal(isCorrect(single, { qid: 's', perm }, 0), false);
  assert.equal(isCorrect(single, { qid: 's', perm }, null), false);

  const multi: Q = { id: 'm', type: 'MULTI', options: ['a', 'b', 'c', 'd'], correct: [0, 1] };
  assert.equal(isCorrect(multi, { qid: 'm', perm }, [3, 1]), true);
  assert.equal(isCorrect(multi, { qid: 'm', perm }, [1]), false, 'incompleta');
  assert.equal(isCorrect(multi, { qid: 'm', perm }, [1, 3, 0]), false, 'opção a mais');

  const order: Q = { id: 'o', type: 'ORDER', options: ['a', 'b', 'c', 'd'], correct: null };
  assert.equal(isCorrect(order, { qid: 'o', perm }, [1, 3, 0, 2]), true);
  assert.equal(isCorrect(order, { qid: 'o', perm }, [0, 1, 2, 3]), false);
  assert.equal(isCorrect(order, { qid: 'o', perm }, [1, 3, 0]), false, 'incompleta');
});

test('correção com índices originais', () => {
  assert.equal(gradeOriginal('SINGLE', 4, 2, 2), true);
  assert.equal(gradeOriginal('MULTI', 4, [0, 3], [3, 0]), true);
  assert.equal(gradeOriginal('MULTI', 4, [0, 3], [0]), false);
  assert.equal(gradeOriginal('ORDER', 3, null, [0, 1, 2]), true);
  assert.equal(gradeOriginal('ORDER', 3, null, [1, 0, 2]), false);
});

test('percentagem', () => {
  assert.equal(pct(4, 6), 67);
  assert.equal(pct(0, 0), 0);
});
