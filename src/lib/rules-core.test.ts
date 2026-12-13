import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RULES, moduleDone, summarize, type ModuleProgress } from './rules-core';

const mod = (over: Partial<ModuleProgress> = {}): ModuleProgress => ({
  moduleId: 'm', order: 1, seqTotal: 4, seqDone: 0, exTotal: 3, exDone: 3,
  quizBest: 90, essential: true, complete: true, done: true, ...over,
});
const eight = (over: Partial<ModuleProgress> = {}) => Array.from({ length: 8 }, (_, i) => mod({ moduleId: `m${i}`, order: i + 1, ...over }));
const graded = (total: number) => ({ status: 'GRADED', total });

test('módulo realizado: exercícios, quiz ≥ 60 e desafio submetido', () => {
  const base = { exTotal: 3, exDone: 3, quizBest: RULES.quizPass, hasChallenge: true, essential: true };
  assert.equal(moduleDone(base), true);
  assert.equal(moduleDone({ ...base, exDone: 2 }), false, 'falta um exercício');
  assert.equal(moduleDone({ ...base, quizBest: RULES.quizPass - 1 }), false, 'quiz abaixo de 60');
  assert.equal(moduleDone({ ...base, quizBest: null }), false, 'quiz por fazer');
  assert.equal(moduleDone({ ...base, essential: false }), false, 'desafio por submeter');
  assert.equal(moduleDone({ ...base, hasChallenge: false, essential: false }), true, 'módulo sem desafio');
});

test('ver os vídeos não conta para o módulo realizado', () => {
  assert.equal(moduleDone({ exTotal: 3, exDone: 0, quizBest: null, hasChallenge: true, essential: false }), false);
});

test('Conclusão: todos os módulos realizados e todos publicados', () => {
  assert.equal(summarize(eight(), true, null).conclusao, true);
  const mods = eight();
  mods[3] = mod({ done: false });
  assert.equal(summarize(mods, true, null).conclusao, false);
  assert.equal(summarize(eight(), false, null).conclusao, false, 'abertura progressiva: módulos por publicar');
  assert.equal(summarize([], true, null).conclusao, false, 'percurso sem módulos');
});

test('Competência: média dos quizzes ≥ 80, desafios completos, projeto avaliado ≥ 70', () => {
  assert.equal(summarize(eight({ quizBest: 80 }), true, graded(70)).competencia, true);
  assert.equal(summarize(eight({ quizBest: 79 }), true, graded(100)).competencia, false, 'média 79');
  assert.equal(summarize(eight(), true, graded(69)).competencia, false, 'projeto 69');
  assert.equal(summarize(eight(), true, { status: 'SUBMITTED', total: 95 }).competencia, false, 'projeto por avaliar');
  assert.equal(summarize(eight(), true, null).competencia, false, 'sem projeto');
  const mods = eight();
  mods[0] = mod({ complete: false });
  assert.equal(summarize(mods, true, graded(90)).competencia, false, 'um desafio só no nível essencial');
  assert.equal(summarize(eight(), false, graded(90)).competencia, false, 'módulos por publicar');
});

test('média dos quizzes conta 0 para os quizzes por fazer', () => {
  const mods = eight({ quizBest: 100 });
  mods[7] = mod({ quizBest: null, done: false });
  const s = summarize(mods, true, null);
  assert.equal(s.quizAvg, Math.round(700 / 8));
  assert.equal(s.doneCount, 7);
  assert.equal(s.percent, 88);
});
