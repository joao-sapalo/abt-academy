'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser, checkPassword, hashPassword, destroySession, createSession, audit } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';
import { getT, LOCALES } from '@/lib/i18n';
import type { FormState } from '@/components/client/form';

export async function saveProfile(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const locale = String(fd.get('locale'));
  await db.user.update({
    where: { id: u.id },
    data: { displayName: name.length >= 2 ? name : u.displayName, dataSaver: fd.get('dataSaver') === 'on', locale: (LOCALES as readonly string[]).includes(locale) ? locale : u.locale },
  });
  (await cookies()).set('locale', (LOCALES as readonly string[]).includes(locale) ? locale : u.locale, { path: '/', maxAge: 365 * 86400 });
  revalidatePath('/', 'layout');
  return { ok: t('profile.saved') };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  if (!(await rateLimit(`pwchange:${u.id}`, 5, 900))) return { error: t('auth.tooMany') };
  if (!(await checkPassword(String(fd.get('current') || ''), u.passwordHash))) return { error: t('auth.invalid') };
  const n = String(fd.get('password') || '');
  if (n.length < 8 || n.length > 200) return { error: t('auth.passwordHelp') };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(n) } });
  // Termina as sessões noutros aparelhos (ex.: telemóvel perdido) e abre uma nova neste
  await db.session.deleteMany({ where: { userId: u.id } });
  await createSession(u.id);
  await audit(u.id, 'password.changed');
  return { ok: t('profile.saved') };
}

/** Direito ao apagamento (Lei n.º 22/11): os dados pessoais são apagados; os certificados emitidos são revogados. */
export async function deleteAccount(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  if (String(fd.get('confirm')) !== 'APAGAR') return { error: t('profile.deleteConfirm') };
  await audit(null, 'user.deleted', u.id);
  await db.certificate.updateMany({ where: { userId: u.id }, data: { revokedAt: new Date(), revokeReason: 'Conta apagada pelo titular' } });
  await db.user.delete({ where: { id: u.id } }).catch(async () => {
    await db.user.update({ where: { id: u.id }, data: { deletedAt: new Date(), displayName: 'Conta apagada', phone: null, email: null } });
  });
  await destroySession();
  redirect('/');
}

/** Lembretes por SMS/e-mail quando o jovem para de estudar (aceitação explícita, pode desligar quando quiser). */
export async function setReminders(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  await db.user.update({ where: { id: u.id }, data: { remindersOptIn: fd.get('remindersOptIn') === 'on' } });
  revalidatePath('/perfil');
  return { ok: t('profile.saved') };
}

/** Guarda a inscrição de notificações deste aparelho (Web Push). */
export async function savePushSubscription(sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const u = await requireUser();
  const ok = (s: unknown, max: number) => typeof s === 'string' && s.length > 0 && s.length <= max;
  if (!sub || !ok(sub.endpoint, 1000) || !sub.endpoint.startsWith('https://') || !ok(sub.keys?.p256dh, 200) || !ok(sub.keys?.auth, 100)) return false;
  if (!(await rateLimit(`push:${u.id}`, 20, 3600))) return false;
  if ((await db.pushSubscription.count({ where: { userId: u.id } })) >= 10) {
    const oldest = await db.pushSubscription.findFirst({ where: { userId: u.id }, orderBy: { createdAt: 'asc' } });
    if (oldest) await db.pushSubscription.delete({ where: { id: oldest.id } });
  }
  await db.pushSubscription.upsert({
    where: { endpoint: sub.endpoint },
    create: { userId: u.id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    update: { userId: u.id, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
  });
  return true;
}

export async function removePushSubscription(endpoint: string) {
  const u = await requireUser();
  if (typeof endpoint !== 'string') return false;
  await db.pushSubscription.deleteMany({ where: { userId: u.id, endpoint } });
  return true;
}
