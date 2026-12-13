import { randomInt } from 'crypto';

export type Q = { id: string; type: 'SINGLE' | 'MULTI' | 'ORDER'; options: string[]; correct: number | number[] | null };
export type Drawn = { qid: string; perm: number[] }; // perm[i] = índice original da opção mostrada na posição i

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function draw(ids: { id: string; n: number }[], count: number): Drawn[] {
  return shuffle(ids)
    .slice(0, count)
    .map(({ id, n }) => {
      let perm = shuffle([...Array(n).keys()]);
      // nas perguntas de ordenação, nunca mostrar já na ordem certa
      if (n > 1 && perm.every((v, i) => v === i)) perm = [...perm.slice(1), perm[0]];
      return { qid: id, perm };
    });
}

/** Resposta do jovem: índices MOSTRADOS (single: número; multi: lista; order: lista na ordem escolhida). */
export function isCorrect(q: Q, d: Drawn, answer: unknown): boolean {
  if (answer == null) return false;
  if (q.type === 'SINGLE') return typeof answer === 'number' && d.perm[answer] === q.correct;
  if (q.type === 'MULTI') {
    if (!Array.isArray(answer)) return false;
    const chosen = new Set(answer.map((i: number) => d.perm[i]));
    const corr = new Set(q.correct as number[]);
    return chosen.size === corr.size && [...corr].every((c) => chosen.has(c));
  }
  if (!Array.isArray(answer) || answer.length !== q.options.length) return false;
  return answer.every((shownIdx: number, pos: number) => d.perm[shownIdx] === pos);
}

export const pct = (ok: number, total: number) => (total ? Math.round((ok / total) * 100) : 0);

/** Correção com índices ORIGINAIS (o cliente converte a ordem mostrada). */
export function gradeOriginal(type: Q['type'], nOptions: number, correct: Q['correct'], answer: unknown): boolean {
  if (answer == null) return false;
  if (type === 'SINGLE') return answer === correct;
  if (type === 'MULTI') {
    if (!Array.isArray(answer)) return false;
    const a = new Set(answer as number[]);
    const c = new Set(correct as number[]);
    return a.size === c.size && [...c].every((x) => a.has(x));
  }
  return Array.isArray(answer) && answer.length === nOptions && answer.every((v, i) => v === i);
}
