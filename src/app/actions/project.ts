'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { trackProgress } from '@/lib/rules';
import { NEXT_STEPS, projectSpec } from '@/lib/project';
import type { FormState } from '@/components/client/form';

export async function saveProject(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  const trackId = String(fd.get('trackId'));
  const intent = String(fd.get('intent'));
  const orientation = String(fd.get('orientation'));
  const track = await db.track.findUnique({ where: { id: trackId }, select: { slug: true } });
  if (!track) return { error: 'Percurso desconhecido' };
  const spec = projectSpec(track.slug);
  if (!spec.orientations.some((o) => o.key === orientation)) return { error: `${t('project.orientation')}: ${t('common.required')}` };
  const data = Object.fromEntries(spec.fields.map((f) => [f.key, String(fd.get(f.key) || '').slice(0, 20000)]));
  const existing = await db.finalProject.findUnique({ where: { userId_trackId: { userId: u.id, trackId } } });
  if (existing && existing.status === 'SUBMITTED') return { error: t('project.submitted') };
  if (existing && existing.status === 'GRADED') return { error: t('project.graded', { total: existing.total ?? 0 }) };

  if (intent === 'submit') {
    const p = await trackProgress(u.id, trackId);
    if (!p.conclusao) return { error: t('project.requires') };
    const missing = spec.fields.filter((f) => data[f.key].trim().length < f.min).map((f) => f.label);
    if (missing.length) return { error: t('challenge.incomplete', { fields: missing.join(', ') }) };
  }
  const status = intent === 'submit' ? 'SUBMITTED' : 'DRAFT';
  await db.finalProject.upsert({
    where: { userId_trackId: { userId: u.id, trackId } },
    create: { userId: u.id, trackId, orientation, data, status, submittedAt: status === 'SUBMITTED' ? new Date() : null },
    update: { orientation, data, status, submittedAt: status === 'SUBMITTED' ? new Date() : undefined },
  });
  revalidatePath('/percursos', 'layout');
  return { ok: status === 'SUBMITTED' ? t('project.submitted') : t('kit.saved') };
}

export async function saveOrientation(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  const choices = fd.getAll('choice').map(String).filter((c) => (NEXT_STEPS as readonly string[]).includes(c));
  if (!choices.length) return { error: t('common.required') };
  await db.orientation.create({ data: { userId: u.id, choices, note: String(fd.get('note') || '').slice(0, 1000) || null } });
  return { ok: t('project.nextSaved') };
}
