'use client';
import { useMemo, useState, useTransition } from 'react';
import { savePrompt } from '@/app/actions/kit';

const PARTS = ['C', 'R', 'I', 'A'] as const;
const OPTS = ['optAsk', 'optDoubt', 'optTable', 'optLang'] as const;
const OPT_TEXT: Record<string, string> = {
  optAsk: 'Antes de responderes, faz-me perguntas, uma de cada vez, para compreenderes bem a minha situação.',
  optDoubt: 'Indica claramente o que não tens a certeza, em vez de inventar.',
  optTable: 'Apresenta o resultado numa tabela.',
  optLang: 'Escreve em português de Angola.',
};

/** Construtor CRIA: o jovem preenche C, R, I, A e vê o prompt montar-se em direto. */
export function CriaBuilder({ L, initial }: { L: Record<string, string>; initial?: Partial<Record<'C' | 'R' | 'I' | 'A', string>> }) {
  const [v, setV] = useState<Record<string, string>>({ C: '', R: '', I: '', A: '', ...initial });
  const [o, setO] = useState<Record<string, boolean>>({ optAsk: true, optDoubt: true, optTable: false, optLang: true });
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [p, start] = useTransition();
  const prompt = useMemo(() => {
    const lines = [v.C, v.R, v.I].filter((x) => x.trim()).map((x) => x.trim());
    OPTS.forEach((k) => o[k] && lines.push(OPT_TEXT[k]));
    if (v.A.trim()) lines.push(`Depois da primeira resposta, vou verificar: ${v.A.trim()}`);
    return lines.join('\n\n');
  }, [v, o]);
  const filled = PARTS.filter((k) => v[k].trim().length > 10).length;
  const tone = { C: 'bg-malaquite', R: 'bg-noite', I: 'bg-laranja', A: 'bg-ardosia' } as const;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        {PARTS.map((k) => (
          <div key={k} className="card p-4">
            <label htmlFor={`cria-${k}`} className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg font-extrabold ${tone[k]} ${k === 'I' ? 'text-noite' : 'text-areia'} ${v[k].trim().length > 10 ? '' : 'opacity-40'} transition`}>{k}</span>
              <span><span className="block font-extrabold">{L[k]}</span><span className="text-sm text-ardosia">{L[`${k}q`]}</span></span>
            </label>
            <textarea id={`cria-${k}`} className="field mt-3 min-h-[90px]" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </div>
        ))}
        <fieldset className="card p-4">
          <legend className="px-1 font-extrabold">{L.opts}</legend>
          <div className="mt-2 space-y-2">{OPTS.map((k) => <label key={k} className="flex items-center gap-3 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-malaquite" checked={o[k]} onChange={() => setO({ ...o, [k]: !o[k] })} />{L[k]}</label>)}</div>
        </fieldset>
      </div>
      <div className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-3xl bg-noite p-5 text-areia">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-areia/70">{L.preview}</p>
            <div className="flex gap-1" aria-label={`${filled}/4`}>{PARTS.map((k) => <span key={k} className={`h-2 w-6 rounded-full ${v[k].trim().length > 10 ? tone[k] : 'bg-areia/20'}`} />)}</div>
          </div>
          <pre className="mt-3 min-h-[200px] whitespace-pre-wrap font-sans text-[15px] leading-relaxed">{prompt || <span className="text-areia/50">{L.empty}</span>}</pre>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-primary btn-sm" disabled={!prompt} onClick={async () => { try { await navigator.clipboard.writeText(prompt); setMsg('✓'); } catch {} }}>{L.copy}</button>
          </div>
        </div>
        <div className="card mt-4 flex flex-col gap-2 p-4 sm:flex-row">
          <input className="field" placeholder={L.titleField} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-secondary btn-sm shrink-0" disabled={!prompt || p} onClick={() => start(async () => { const fd = new FormData(); fd.set('title', name || 'Prompt CRIA'); fd.set('category', 'Vida pessoal'); fd.set('text', prompt); await savePrompt(fd); setMsg(L.saved); })}>{L.save}</button>
        </div>
        {msg && <p className="mt-2 text-sm font-bold text-malaquite" role="status">{msg}</p>}
      </div>
    </div>
  );
}
