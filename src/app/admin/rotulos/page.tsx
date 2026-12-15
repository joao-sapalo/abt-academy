import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { allKeys, fileValue } from '@/lib/i18n';
import { saveLabel } from '@/app/actions/admin';

// Rótulos editáveis sem tocar no código: os valores aqui substituem os ficheiros messages/*.json
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const q = ((await searchParams).q ?? '').toLowerCase();
  const overrides = await db.labelOverride.findMany();
  const ov = (k: string, l: string) => overrides.find((o) => o.key === k && o.locale === l)?.value ?? '';
  const keys = allKeys().filter((k) => !q || k.toLowerCase().includes(q) || (fileValue('pt', k) ?? '').toLowerCase().includes(q)).slice(0, 60);
  return (
    <div className="space-y-6">
      <h1 className="h2">Rótulos</h1>
      <p className="text-sm muted">Deixe um campo vazio para usar o texto de origem (indicado por baixo). Os textos portugueses destinados ao público devem ser relidos por um locutor angolano.</p>
      <form className="flex gap-2"><input className="field" name="q" defaultValue={q} placeholder="Pesquisar uma chave ou um texto" /><button className="btn-secondary btn-sm">Pesquisar</button></form>
      <ul className="space-y-3">
        {keys.map((k) => (
          <li key={k}><form action={saveLabel} className="card grid gap-2 p-4 sm:grid-cols-3">
            <input type="hidden" name="key" value={k} />
            <p className="font-mono text-xs text-ardosia sm:col-span-3">{k}</p>
            {(['pt', 'fr', 'en'] as const).map((l) => (
              <label key={l} className="text-xs font-bold uppercase">{l}<textarea name={l} className="field mt-1 min-h-[60px] text-sm normal-case" defaultValue={ov(k, l)} /><span className="mt-1 block text-[11px] font-normal normal-case text-bruma">{fileValue(l, k) ?? '—'}</span></label>
            ))}
            <div className="sm:col-span-3"><button className="btn-quiet btn-sm">Guardar</button></div>
          </form></li>
        ))}
      </ul>
    </div>
  );
}
