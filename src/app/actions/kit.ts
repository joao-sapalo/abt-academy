'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';

export async function saveKitItem(id: string, content: string) {
  const u = await requireUser();
  await db.kitItem.updateMany({ where: { id, userId: u.id }, data: { content: content.slice(0, 50000) } });
  revalidatePath('/kit');
}

export async function savePrompt(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get('id') || '');
  const data = {
    title: String(fd.get('title') || '').trim().slice(0, 120) || 'Prompt',
    category: String(fd.get('category') || 'Vida pessoal').slice(0, 40),
    text: String(fd.get('text') || '').trim().slice(0, 8000),
  };
  if (!data.text) return;
  if (id) await db.promptItem.updateMany({ where: { id, userId: u.id }, data });
  else if ((await db.promptItem.count({ where: { userId: u.id } })) < 500) await db.promptItem.create({ data: { ...data, userId: u.id } });
  revalidatePath('/kit/prompts');
}

export async function deletePrompt(fd: FormData) {
  const u = await requireUser();
  await db.promptItem.deleteMany({ where: { id: String(fd.get('id')), userId: u.id } });
  revalidatePath('/kit/prompts');
}

export async function adoptStarter(fd: FormData) {
  const u = await requireUser();
  const s = await db.starterPrompt.findUnique({ where: { id: String(fd.get('id')) } });
  if (!s || (await db.promptItem.count({ where: { userId: u.id } })) >= 500) return;
  const locale = await getLocale();
  await db.promptItem.create({ data: { userId: u.id, title: tr<string>(s.title, locale), category: s.category, text: tr<string>(s.text, locale) } });
  revalidatePath('/kit/prompts');
}
