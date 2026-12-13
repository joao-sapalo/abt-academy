'use server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { LOCALES, type Locale } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function setLocale(formData: FormData) {
  const l = String(formData.get('locale')) as Locale;
  if (!LOCALES.includes(l)) return;
  (await cookies()).set('locale', l, { path: '/', maxAge: 365 * 86400, sameSite: 'lax' });
  const u = await currentUser();
  if (u) await db.user.update({ where: { id: u.id }, data: { locale: l } });
  revalidatePath('/', 'layout');
}
