import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { tr } from '@/lib/content';
import { revokeCert, awardExcellence } from '@/app/actions/admin';
import { LevelBandeau } from '@/components/ui';

export default async function Page() {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const [certs, nominated] = await Promise.all([
    db.certificate.findMany({ orderBy: { issuedAt: 'desc' }, take: 200, include: { track: true } }),
    db.finalProject.findMany({ where: { nominated: true }, include: { user: { select: { displayName: true } }, track: true } }),
  ]);
  const label = { CONCLUSAO: 'Conclusão', COMPETENCIA: 'Competência', EXCELENCIA: 'Excelência' } as const;
  return (
    <div className="space-y-8">
      <h1 className="h2">Certificados</h1>
      <section className="card p-5">
        <p className="h3 mb-3">Propostos ao júri de Excelência</p>
        {!nominated.length && <p className="muted">Nenhum projeto proposto.</p>}
        <ul className="space-y-2">{nominated.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3"><span><strong>{p.user.displayName}</strong> · {tr(p.track.title, 'pt')} · {p.total}/100</span>
            <form action={awardExcellence}><input type="hidden" name="projectId" value={p.id} /><button className="btn-primary btn-sm">Atribuir Excelência</button></form></li>
        ))}</ul>
      </section>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-filete text-left text-ardosia"><th className="py-2">Código</th><th>Titular</th><th>Percurso</th><th>Nível</th><th>Emissão</th><th /></tr></thead>
          <tbody>{certs.map((c) => (
            <tr key={c.id} className="border-b border-filete">
              <td className="py-2 font-mono"><a href={`/v/${c.code}`} className="underline">{c.code}</a></td><td>{c.holderName}</td><td>{tr(c.track.title, 'pt')}</td>
              <td><LevelBandeau level={c.level} label={label[c.level]} /></td><td>{c.issuedAt.toLocaleDateString('pt-PT')}</td>
              <td className="text-right">{c.revokedAt ? <span className="text-laranja-texto">Revogado</span> : (
                <form action={revokeCert} className="flex justify-end gap-1"><input type="hidden" name="id" value={c.id} /><input name="reason" placeholder="Motivo" className="w-28 rounded border border-filete px-2 py-1" /><button className="text-xs font-bold underline">Revogar</button></form>
              )}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
