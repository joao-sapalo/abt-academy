import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hours } from './content';

test('duração na língua escolhida', () => {
  assert.equal(hours('6 a 9 h', 'pt'), '6 a 9 h');
  assert.equal(hours('6 a 9 h', 'fr'), '6 à 9 h');
  assert.equal(hours('12 a 15 h', 'en'), '12 to 15 h');
  assert.equal(hours(null, 'fr'), '');
});
