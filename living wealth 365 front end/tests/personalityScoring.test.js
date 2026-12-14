import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FAST_QUESTIONS,
  DEEP_QUESTIONS,
  ARCHETYPES,
} from '../src/data/personalityAssessment.js';
import {
  scorePersonality,
  buildPersonalityReport,
  compareAssessments,
} from '../src/utils/personalityScoring.js';

test('FAST_QUESTIONS has 10 balanced items and DEEP_QUESTIONS has 50 balanced items', () => {
  assert.equal(FAST_QUESTIONS.length, 10);
  assert.equal(DEEP_QUESTIONS.length, 50);

  for (const trait of ['O', 'C', 'E', 'A', 'N']) {
    assert.equal(FAST_QUESTIONS.filter((q) => q.trait === trait).length, 2);
    assert.equal(DEEP_QUESTIONS.filter((q) => q.trait === trait).length, 10);
  }
});

test('scorePersonality applies reverse scoring accurately on Fast Screen', () => {
  // High C, Low N -> CALM_ARCHITECT
  const answers = {};
  for (const q of FAST_QUESTIONS) {
    if (q.trait === 'C') answers[q.id] = q.reverse ? 1 : 5;
    else if (q.trait === 'N') answers[q.id] = q.reverse ? 5 : 1;
    else answers[q.id] = 3;
  }

  const report = scorePersonality('FAST', answers);
  assert.equal(report.scores.C, 100);
  assert.equal(report.scores.N, 0);
  assert.equal(report.scores.O, 50);
  assert.equal(report.archetypeKey, 'CALM_ARCHITECT');
  assert.ok(report.citations.length >= 2);
  assert.equal(report.radarData.length, 5);
});

test('scorePersonality scores 50-item Deep Assessment deterministically with verified citations', () => {
  const answers = {};
  for (const q of DEEP_QUESTIONS) {
    if (q.trait === 'O' || q.trait === 'E') answers[q.id] = q.reverse ? 1 : 5;
    else answers[q.id] = 3;
  }

  const report = scorePersonality('DEEP', answers);
  assert.equal(report.mode, 'DEEP');
  assert.equal(report.scores.O, 100);
  assert.equal(report.scores.E, 100);
  assert.equal(report.archetypeKey, 'VISIONARY_CATALYST');
  assert.ok(ARCHETYPES[report.archetypeKey]);
  assert.ok(report.citations.some((c) => c.id === 'ipip1999'));
});

test('buildPersonalityReport and compareAssessments reconstruct saved DB records cleanly', () => {
  const saved = buildPersonalityReport({
    id: 'test-1',
    mode: 'DEEP',
    archetypeKey: 'STEADY_STEWARD',
    scores: { O: 55, C: 80, E: 40, A: 65, N: 72 },
  });
  assert.equal(saved.archetype.thaiTitle, ARCHETYPES.STEADY_STEWARD.thaiTitle);

  const diffs = compareAssessments(
    { O: 60, C: 80, E: 50, A: 70, N: 45 },
    { O: 55, C: 70, E: 50, A: 65, N: 60 }
  );
  assert.equal(diffs.find((d) => d.key === 'C').delta, 10);
  assert.equal(diffs.find((d) => d.key === 'N').delta, -15);
});
