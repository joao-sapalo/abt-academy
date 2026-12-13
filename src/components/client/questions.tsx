'use client';
import { useMemo, useState } from 'react';

export type ViewQ = { id: string; type: 'SINGLE' | 'MULTI' | 'ORDER'; prompt: string; options: string[]; perm: number[] };
export type Labels = Record<string, string>;

/** Uma pergunta. `value` está sempre em índices ORIGINAIS das opções. */
export function QuestionView({ q, value, onChange, disabled, feedback, labels }: {
  q: ViewQ; value: unknown; onChange: (v: unknown) => void; disabled?: boolean;
  feedback?: { ok: boolean; explanation: string; correct: unknown } | null; labels: Labels;
}) {
  const shown = q.perm.map((orig) => ({ orig, text: q.options[orig] }));
  const name = `q-${q.id}`;
  const isSel = (o: number) => (q.type === 'SINGLE' ? value === o : Array.isArray(value) && (value as number[]).includes(o));
  const correctSet = useMemo(() => new Set(Array.isArray(feedback?.correct) ? (feedback!.correct as number[]) : feedback?.correct != null ? [feedback.correct as number] : []), [feedback]);

  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="mb-3 text-[17px] font-bold leading-snug">{q.prompt}</legend>
      {q.type === 'MULTI' && <p className="text-sm muted">{labels.selectAll}</p>}
      {q.type === 'ORDER' ? (
        <OrderPicker shown={shown} value={(value as number[]) ?? []} onChange={onChange} labels={labels} disabled={disabled} />
      ) : (
        <div className="space-y-2">
          {shown.map(({ orig, text }) => {
            const sel = isSel(orig);
            const good = feedback && correctSet.has(orig);
            const bad = feedback && sel && !correctSet.has(orig);
            return (
              <label key={orig} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3.5 text-[15px] transition ${good ? 'border-malaquite bg-malaquite-50' : bad ? 'border-laranja-texto bg-[#FCEDE5]' : sel ? 'border-noite bg-areia/60' : 'border-filete bg-white hover:border-bruma'}`}>
                <input
                  type={q.type === 'SINGLE' ? 'radio' : 'checkbox'}
                  name={name}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-malaquite"
                  checked={sel}
                  onChange={() => {
                    if (q.type === 'SINGLE') onChange(orig);
                    else {
                      const cur = new Set((value as number[]) ?? []);
                      if (cur.has(orig)) cur.delete(orig);
                      else cur.add(orig);
                      onChange([...cur].sort((a, b) => a - b));
                    }
                  }}
                />
                <span>{text}</span>
              </label>
            );
          })}
        </div>
      )}
      {feedback && (
        <div className={feedback.ok ? 'success' : 'error'} role="status">
          <p className="font-bold">{feedback.ok ? labels.correct : labels.wrong}</p>
          <p className="mt-1">{feedback.explanation}</p>
          {q.type === 'ORDER' && !feedback.ok && (
            <ol className="mt-2 list-decimal pl-5">{q.options.map((o) => <li key={o}>{o}</li>)}</ol>
          )}
        </div>
      )}
    </fieldset>
  );
}

function OrderPicker({ shown, value, onChange, labels, disabled }: { shown: { orig: number; text: string }[]; value: number[]; onChange: (v: unknown) => void; labels: Labels; disabled?: boolean }) {
  const [seq, setSeq] = useState<number[]>(value ?? []);
  const set = (v: number[]) => { setSeq(v); onChange(v.length === shown.length ? v : v); };
  return (
    <div>
      <p className="mb-2 text-sm muted">{labels.order}</p>
      <div className="space-y-2">
        {shown.map(({ orig, text }) => {
          const pos = seq.indexOf(orig);
          return (
            <button type="button" key={orig} disabled={disabled || pos >= 0} onClick={() => set([...seq, orig])}
              className={`flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left text-[15px] ${pos >= 0 ? 'border-noite bg-areia/60' : 'border-filete bg-white hover:border-bruma'}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${pos >= 0 ? 'bg-noite text-areia' : 'bg-areia text-ardosia'}`}>{pos >= 0 ? pos + 1 : '·'}</span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
      {seq.length > 0 && !disabled && <button type="button" className="mt-2 text-sm font-bold text-malaquite underline" onClick={() => set([])}>{labels.reset}</button>}
    </div>
  );
}

export const answered = (q: ViewQ, v: unknown) =>
  q.type === 'SINGLE' ? typeof v === 'number' : q.type === 'MULTI' ? Array.isArray(v) && v.length > 0 : Array.isArray(v) && v.length === q.options.length;
