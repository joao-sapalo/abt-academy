'use server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { GOAL_MODULE } from '@/lib/engagement';

export async function finishOnboarding(goal: string, then: 'module' | 'placement') {
  const u = await requireUser();
  const g = goal in GOAL_MODULE ? goal : 'EXPLORAR';
  await db.user.update({ where: { id: u.id }, data: { goal: g, onboardedAt: new Date() } });
  if (then === 'placement') redirect('/teste-posicionamento');
  redirect('/percursos/ia-no-dia-a-dia/modulo/1?tab=intro');
}
