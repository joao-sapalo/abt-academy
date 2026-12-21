'use server';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { getT, getLocale } from '@/lib/i18n';
import { saveFinalProject, recordOrientation } from '@/lib/student';
import type { FormState } from '@/components/client/form';

export async function saveProject(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  const intent = String(fd.get('intent')) === 'submit' ? 'submit' : 'draft';
  const fields = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)]));
  const r = await saveFinalProject(u.id, String(fd.get('trackId')), intent, String(fd.get('orientation')), fields, await getLocale());
  if (!r.ok) {
    switch (r.code) {
      case 'unknownTrack': return { error: 'Percurso desconhecido' };
      case 'orientation': return { error: `${t('project.orientation')}: ${t('common.required')}` };
      case 'alreadySubmitted': return { error: t('project.submitted') };
      case 'alreadyGraded': return { error: t('project.graded', { total: r.total }) };
      case 'requiresConclusion': return { error: t('project.requires') };
      case 'incomplete': return { error: t('challenge.incomplete', { fields: r.fields.join(', ') }) };
    }
  }
  revalidatePath('/percursos', 'layout');
  return { ok: r.status === 'SUBMITTED' ? t('project.submitted') : t('kit.saved') };
}

export async function saveOrientation(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const t = await getT();
  const o = await recordOrientation(u.id, fd.getAll('choice'), fd.get('note'));
  return o ? { ok: t('project.nextSaved') } : { error: t('common.required') };
}
