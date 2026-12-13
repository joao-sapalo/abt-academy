'use client';
import { useState, useTransition } from 'react';
import { saveKitItem } from '@/app/actions/kit';

export function KitEditor({ id, title, initial, labels }: { id: string; title: string; initial: string; labels: Record<string, string> }) {
  const [text, setText] = useState(initial);
  const [edit, setEdit] = useState(false);
  const [saved, setSaved] = useState(false);
  const [p, start] = useTransition();
  const download = () => {
    const blob = new Blob([`${title}\n\n${text.replace(/^### /gm, '')}`], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.txt`;
    a.click();
  };
  return (
    <div className="mt-6">
      <div className="no-print mb-4 flex flex-wrap gap-2">
        {edit ? (
          <button className="btn-primary btn-sm" disabled={p} onClick={() => start(async () => { await saveKitItem(id, text); setEdit(false); setSaved(true); })}>{labels.save}</button>
        ) : (
          <button className="btn-secondary btn-sm" onClick={() => { setEdit(true); setSaved(false); }}>{labels.edit}</button>
        )}
        <button className="btn-quiet btn-sm" onClick={download}>{labels.download} (.txt)</button>
        <button className="btn-quiet btn-sm" onClick={() => window.print()}>{labels.print}</button>
        {saved && <span className="self-center text-sm font-bold text-malaquite">✓ {labels.saved}</span>}
      </div>
      {edit ? (
        <textarea className="field min-h-[60vh] font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} />
      ) : (
        <div className="card space-y-4 p-6">
          {text.split(/\n(?=### )/).map((block, i) => {
            const [head, ...rest] = block.split('\n');
            const isHead = head.startsWith('### ');
            return (
              <section key={i}>
                {isHead && <h2 className="mb-1 text-sm font-bold uppercase tracking-[0.12em] text-malaquite">{head.slice(4)}</h2>}
                <p className="whitespace-pre-line">{(isHead ? rest.join('\n') : block).trim()}</p>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CopyButton({ text, labels }: { text: string; labels: { copy: string; copied: string } }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="btn-quiet btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch {} }}>{ok ? `✓ ${labels.copied}` : labels.copy}</button>;
}
