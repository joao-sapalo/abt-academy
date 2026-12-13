import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { certificatePdf } from '@/lib/certificate-pdf';

// O titular, os formadores e a administração descarregam o PDF; o público verifica em /v/[code].
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const u = await currentUser();
  const cert = await db.certificate.findUnique({ where: { code }, include: { track: true } });
  if (!cert || !u || (cert.userId !== u.id && u.role === 'LEARNER')) return new NextResponse('Não encontrado', { status: 404 });
  const bytes = await certificatePdf(cert);
  return new NextResponse(Buffer.from(bytes), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="ABT-Academy-${cert.code}.pdf"`, 'Cache-Control': 'private, no-store' },
  });
}
