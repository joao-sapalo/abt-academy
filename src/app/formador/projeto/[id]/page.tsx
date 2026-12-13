import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { getT, getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { projectSpec } from '@/lib/project';
import { gradeProject } from '@/app/actions/trainer';
import { Bandeau, Icon } from '@/components/ui';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('TRAINER', 'ADMIN');
  const { id } = await params;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const p = await db.finalProject.findUnique({ where: { id }, include: { user: { select: { displayName: true } }, track: true } });
  if (!p) notFound();
  const data = p.data as Record<string, string>;
  const spec = projectSpec(p.track.slug, await getLocale());
  const ori = spec.orientations.find((o) => o.key === p.orientation);
  return (
    <div className="wrap grid gap-8 py-8 lg:grid-cols-[1fr_380px]">
      <div>
        <Link href="/formador" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('trainer.queue')}</Link>
        <Bandeau tone="malaquite">{ori?.label ?? t(`project.${p.orientation}`)}</Bandeau>
        <h1 className="h2 mt-2">{p.user.displayName}</h1>
        <p className="muted">{tr(p.track.title, locale)}</p>
        <div className="mt-6 space-y-6">{spec.fields.map((f) => <section key={f.key} className="card p-5"><h2 className="h3">{f.label}</h2><p className="mt-2 whitespace-pre-line text-[15px]">{data[f.key] || '—'}</p></section>)}</div>
      </div>
      <form action={gradeProject} className="card h-fit space-y-4 p-5 lg:sticky lg:top-20">
        <input type="hidden" name="id" value={p.id} />
        <p className="h3">{t('project.rubric')}</p>
        {spec.rubric.map((r) => (
          <div key={r.key}>
            <label className="label" htmlFor={r.key}>{r.label} <span className="font-normal muted">/ {r.max}</span></label>
            <input id={r.key} name={r.key} type="number" min={0} max={r.max} className="field" defaultValue={(p.scores as Record<string, number> | null)?.[r.key] ?? ''} />
            <p className="help">{r.check}</p>
          </div>
        ))}
        <div><label className="label" htmlFor="feedback">{t('trainer.feedback')}</label><textarea id="feedback" name="feedback" className="field min-h-[120px]" defaultValue={p.feedback ?? ''} /></div>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="nominate" className="h-5 w-5 accent-malaquite" />{t('trainer.nominate')} (≥ 90)</label>
        <div className="flex flex-col gap-2">
          <button className="btn-primary" name="action" value="grade">{t('trainer.save')}</button>
          <button className="btn-quiet" name="action" value="return">{t('trainer.return')}</button>
        </div>
      </form>
    </div>
  );
}
