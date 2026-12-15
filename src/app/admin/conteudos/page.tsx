import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getLocale } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { updateTrack } from '@/app/actions/admin';
import { Bandeau } from '@/components/ui';

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const locale = await getLocale();
  const lang = (await searchParams).lang ?? 'pt';
  const tracks = await db.track.findMany({ orderBy: { order: 'asc' }, include: { modules: { orderBy: { order: 'asc' }, include: { sequences: true, _count: { select: { questions: true, exercises: true } } } } } });
  const placement = await db.question.count({ where: { placement: true } });
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h2">Conteúdos</h1>
        <div className="flex gap-1">{['pt', 'fr', 'en'].map((l) => <Link key={l} href={`?lang=${l}`} className={`rounded px-2 py-1 text-xs font-bold uppercase ${l === lang ? 'bg-noite text-areia' : 'bg-white'}`}>{l}</Link>)}</div>
      </div>
      <p className="text-sm muted">Língua em edição: <strong>{lang.toUpperCase()}</strong>. Campos vazios numa língua mostram o português. Teste de posicionamento: {placement} perguntas (<Link className="underline" href="/admin/conteudos/posicionamento">gerir</Link>).</p>
      {tracks.map((tk) => (
        <section key={tk.id} className="card p-5">
          <details>
            <summary className="flex cursor-pointer flex-wrap items-center gap-3"><span className="h3">{tr(tk.title, locale)}</span><Bandeau tone={tk.status === 'AVAILABLE' ? 'malaquite' : 'filete'}>{tk.status}</Bandeau></summary>
            <form action={updateTrack} className="mt-4 grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="id" value={tk.id} /><input type="hidden" name="lang" value={lang} />
              <label className="text-sm font-bold">Título<input className="field mt-1" name="title" defaultValue={tr(tk.title, lang)} /></label>
              <label className="text-sm font-bold">Estado<select className="field mt-1" name="status" defaultValue={tk.status}><option value="AVAILABLE">Disponível</option><option value="COMING_SOON">Brevemente</option><option value="HIDDEN">Escondido</option></select></label>
              <label className="text-sm font-bold sm:col-span-2">Frase de apresentação<input className="field mt-1" name="tagline" defaultValue={tr(tk.tagline, lang)} /></label>
              <label className="text-sm font-bold sm:col-span-2">Descrição<textarea className="field mt-1 min-h-[100px]" name="description" defaultValue={tr(tk.description, lang)} /></label>
              <label className="text-sm font-bold sm:col-span-2">Competências certificadas (uma por linha)<textarea className="field mt-1 min-h-[100px]" name="competencies" defaultValue={(tr<string[]>(tk.competencies, lang) || []).join('\n')} /></label>
              <label className="text-sm font-bold">Duração essencial<input className="field mt-1" name="hoursEssential" defaultValue={tk.hoursEssential ?? ''} /></label>
              <label className="text-sm font-bold">Duração completa<input className="field mt-1" name="hoursComplete" defaultValue={tk.hoursComplete ?? ''} /></label>
              <label className="text-sm font-bold sm:col-span-2">Vídeo de apresentação (MP4)<input className="field mt-1" name="trailerUrl" defaultValue={tk.trailerUrl ?? ''} /></label>
              <label className="text-sm font-bold sm:col-span-2">Vídeo do projeto final (MP4)<input className="field mt-1" name="projectVideoUrl" defaultValue={tk.projectVideoUrl ?? ''} /></label>
              <label className="text-sm font-bold">Ordem<input className="field mt-1" name="order" type="number" defaultValue={tk.order} /></label>
              <div className="flex items-end"><button className="btn-primary btn-sm">Guardar</button></div>
            </form>
          </details>
          {tk.modules.length > 0 && (
            <ul className="mt-4 divide-y divide-filete">
              {tk.modules.map((m) => {
                const withVideo = m.sequences.filter((s) => s.mp4Url240 || s.mp4Url360 || s.streamUrl).length;
                return (
                  <li key={m.id}><Link href={`/admin/conteudos/${m.id}?lang=${lang}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="font-bold">M{m.order}. {tr(m.title, locale)}</span>
                    <span className="flex gap-2 text-xs"><Bandeau tone={withVideo && withVideo === m.sequences.length ? 'malaquite' : 'filete'}>Vídeos {withVideo}/{m.sequences.length}</Bandeau><Bandeau tone="filete">{m._count.questions} perguntas</Bandeau><Bandeau tone="filete">{m._count.exercises} exercícios</Bandeau>{!m.published && <Bandeau tone="noite">Rascunho</Bandeau>}</span>
                  </Link></li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
