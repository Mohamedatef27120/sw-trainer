/* node --test tests/ — the weekly review reports separate parts from saved records, for exactly 7 days, with no overall score. */
const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../js/core/weekly.js');

const r = W.range('2026-12-18');
const data = {
  attempts: [
    { questionId: 'CT-101', timestamp: '2026-12-15T10:00:00Z', assistance: 'independent', assessment: { mode: 'auto-mcq', correct: true }, originalAnswer: 'SECRET-ANSWER-1' },
    { questionId: 'CT-102', timestamp: '2026-12-16T10:00:00Z', assistance: 'hint', assessment: { mode: 'auto-mcq', correct: true } },
    { questionId: 'EL-9741', timestamp: '2026-12-17T10:00:00Z', assistance: 'independent', originalAnswer: 'Dear team, SECRET-ANSWER-2', assessment: { mode: 'pending' } },
    { questionId: 'CT-103', timestamp: '2026-12-01T10:00:00Z', assistance: 'independent', assessment: { mode: 'auto-mcq', correct: true } },
    { questionId: 'Q001', timestamp: '2026-12-16T10:00:00Z', historical: true, assistance: 'independent' }
  ],
  exams: [{ id: 'E1', mode: 'ctfl', modeLabel: 'ISTQB CTFL Mock', finalized: true, independent: true, repeats: [], scorePct: 82.5, finishedAt: '2026-12-17T11:00:00Z' },
          { id: 'E0', mode: 'sql', finalized: true, independent: true, repeats: [], scorePct: 90, finishedAt: '2026-12-02T11:00:00Z' }],
  testCases: [{ id: 'TC-1', status: 'Blocked', history: [{ type: 'execution', date: '2026-12-16', note: 'Pass — ok' }, { type: 'execution', date: '2026-12-10', note: 'Fail — x' }] }],
  bugs: [{ id: 'BUG-1', createdAt: '2026-12-16T09:00:00Z' }],
  sqlRuns: [{ date: '2026-12-14', actual: '3 rows' }, { date: '2026-12-11', actual: '1 row' }],
  apiLogs: [{ date: '2026-12-18', result: 'Fail' }],
  reviews: [{ status: 'Done', completedAt: '2026-12-16' }, { status: 'Done (needs practice)', completedAt: '2026-12-17' }, { status: 'Pending', due: '2026-12-15' }],
  weaknesses: [{ id: 'W1', status: 'Open', priority: 'High' }, { id: 'W2', status: 'Mastered', priority: 'High' }],
  studySessions: [{ date: '2026-12-15', netMs: 90 * 60000 }, { date: '2026-12-16', netMs: 30 * 60000 }, { date: '2026-12-01', netMs: 60 * 60000 }],
  blockStatus: [{ id: 'D004-B01', status: 'Completed', date: '2026-12-15' }, { id: 'D004-B02', status: 'Blocked', date: '2026-12-15' }],
  kv: { 'lab:LAB-004': { status: 'Completed', date: '2026-12-15' }, 'ext:EXT-01': { status: 'In Progress', date: '2026-12-15' },
        'speak:1': { date: '2026-12-16' }, 'qissue:1': { status: 'open' } },
  subjectOf: { 'CT-101': 'ctfl', 'CT-102': 'ctfl', 'CT-103': 'ctfl', 'EL-9741': 'english' },
  typeOf: { 'CT-101': 'mcq', 'CT-102': 'mcq', 'CT-103': 'mcq', 'EL-9741': 'written' },
  blocksPlanned: ['D004-B01', 'D004-B02', 'D005-B01']
};

test('the range is exactly the 7 days ending on the chosen day', () => {
  assert.deepEqual(r, { from: '2026-12-12', to: '2026-12-18' });
});

test('each part counts only its own records inside the 7 days', () => {
  const s = W.summarize(data, r);
  assert.deepEqual(s.time, { minutes: 120, days: 2 });
  assert.equal(s.theory.answered, 3, 'historical and out-of-range attempts are left out');
  assert.equal(s.theory.independent, 2); assert.equal(s.theory.assisted, 1); assert.equal(s.theory.passedIndependent, 1);
  assert.deepEqual(s.theory.exams.map(e => e.id), ['E1']);
  assert.equal(s.theory.reviewsPassed, 1); assert.equal(s.theory.reviewsNeedPractice, 1);
  assert.deepEqual(s.practice, { executions: 1, bugs: 1, labs: 1, external: 0, sqlRuns: 1, apiLogs: 1 });
  assert.deepEqual(s.communication, { writingAnswered: 1, writingWithFeedback: 0, speakingDrills: 1 });
  assert.deepEqual(s.coverage, { blocksCompleted: 1, plannedThisWeek: 3, plannedDone: 1 });
  assert.deepEqual(s.blockers, { overdueReviews: 1, highWeaknesses: 1, blockedTests: 1, blockedBlocks: 1, ungraded: 1, openQuestionReports: 1 });
});

test('the Markdown has the parts and numbers, no answers and no overall score', () => {
  const md = W.markdown(W.summarize(data, r));
  ['wkTheory', 'wkPractice', 'wkCommunication', 'wkCoverage', 'wkBlockers'].forEach(k => assert.ok(md.includes('## ' + k), k));
  assert.ok(!/SECRET-ANSWER/.test(md), 'answers never leave the app in the review');
  assert.equal((md.match(/%/g) || []).length, 1, 'the only percentage is the exam score');
});
