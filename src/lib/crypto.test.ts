import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recoveryCode, normRecovery, recoveryHash } from './crypto';

test('código de recuperação: formato XXXX-XXXX-XXXX sem caracteres ambíguos', () => {
  for (let i = 0; i < 200; i++) {
    const c = recoveryCode();
    assert.match(c, /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
  }
  assert.notEqual(recoveryCode(), recoveryCode());
});

test('código de recuperação: aceita minúsculas, espaços e hífenes', () => {
  const c = recoveryCode();
  const typed = ` ${c.toLowerCase().replace(/-/g, ' ')} `;
  assert.equal(normRecovery(typed), c.replace(/-/g, ''));
  assert.equal(recoveryHash(typed), recoveryHash(c));
  assert.notEqual(recoveryHash(c), recoveryHash(recoveryCode()));
});
