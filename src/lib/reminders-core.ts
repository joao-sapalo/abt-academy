// Regras dos lembretes (puras, testadas): quando lembrar quem parou de estudar.

export const REMINDER_STAGES = [3, 7, 14] as const; // dias sem estudar
export const REMINDER_MAX_DAYS = 30; // depois disto, não insistir

/** Etapa a enviar hoje (a mais alta já atingida), ou null. */
export function dueStage(daysInactive: number): number | null {
  if (daysInactive > REMINDER_MAX_DAYS) return null;
  let s: number | null = null;
  for (const st of REMINDER_STAGES) if (daysInactive >= st) s = st;
  return s;
}

export const daysBetween = (from: Date, to: Date) => Math.floor((to.getTime() - from.getTime()) / 864e5);

/** Início do dia (UTC): identifica a pausa, para não repetir a mesma etapa. */
export const dayStart = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
