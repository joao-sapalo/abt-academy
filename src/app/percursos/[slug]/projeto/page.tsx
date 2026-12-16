import { posterFor } from '@/lib/media';
import { VideoPlayer } from '@/components/client/video';
import { playerLabels } from '@/lib/labels';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { trackProgress } from '@/lib/rules';
import { NEXT_STEPS, projectSpec } from '@/lib/project';
import { saveProject, saveOrientation } from '@/app/actions/project';
import { ActionForm, Submit } from '@/components/client/form';
import { RichText, Bandeau, Icon } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.project');
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const u = await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const track = await db.track.findUnique({ where: { slug } });
  if (!track || track.status !== 'AVAILABLE') notFound();
  const [p, project, orient] = await Promise.all([
    trackProgress(u.id, track.id),
    db.finalProject.findUnique({ where: { userId_trackId: { userId: u.id, trackId: track.id } } }),
    db.orientation.findFirst({ where: { userId: u.id } }),
  ]);
  const data = (project?.data as Record<string, string>) ?? {};
  const spec = projectSpec(slug, locale);
  const locked = project?.status === 'SUBMITTED' || project?.status === 'GRADED';
  const scores = (project?.scores as Record<string, number>) ?? {};

  return (
    <div className="wrap max-w-3xl py-8">
      <Link href={`/percursos/${slug}`} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{tr(track.title, locale)}</Link>
      <h1 className="h2">{t('project.title')}</h1>
      <p className="muted mt-1">{t('project.lead')}</p>
      {spec.intro && <details className="card mt-5 p-5" open={!project}><summary className="cursor-pointer font-extrabold">{t('project.howItWorks')}</summary><RichText text={spec.intro} className="mt-3 text-[15px]" /></details>}
      {track.projectVideoUrl && <VideoPlayer className="mt-6" src={track.projectVideoUrl} poster={posterFor(track.projectVideoUrl)} title={tr(track.title, locale)} labels={playerLabels(t)} />}
      {!p.allOpen ? <p className="error mt-4">{t('project.notYetOpen')}</p> : !p.conclusao && <p className="error mt-4">{t('project.requires')} ({t('dashboard.modulesDone', { done: p.doneCount, total: p.total })})</p>}
      {project?.status === 'SUBMITTED' && <p className="success mt-4">{t('project.submitted')}</p>}
      {project?.status === 'RETURNED' && <div className="error mt-4"><p className="font-bold">{t('project.returned')}</p>{project.feedback && <p className="mt-1">{project.feedback}</p>}</div>}
      {project?.status === 'GRADED' && (
        <div className="card mt-6 p-6">
          <Bandeau tone={(project.total ?? 0) >= 90 ? 'laranja' : (project.total ?? 0) >= 70 ? 'malaquite' : 'noite'}>{t('project.graded', { total: project.total ?? 0 })}</Bandeau>
          <ul className="mt-4 space-y-2 text-sm">{spec.rubric.map((r) => <li key={r.key} className="flex justify-between gap-3"><span>{r.label}</span><span className="font-bold">{scores[r.key] ?? 0}/{r.max}</span></li>)}</ul>
          {project.feedback && <p className="mt-4 whitespace-pre-line">{project.feedback}</p>}
        </div>
      )}

      <ActionForm action={saveProject} className="mt-8 space-y-6">
        <input type="hidden" name="trackId" value={track.id} />
        <fieldset disabled={locked}>
          <legend className="label">{t('project.orientation')}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {spec.orientations.map((o) => (
              <label key={o.key} className="flex items-start gap-3 rounded-xl border-2 border-filete bg-white p-3 font-bold has-[:checked]:border-malaquite has-[:checked]:bg-malaquite-50">
                <input type="radio" name="orientation" value={o.key} defaultChecked={project?.orientation === o.key} className="mt-0.5 h-5 w-5 shrink-0 accent-malaquite" />
                <span>{o.label ?? t(`project.${o.key}`)}{o.note && <span className="mt-0.5 block text-sm font-normal muted">{o.note}</span>}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {spec.fields.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>{f.label}</label>
            <textarea id={f.key} name={f.key} className="field min-h-[150px]" defaultValue={data[f.key]} disabled={locked} />
            <p className="help">{f.help}</p>
          </div>
        ))}
        {!locked && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Submit className="btn-quiet" name="intent" value="draft">{t('project.saveDraft')}</Submit>
            <Submit className="btn-primary" name="intent" value="submit">{t('project.submit')}</Submit>
          </div>
        )}
      </ActionForm>

      <details className="card mt-8 p-5">
        <summary className="cursor-pointer font-extrabold">{t('project.rubric')}</summary>
        <table className="mt-3 w-full text-sm"><tbody>{spec.rubric.map((r) => <tr key={r.key} className="border-b border-filete last:border-0"><td className="py-2 pr-3"><span className="font-bold">{r.label}</span><br /><span className="muted">{r.check}</span></td><td className="py-2 text-right font-bold">{r.max}</td></tr>)}</tbody></table>
      </details>

      {project && project.status !== 'DRAFT' && (
        <section className="mt-10 rounded-3xl bg-noite p-6 text-areia">
          <h2 className="h3 !text-areia">{t('project.next')}</h2>
          <p className="mt-1 text-sm text-areia/70">{t('orientation.noGuarantee')}</p>
          {orient ? <p className="mt-4 font-bold">✓ {t('project.nextSaved')}</p> : (
            <ActionForm action={saveOrientation} className="mt-4 space-y-2">
              {NEXT_STEPS.map((s) => <label key={s} className="flex items-center gap-3"><input type="checkbox" name="choice" value={s} className="h-5 w-5 accent-malaquite" />{t(`orientation.${s}`)}</label>)}
              <Submit className="btn-primary mt-3">{t('common.save')}</Submit>
            </ActionForm>
          )}
        </section>
      )}
    </div>
  );
}
