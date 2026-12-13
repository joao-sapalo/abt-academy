import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { db, resetDb, birthFor } from './helpers';
import { registerAccount, resetPasswordWithRecovery, issueRecoveryCode } from '../../src/lib/accounts';
import { checkPassword } from '../../src/lib/passwords';
import { recoveryHash } from '../../src/lib/crypto';

const adult = { name: 'Djamila', identifier: '923 456 789', password: 'Segura2027', birth: birthFor(20), province: 'Luanda', accepted: true };

beforeEach(resetDb);
after(() => db.$disconnect());

test('inscrição de adulto: conta ativa, telefone normalizado, código de recuperação guardado só em HMAC', async () => {
  const r = await registerAccount(adult);
  assert.ok(!('error' in r));
  assert.equal(r.next, '/boas-vindas');
  const u = await db.user.findUniqueOrThrow({ where: { id: r.user.id } });
  assert.equal(u.status, 'ACTIVE');
  assert.equal(u.phone, '+244923456789');
  assert.equal(u.recoveryHash, recoveryHash(r.recoveryCode));
  assert.ok(!u.recoveryHash!.includes(r.recoveryCode.replace(/-/g, '')));
  assert.ok(await checkPassword('Segura2027', u.passwordHash));
});

test('inscrição: contacto já usado é recusado (e-mail sem distinguir maiúsculas)', async () => {
  assert.ok(!('error' in (await registerAccount(adult))));
  assert.deepEqual(await registerAccount({ ...adult, name: 'Outra' }), { error: 'exists' });
  assert.ok(!('error' in (await registerAccount({ ...adult, identifier: 'Jovem@Exemplo.ao' }))));
  assert.deepEqual(await registerAccount({ ...adult, identifier: 'jovem@exemplo.ao' }), { error: 'exists' });
});

test('inscrição: menos de 13 anos e menores com MINORS_ENABLED=false recusados sem guardar dados', async () => {
  assert.deepEqual(await registerAccount({ ...adult, birth: birthFor(12) }), { error: 'under13' });
  assert.deepEqual(await registerAccount({ ...adult, birth: birthFor(16) }), { error: 'minorsClosed' });
  assert.equal(await db.user.count(), 0);
});

test('inscrição: menor com MINORS_ENABLED=true fica à espera da autorização parental', async () => {
  process.env.MINORS_ENABLED = 'true';
  try {
    const r = await registerAccount({ ...adult, birth: birthFor(15) });
    assert.ok(!('error' in r));
    assert.equal(r.next, '/registo/consentimento');
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: r.user.id } })).status, 'PENDING_CONSENT');
  } finally {
    process.env.MINORS_ENABLED = 'false';
  }
});

test('inscrição: validação dos campos', async () => {
  assert.deepEqual(await registerAccount({ ...adult, name: 'A' }), { error: 'name' });
  assert.deepEqual(await registerAccount({ ...adult, identifier: '123' }), { error: 'identifier' });
  assert.deepEqual(await registerAccount({ ...adult, password: 'curta' }), { error: 'password' });
  assert.deepEqual(await registerAccount({ ...adult, birth: 'ontem' }), { error: 'birth' });
  assert.deepEqual(await registerAccount({ ...adult, accepted: false }), { error: 'accept' });
  assert.equal(await db.user.count(), 0);
});

test('recuperação: código certo muda a palavra-passe, fecha sessões e troca o código', async () => {
  const r = await registerAccount(adult);
  assert.ok(!('error' in r));
  await db.session.create({ data: { id: 'sessao-antiga', userId: r.user.id, expiresAt: new Date(Date.now() + 864e5) } });
  const typed = r.recoveryCode.toLowerCase().replace(/-/g, ' ');
  const ok = await resetPasswordWithRecovery({ identifier: '+244 923-456-789', code: typed, password: 'NovaSegura2027' });
  assert.ok(!('error' in ok));
  assert.notEqual(ok.recoveryCode, r.recoveryCode);
  const u = await db.user.findUniqueOrThrow({ where: { id: r.user.id } });
  assert.ok(await checkPassword('NovaSegura2027', u.passwordHash));
  assert.equal(await db.session.count({ where: { userId: u.id } }), 0);
  assert.equal(await db.auditLog.count({ where: { action: 'password.reset.recovery', actorId: u.id } }), 1);
  // o código usado deixa de valer
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '923456789', code: r.recoveryCode, password: 'Outra2027x' }), { error: 'badRecovery' });
});

test('recuperação: mesmo erro para código errado, contacto desconhecido e conta sem código', async () => {
  const r = await registerAccount(adult);
  assert.ok(!('error' in r));
  const bad = { error: 'badRecovery' };
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '923456789', code: 'AAAA-BBBB-CCCC', password: 'NovaSegura2027' }), bad);
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '911111111', code: r.recoveryCode, password: 'NovaSegura2027' }), bad);
  await db.user.update({ where: { id: r.user.id }, data: { recoveryHash: null } });
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '923456789', code: r.recoveryCode, password: 'NovaSegura2027' }), bad);
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '923456789', code: r.recoveryCode, password: 'curta' }), { error: 'password' });
});

test('recuperação: 5 tentativas por conta e por hora, depois nem o código certo passa', async () => {
  const r = await registerAccount(adult);
  assert.ok(!('error' in r));
  for (let i = 0; i < 5; i++) await resetPasswordWithRecovery({ identifier: '923456789', code: 'AAAA-BBBB-CCCC', password: 'NovaSegura2027' });
  assert.deepEqual(await resetPasswordWithRecovery({ identifier: '923456789', code: r.recoveryCode, password: 'NovaSegura2027' }), { error: 'badRecovery' });
});

test('novo código (perfil): o anterior deixa de valer', async () => {
  const r = await registerAccount(adult);
  assert.ok(!('error' in r));
  const novo = await issueRecoveryCode(r.user.id);
  const u = await db.user.findUniqueOrThrow({ where: { id: r.user.id } });
  assert.equal(u.recoveryHash, recoveryHash(novo));
  assert.notEqual(u.recoveryHash, recoveryHash(r.recoveryCode));
});
