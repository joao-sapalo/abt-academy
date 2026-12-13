// Regras de negócio puras (sem base de dados), partilhadas por rules.ts e pelos testes.
// Arquitetura pedagógica v2, dezembro de 2026.

export const RULES = {
  quizPass: 60, // módulo realizado
  quizDraw: 6, // perguntas sorteadas por tentativa
  competenceQuizAvg: 80,
  competenceProject: 70,
  excellenceProject: 90,
  placementEnabled: false, // decisão de 11/12/2026: tronco comum obrigatório para todos
  placementPass: 80,
  placementDraw: 12,
  placementRetryDays: 7,
  sampleRate: 0.05, // amostra de desafios para controlo humano
};

export type ModuleProgress = {
  moduleId: string;
  order: number;
  seqTotal: number;
  seqDone: number;
  exTotal: number;
  exDone: number;
  quizBest: number | null;
  essential: boolean;
  complete: boolean;
  done: boolean; // realizado (nível essencial)
};

export type ProjectState = { status: string; total: number | null } | null;

/** Módulo realizado: todos os exercícios feitos, melhor quiz ≥ quizPass e desafio submetido (se existir). Ver o vídeo não conta. */
export function moduleDone(m: { exTotal: number; exDone: number; quizBest: number | null; hasChallenge: boolean; essential: boolean }) {
  return m.exDone === m.exTotal && (m.quizBest ?? 0) >= RULES.quizPass && (m.essential || !m.hasChallenge);
}

/** Resumo do percurso e elegibilidade automática para Conclusão e Competência. */
export function summarize<P extends ProjectState>(mods: ModuleProgress[], allOpen: boolean, project: P) {
  const doneCount = mods.filter((m) => m.done).length;
  const quizAvg = mods.length ? Math.round(mods.reduce((a, m) => a + (m.quizBest ?? 0), 0) / mods.length) : 0;
  const allComplete = mods.every((m) => m.complete);
  const conclusao = allOpen && mods.length > 0 && doneCount === mods.length;
  return {
    modules: mods,
    doneCount,
    total: mods.length,
    percent: mods.length ? Math.round((doneCount / mods.length) * 100) : 0,
    quizAvg,
    allComplete,
    project,
    allOpen,
    conclusao,
    competencia:
      conclusao &&
      quizAvg >= RULES.competenceQuizAvg &&
      allComplete &&
      project?.status === 'GRADED' &&
      (project.total ?? 0) >= RULES.competenceProject,
  };
}
