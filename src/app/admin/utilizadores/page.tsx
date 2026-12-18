import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { setUser, resetUserPassword } from '@/app/actions/admin';
import { ActionForm, Submit } from '@/components/client/form';
import { ageOn } from '@/lib/validate';

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole('ADMIN'); // também aqui: o layout pode não correr em pedidos de navegação
  const q = (await searchParams).q?.trim() ?? '';
  const users = await db.user.findMany({
    where: { deletedAt: null, ...(q ? { OR: [{ displayName: { contains: q, mode: 'insensitive' } }, { email: { contains: q.toLowerCase() } }, { phone: { contains: q.replace(/\s/g, '') } }] } : {}) },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { consents: { where: { grantedAt: { not: null }, withdrawnAt: null }, take: 1 }, _count: { select: { certificates: true } } },
  });
  return (
    <div className="space-y-6">
      <h1 className="h2">Utilizadores</h1>
      <form className="flex gap-2"><input className="field" name="q" defaultValue={q} placeholder="Nome, telemóvel ou e-mail" /><button className="btn-secondary btn-sm">Pesquisar</button></form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead><tr className="border-b border-filete text-left text-ardosia"><th className="py-2">Nome</th><th>Contacto</th><th>Idade</th><th>Estado</th><th>Consent.</th><th>Cert.</th><th>Papel</th><th>Acesso</th></tr></thead>
          <tbody>
            {users.map((u) => {
              const age = ageOn(u.birthDate);
              return (
                <tr key={u.id} className="border-b border-filete">
                  <td className="py-2 font-bold"><Link className="underline decoration-filete underline-offset-4 hover:decoration-malaquite" href={`/admin/utilizadores/${u.id}`}>{u.displayName}</Link></td>
                  <td>{u.phone ?? u.email}</td>
                  <td>{age}{age < 18 && <span className="ml-1 bandeau b-areia">menor</span>}</td>
                  <td>
                    <form action={setUser} className="flex gap-1"><input type="hidden" name="id" value={u.id} />
                      <select name="status" defaultValue={u.status} className="rounded border border-filete px-1 py-1"><option>ACTIVE</option><option>PENDING_CONSENT</option><option>SUSPENDED</option></select>
                      <button className="text-xs font-bold underline">OK</button></form>
                  </td>
                  <td>{age < 18 ? (u.consents.length ? '✓' : '—') : ''}</td>
                  <td>{u._count.certificates}</td>
                  <td>
                    <form action={setUser} className="flex gap-1"><input type="hidden" name="id" value={u.id} />
                      <select name="role" defaultValue={u.role} className="rounded border border-filete px-1 py-1"><option>LEARNER</option><option>TRAINER</option><option>ADMIN</option></select>
                      <button className="text-xs font-bold underline">OK</button></form>
                  </td>
                  <td className="max-w-[260px]">
                    <ActionForm action={resetUserPassword} className="space-y-1"><input type="hidden" name="id" value={u.id} />
                      <Submit className="text-xs font-bold underline">Repor palavra-passe</Submit></ActionForm>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
