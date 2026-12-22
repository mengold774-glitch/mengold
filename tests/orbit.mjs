import assert from 'node:assert/strict';
import { ORBIT_CHOICES, ORBIT_PASSAGES, ORBIT_QUESTIONS } from '../src/modules/orbit/questions.js';

assert.equal(ORBIT_QUESTIONS.length, 106);
assert.deepEqual(
  Object.fromEntries(['reading', 'writing', 'listening'].map(section => [
    section,
    ORBIT_QUESTIONS.filter(question => question.section === section).length,
  ])),
  { reading: 46, writing: 30, listening: 30 },
);
assert.deepEqual(Object.keys(ORBIT_PASSAGES).sort(), ['reading1', 'reading2', 'reading2Lisbon', 'reading3']);
assert.deepEqual(ORBIT_CHOICES.map(choice => choice.id), [
  'random-10',
  'reading-1', 'reading-2', 'reading-3',
  'writing-1', 'writing-2', 'writing-3',
  'listening-free-time', 'listening-assignment', 'listening-missing-class',
  'all',
]);
assert.equal(ORBIT_QUESTIONS.filter(question => question.variant === 'reading-1').length, 15);
assert.equal(ORBIT_QUESTIONS.filter(question => question.variant === 'reading-2').length, 16);
assert.equal(ORBIT_QUESTIONS.filter(question => question.variant === 'reading-3').length, 15);
for (const variant of ['writing-1', 'writing-2', 'writing-3', 'listening-free-time', 'listening-assignment', 'listening-missing-class']) {
  assert.equal(ORBIT_QUESTIONS.filter(question => question.variant === variant).length, 10, variant);
}

const ids = new Set();
for (const question of ORBIT_QUESTIONS) {
  assert.ok(!ids.has(question.id), `duplicate question id: ${question.id}`);
  ids.add(question.id);
  assert.ok(question.ru.q.trim());
  assert.ok(question.kk.q.trim());
  assert.ok(question.ru.o.length >= 2);
  assert.equal(question.kk.o.length, question.ru.o.length);
  assert.ok(Number.isInteger(question.a) && question.a >= 0 && question.a < question.ru.o.length);
  assert.ok(question.why.trim());
  assert.ok(ORBIT_CHOICES.some(choice => choice.variant === question.variant), `missing lobby choice: ${question.variant}`);
  if (question.passage) assert.ok(ORBIT_PASSAGES[question.passage], `missing passage: ${question.passage}`);
}

console.log('orbit: 106 bilingual reading, writing and listening questions with valid answers and passages');
