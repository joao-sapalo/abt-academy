import { route, ok } from '@/lib/api';
import { db } from '@/lib/db';
import { certificateView } from '@/lib/api-views';

export const GET = route(async ({ req, user, locale }) => {
  const certs = await db.certificate.findMany({ where: { userId: user.id }, include: { track: true }, orderBy: { issuedAt: 'desc' } });
  return ok({ certificates: certs.map((c) => certificateView(req, c, locale)) });
});
