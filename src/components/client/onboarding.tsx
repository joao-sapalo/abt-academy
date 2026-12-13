'use client';
import { useState, useTransition } from 'react';
import { finishOnboarding } from '@/app/actions/onboarding';

const GOALS = ['ESTUDAR', 'EMPREGO', 'NEGOCIO', 'EXPLORAR'] as const;
const ICON: Record<string, string> = {
  ESTUDAR: 'M5 6h6a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H5zM19 6h-3a2 2 0 0 0-2 2',
  EMPREGO: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  NEGOCIO: 'M4 19 10 12l4 4 6-8M15 8h5v5',
  EXPLORAR: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',
};

export function Onboarding({ name, L }: { name: string; L: Record<string, string> }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<string | null>(null);
  const [p, start] = useTransition();
  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 flex gap-1.5" aria-label={L.step.replace('{i}', String(step + 1))}>
        {[0, 1, 2].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-malaquite' : 'bg-areia'}`} />)}
      </div>
      {step === 0 && (
        <div className="fade-in">
          <img src="/personagens/formadora-bracos.webp" alt="" className="mx-auto mb-6 h-44 w-auto" />
          <p className="eyebrow">{L.step.replace('{i}', '1')}</p>
          <h1 className="h1 mt-2">{L.welcomeTitle}, {name}.</h1>
          <p className="mt-4 text-lg text-ardosia">{L.welcomeLead}</p>
          <button className="btn-primary mt-8 w-full" onClick={() => setStep(1)}>{L.next} →</button>
        </div>
      )}
      {step === 1 && (
        <div className="fade-in">
          <img src="/personagens/formadora-pensa.webp" alt="" className="float-right -mt-2 ml-2 h-24 w-auto" />
          <p className="eyebrow">{L.step.replace('{i}', '2')}</p>
          <h1 className="h2 mt-2">{L.goalTitle}</h1>
          <p className="mt-2 text-ardosia">{L.goalLead}</p>
          <div className="mt-6 grid gap-3">
            {GOALS.map((g) => (
              <button key={g} onClick={() => setGoal(g)} aria-pressed={goal === g}
                className={`flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${goal === g ? 'border-malaquite bg-malaquite-50' : 'border-filete bg-white hover:border-bruma'}`}>
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${goal === g ? 'bg-malaquite text-areia' : 'bg-areia text-malaquite'}`}>
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[g]} /></svg>
                </span>
                <span><span className="block font-extrabold">{L[g]}</span><span className="text-sm text-ardosia">{L[`${g}_d`]}</span></span>
              </button>
            ))}
          </div>
          <div className="mt-8 flex gap-3"><button className="btn-quiet" onClick={() => setStep(0)}>{L.back}</button><button className="btn-primary flex-1" disabled={!goal} onClick={() => setStep(2)}>{L.next} →</button></div>
        </div>
      )}
      {step === 2 && (
        <div className="fade-in">
          <img src="/personagens/formadora-telemovel.webp" alt="" className="float-right -mt-2 ml-2 h-28 w-auto" />
          <p className="eyebrow">{L.step.replace('{i}', '3')}</p>
          <h1 className="h2 mt-2">{L.howTitle}</h1>
          <ol className="mt-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="flex items-center gap-4 rounded-2xl bg-white p-4 fade-in" style={{ animationDelay: `${i * 0.12}s` }}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noite font-extrabold text-areia">{i}</span>
                <span className="font-bold">{L[`how${i}`]}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3">
            <button className="btn-primary" disabled={p} onClick={() => start(() => finishOnboarding(goal ?? 'EXPLORAR', 'module'))}>{L.start} →</button>
            {L.placement && <button className="btn-quiet" disabled={p} onClick={() => start(() => finishOnboarding(goal ?? 'EXPLORAR', 'placement'))}>{L.placement}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
