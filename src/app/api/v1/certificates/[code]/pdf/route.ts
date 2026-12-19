import { route, notFound } from '@/lib/api';
import { db } from '@/lib/db';
import { certificatePdf } from '@/lib/certificate-pdf';
import { getT } from '@/lib/i18n';

/** PDF do certificado do próprio jovem. */
export const GET = route<{ code: string }>(async ({ user, locale }, { code }) => {
  const cert = await db.certificate.findUnique({ where: { code }, include: { track: true } });
  if (!cert || cert.userId !== user.id) return notFound();
  const bytes = await certificatePdf(cert, locale, await getT(locale));
  return new Response(Buffer.from(bytes), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="ABT-Academy-${cert.code}.pdf"`, 'Cache-Control': 'private, no-store' },
  });
});
