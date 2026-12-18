// Lembretes a quem parou de estudar (3, 7 e 14 dias). Corre uma vez por dia (cron), por exemplo às 10:00:
//   0 10 * * * cd $HOME/abt-academy && npm run reminders:send >> $HOME/backups/abt-lembretes.log 2>&1
// Opções: --simular (mostra o que enviaria, sem enviar nem registar), --limite N (por defeito 500)
// e --hoje AAAA-MM-DD (fingir outra data, para testar).
import { parseArgs } from 'node:util';
import { runReminders } from '../src/lib/reminders';
import { db } from '../src/lib/db';

const { values } = parseArgs({ options: { simular: { type: 'boolean', default: false }, limite: { type: 'string', default: '500' }, hoje: { type: 'string' } } });

(async () => {
  const now = values.hoje ? new Date(`${values.hoje}T10:00:00Z`) : new Date();
  if (Number.isNaN(now.getTime())) throw new Error('--hoje inválido (AAAA-MM-DD)');
  const { stats, plans } = await runReminders({ now, dryRun: values.simular, limit: Number(values.limite) || 500 });
  const when = now.toISOString().slice(0, 16).replace('T', ' ');
  for (const p of plans) console.log(`${values.simular ? '[simulação] ' : ''}${p.name} · ${p.stage} dias · ${p.channels.join('+') || 'sem canal'} · ${p.text} ${p.url}`);
  console.log(`${when} · verificados ${stats.checked} · ${values.simular ? 'a enviar' : 'enviados'} ${stats.sent} (push ${stats.push}, SMS ${stats.sms}, e-mail ${stats.email}) · ignorados ${stats.skipped}`);
  await db.$disconnect();
})().catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
