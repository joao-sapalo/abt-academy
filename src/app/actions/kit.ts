'use server';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';
import { updateKitItem, upsertPrompt, removePrompt, adoptStarterPrompt } from '@/lib/student';

export async function saveKitItem(id: string, content: string) {
  const u = await requireUser();
  await updateKitItem(u.id, id, content);
  revalidatePath('/kit');
}

export async function savePrompt(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get('id') || '') || null;
  await upsertPrompt(u.id, id, { title: fd.get('title'), category: fd.get('category') || undefined, text: fd.get('text') });
  revalidatePath('/kit/prompts');
}

export async function deletePrompt(fd: FormData) {
  const u = await requireUser();
  await removePrompt(u.id, String(fd.get('id')));
  revalidatePath('/kit/prompts');
}

export async function adoptStarter(fd: FormData) {
  const u = await requireUser();
  await adoptStarterPrompt(u.id, String(fd.get('id')), await getLocale());
  revalidatePath('/kit/prompts');
}
