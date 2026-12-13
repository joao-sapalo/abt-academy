'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireRole, audit } from '@/lib/auth';
import { projectSpec } from '@/lib/project';
import { evaluateCertificates, RULES } from '@/lib/rules';
import { sendTo } from '@/lib/notify';

export async function gradeProject(fd: FormData) {
  const u = await requireRole('TRAINER', 'ADMIN');
  const id = String(fd.get('id'));
  const action = String(fd.get('action'));
  const p = await db.finalProject.findUniqueOrThrow({ where: { id }, include: { user: true, track: { select: { slug: true } } } });
  const feedback = String(fd.get('feedback') || '').slice(0, 5000);
  if (action === 'return') {
    await db.finalProject.update({ where: { id }, data: { status: 'RETURNED', feedback, graderId: u.id } });
  } else {
    const scores = Object.fromEntries(projectSpec(p.track.slug).rubric.map((r) => [r.key, Math.max(0, Math.min(r.max, Number(fd.get(r.key) || 0)))]));
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    await db.finalProject.update({
      where: { id },
      data: { status: 'GRADED', scores, total, feedback, graderId: u.id, gradedAt: new Date(), nominated: fd.get('nominate') === 'on' && total >= RULES.excellenceProject },
    });
    await evaluateCertificates(p.userId, p.trackId);
  }
  await audit(u.id, `project.${action}`, id);
  const contact = p.user.email ?? p.user.phone;
  if (contact) await sendTo(contact, 'ABT Academy — projeto final', 'O teu projeto final foi avaliado. Entra na ABT Academy para veres o resultado.').catch(() => {});
  revalidatePath('/formador');
  redirect('/formador');
}

export async function reviewSample(fd: FormData) {
  const u = await requireRole('TRAINER', 'ADMIN');
  await db.challengeSubmission.update({ where: { id: String(fd.get('id')) }, data: { reviewNote: String(fd.get('note') || '').slice(0, 2000) || null, reviewerId: u.id, reviewedAt: new Date() } });
  revalidatePath('/formador');
}

export async function resolveAppeal(fd: FormData) {
  const u = await requireRole('TRAINER', 'ADMIN');
  await db.appeal.update({ where: { id: String(fd.get('id')) }, data: { response: String(fd.get('response') || '').slice(0, 2000), resolvedAt: new Date() } });
  await audit(u.id, 'appeal.resolved', String(fd.get('id')));
  revalidatePath('/formador');
}
