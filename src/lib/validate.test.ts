import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normPhone, isPhone, isEmail, ageOn } from './validate';

test('telefones angolanos e internacionais', () => {
  assert.equal(normPhone('923 456 789'), '+244923456789');
  assert.equal(normPhone('00244923456789'), '+244923456789');
  assert.equal(isPhone('+244 923-456-789'), true);
  assert.equal(isPhone('12345'), false);
});

test('e-mail', () => {
  assert.equal(isEmail('jovem@exemplo.ao'), true);
  assert.equal(isEmail('jovem@'), false);
});

test('idade (limites dos 13 anos)', () => {
  const at = new Date(2026, 11, 13);
  assert.equal(ageOn(new Date(2013, 11, 13), at), 13, 'faz 13 anos hoje');
  assert.equal(ageOn(new Date(2013, 11, 14), at), 12, 'faz 13 amanhã');
  assert.equal(ageOn(new Date(2008, 11, 14), at), 17);
});

test('WhatsApp de apoio: lido de SUPPORT_WHATSAPP, formatado e com mensagem', async () => {
  const { supportWhatsapp } = await import('./validate');
  delete process.env.SUPPORT_WHATSAPP;
  assert.equal(supportWhatsapp(), null);
  process.env.SUPPORT_WHATSAPP = '923 456 789';
  const w = supportWhatsapp('Olá! Preciso de ajuda.');
  assert.equal(w?.display, '+244 923 456 789');
  assert.equal(w?.href, 'https://wa.me/244923456789?text=Ol%C3%A1!%20Preciso%20de%20ajuda.');
  process.env.SUPPORT_WHATSAPP = 'abc';
  assert.equal(supportWhatsapp(), null);
  delete process.env.SUPPORT_WHATSAPP;
});
