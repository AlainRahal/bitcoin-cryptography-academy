import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODULES,
  getModuleById,
  scoreQuiz,
  getCourseProgress
} from '../src/curriculum.js';

test('MODULES contains 8 complete modules matching required schema', () => {
  assert.equal(MODULES.length, 8);
  const expectedIds = ['01', '02', '03', '04', '05', '06', '07', '08'];
  assert.deepEqual(
    MODULES.map((m) => m.id),
    expectedIds
  );

  for (const mod of MODULES) {
    assert.equal(typeof mod.id, 'string');
    assert.equal(typeof mod.title, 'string');
    assert.ok(mod.title.length > 0);
    assert.equal(typeof mod.durationMinutes, 'number');
    assert.ok(mod.durationMinutes > 0);
    assert.equal(typeof mod.summary, 'string');
    assert.ok(Array.isArray(mod.keyConcepts) && mod.keyConcepts.length >= 3);
    assert.equal(typeof mod.labCommand, 'string');
    assert.ok(mod.quiz && typeof mod.quiz.question === 'string');
    assert.ok(Array.isArray(mod.quiz.options) && mod.quiz.options.length === 4);
    assert.ok(
      Number.isInteger(mod.quiz.answerIndex) &&
        mod.quiz.answerIndex >= 0 &&
        mod.quiz.answerIndex < mod.quiz.options.length
    );
    assert.equal(typeof mod.quiz.explanation, 'string');
  }
});

test('scoreQuiz evaluates correct and incorrect answers accurately', () => {
  const mod = getModuleById('01');
  assert.ok(mod);

  const right = scoreQuiz({ moduleId: '01', selectedIndex: mod.quiz.answerIndex });
  assert.equal(right.correct, true);
  assert.equal(right.moduleId, '01');
  assert.equal(right.answerIndex, mod.quiz.answerIndex);
  assert.ok(right.explanation.length > 0);

  const wrongIndex = (mod.quiz.answerIndex + 1) % mod.quiz.options.length;
  const wrong = scoreQuiz({ moduleId: '01', selectedIndex: wrongIndex });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.selectedIndex, wrongIndex);
  assert.equal(wrong.answerIndex, mod.quiz.answerIndex);
});

test('getCourseProgress calculates counts, deduplicates, and ignores unknown IDs', () => {
  const empty = getCourseProgress();
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.totalModules, 8);
  assert.equal(empty.remainingCount, 8);
  assert.equal(empty.percent, 0);

  const partial = getCourseProgress(['01', '01', '03', '99', 'invalid']);
  assert.deepEqual(partial.completedIds, ['01', '03']);
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.remainingCount, 6);
  assert.equal(partial.percent, 25);
  assert.equal(partial.completedMinutes, 75);

  const full = getCourseProgress(['01', '02', '03', '04', '05', '06', '07', '08']);
  assert.equal(full.completedCount, 8);
  assert.equal(full.percent, 100);
  assert.equal(full.completedMinutes, full.totalMinutes);
});

test('getModuleById and scoreQuiz handle unknown module IDs and out-of-range options', () => {
  assert.equal(getModuleById('99'), null);
  assert.equal(getModuleById(''), null);
  assert.equal(getModuleById(null), null);

  assert.throws(() => scoreQuiz({ moduleId: '99', selectedIndex: 0 }), RangeError);
  assert.throws(() => scoreQuiz({ moduleId: '01', selectedIndex: -1 }), RangeError);
  assert.throws(() => scoreQuiz({ moduleId: '01', selectedIndex: 4 }), RangeError);
});
