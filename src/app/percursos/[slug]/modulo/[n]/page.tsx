import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, labelOf } from '@/lib/i18n';
import { getModule } from '@/lib/queries';
import { tr } from '@/lib/content';
import { trackProgress } from '@/lib/rules';
import { quizLabels, playerLabels } from '@/lib/labels';
import { shuffle } from '@/lib/quiz';
import { Icon, Bandeau, RichText } from '@/components/ui';
import { Player, WatchedButton } from '@/components/client/video';
import { SaveOffline } from '@/components/client/pwa';
import { ExerciseRunner } from '@/components/client/exercise';
import { QuizRunner } from '@/components/client/quiz';
import { ChallengeForm } from '@/components/client/challenge';
import { StoryIntro, type Slide } from '@/components/client/story';
import { trainerFor } from '@/components/personagem';
import { posterFor } from '@/lib/media';
import { kitName } from '@/lib/tracks';
import { weeklyValidations } from '@/lib/engagement';
import { saveQuizAnswer, finishQuiz, startQuizForm } from '@/app/actions/learn';
import type { ViewQ } from '@/components/client/questions';

const TABS = ['intro', 'video', 'ficha', 'exercicios', 'quiz', 'desafio'] as const;
type Tab = (typeof TABS)[number];

// Primeira ou duas primeiras frases do gancho, para caber no cartão de abertura.
const shortHook = (h: string) => { const f = h.match(/[^.!?]+[.!?]+/g) ?? [h]; return f[0].length < 60 && f[1] ? f[0] + f[1] : f[0]; };

/** Qualidade indicada no nome do ficheiro (ex.: ia-m1-720p-….mp4); senão, a do campo. */
const quality = (url: string, fallback: string) => /-(\d{3,4}p)-/.exec(url)?.[1] ?? fallback;

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string; n: string }>; searchParams: Promise<{ tab?: string; s?: string; a?: string }> }) {
  const [{ slug, n }, sp] = await Promise.all([params, searchParams]);
  const trainer = trainerFor(slug);
  const u = await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const data = await getModule(slug, Number(n));
  if (!data) notFound();
  const { track, mod, count } = data;
  const base = `/percursos/${slug}/modulo/${mod.order}`;
  const prog = (await trackProgress(u.id, track.id)).modules.find((m) => m.moduleId === mod.id)!;
  const started = prog.seqDone > 0 || prog.exDone > 0 || prog.quizBest != null || prog.essential;
  const tab: Tab = (TABS as readonly string[]).includes(sp.tab ?? '') ? (sp.tab as Tab) : started ? 'video' : 'intro';
  const weekly = await weeklyValidations(mod.id);
  const L = quizLabels(t);

  const tabLabel: Record<Tab, string> = { intro: t('story.tab'), video: t('module.video'), ficha: t('module.summary'), exercicios: t('module.exercises'), quiz: t('module.quiz'), desafio: t('module.challenge') };
  const tabDone: Record<Tab, boolean> = {
    intro: false,
    video: prog.seqTotal > 0 && prog.seqDone === prog.seqTotal,
    ficha: false,
    exercicios: prog.exTotal > 0 && prog.exDone === prog.exTotal,
    quiz: (prog.quizBest ?? 0) >= 60,
    desafio: prog.essential,
  };

  return (
    <div className="pb-10">
      <div className="border-b border-filete bg-white">
        <div className="wrap py-5">
          <Link href={`/percursos/${slug}`} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{tr(track.title, locale)}</Link>
          <div className="flex flex-wrap items-center gap-2">
            <Bandeau tone="malaquite">{t('module.module', { n: mod.order })}</Bandeau>
            {prog.done && <Bandeau tone="noite">{t('module.doneBadge')}</Bandeau>}
          </div>
          <h1 className="h2 mt-2">{tr(mod.title, locale)}</h1>
          <p className="mt-1 max-w-3xl muted">{tr(mod.hook, locale)}</p>
          {weekly && <p className="mt-2 text-sm font-bold text-malaquite">{t('engage.weekly', { n: weekly })}</p>}
        </div>
        <nav className="wrap -mb-px flex gap-1 overflow-x-auto" aria-label={t('module.steps')}>
          {TABS.map((k) => (
            <Link key={k} href={`${base}?tab=${k}`} className={`flex shrink-0 items-center gap-1.5 border-b-[3px] px-3 py-3 text-sm font-bold ${tab === k ? 'border-malaquite text-noite' : 'border-transparent text-ardosia'}`} aria-current={tab === k ? 'page' : undefined}>
              {tabDone[k] && <Icon name="check" className="h-4 w-4 text-malaquite" />}{tabLabel[k]}
            </Link>
          ))}
        </nav>
      </div>

      <div className="wrap max-w-4xl py-8">
        {tab === 'intro' && <IntroTab />}
        {tab === 'video' && <VideoTab />}
        {tab === 'ficha' && <FichaTab />}
        {tab === 'exercicios' && <ExercisesTab />}
        {tab === 'quiz' && <QuizTab />}
        {tab === 'desafio' && <ChallengeTab />}

        <div className="mt-12 flex justify-between gap-3 border-t border-filete pt-6">
          {mod.order > 1 ? <Link className="btn-quiet" href={`/percursos/${slug}/modulo/${mod.order - 1}`}>← {t('module.prev')}</Link> : <span />}
          {mod.order < count ? <Link className="btn-secondary" href={`/percursos/${slug}/modulo/${mod.order + 1}`}>{t('module.next')} →</Link> : <Link className="btn-primary" href={`/percursos/${slug}/projeto`}>{t('track.finalProject')} →</Link>}
        </div>
      </div>
    </div>
  );

  function IntroTab() {
    const slides: Slide[] = [
      { kind: 'hook', eyebrow: `${tr(track.title, locale)} · ${t('module.module', { n: mod.order })}`, title: shortHook(tr(mod.hook, locale)) },
      { kind: 'text', eyebrow: t('story.competency'), title: tr(mod.competency, locale) },
      { kind: 'list', eyebrow: t('story.objectives'), items: tr<string[]>(mod.objectives, locale) || [] },
      { kind: 'process', eyebrow: t('story.process'), title: tr(mod.title, locale), items: tr(mod.process, locale).split('→').map((x) => x.trim()).filter(Boolean) },
      { kind: 'end', eyebrow: t('story.deliverable'), title: tr(mod.deliverable, locale), body: kitName(slug) },
    ];
    return <StoryIntro quem={trainer.quem} slides={slides} startHref={`${base}?tab=video`} L={{ start: t('story.start'), hint: t('story.tapHint') }} />;
  }

  async function VideoTab() {
    const seqs = mod.sequences;
    if (!seqs.length) return <p className="card p-6">{t('module.videoSoon')}</p>;
    const views = await db.sequenceView.findMany({ where: { userId: u.id, sequenceId: { in: seqs.map((s) => s.id) } } });
    const cur = seqs.find((s) => s.id === sp.s) ?? seqs[0];
    const src = u.dataSaver ? cur.mp4Url240 ?? cur.mp4Url360 : cur.mp4Url360 ?? cur.mp4Url240;
    const stream = src ?? cur.streamUrl;
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          {stream ? <Player id={cur.id} resumeAt={views.find((v) => v.sequenceId === cur.id)?.positionSec ?? 0} done={!!views.find((v) => v.sequenceId === cur.id)?.completed} src={stream} poster={cur.posterUrl ?? posterFor(stream)} title={tr(cur.title, locale)} labels={playerLabels(t)} /> : <div className="flex aspect-video items-center justify-center rounded-2xl bg-noite p-6 text-center text-areia">{t('module.videoSoon')}</div>}
          <h2 className="h3 mt-4">{cur.order}. {tr(cur.title, locale)}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <WatchedButton id={cur.id} done={!!views.find((v) => v.sequenceId === cur.id)?.completed} labels={{ mark: t('module.markWatched'), watched: t('module.watched') }} />
            {cur.mp4Url240 && <a className="btn-quiet btn-sm" href={cur.mp4Url240} download><Icon name="download" className="h-4 w-4" />{t('module.download', { q: quality(cur.mp4Url240, '240p'), mb: cur.sizeMb240 ?? '?' })}</a>}
            {cur.mp4Url360 && <a className="btn-quiet btn-sm" href={cur.mp4Url360} download><Icon name="download" className="h-4 w-4" />{t('module.download', { q: quality(cur.mp4Url360, '360p'), mb: cur.sizeMb360 ?? '?' })}</a>}
            {(cur.mp4Url240 ?? cur.mp4Url360) && <SaveOffline url={(cur.mp4Url240 ?? cur.mp4Url360)!} title={`${tr(mod.title, locale)} — ${tr(cur.title, locale)}`} mb={(cur.mp4Url240 ? cur.sizeMb240 : cur.sizeMb360) ?? undefined} labels={{ save: t('module.saveOffline'), saved: t('module.savedOffline'), remove: t('downloads.remove') }} />}
          </div>
          {cur.transcript && (
            <details className="card mt-4 p-5"><summary className="cursor-pointer font-bold">{t('module.transcript')}</summary><RichText text={tr(cur.transcript, locale)} className="mt-3 text-[15px]" /></details>
          )}
        </div>
        <ol className="space-y-2">
          {seqs.map((s) => {
            const done = views.find((v) => v.sequenceId === s.id)?.completed;
            return (
              <li key={s.id}>
                <Link href={`${base}?tab=video&s=${s.id}`} className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${s.id === cur.id ? 'border-malaquite bg-malaquite-50' : 'border-filete bg-white'}`}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? 'bg-malaquite text-areia' : 'bg-areia'}`}>{done ? <Icon name="check" className="h-4 w-4" /> : <Icon name="play" className="h-3.5 w-3.5" />}</span>
                  <span className="flex-1 font-bold">{s.order}. {tr(s.title, locale)}</span>
                  {s.durationSec > 0 && <span className="muted">{Math.round(s.durationSec / 60)} {t('common.min')}</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  function FichaTab() {
    const objectives = tr<string[]>(mod.objectives, locale) || [];
    return (
      <article className="space-y-6">
        <div className="card p-6">
          <p className="eyebrow mb-1">{t('module.competency')}</p>
          <p className="h3">{tr(mod.competency, locale)}</p>
        </div>
        <div>
          <h2 className="h3 mb-2">{t('module.objectives')}</h2>
          <ul className="list-disc space-y-1.5 pl-5">{objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
        <div className="rounded-2xl bg-noite p-5 text-areia"><p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-areia/70">{t('module.process')}</p><p className="font-bold">{tr(mod.process, locale)}</p></div>
        {mod.summary && <RichText text={tr(mod.summary, locale)} />}
        <div className="rounded-2xl border-2 border-dashed border-malaquite p-5"><p className="eyebrow mb-1">{t('track.deliverable')}</p><p className="font-bold">{tr(mod.deliverable, locale)}</p></div>
        <a href={`${base}/ficha`} className="btn-quiet no-print"><Icon name="download" className="h-4 w-4" />{t('kit.print')}</a>
      </article>
    );
  }

  async function ExercisesTab() {
    const last = await db.exerciseResult.findMany({ where: { userId: u.id, exerciseId: { in: mod.exercises.map((e) => e.id) } }, orderBy: { createdAt: 'desc' } });
    return (
      <div className="space-y-10">
        {mod.exercises.map((ex, idx) => {
          const qs = (ex.questions as unknown as { type: ViewQ['type']; prompt: unknown; options: unknown }[]).map((q, i) => {
            const options = tr<string[]>(q.options, locale);
            return { id: `${ex.id}-${i}`, type: q.type, prompt: tr<string>(q.prompt, locale), options, perm: q.type === 'ORDER' || options.length > 2 ? shuffle([...options.keys()]) : [...options.keys()] } as ViewQ;
          });
          return (
            <section key={ex.id} className="card p-5 sm:p-6">
              <p className="eyebrow mb-1">{idx + 1} · {labelOf(t, 'exKind', ex.kind)}</p>
              <h2 className="h3">{tr(ex.title, locale)}</h2>
              <p className="mb-6 mt-1 muted">{tr(ex.instructions, locale)}</p>
              <ExerciseRunner quem={trainer.quem} id={ex.id} questions={qs} labels={L} lastScore={last.find((r) => r.exerciseId === ex.id)?.score ?? null} />
            </section>
          );
        })}
        {!mod.exercises.length && <p className="card p-6 muted">—</p>}
      </div>
    );
  }

  async function QuizTab() {
    const attempt = sp.a ? await db.quizAttempt.findFirst({ where: { id: sp.a, userId: u.id, moduleId: mod.id, finishedAt: null } }) : null;
    if (attempt) {
      const drawn = attempt.questionIds as unknown as { qid: string; perm: number[] }[];
      const qs = await db.question.findMany({ where: { id: { in: drawn.map((d) => d.qid) } } });
      const view: ViewQ[] = drawn.map((d) => {
        const q = qs.find((x) => x.id === d.qid)!;
        return { id: q.id, type: q.type, prompt: tr<string>(q.prompt, locale), options: tr<string[]>(q.options, locale), perm: d.perm };
      });
      return <QuizRunner quem={trainer.quem} attemptId={attempt.id} questions={view} initial={(attempt.answers as Record<string, unknown>) ?? {}} labels={L} save={saveQuizAnswer} finish={finishQuiz} onDoneHref={`${base}?tab=quiz`} />;
    }
    const attempts = await db.quizAttempt.findMany({ where: { userId: u.id, moduleId: mod.id, finishedAt: { not: null } }, orderBy: { finishedAt: 'desc' }, take: 5 });
    const total = await db.question.count({ where: { moduleId: mod.id, active: true } });
    return (
      <div className="card p-6">
        <h2 className="h3">{t('module.quiz')}</h2>
        <p className="mt-1 muted">{Math.min(6, total)} · {t('quiz.pass', { min: 60 })}</p>
        {prog.quizBest != null && <p className="mt-4 text-xl font-extrabold">{t('quiz.best', { score: prog.quizBest })}</p>}
        {attempts.length > 0 && <p className="mt-1 text-sm muted">{attempts.map((a) => `${a.score} %`).join(' · ')}</p>}
        <form action={startQuizForm} className="mt-6">
          <input type="hidden" name="moduleId" value={mod.id} />
          <button className="btn-primary" disabled={total === 0}>{attempts.length ? t('quiz.retry') : t('quiz.start')}</button>
        </form>
      </div>
    );
  }

  async function ChallengeTab() {
    const ch = mod.challenge;
    if (!ch) return <p className="card p-6 muted">—</p>;
    type Fd = { key: string; label: unknown; type: string; minLength?: number; help?: unknown };
    const map = (fs: Fd[]) => fs.map((f) => ({ key: f.key, type: f.type, minLength: f.minLength, label: tr<string>(f.label, locale), help: tr<string>(f.help, locale) }));
    const ess = ch.essential as { minutes: number; fields: Fd[] };
    const comp = ch.complete as { minutes: number; fields: Fd[] };
    const history = await db.challengeSubmission.findMany({ where: { userId: u.id, challengeId: ch.id }, orderBy: { createdAt: 'desc' } });
    return (
      <div className="space-y-6">
        <div>
          <h2 className="h2">{tr(ch.title, locale)}</h2>
          <RichText text={tr(ch.instructions, locale)} className="mt-2" />
          <p className="mt-2 text-sm muted">{t('challenge.resubmit')}</p>
        </div>
        <ChallengeForm quem={trainer.quem} id={ch.id} essential={map(ess.fields)} complete={map(comp.fields)} checklist={tr<string[]>(ch.checklist, locale)} reference={tr(ch.reference, locale)} essentialMin={ess.minutes} completeMin={comp.minutes}
          labels={{ essential: t('challenge.essential'), complete: t('challenge.complete'), minutes: t('challenge.minutes'), privacy: t('challenge.privacy'), lessData: t('challenge.lessData'), checklist: t('challenge.checklist'), checklistHelp: t('challenge.checklistHelp'), submit: t('challenge.submit'), submitted: t('challenge.submitted'), reference: t('challenge.reference'), referenceHelp: t('challenge.referenceHelp'), chars: t('challenge.chars'), celebrateChallenge: t('celebrate.challenge') }} />
        {history.length > 0 && (
          <div className="card p-5">
            <p className="h3 mb-3">{t('challenge.history')}</p>
            <ul className="space-y-3 text-sm">
              {history.map((h) => (
                <li key={h.id} className="border-b border-filete pb-3 last:border-0">
                  <span className="font-bold">{h.createdAt.toLocaleDateString('pt-PT')}</span> · {h.level === 'COMPLETE' ? t('challenge.complete') : t('challenge.essential')}
                  {h.reviewNote && <p className="success mt-2"><strong>{t('challenge.reviewNote')}:</strong> {h.reviewNote}</p>}
                </li>
              ))}
            </ul>
            <details className="mt-3"><summary className="cursor-pointer text-sm font-bold text-malaquite">{t('challenge.reference')}</summary><div className="mt-2 whitespace-pre-line text-[15px]">{tr(ch.reference, locale)}</div></details>
          </div>
        )}
      </div>
    );
  }
}
