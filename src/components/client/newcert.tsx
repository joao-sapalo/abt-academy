'use client';
import { useEffect, useState } from 'react';
import { Celebrate } from './celebrate';

/** Fête un certificat récent une seule fois par téléphone (mémoire locale). */
export function NewCertCelebration({ ids, title, level }: { ids: string[]; title: string; level: 'CONCLUSAO' | 'COMPETENCIA' | 'EXCELENCIA' }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const seen: string[] = JSON.parse(localStorage.getItem('abt-certs-seen') || '[]');
      const fresh = ids.filter((i) => !seen.includes(i));
      if (fresh.length) { setShow(true); localStorage.setItem('abt-certs-seen', JSON.stringify([...seen, ...fresh])); }
    } catch {}
  }, [ids]);
  return <Celebrate show={show} title={title} level={level} />;
}
