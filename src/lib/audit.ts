import { db } from './db';

/** Registo de auditoria das ações sensíveis. */
export async function audit(actorId: string | null, action: string, target?: string, meta?: object) {
  await db.auditLog.create({ data: { actorId, action, target, meta: meta as never } });
}
