'use client';
import { useMemo, useState } from 'react';

type L = Record<'clients' | 'hours' | 'rate' | 'costs' | 'margin' | 'price' | 'revenue' | 'marginTotal' | 'work' | 'workload' | 'formula' | 'warning' | 'example', string>;
const fmt = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Kz`;

// Calculadora de preços ABT — margem sobre o preço: preço = (horas × valor/hora + custos) ÷ (1 − margem).
export function Calculadora({ L }: { L: L }) {
  const [v, setV] = useState({ clients: 3, hours: 20, rate: 3000, costs: 15000, margin: 25 });
  const r = useMemo(() => {
    const m = Math.min(Math.max(v.margin, 0), 90) / 100;
    const base = v.hours * v.rate + v.costs;
    const price = base / (1 - m);
    return { price, revenue: price * v.clients, marginTotal: price * m * v.clients, work: v.hours * v.rate * v.clients, workload: v.hours * v.clients };
  }, [v]);
  const field = (k: keyof typeof v, label: string, step: number, suffix: string) => (
    <label className="block">
      <span className="label">{label}</span>
      <span className="flex items-center gap-2">
        <input type="number" inputMode="numeric" min={0} step={step} value={v[k]} onChange={(e) => setV({ ...v, [k]: Math.max(0, Number(e.target.value) || 0) })} className="field" />
        <span className="w-10 text-sm font-bold text-ardosia">{suffix}</span>
      </span>
    </label>
  );
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card space-y-4 p-5">
        {field('clients', L.clients, 1, '')}
        {field('hours', L.hours, 1, 'h')}
        {field('rate', L.rate, 500, 'Kz')}
        {field('costs', L.costs, 1000, 'Kz')}
        {field('margin', L.margin, 5, '%')}
        <p className="help">{L.example}</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-3xl bg-noite p-6 text-areia">
          <p className="text-sm font-bold text-areia/70">{L.price}</p>
          <p className="mt-1 text-4xl font-extrabold">{fmt(r.price)}</p>
        </div>
        <dl className="card divide-y divide-filete p-2 text-sm">
          {([[L.revenue, fmt(r.revenue)], [L.marginTotal, fmt(r.marginTotal)], [L.work, fmt(r.work)], [L.workload, `${r.workload} h`]] as const).map(([a, b]) => (
            <div key={a} className="flex justify-between gap-3 px-3 py-2.5"><dt>{a}</dt><dd className="font-extrabold">{b}</dd></div>
          ))}
        </dl>
        <p className="rounded-2xl bg-papel p-4 text-sm"><strong>{L.formula}</strong></p>
        <p className="help">{L.warning}</p>
      </div>
    </div>
  );
}
