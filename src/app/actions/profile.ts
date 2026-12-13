'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser, checkPassword, hashPassword, destroySession, audit } from '@/lib/auth';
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
  if (!(await checkPassword(String(fd.get('current') || ''), u.passwordHash))) return { error: t('auth.invalid') };
  const n = String(fd.get('password') || '');
  if (n.length < 8) return { error: t('auth.passwordHelp') };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(n) } });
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
