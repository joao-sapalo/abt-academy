import type { T } from './i18n';
export const quizLabels = (t: T) => ({
  selectAll: t('quiz.selectAll'), order: t('quiz.order'), reset: t('quiz.reset'), correct: t('quiz.correct'), wrong: t('quiz.wrong'),
  questionOf: t('quiz.questionOf'), next: t('module.next'), finish: t('quiz.finish'), saved: t('quiz.saved'), score: t('quiz.score'),
  pass: t('quiz.pass', { min: 60 }), fail: t('quiz.fail'), retry: t('quiz.retry'),
  check: t('exercise.check'), celebrateQuiz: t('celebrate.quiz'), celebrateExercise: t('celebrate.exercise'), result: t('exercise.result'), again: t('exercise.again'), last: t('quiz.best', { score: '' }).replace(/\s*%?$/, ''),
});
