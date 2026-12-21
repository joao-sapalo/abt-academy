import { NextResponse } from 'next/server';
import { exportUserData } from '@/lib/student';
import { currentUser } from '@/lib/auth';

// Exportação dos dados pessoais do utilizador (direito de acesso)
export async function GET() {
  const u = await currentUser();
  if (!u) return new NextResponse('Não autenticado', { status: 401 });
  const data = await exportUserData(u.id);
  return new NextResponse(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="abt-academy-os-meus-dados.json"' } });
}
