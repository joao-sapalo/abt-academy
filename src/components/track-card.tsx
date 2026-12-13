import Link from 'next/link';
import { Bandeau, TrackIcon, Progress } from './ui';
import { tr, hours } from '@/lib/content';
import type { T } from '@/lib/i18n';
import type { Track } from '@prisma/client';

/** Cartão de percurso: um único estado por cartão (regra da charte). */
export function TrackCard({ track, locale, t, moduleCount, percent }: { track: Track; locale: string; t: T; moduleCount: number; percent?: number | null }) {
  const soon = track.status === 'COMING_SOON';
  const state = soon ? ['filete', t('status.soon')] : percent === 100 ? ['noite', t('status.done')] : percent != null && percent > 0 ? ['malaquite', t('status.inProgress')] : track.isCore ? ['laranja', t('status.new')] : ['malaquite', t('status.free')];
  return (
    <Link href={`/percursos/${track.slug}`} className={`card group flex flex-col p-5 transition hover:border-malaquite ${soon ? 'opacity-80' : ''}`}>
      <div className="mb-4 flex items-start justify-between">
        <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${soon ? 'bg-areia text-ardosia' : 'bg-malaquite-50 text-malaquite'}`}><TrackIcon name={track.icon} className="h-7 w-7" /></span>
        <Bandeau tone={state[0] as never}>{state[1]}</Bandeau>
      </div>
      {track.isCore && <p className="eyebrow mb-1">{t('track.core')}</p>}
      <h3 className="h3 group-hover:text-malaquite">{tr(track.title, locale)}</h3>
      <p className="mt-1 flex-1 text-sm muted">{tr(track.tagline, locale)}</p>
      {!soon && (
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-ardosia">
          {t('track.modules', { n: moduleCount })}{track.hoursEssential ? ` · ${hours(track.hoursEssential, locale)}` : ''}
        </p>
      )}
      {percent != null && percent > 0 && <div className="mt-3"><Progress value={percent} /></div>}
    </Link>
  );
}
