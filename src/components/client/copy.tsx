'use client';
import { useState } from 'react';

export function CopyButton({ text, label, done, className = 'btn-secondary' }: { text: string; label: string; done: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 2500);
        } catch {
          /* navegador sem acesso à área de transferência: o texto continua visível para copiar à mão */
        }
      }}
    >
      {ok ? done : label}
    </button>
  );
}
