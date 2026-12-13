'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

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
  else await db.promptItem.create({ data: { ...data, userId: u.id } });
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
  if (!s) return;
  const title = (s.title as Record<string, string>).pt;
  await db.promptItem.create({ data: { userId: u.id, title, category: s.category, text: (s.text as Record<string, string>).pt } });
  revalidatePath('/kit/prompts');
}
