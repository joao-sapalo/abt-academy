import { route, readJson, ok, badRequest, notFound, fail } from '@/lib/api';
import { db } from '@/lib/db';
import { getT } from '@/lib/i18n';
import { NEXT_STEPS, projectSpec } from '@/lib/project';
import { trackProgress } from '@/lib/rules';
import { saveFinalProject } from '@/lib/student';

/** O projeto final do percurso: o que pedir, a grelha, o estado do jovem e a nota. */
export const GET = route<{ slug: string }>(async ({ user, locale }, { slug }) => {
  const track = await db.track.findUnique({ where: { slug } });
  if (!track || track.status === 'HIDDEN') return notFound();
  const [t, p, project, orientation] = await Promise.all([
    getT(locale),
    trackProgress(user.id, track.id),
    db.finalProject.findUnique({ where: { userId_trackId: { userId: user.id, trackId: track.id } } }),
    db.orientation.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
  ]);
  const spec = projectSpec(slug, locale);
  return ok({
    trackId: track.id,
    canSubmit: p.conclusao,
    allOpen: p.allOpen,
    introMarkdown: spec.intro ?? null,
    orientations: spec.orientations.map((o) => ({ key: o.key, label: o.label ?? t(`project.${o.key}`), note: o.note ?? null })),
    fields: spec.fields,
    rubric: spec.rubric,
    project: project
      ? { id: project.id, status: project.status, orientation: project.orientation, data: project.data, scores: project.status === 'GRADED' ? project.scores : null, total: project.status === 'GRADED' ? project.total : null, feedback: project.status === 'GRADED' || project.status === 'RETURNED' ? project.feedback : null, submittedAt: project.submittedAt, gradedAt: project.gradedAt }
      : null,
    nextSteps: NEXT_STEPS.map((k) => ({ key: k, label: t(`orientation.${k}`) })),
    lastOrientation: orientation ? { choices: orientation.choices, note: orientation.note, createdAt: orientation.createdAt } : null,
  });
});

/** Guardar o rascunho ({ intent: 'draft' }) ou entregar ({ intent: 'submit' }): { orientation, fields: { [campo]: texto } }. */
export const PUT = route<{ slug: string }>(async ({ req, user, locale }, { slug }) => {
  const b = await readJson(req, 200_000);
  if (!b || (b.intent !== 'draft' && b.intent !== 'submit') || !b.fields || typeof b.fields !== 'object') return badRequest();
  const track = await db.track.findUnique({ where: { slug }, select: { id: true } });
  if (!track) return notFound();
  const r = await saveFinalProject(user.id, track.id, b.intent, String(b.orientation ?? ''), b.fields as Record<string, unknown>, locale);
  if (r.ok) return ok({ status: r.status });
  const t = await getT(locale);
  switch (r.code) {
    case 'unknownTrack': return notFound();
    case 'orientation': return fail(422, 'orientation', `${t('project.orientation')}: ${t('common.required')}`);
    case 'alreadySubmitted': return fail(409, 'already_submitted', t('project.submitted'));
    case 'alreadyGraded': return fail(409, 'already_graded', t('project.graded', { total: r.total }));
    case 'requiresConclusion': return fail(422, 'requires_conclusion', t('project.requires'));
    case 'incomplete': return fail(422, 'incomplete', t('challenge.incomplete', { fields: r.fields.join(', ') }), { fields: r.fields });
  }
});
