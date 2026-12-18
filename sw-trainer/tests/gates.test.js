/* node --test tests/ — mastery gates are checklists over saved records (ASSESSMENT.md); nothing is estimated. */
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../js/core/gates.js');

const labTasks = []; for (let w = 1; w <= 20; w++) for (let i = 1; i <= 5; i++) labTasks.push({ id: 'LAB-' + String((w - 1) * 5 + i).padStart(3, '0'), week: w });
function mock(id, day, opts) {
  return Object.assign({ id, mode: 'ctfl', finalized: true, independent: true, fullLength: true, repeats: [], durationMin: 60,
    scorePct: 95, finishedAt: day + 'T10:00:00.000Z', questionIds: ['q1', 'q2'], answers: { q1: { option: 'A' }, q2: { option: 'B' } } }, opts || {});
}
const base = () => ({ exams: [], weaknesses: [], reviews: [], testCases: [], bugs: [], sqlRuns: [], apiLogs: [], labTasks, kv: {}, correctOf: { q1: 'A', q2: 'C' } });
const gate = (res, domain) => res.filter(r => r.domain === domain)[0];

test('there is one rule per gate in the content, in the same order', () => {
  assert.deepEqual(G.DEFS.map(g => g.domain), ['CTFL', 'Manual/design and reports', 'API and SQL', 'Technical foundations',
    'Programming and OOP', 'Automation', 'GenAI and extensions', 'Capstone and interview']);
  const res = G.evaluate(base());
  assert.equal(res.length, 8);
  assert.ok(res.every(r => !r.passed && r.checks.length && r.checks.every(c => typeof c.ok === 'boolean')), 'nothing passes on empty records');
});

test('CTFL needs two counting days AND every missed question corrected by a passed review', () => {
  const d = base();
  d.exams = [mock('E1', '2026-12-10'), mock('E2', '2026-12-12')];
  let r = gate(G.evaluate(d), 'CTFL');
  assert.equal(r.checks[0].ok, true, 'two counting days');
  assert.equal(r.passed, false, 'q2 was missed in both and nothing was corrected');
  assert.match(r.checks[1].detail, /q2/);
  d.weaknesses = [{ id: 'W1', questionIds: ['q2'] }];
  d.reviews = [{ id: 'R1', weaknessIds: ['W1'], status: 'Done (needs practice)', completedAt: '2026-12-13' }];
  assert.equal(gate(G.evaluate(d), 'CTFL').passed, false, 'a failed review does not correct a concept');
  d.reviews.push({ id: 'R2', weaknessIds: ['W1'], status: 'Done', completedAt: '2026-12-11' });
  assert.equal(gate(G.evaluate(d), 'CTFL').passed, false, 'a review passed before the second mock does not cover it');
  d.reviews.push({ id: 'R3', weaknessIds: ['W1'], status: 'Done', completedAt: '2026-12-13' });
  assert.equal(gate(G.evaluate(d), 'CTFL').passed, true);
});

test('official samples count only with the learner statement about missed questions', () => {
  const d = base();
  const off = (id, set, day, reviewed) => ({ id, mode: 'ctfl-official', officialSet: set, selfReported: true, independent: true, finalized: true,
    score: 37, max: 40, scorePct: 92.5, minutesUsed: 60, limitMin: 75, withinTime: true, fullLength: true, finishedAt: day + 'T12:00:00.000Z', missesReviewed: reviewed });
  d.exams = [off('O1', 'A', '2026-12-10', true), off('O2', 'B', '2026-12-12', false)];
  assert.equal(gate(G.evaluate(d), 'CTFL').passed, false);
  d.exams[1].missesReviewed = true;
  assert.equal(gate(G.evaluate(d), 'CTFL').passed, true);
});

test('interview gates need an independent, unseen result at the target plus real practice', () => {
  const d = base();
  const ex = (mode, pct, o) => Object.assign({ id: mode + pct, mode, finalized: true, independent: true, repeats: [], scorePct: pct, finishedAt: '2026-12-15T10:00:00Z' }, o || {});
  d.exams = [ex('java', 90, { repeats: ['JV-3601'] }), ex('java', 80), ex('java', 95, { independent: false })];
  d.kv['lab:LAB-040'] = { status: 'Completed' };
  let r = gate(G.evaluate(d), 'Programming and OOP');
  assert.equal(r.passed, false, 'repeated, low or assisted results do not count');
  assert.equal(r.checks[0].have, 90, 'best independent score is shown');
  d.exams.push(ex('java', 85));
  r = gate(G.evaluate(d), 'Programming and OOP');
  assert.equal(r.passed, true);
  delete d.kv['lab:LAB-040'];
  assert.equal(gate(G.evaluate(d), 'Programming and OOP').passed, false, 'a lab from weeks 8-11 is required');
});

test('manual gate needs an executed test case with evidence and a complete bug report', () => {
  const d = base();
  d.exams = [{ id: 'M', mode: 'manual', finalized: true, independent: true, repeats: [], scorePct: 92, finishedAt: '2026-12-15T10:00:00Z' }];
  d.kv['lab:LAB-003'] = { status: 'Completed' };
  d.testCases = [{ id: 'TC-1', status: 'Pass', evidence: [], evidenceNote: '' }, { id: 'TC-2', status: 'Fail', evidenceNote: 'screenshot 1', fieldsOrigin: 'imported' }];
  d.bugs = [{ id: 'BUG-1', kind: 'hypothetical', summary: 'x' }];
  const opts = { validateBug: () => [] };
  let r = gate(G.evaluate(d, opts), 'Manual/design and reports');
  assert.equal(r.passed, false);
  d.testCases.push({ id: 'TC-3', status: 'Fail', evidenceNote: 'screenshot 2' });
  d.bugs.push({ id: 'BUG-2', kind: 'hypothetical', summary: 'y', steps: '1.', expected: 'e', actual: 'a', environment: 'Chrome' });
  assert.equal(gate(G.evaluate(d, opts), 'Manual/design and reports').passed, true);
});

test('missed questions: unanswered counts as missed', () => {
  assert.deepEqual(G.missedIds({ questionIds: ['q1', 'q2', 'q3'], answers: { q1: { option: 'A' } } }, { q1: 'A', q2: 'B', q3: 'C' }), ['q2', 'q3']);
});
