import 'server-only';
import type { User } from '@prisma/client';
import { db } from './db';
import { hashPassword } from './passwords';
import { audit } from './audit';
import { rateLimit } from './ratelimit';
import { recoveryCode, recoveryHash } from './crypto';
import { normPhone, isPhone, isEmail, ageOn, minorsEnabled, LEGAL } from './validate';

// Lógica das contas sem dependências do Next (cookies, redirecionamentos), para poder ser testada
// contra uma base de dados. As ações em src/app/actions/auth.ts tratam da sessão, do cookie e das mensagens.

export type Contact = { email: string } | { phone: string };

export function contactOf(raw: string): Contact | null {
  const v = raw.trim();
  if (isEmail(v)) return { email: v.toLowerCase() };
  if (isPhone(v)) return { phone: normPhone(v) };
  return null;
}
export const contactValue = (c: Contact) => ('email' in c ? c.email : c.phone);
const contactWhere = (c: Contact) => ('email' in c ? { email: c.email } : { phone: c.phone });

/** Página inicial de cada papel depois de entrar. */
export const homeFor = (u: Pick<User, 'role'>) => (u.role === 'ADMIN' ? '/admin' : u.role === 'TRAINER' ? '/formador' : '/painel');

export async function findByContact(c: Contact) {
  return db.user.findFirst({ where: { ...contactWhere(c), deletedAt: null } });
}

/** Gera um novo código de recuperação; o anterior deixa de valer. Devolve o código em claro (só para mostrar uma vez). */
export async function issueRecoveryCode(userId: string) {
  const code = recoveryCode();
  await db.user.update({ where: { id: userId }, data: { recoveryHash: recoveryHash(code) } });
  return code;
}

export type RegisterInput = { name: string; identifier: string; password: string; birth: string; province?: string | null; accepted: boolean };
export type RegisterError = 'name' | 'identifier' | 'password' | 'birth' | 'accept' | 'under13' | 'minorsClosed' | 'exists';

/**
 * Inscrição sem verificação do contacto: conta ativa (ou à espera da autorização parental se menor) e código de recuperação.
 * Menos de 13 anos, ou menor com MINORS_ENABLED=false: recusado sem guardar nenhum dado.
 */
export async function registerAccount(input: RegisterInput, now = new Date()): Promise<{ error: RegisterError } | { user: User; recoveryCode: string; next: string }> {
  const name = input.name.trim().slice(0, 60);
  const contact = contactOf(input.identifier);
  const birth = new Date(input.birth);
  if (name.length < 2) return { error: 'name' };
  if (!contact) return { error: 'identifier' };
  if (input.password.length < 8 || input.password.length > 200) return { error: 'password' };
  if (isNaN(birth.getTime()) || birth > now) return { error: 'birth' };
  if (!input.accepted) return { error: 'accept' };
  const age = ageOn(birth, now);
  if (age < 13) return { error: 'under13' };
  if (age < 18 && !minorsEnabled()) return { error: 'minorsClosed' };
  if (await db.user.findFirst({ where: contactWhere(contact) })) return { error: 'exists' };
  const user = await db.user.create({
    data: {
      displayName: name,
      ...contact,
      passwordHash: await hashPassword(input.password),
      birthDate: birth,
      province: input.province?.slice(0, 40) || null,
      termsVersion: LEGAL.terms,
      privacyVersion: LEGAL.privacy,
      status: age < 18 ? 'PENDING_CONSENT' : 'ACTIVE',
    },
  });
  const code = await issueRecoveryCode(user.id);
  return { user, recoveryCode: code, next: age < 18 ? '/registo/consentimento' : '/boas-vindas' };
}

export type ResetError = 'password' | 'badRecovery';

/**
 * Nova palavra-passe com o código de recuperação. Fecha as sessões abertas e emite um código novo (o usado deixa de valer).
 * Todas as falhas de identificação devolvem o mesmo erro, para não revelar quem está inscrito. 5 tentativas por conta e por hora.
 */
export async function resetPasswordWithRecovery(input: { identifier: string; code: string; password: string }): Promise<{ error: ResetError } | { user: User; recoveryCode: string }> {
  if (input.password.length < 8 || input.password.length > 200) return { error: 'password' };
  const contact = contactOf(input.identifier);
  const u = contact ? await findByContact(contact) : null;
  if (!u || !(await rateLimit(`resetu:${u.id}`, 5, 3600)) || !u.recoveryHash || u.recoveryHash !== recoveryHash(input.code)) {
    return { error: 'badRecovery' };
  }
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(input.password) } });
  await db.session.deleteMany({ where: { userId: u.id } });
  await audit(u.id, 'password.reset.recovery');
  return { user: u, recoveryCode: await issueRecoveryCode(u.id) };
}
