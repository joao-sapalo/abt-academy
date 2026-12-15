import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';

// Exportação agregada (sem contactos) para relatórios de impacto
export async function GET() {
  const u = await currentUser();
  if (!u || u.role !== 'ADMIN' || u.status !== 'ACTIVE') return new Response('Proibido', { status: 403 });
  const users = await db.user.findMany({
    where: { role: 'LEARNER', deletedAt: null },
    select: { id: true, createdAt: true, province: true, birthDate: true, lastSeenAt: true, certificates: { select: { level: true, revokedAt: true } }, finalProjects: { select: { orientation: true, status: true, total: true } }, _count: { select: { challenges: true, quizAttempts: true } } },
  });
  const year = new Date().getFullYear();
  const rows = [['id_anonimo', 'inscricao', 'provincia', 'faixa_etaria', 'ultimo_acesso', 'quizzes', 'desafios', 'conclusao', 'competencia', 'excelencia', 'orientacao_projeto', 'nota_projeto']];
  users.forEach((x, i) => {
    const age = year - x.birthDate.getFullYear();
    const c = (l: string) => (x.certificates.some((k) => k.level === l && !k.revokedAt) ? 1 : 0);
    rows.push([`J${i + 1}`, x.createdAt.toISOString().slice(0, 10), x.province ?? '', age < 18 ? '13-17' : age < 25 ? '18-24' : age < 35 ? '25-34' : '35+', x.lastSeenAt?.toISOString().slice(0, 10) ?? '', String(x._count.quizAttempts), String(x._count.challenges), String(c('CONCLUSAO')), String(c('COMPETENCIA')), String(c('EXCELENCIA')), x.finalProjects[0]?.orientation ?? '', String(x.finalProjects[0]?.total ?? '')]);
  });
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`).join(';')).join('\n');
  return new Response('﻿' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="abt-academy-indicadores.csv"' } });
}
