'use client';
import { useEffect, useState, useTransition } from 'react';
import { submitChallenge } from '@/app/actions/learn';
import { Celebrate } from './celebrate';

type F = { key: string; label: string; type: string; minLength?: number; help?: string };
export function ChallengeForm({ id, essential, complete, checklist, labels, reference, essentialMin, completeMin, quem }: {
  quem?: 'formadora' | 'formador'; id: string; essential: F[]; complete: F[]; checklist: string[]; labels: Record<string, string>; reference: string; essentialMin: number; completeMin: number;
}) {
  const draftKey = `abt-draft-${id}`;
  const [level, setLevel] = useState<'ESSENTIAL' | 'COMPLETE'>('ESSENTIAL');
  const [data, setData] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState<boolean[]>(checklist.map(() => false));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  // Rascunho guardado no telemóvel (a ligação pode cair)
  useEffect(() => { try { const d = localStorage.getItem(draftKey); if (d) setData(JSON.parse(d)); } catch {} }, [draftKey]);
  useEffect(() => { try { localStorage.setItem(draftKey, JSON.stringify(data)); } catch {} }, [data, draftKey]);
  const fields = level === 'COMPLETE' ? [...essential, ...complete] : essential;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-areia p-1" role="tablist">
        {(['ESSENTIAL', 'COMPLETE'] as const).map((l) => (
          <button key={l} role="tab" aria-selected={level === l} onClick={() => setLevel(l)} className={`rounded-xl px-3 py-2.5 text-sm font-bold ${level === l ? 'bg-white shadow-sm' : 'text-ardosia'}`}>
            {l === 'ESSENTIAL' ? labels.essential : labels.complete}
            <span className="block text-xs font-normal muted">{labels.minutes.replace('{m}', String(l === 'ESSENTIAL' ? essentialMin : completeMin))}</span>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-malaquite-50 p-4 text-sm text-malaquite-900"><p className="font-bold">{labels.privacy}</p><p className="mt-1">{labels.lessData}</p></div>
      {fields.map((f) => {
        const v = data[f.key] ?? '';
        return (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea id={f.key} className="field min-h-[140px]" value={v} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} />
            ) : (
              <input id={f.key} className="field" value={v} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} />
            )}
            <div className="mt-1 flex justify-between gap-2 text-xs muted">
              <span>{f.help}</span>
              {f.minLength ? <span className={v.trim().length >= f.minLength ? 'text-malaquite' : ''}>{labels.chars.replace('{n}', String(v.trim().length)).replace('{min}', String(f.minLength))}</span> : null}
            </div>
          </div>
        );
      })}
      <div className="card p-5">
        <p className="h3">{labels.checklist}</p>
        <p className="mb-3 text-sm muted">{labels.checklistHelp}</p>
        <div className="space-y-2">
          {checklist.map((c, i) => (
            <label key={i} className="flex items-start gap-3 text-[15px]">
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-malaquite" checked={checks[i]} onChange={() => setChecks(checks.map((x, j) => (j === i ? !x : x)))} />
              <span>{c}</span>
            </label>
          ))}
        </div>
      </div>
      <Celebrate quem={quem} show={!!msg?.ok} title={labels.celebrateChallenge ?? '✓'} sub={labels.submitted} />
      {msg && <p className={msg.ok ? 'success' : 'error'} role="status">{msg.text}</p>}
      <button className="btn-primary w-full sm:w-auto" disabled={pending} onClick={() => start(async () => {
        const r = await submitChallenge(id, level, data, checks);
        setMsg(r.ok ? { ok: true, text: labels.submitted } : { ok: false, text: r.error ?? '' });
        if (r.ok) try { localStorage.removeItem(draftKey); } catch {}
      })}>{pending ? '…' : labels.submit}</button>
      {msg?.ok && (
        <details open className="card p-5">
          <summary className="cursor-pointer font-extrabold">{labels.reference}</summary>
          <p className="mt-1 text-sm muted">{labels.referenceHelp}</p>
          <div className="mt-3 whitespace-pre-line text-[15px]">{reference}</div>
        </details>
      )}
    </div>
  );
}
