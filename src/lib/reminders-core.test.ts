import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueStage, dayStart } from './reminders-core';

test('etapas de 3, 7 e 14 dias', () => {
  assert.equal(dueStage(0), null);
  assert.equal(dueStage(2), null);
  assert.equal(dueStage(3), 3);
  assert.equal(dueStage(6), 3);
  assert.equal(dueStage(7), 7);
  assert.equal(dueStage(20), 14);
});

test('não insiste depois de 30 dias', () => {
  assert.equal(dueStage(31), null);
});

test('a pausa é identificada pelo dia', () => {
  assert.equal(dayStart(new Date('2026-12-18T17:30:00Z')).toISOString(), '2026-12-18T00:00:00.000Z');
});
