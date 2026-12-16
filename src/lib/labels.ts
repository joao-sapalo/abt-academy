import type { T } from './i18n';
export const quizLabels = (t: T) => ({
  selectAll: t('quiz.selectAll'), order: t('quiz.order'), reset: t('quiz.reset'), correct: t('quiz.correct'), wrong: t('quiz.wrong'),
  questionOf: t('quiz.questionOf'), next: t('module.next'), finish: t('quiz.finish'), saved: t('quiz.saved'), score: t('quiz.score'),
  pass: t('quiz.pass', { min: 60 }), fail: t('quiz.fail'), retry: t('quiz.retry'),
  check: t('exercise.check'), celebrateQuiz: t('celebrate.quiz'), celebrateExercise: t('celebrate.exercise'), result: t('exercise.result'), again: t('exercise.again'), last: t('quiz.best', { score: '' }).replace(/\s*%?$/, ''),
});

export const playerLabels = (t: T) => ({
  play: t('player.play'), pause: t('player.pause'), resume: t('player.resume'), back10: t('player.back10'), fwd10: t('player.fwd10'),
  mute: t('player.mute'), unmute: t('player.unmute'), speed: t('player.speed'), fullscreen: t('player.fullscreen'), exitFullscreen: t('player.exitFullscreen'),
  seek: t('player.seek'), resumedAt: t('player.resumedAt'), restart: t('player.restart'), replay: t('player.replay'), done: t('player.done'),
  loading: t('player.loading'), error: t('player.error'), retry: t('player.retry'),
});
export type PlayerLabels = ReturnType<typeof playerLabels>;
