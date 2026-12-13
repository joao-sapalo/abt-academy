'use client';
import { useState, useTransition } from 'react';
import { QuestionView, answered, type ViewQ, type Labels } from './questions';
import { submitExercise } from '@/app/actions/learn';
import { Celebrate } from './celebrate';

export function ExerciseRunner({ id, questions, labels, lastScore, quem }: { quem?: 'formadora' | 'formador'; id: string; questions: ViewQ[]; labels: Labels; lastScore: number | null }) {
  const [vals, setVals] = useState<unknown[]>(questions.map(() => null));
  const [res, setRes] = useState<{ score: number; results: { ok: boolean; explanation: string; correct: unknown }[] } | null>(null);
  const [pending, start] = useTransition();
  const ready = questions.every((q, i) => answered(q, vals[i]));
  return (
    <div className="space-y-8">
      {questions.map((q, i) => (
        <div key={q.id} className="border-b border-filete pb-6 last:border-0">
          <QuestionView q={q} value={vals[i]} onChange={(v) => setVals((p) => p.map((x, j) => (j === i ? v : x)))} disabled={!!res} feedback={res?.results[i]} labels={labels} />
        </div>
      ))}
      <Celebrate quem={quem} show={!!res && res.score === 100} title={labels.celebrateExercise ?? '✓'} />
      {res ? (
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-lg font-extrabold">{labels.result.replace('{ok}', String(res.results.filter((r) => r.ok).length)).replace('{n}', String(res.results.length))}</p>
          <button className="btn-quiet" onClick={() => { setRes(null); setVals(questions.map(() => null)); }}>{labels.again}</button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <button className="btn-primary" disabled={!ready || pending} onClick={() => start(async () => setRes(await submitExercise(id, vals)))}>{pending ? '…' : labels.check}</button>
          {lastScore != null && <span className="text-sm muted">{labels.last} {lastScore} %</span>}
        </div>
      )}
    </div>
  );
}
