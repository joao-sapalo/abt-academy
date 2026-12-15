import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';
import { updateModule, saveSequence, deleteSequence, toggleQuestion, importQuestions, saveJson } from '@/app/actions/admin';
import { Uploader } from '@/components/client/uploader';
import { Bandeau } from '@/components/ui';

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const { id } = await params;
  const lang = (await searchParams).lang ?? 'pt';
  const isPlacement = id === 'posicionamento';
  const m = isPlacement ? null : await db.module.findUnique({ where: { id }, include: { track: true, sequences: { orderBy: { order: 'asc' } }, exercises: { orderBy: { order: 'asc' } }, challenge: true } });
  if (!isPlacement && !m) notFound();
  const questions = await db.question.findMany({ where: isPlacement ? { placement: true } : { moduleId: id }, orderBy: { id: 'asc' } });
  const L = (v: unknown) => tr<string>(v, lang);

  return (
    <div className="space-y-8">
      <Link href={`/admin/conteudos?lang=${lang}`} className="text-sm font-bold text-ardosia">← Conteúdos</Link>
      <h1 className="h2">{isPlacement ? 'Teste de posicionamento' : `${tr(m!.track.title, 'pt')} · M${m!.order}`}</h1>
      <p className="text-sm muted">Língua em edição: <strong>{lang.toUpperCase()}</strong></p>

      {m && (
        <>
          <form action={updateModule} className="card grid gap-3 p-5 sm:grid-cols-2">
            <input type="hidden" name="id" value={m.id} /><input type="hidden" name="lang" value={lang} />
            <p className="h3 sm:col-span-2">Ficha do módulo</p>
            <label className="text-sm font-bold sm:col-span-2">Título<input className="field mt-1" name="title" defaultValue={L(m.title)} /></label>
            <label className="text-sm font-bold sm:col-span-2">Gancho (promessa)<textarea className="field mt-1" name="hook" defaultValue={L(m.hook)} /></label>
            <label className="text-sm font-bold">Competência central<textarea className="field mt-1" name="competency" defaultValue={L(m.competency)} /></label>
            <label className="text-sm font-bold">Processo<textarea className="field mt-1" name="process" defaultValue={L(m.process)} /></label>
            <label className="text-sm font-bold sm:col-span-2">Objetivos (um por linha)<textarea className="field mt-1 min-h-[120px]" name="objectives" defaultValue={(tr<string[]>(m.objectives, lang) || []).join('\n')} /></label>
            <label className="text-sm font-bold sm:col-span-2">Entregável<input className="field mt-1" name="deliverable" defaultValue={L(m.deliverable)} /></label>
            <label className="text-sm font-bold sm:col-span-2">Ficha-resumo (texto; linhas «- » = lista, «### » = título)<textarea className="field mt-1 min-h-[160px]" name="summary" defaultValue={L(m.summary)} /></label>
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="published" defaultChecked={m.published} className="h-5 w-5 accent-malaquite" />Publicado</label>
            <div className="sm:text-right"><button className="btn-primary btn-sm">Guardar</button></div>
          </form>

          <section className="card space-y-4 p-5">
            <p className="h3">Sequências de vídeo</p>
            <p className="text-sm muted">Cole os links do serviço de vídeo (MP4 240p e 360p para descarregar; HLS opcional) ou envie o ficheiro para o servidor e copie o link obtido.</p>
            <Uploader />
            {[...m.sequences, null].map((s) => (
              <form key={s?.id ?? 'new'} action={saveSequence} className={`grid gap-3 rounded-xl border p-4 sm:grid-cols-6 ${s ? 'border-filete' : 'border-dashed border-malaquite'}`}>
                <input type="hidden" name="id" value={s?.id ?? ''} /><input type="hidden" name="moduleId" value={m.id} /><input type="hidden" name="lang" value={lang} />
                <p className="font-bold sm:col-span-6">{s ? `${s.order}.` : 'Nova sequência'}</p>
                <label className="text-sm font-bold sm:col-span-4">Título<input className="field mt-1" name="title" defaultValue={s ? L(s.title) : ''} required /></label>
                <label className="text-sm font-bold sm:col-span-2">Duração (min)<input className="field mt-1" name="durationMin" type="number" step="0.1" defaultValue={s ? s.durationSec / 60 : ''} /></label>
                <label className="text-sm font-bold sm:col-span-4">MP4 240p<input className="field mt-1" name="mp4Url240" defaultValue={s?.mp4Url240 ?? ''} placeholder="https://…/m1-s1-240p.mp4" /></label>
                <label className="text-sm font-bold sm:col-span-2">Tamanho 240p (MB)<input className="field mt-1" name="sizeMb240" type="number" step="0.1" defaultValue={s?.sizeMb240 ?? ''} /></label>
                <label className="text-sm font-bold sm:col-span-4">MP4 360p<input className="field mt-1" name="mp4Url360" defaultValue={s?.mp4Url360 ?? ''} /></label>
                <label className="text-sm font-bold sm:col-span-2">Tamanho 360p (MB)<input className="field mt-1" name="sizeMb360" type="number" step="0.1" defaultValue={s?.sizeMb360 ?? ''} /></label>
                <label className="text-sm font-bold sm:col-span-3">Streaming (HLS, opcional)<input className="field mt-1" name="streamUrl" defaultValue={s?.streamUrl ?? ''} /></label>
                <label className="text-sm font-bold sm:col-span-3">Imagem de capa<input className="field mt-1" name="posterUrl" defaultValue={s?.posterUrl ?? ''} /></label>
                <label className="text-sm font-bold sm:col-span-6">Transcrição<textarea className="field mt-1" name="transcript" defaultValue={s ? L(s.transcript) : ''} /></label>
                <div className="flex gap-2 sm:col-span-6"><button className="btn-primary btn-sm">Guardar</button></div>
              </form>
            ))}
            {m.sequences.map((s) => <form key={s.id} action={deleteSequence} className="inline-block"><input type="hidden" name="id" value={s.id} /><button className="text-xs font-bold text-laranja-texto underline">Apagar sequência {s.order}</button></form>)}
          </section>

          <section className="card space-y-4 p-5">
            <p className="h3">Exercícios (JSON)</p>
            {m.exercises.map((e) => (
              <form key={e.id} action={saveJson} className="space-y-2"><input type="hidden" name="kind" value="exercise" /><input type="hidden" name="id" value={e.id} />
                <p className="font-bold">{e.order}. {tr(e.title, 'pt')}</p>
                <textarea className="field min-h-[160px] font-mono text-xs" name="json" defaultValue={JSON.stringify(e.questions, null, 2)} />
                <button className="btn-quiet btn-sm">Guardar</button></form>
            ))}
          </section>

          {m.challenge && (
            <form action={saveJson} className="card space-y-2 p-5"><input type="hidden" name="kind" value="challenge" /><input type="hidden" name="id" value={m.challenge.id} />
              <p className="h3">Desafio (JSON)</p>
              <textarea className="field min-h-[200px] font-mono text-xs" name="json" defaultValue={JSON.stringify({ title: m.challenge.title, instructions: m.challenge.instructions, essential: m.challenge.essential, complete: m.challenge.complete, checklist: m.challenge.checklist, reference: m.challenge.reference }, null, 2)} />
              <button className="btn-quiet btn-sm">Guardar</button></form>
          )}
        </>
      )}

      <section className="card space-y-4 p-5">
        <p className="h3">Banco de perguntas · {questions.filter((q) => q.active).length} ativas</p>
        <ul className="divide-y divide-filete">
          {questions.map((q) => (
            <li key={q.id} className="flex items-start justify-between gap-3 py-3 text-sm">
              <span className={q.active ? '' : 'line-through opacity-60'}><Bandeau tone="filete">{q.type}</Bandeau> {tr(q.prompt, 'pt')}</span>
              <form action={toggleQuestion}><input type="hidden" name="id" value={q.id} /><button className="text-xs font-bold underline">{q.active ? 'Desativar' : 'Ativar'}</button></form>
            </li>
          ))}
        </ul>
        <form action={importQuestions} className="space-y-2"><input type="hidden" name="moduleId" value={m?.id ?? ''} />
          <p className="font-bold">Acrescentar perguntas (JSON)</p>
          <textarea className="field min-h-[120px] font-mono text-xs" name="json" placeholder='[{"type":"single","prompt":"…","options":["a","b","c","d"],"correct":2,"explanation":"…"}]' required />
          <button className="btn-quiet btn-sm">Importar</button></form>
      </section>
    </div>
  );
}
