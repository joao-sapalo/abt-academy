'use server';
import { redirect } from 'next/navigation';
import { headers, cookies } from 'next/headers';
import { db } from '@/lib/db';
import { createSession, destroySession, hashPassword, checkPassword, currentUser, audit } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { sha256, token, recoveryCode, recoveryHash } from '@/lib/crypto';
import { rateLimit } from '@/lib/ratelimit';
import { normPhone, isPhone, isEmail, ageOn, minorsEnabled, LEGAL } from '@/lib/validate';
import type { FormState } from '@/components/client/form';

const ip = async () => (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
function contactOf(raw: string) {
  const v = raw.trim();
  if (isEmail(v)) return { email: v.toLowerCase() };
  if (isPhone(v)) return { phone: normPhone(v) };
  return null;
}

// ---------- Código de recuperação (substitui o código por SMS/e-mail) ----------
// O código é gerado no servidor, guardado só em HMAC e mostrado uma única vez em /codigo-recuperacao.
// Entre a ação e essa página viaja num cookie httpOnly de 15 minutos, apagado quando o jovem confirma que o guardou.

const RC_COOKIE = 'abt_rc';

async function newRecoveryCode(userId: string, next: string) {
  const code = recoveryCode();
  await db.user.update({ where: { id: userId }, data: { recoveryHash: recoveryHash(code) } });
  (await cookies()).set(RC_COOKIE, Buffer.from(JSON.stringify({ c: code, n: next })).toString('base64url'), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 15 * 60,
  });
}

/** Lê o código por mostrar (página /codigo-recuperacao). */
export async function pendingRecoveryCode(): Promise<{ code: string; next: string } | null> {
  const v = (await cookies()).get(RC_COOKIE)?.value;
  if (!v) return null;
  try {
    const { c, n } = JSON.parse(Buffer.from(v, 'base64url').toString());
    return typeof c === 'string' && typeof n === 'string' && n.startsWith('/') ? { code: c, next: n } : null;
  } catch {
    return null;
  }
}

export async function ackRecoveryCode(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const p = await pendingRecoveryCode();
  if (fd.get('saved') !== 'on') return { error: t('auth.recoverySavedRequired') };
  (await cookies()).delete(RC_COOKIE);
  redirect(p?.next ?? '/painel');
}

/** Novo código a pedido do jovem (perfil), com a palavra-passe atual. O anterior deixa de valer. */
export async function regenerateRecoveryCode(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const u = await currentUser();
  if (!u) redirect('/entrar');
  if (!(await rateLimit(`rcgen:${u.id}`, 5, 3600))) return { error: t('auth.tooMany') };
  if (!(await checkPassword(String(fd.get('current') || ''), u.passwordHash))) return { error: t('auth.invalid') };
  await newRecoveryCode(u.id, '/perfil');
  await audit(u.id, 'recovery.regenerated');
  redirect('/codigo-recuperacao');
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  if (!(await rateLimit(`reg:${await ip()}`, 10, 3600))) return { error: t('auth.tooMany') };
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const contact = contactOf(String(fd.get('identifier') || ''));
  const password = String(fd.get('password') || '');
  const birth = new Date(String(fd.get('birth') || ''));
  const province = String(fd.get('province') || '').slice(0, 40) || null;
  if (!name || name.length < 2) return { error: `${t('auth.name')}: ${t('common.required')}` };
  if (!contact) return { error: `${t('auth.identifier')}: ${t('common.required')}` };
  if (password.length < 8) return { error: t('auth.passwordHelp') };
  if (isNaN(birth.getTime()) || birth > new Date()) return { error: `${t('auth.birth')}: ${t('common.required')}` };
  if (fd.get('accept') !== 'on') return { error: t('auth.accept', { terms: t('auth.terms'), privacy: t('auth.privacy') }) };
  const age = ageOn(birth);
  // Proteção de menores: não se guarda nenhum dado quando a inscrição não é permitida
  if (age < 13) return { error: t('auth.under13') };
  if (age < 18 && !minorsEnabled()) return { error: t('auth.minorsClosed') };
  const exists = await db.user.findFirst({ where: contact.email ? { email: contact.email } : { phone: contact.phone } });
  if (exists) return { error: t('auth.exists') };
  const user = await db.user.create({
    data: {
      displayName: name,
      ...contact,
      passwordHash: await hashPassword(password),
      birthDate: birth,
      province,
      termsVersion: LEGAL.terms,
      privacyVersion: LEGAL.privacy,
      // Sem verificação do contacto (não há prestador de SMS): conta ativa; menores à espera da autorização parental
      status: age < 18 ? 'PENDING_CONSENT' : 'ACTIVE',
    },
  });
  await createSession(user.id);
  await newRecoveryCode(user.id, age < 18 ? '/registo/consentimento' : '/boas-vindas');
  redirect('/codigo-recuperacao');
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  if (!(await rateLimit(`login:${await ip()}`, 20, 900))) return { error: t('auth.tooMany') };
  const contact = contactOf(String(fd.get('identifier') || ''));
  const password = String(fd.get('password') || '');
  if (!contact) return { error: t('auth.invalid') };
  const u = await db.user.findFirst({ where: { ...(contact.email ? { email: contact.email } : { phone: contact.phone }), deletedAt: null } });
  if (!u || !(await checkPassword(password, u.passwordHash))) return { error: t('auth.invalid') };
  await createSession(u.id);
  redirect(u.role === 'ADMIN' ? '/admin' : u.role === 'TRAINER' ? '/formador' : '/painel');
}

export async function logout() {
  await destroySession();
  redirect('/');
}

/** Recuperação da palavra-passe com o código de recuperação. Em caso de sucesso, entra e mostra um código novo. */
export async function resetWithRecovery(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  if (!(await rateLimit(`reset:${await ip()}`, 10, 900))) return { error: t('auth.tooMany') };
  const contact = contactOf(String(fd.get('identifier') || ''));
  const code = String(fd.get('code') || '');
  const password = String(fd.get('password') || '');
  if (password.length < 8) return { error: t('auth.passwordHelp') };
  const u = contact ? await db.user.findFirst({ where: { ...(contact.email ? { email: contact.email } : { phone: contact.phone }), deletedAt: null } }) : null;
  // Mensagem idêntica em todos os casos de falha (não revela quem está inscrito)
  if (!u || !(await rateLimit(`resetu:${u.id}`, 5, 3600)) || !u.recoveryHash || u.recoveryHash !== recoveryHash(code)) {
    return { error: t('auth.badRecovery') };
  }
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(password) } });
  await db.session.deleteMany({ where: { userId: u.id } });
  await audit(u.id, 'password.reset.recovery');
  await createSession(u.id);
  // O código usado deixa de valer: o jovem recebe já um novo
  await newRecoveryCode(u.id, u.role === 'ADMIN' ? '/admin' : u.role === 'TRAINER' ? '/formador' : '/painel');
  redirect('/codigo-recuperacao');
}

// ---------- Consentimento parental (13–17 anos) ----------

export async function requestConsent(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const u = await currentUser();
  if (!u || u.status !== 'PENDING_CONSENT') redirect('/painel');
  if (!(await rateLimit(`consent:${u.id}`, 5, 3600))) return { error: t('auth.tooMany') };
  const parentName = String(fd.get('parentName') || '').trim().slice(0, 80);
  const raw = String(fd.get('parentContact') || '').trim();
  const relationship = String(fd.get('relationship') || '').trim().slice(0, 40);
  const c = contactOf(raw);
  if (!parentName || !c || !relationship) return { error: t('common.required') };
  const parentContact = c.email ?? c.phone!;
  if (parentContact === (u.email ?? u.phone)) return { error: t('auth.parentContact') };
  const tk = token(24);
  await db.parentalConsent.create({
    data: { userId: u.id, parentName, parentContact, relationship, tokenHash: sha256(tk), textVersion: LEGAL.consent, expiresAt: new Date(Date.now() + 14 * 864e5) },
  });
  // Sem prestador de mensagens: o jovem partilha o link com o representante (WhatsApp, SMS do próprio telemóvel...)
  (await cookies()).set('abt_consent', tk, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/registo/consentimento', maxAge: 14 * 86400 });
  await audit(u.id, 'consent.requested');
  redirect('/registo/consentimento');
}

export async function grantConsent(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const tk = String(fd.get('token') || '');
  const row = await db.parentalConsent.findUnique({ where: { tokenHash: sha256(tk) } });
  if (!row || row.expiresAt < new Date() || row.withdrawnAt) return { error: t('auth.badCode') };
  if (fd.get('confirm') !== 'on') return { error: t('common.required') };
  await db.parentalConsent.update({
    where: { id: row.id },
    data: { grantedAt: new Date(), grantedIpHash: sha256(await ip()), mediaConsent: fd.get('media') === 'on', expiresAt: new Date(Date.now() + 3650 * 864e5) },
  });
  await db.user.update({ where: { id: row.userId }, data: { status: 'ACTIVE' } });
  await audit(null, 'consent.granted', row.userId, { consent: row.id, version: row.textVersion });
  return { ok: t('auth.consentDone') };
}

export async function withdrawConsent(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const row = await db.parentalConsent.findUnique({ where: { tokenHash: sha256(String(fd.get('token') || '')) } });
  if (!row || !row.grantedAt) return { error: t('auth.badCode') };
  await db.parentalConsent.update({ where: { id: row.id }, data: { withdrawnAt: new Date() } });
  await db.user.update({ where: { id: row.userId }, data: { status: 'PENDING_CONSENT' } });
  await db.session.deleteMany({ where: { userId: row.userId } });
  await audit(null, 'consent.withdrawn', row.userId, { consent: row.id });
  return { ok: t('auth.consentWithdrawn') };
}
