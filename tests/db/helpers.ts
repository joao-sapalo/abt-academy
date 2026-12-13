import { db } from '../../src/lib/db';

/** Esvazia todas as tabelas da base de teste (menos o histórico das migrações). */
export async function resetDb() {
  const name = new URL(process.env.DATABASE_URL ?? '').pathname.slice(1);
  if (!name.endsWith('_test')) throw new Error(`resetDb recusado: "${name}" não é uma base de teste`);
  const rows = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (rows.length) await db.$executeRawUnsafe(`TRUNCATE ${rows.map((r) => `"${r.tablename}"`).join(', ')} RESTART IDENTITY CASCADE`);
}

/** Data de nascimento para uma idade exata (em anos) numa data de referência. */
export function birthFor(age: number, at = new Date()) {
  const d = new Date(at);
  d.setFullYear(d.getFullYear() - age);
  return d.toISOString().slice(0, 10);
}

export { db };
