'use client';
import { useState, useTransition } from 'react';
import { QuestionView, answered, type ViewQ, type Labels } from './questions';
import { Celebrate } from './celebrate';

type Result = { score: number; pass: boolean; results: { qid: string; ok: boolean; explanation: string; correct: unknown }[] };

/** Quiz e teste de posicionamento: uma pergunta por ecrã, cada resposta guardada no servidor. */
export function QuizRunner({ attemptId, questions, initial, labels, save, finish, onDoneHref, quem }: {
  quem?: 'formadora' | 'formador'; attemptId: string; questions: ViewQ[]; initial: Record<string, unknown>; labels: Labels;
  save: (a: string, q: string, v: unknown) => Promise<void>;
  finish: (a: string, answers: Record<string, unknown>) => Promise<Result>;
  onDoneHref?: string;
}) {
  const [i, setI] = useState(() => Math.min(questions.findIndex((q) => !answered(q, initial[q.id])) >= 0 ? questions.findIndex((q) => !answered(q, initial[q.id])) : 0, questions.length - 1));
  const [vals, setVals] = useState<Record<string, unknown>>(initial ?? {});
  const [res, setRes] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const q = questions[i];

  if (res) {
    return (
      <div className="space-y-6">
        <Celebrate quem={quem} show={res.pass} title={labels.celebrateQuiz ?? '✓'} sub={labels.score.replace('{score}', String(res.score))} />
        <div className={res.pass ? 'success' : 'error'}>
          <p className="text-2xl font-extrabold">{labels.score.replace('{score}', String(res.score))}</p>
          <p className="mt-1">{res.pass ? labels.pass : labels.fail}</p>
        </div>
        {questions.map((qq, k) => (
          <div key={qq.id} className="card p-5">
            <QuestionView q={qq} value={vals[qq.id]} onChange={() => {}} disabled feedback={res.results.find((r) => r.qid === qq.id)} labels={labels} />
            <p className="mt-2 text-xs muted">{k + 1}/{questions.length}</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          <a href={onDoneHref ?? '?'} className="btn-primary">{labels.retry}</a>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm font-bold text-ardosia">
        <span>{labels.questionOf.replace('{i}', String(i + 1)).replace('{n}', String(questions.length))}</span>
        <span>{questions.filter((x) => answered(x, vals[x.id])).length}/{questions.length}</span>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-areia"><div className="h-full bg-malaquite" style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
      <div className="card p-5 sm:p-6">
        <QuestionView key={q.id} q={q} value={vals[q.id]} onChange={(v) => { setVals((p) => ({ ...p, [q.id]: v })); if (answered(q, v)) save(attemptId, q.id, v).catch(() => {}); }} labels={labels} />
      </div>
      <p className="mt-3 text-xs muted">{labels.saved}</p>
      <div className="mt-6 flex justify-between gap-3">
        <button className="btn-quiet" disabled={i === 0} onClick={() => setI(i - 1)}>←</button>
        {i < questions.length - 1 ? (
          <button className="btn-primary" disabled={!answered(q, vals[q.id])} onClick={() => setI(i + 1)}>{labels.next} →</button>
        ) : (
          <button className="btn-primary" disabled={!questions.every((x) => answered(x, vals[x.id])) || pending} onClick={() => start(async () => setRes(await finish(attemptId, vals)))}>{pending ? '…' : labels.finish}</button>
        )}
      </div>
    </div>
  );
}
