/* node --test tests/ — job readiness counts evidence only, never invents it, and never edits records. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const R = require('../js/core/readiness.js');
const rules = require('../js/core/rules.js');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'content.js'), 'utf8'), sandbox);
const content = JSON.parse(JSON.stringify(sandbox.window.BI_CONTENT));
const base = () => ({
  questions: content.questions.map(q => ({ id: q.id, subject: q.subject })),
  labTasks: content.labTasks.map(l => ({ id: l.id, week: l.week })),
  practiceTasks: content.practice.tasks.map(t => ({ id: t.id, subject: t.subject })),
  attempts: [], exams: [], testCases: [], bugs: [], sqlRuns: [], apiLogs: [], kv: {}
});
const row = (res, id) => res.rows.find(r => r.id === id);
const att = (qid, o) => Object.assign({ questionId: qid, historical: false, assistance: 'independent', assessment: { mode: 'auto-mcq', correct: true } }, o);

test('empty records show no evidence anywhere', () => {
  const res = R.compute(base(), { validateBug: rules.validateBug });
  res.rows.forEach(r => {
    if (r.id === 'english') assert.equal(r.status, 'unmeasured');
    else assert.equal(r.status, 'none', r.id);
    assert.equal(r.practiceTotal, 0, r.id);
    assert.equal(r.answers.passed, 0, r.id);
  });
});

test('every skill points at questions, labs and tasks that exist', () => {
  const qids = new Set(content.questions.map(q => q.id));
  const labs = new Set(content.labTasks.map(l => l.id));
  const tasks = new Set(content.practice.tasks.map(t => t.id));
  const res = R.compute(base(), {});
  R.SKILLS.forEach(s => {
    (s.answers && s.answers.ids || []).forEach(id => assert.ok(qids.has(id), s.id + ' → ' + id));
    (s.practice || []).forEach(p => {
      (p.kind === 'ext' ? p.ids : []).forEach(id => assert.ok(tasks.has(id), s.id + ' → ' + id));
      (p.kind === 'labs' ? (p.ids || []) : []).forEach(id => assert.ok(labs.has(id), s.id + ' → ' + id));
    });
    if (!s.unmeasured) assert.ok(row(res, s.id).answers.pool > 0, s.id + ' has questions to answer');
  });
});

test('only current, independent, passing answers count — once per question', () => {
  const d = base();
  d.attempts = [
    att('SQL-101'), att('SQL-101'),                                                   // same question twice → counted once
    att('SQL-102', { historical: true }),                                             // imported history → not counted
    att('SQL-201', { assistance: 'hint' }),                                           // hint → not counted
    att('SQL-301', { assistance: 'after-correction' }),                               // after the model answer → not counted
    att('SQL-701', { assessment: { mode: 'auto-mcq', correct: false } }),             // wrong → not counted
    att('SQL-801', { assessment: { mode: 'scored', score: 7, max: 10 } }),            // 70% → below the line
    att('SQL-802', { assessment: { mode: 'scored', score: 8, max: 10 } }),            // 80% → counted
    att('SQL-901', { assessment: { mode: 'pending', score: null, max: null } })       // ungraded → not counted
  ];
  const res = R.compute(d, {});
  assert.deepEqual(row(res, 'sql').answers.ids.sort(), ['SQL-101', 'SQL-802']);
  assert.equal(row(res, 'sql').status, 'answersOnly');
  assert.equal(res.historicalAttempts, 1);
  assert.equal(res.assistedAttempts, 2);
});

test('practical evidence must be real: evidence, observed bugs, real output', () => {
  const d = base();
  d.testCases = [
    { id: 'TC-1', status: 'Pass', evidence: [{ name: 'shot.png' }] },
    { id: 'TC-2', status: 'Fail', evidenceNote: 'log line 12' },
    { id: 'TC-3', status: 'Pass' },                                                    // no evidence → not executed evidence
    { id: 'TC-4', status: 'Not Run' },
    { id: 'TC-5', status: 'Pass', evidence: [{}], fieldsOrigin: 'coach-reviewed (imported from log, not an independent learner attempt)' }
  ];
  const goodBug = { id: 'BUG-001', kind: 'observed', summary: 'Cart total wrong after coupon', steps: '1. add item 2. apply coupon', expected: '180', actual: '200',
    environment: 'Chrome 131, ShopLab local', severity: 'High', priority: 'High', requirementId: 'REQ-C04', evidence: [{ name: 'a.png' }], reproducibility: 'Always' };
  d.bugs = [goodBug, { kind: 'hypothetical', summary: 'maybe' }];
  d.sqlRuns = [{ actual: '3 rows', env: 'SQLite (START_SQL.bat)' }, { actual: '', env: 'SQLite (START_SQL.bat)' }, { actual: 'x', env: 'Not run (design only)' }];
  d.apiLogs = [{ result: 'Pass' }, { result: 'Not Run' }];
  d.kv = { 'ext:EXT-39': { status: 'Completed' }, 'ext:EXT-40': { status: 'In Progress' }, 'lab:LAB-001': { status: 'Completed' } };
  const res = R.compute(d, { validateBug: rules.validateBug });
  const tc = row(res, 'testcases');
  assert.equal(tc.practice.find(p => p.kind === 'tcExecuted').count, 2);
  assert.equal(tc.practice.find(p => p.kind === 'tcDesigned').count, 4, 'imported cases are not counted as designed');
  assert.equal(tc.info.tcImported, 1);
  assert.equal(tc.practice.find(p => p.kind === 'labs').count, 1);
  const bugs = row(res, 'defects');
  assert.equal(bugs.info.bugsHypothetical, 1);
  assert.equal(bugs.practice.find(p => p.kind === 'bugsObserved').count, 1, 'the complete observed report counts');
  assert.equal(bugs.status, 'practiceOnly');
  assert.equal(row(res, 'sql').practiceTotal, 1);
  assert.equal(row(res, 'api').practice.find(p => p.kind === 'apiLogs').count, 1);
  assert.equal(row(res, 'tracker').practiceTotal, 1, 'EXT-39 completed; In Progress does not count');
  assert.equal(row(res, 'mobile').practiceTotal, 0);
  assert.equal(row(res, 'tracker').status, 'practiceOnly');
});

test('an incomplete observed bug report is not counted', () => {
  const d = base();
  d.bugs = [{ kind: 'observed', summary: 'Broken' }];
  const res = R.compute(d, { validateBug: rules.validateBug });
  assert.ok(rules.validateBug(d.bugs[0]).length > 0, 'the rule itself rejects it');
  assert.equal(row(res, 'defects').practice.find(p => p.kind === 'bugsObserved').count, 0);
});

test('CTFL gate needs two full-length independent mocks >= 90% on different days', () => {
  const ex = (day, pct, o) => Object.assign({ finalized: true, mode: 'ctfl', independent: true, fullLength: true, scorePct: pct, finishedAt: day + 'T10:00:00Z' }, o);
  assert.equal(R.ctflGatePassed([ex('2026-12-01', 92), ex('2026-12-01', 95)]), false, 'same day');
  assert.equal(R.ctflGatePassed([ex('2026-12-01', 92), ex('2026-12-03', 89)]), false, 'one below 90');
  assert.equal(R.ctflGatePassed([ex('2026-12-01', 92), ex('2026-12-03', 95, { independent: false })]), false, 'assisted');
  assert.equal(R.ctflGatePassed([ex('2026-12-01', 92), ex('2026-12-03', 95)]), true);
  const withMiss = o => ex(o.day, 95, { questionIds: ['q1'], answers: { q1: { option: 'B' } } });
  assert.equal(R.ctflGatePassed({ exams: [withMiss({ day: '2026-12-01' }), withMiss({ day: '2026-12-03' })], correctOf: { q1: 'A' } }), false,
    'a missed question that was never corrected blocks the gate (ASSESSMENT.md)');
  const d = base(); d.exams = [ex('2026-12-01', 92), ex('2026-12-03', 95)];
  const res = R.compute(d, {});
  assert.equal(row(res, 'process').info.ctflGate, true);
  assert.equal(row(res, 'process').practice[0].count, 2);
});

test('compute never changes its input', () => {
  const d = base();
  d.attempts = [att('SQL-101')];
  d.bugs = [{ kind: 'observed', summary: 'x' }];
  d.kv = { 'ext:EXT-39': { status: 'Completed' } };
  const before = JSON.stringify(d);
  R.compute(d, { validateBug: rules.validateBug });
  assert.equal(JSON.stringify(d), before);
});

test('market counts match the dated sample in the report', () => {
  const csv = fs.readFileSync(path.join(__dirname, '..', '..', 'reports', 'egypt_qa_listings_2026-12.csv'), 'utf8');
  const recent = csv.trim().split('\n').slice(1).filter(l => /^L(0[1-9]|1\d|2[0-5]),/.test(l));
  assert.equal(recent.length, R.SAMPLE.listings);
  const sel = R.SKILLS.find(s => s.id === 'selenium');
  assert.equal(recent.filter(l => /selenium/i.test(l)).length, sel.listings, 'Selenium count');
  const bugs = R.SKILLS.find(s => s.id === 'defects');
  assert.equal(recent.filter(l => /defect|bug/i.test(l)).length, bugs.listings, 'defect count');
});

test('English stays unmeasured; speaking self-checks and writing feedback appear only as information', () => {
  const d = base();
  d.questions = d.questions.concat([{ id: 'EL-9741', subject: 'english', type: 'written' }, { id: 'EL-9701', subject: 'english', type: 'mcq' }]);
  d.kv = { 'speak:1': { drillId: 'SP-01' }, 'speak:2': { drillId: 'SP-03' }, 'ext:EXT-01': { status: 'Completed' } };
  d.attempts = [att('EL-9741', { feedbackDetail: { missing: [] } }), att('EL-9741'), att('EL-9701', { feedbackDetail: {} }), att('EL-9741', { historical: true, feedbackDetail: {} })];
  const r = row(R.compute(d, {}), 'english');
  assert.equal(r.status, 'unmeasured');
  assert.equal(r.info.speakingDrills, 2);
  assert.equal(r.info.writingTasks, 1);
  assert.equal(r.practiceTotal, 0);
});
