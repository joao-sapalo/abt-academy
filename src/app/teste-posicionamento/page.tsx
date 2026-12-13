import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { RULES } from '@/lib/rules';
import { quizLabels } from '@/lib/labels';
import { QuizRunner } from '@/components/client/quiz';
import { savePlacementAnswer, finishPlacement, startPlacementForm } from '@/app/actions/learn';
import { PageTitle } from '@/components/ui';
import type { ViewQ } from '@/components/client/questions';

export const generateMetadata = pageMetadata('meta.placement');
export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string }> }) {
  if (!RULES.placementEnabled) redirect('/painel');
  const u = await requireUser();
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const L = { ...quizLabels(t), pass: t('placement.passed'), fail: t('quiz.fail') };
  const open = sp.a ? await db.placementAttempt.findFirst({ where: { id: sp.a, userId: u.id, finishedAt: null } }) : null;
  if (open) {
    const drawn = open.questionIds as unknown as { qid: string; perm: number[] }[];
    const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
    const view: ViewQ[] = drawn.map((d) => { const q = qs.find((x) => x.id === d.qid)!; return { id: q.id, type: q.type, prompt: tr<string>(q.prompt, locale), options: tr<string[]>(q.options, locale), perm: d.perm }; });
    return <div className="wrap max-w-2xl py-8"><PageTitle title={t('placement.title')} /><QuizRunner attemptId={open.id} questions={view} initial={(open.answers as Record<string, unknown>) ?? {}} labels={L} save={savePlacementAnswer} finish={finishPlacement} onDoneHref="/teste-posicionamento" /></div>;
  }
  const last = await db.placementAttempt.findFirst({ where: { userId: u.id, finishedAt: { not: null } }, orderBy: { finishedAt: 'desc' } });
  const retryAt = last?.finishedAt ? new Date(last.finishedAt.getTime() + RULES.placementRetryDays * 864e5) : null;
  const canStart = !last?.passed && (!retryAt || retryAt < new Date());
  return (
    <div className="wrap max-w-2xl py-8">
      <PageTitle title={t('placement.title')} lead={t('placement.lead', { pass: RULES.placementPass })} />
      <div className="card space-y-4 p-6">
        <p className="font-bold">{t('placement.rules', { n: RULES.placementDraw, days: RULES.placementRetryDays })}</p>
        <p className="text-sm muted">{t('placement.noCert')}</p>
        {last?.passed && <p className="success">{t('placement.passed')}</p>}
        {last && !last.passed && <p className="error">{t('placement.failed', { score: last.score ?? 0, date: retryAt!.toLocaleDateString('pt-PT') })}</p>}
        {canStart && <form action={startPlacementForm}><button className="btn-primary">{t('placement.start')}</button></form>}
      </div>
    </div>
  );
}
