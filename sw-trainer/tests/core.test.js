/* node --test tests/  — unit tests for pure core modules and the generated content. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const util = require('../js/core/util.js');
const rules = require('../js/core/rules.js');
const lp = require('../js/core/logparser.js');
const im = require('../js/core/importer.js');
const ex = require('../js/core/exporters.js');

const ROOT = path.resolve(__dirname, '..', '..');
const vm = require('vm');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'content.js'), 'utf8'), sandbox);
const content = JSON.parse(JSON.stringify(sandbox.window.BI_CONTENT));
const gp = require('../js/core/gradeprompt.js');
const LOG = fs.readFileSync(path.join(__dirname, 'fixtures', 'sample_interview_log.md'), 'utf8');
const REAL_LOG_PATH = path.join(ROOT, 'state', 'Beyond_ITI_Interview_Log.md');
const REAL_LOG = fs.existsSync(REAL_LOG_PATH) ? fs.readFileSync(REAL_LOG_PATH, 'utf8') : null;

test('curriculum import keeps every block, day and minute', () => {
  assert.equal(content.blocks.length, 360);
  assert.equal(content.days.length, 100);
  assert.equal(content.weeks.length, 20);
  const total = content.blocks.reduce((s, b) => s + b.minutes, 0);
  assert.equal(total, 36000, '600 planned hours');
  const tracker = fs.readFileSync(path.join(ROOT, 'state', 'BLOCK_TRACKER.csv'), 'utf8').trim().split('\n').slice(1);
  assert.equal(tracker.length, 360);
  const ids = new Set(content.blocks.map(b => b.id));
  tracker.forEach(l => assert.ok(ids.has(l.split(',')[0]), l.split(',')[0]));
  content.blocks.forEach(b => assert.ok(b.text.length > 10, b.id + ' has a description'));
});

test('200 sessions × 180 minutes follow STUDY_3H.md', () => {
  assert.equal(content.sessions.length, 200);
  content.sessions.forEach(s => assert.equal(s.minutes, 180, s.id));
  assert.equal(Math.max(...content.sessions.map(s => s.actualWeek)), 40);
  const s41 = content.sessions.find(s => s.number === 41);
  assert.deepEqual(s41.segments.map(x => [x.blockId, x.minutes, x.range || null]), [['D021-B01', 120, null], ['D021-B02', 60, [1, 60]]]);
  const s42 = content.sessions.find(s => s.number === 42);
  assert.deepEqual(s42.segments[0].range, [61, 120]);
  assert.equal(content.sessions[1].day, 1); assert.equal(content.sessions[1].part, 'B');
  assert.equal(content.sessions.filter(s => s.startsWithQuestions).length, 100, 'questions only open session A');
  // every block minute is scheduled exactly once
  const sched = {};
  content.sessions.forEach(s => s.segments.forEach(g => { sched[g.blockId] = (sched[g.blockId] || 0) + g.minutes; }));
  content.blocks.forEach(b => assert.equal(sched[b.id], b.minutes, b.id));
  assert.deepEqual(content.meta.warnings, []);
});

test('log parser imports every attempt, weakness and checkpoint without loss (fixture)', () => {
  const p = lp.parseLog(LOG);
  assert.equal(p.round1.length, 3);
  assert.deepEqual(p.round1.map(q => q.score), [6, 7.5, 8]);
  assert.deepEqual(p.round1.map(q => q.assistance), ['unknown', 'hint', 'independent']);
  assert.equal(p.round1[2].correct, 'C');
  assert.deepEqual(p.weaknesses.map(w => [w.id, w.priority, w.status]), [['W-001', 'High', 'Open'], ['W-002', 'Very High', 'Improving']]);
  assert.deepEqual(p.weaknesses[1].questionIds, ['Q002', 'Q003'], 'evidence after "دليل" is not a primary source');
  assert.equal(p.round2.length, 1);
  assert.equal(p.labAttempts.length, 1);
  assert.equal(p.checkpoints.length, 2);
  assert.ok(p.latestCheckpoint.title.includes('بعد مراجعة TC-001'));
  assert.equal(p.latestCheckpoint.sessionId, '001A');
  assert.equal(p.progress.nextQuestionId, 'Q004');
  assert.ok(p.progress.nextQuestionAr.startsWith('اذكر'));
  // originals are preserved verbatim
  assert.equal(p.round1[0].fields.original, 'SAMPLE ANSWER ONE: testing finds bugs and checks requirements.');
  assert.equal(p.round2[0].originalAnswer, 'SAMPLE ROUND TWO ANSWER');
  assert.equal(p.labAttempts[0].learnerDraft, 'Title: SAMPLE DRAFT LOGIN');
});

test('arabic date extraction ignores interval numbers', () => {
  assert.deepEqual(lp.extractDates('بعد يوم و3 و7 و14 يومًا (28 فبراير، 2 و6 و13 مارس 2025)'), ['2025-02-28', '2025-03-02', '2025-03-06', '2025-03-13']);
  assert.deepEqual(lp.extractDates('مراجعات مستهدفة 11 و13 و17 و24 مارس 2025'), ['2025-03-11', '2025-03-13', '2025-03-17', '2025-03-24']);
});

test('canonical import is idempotent and keeps learner draft separate from coach review', () => {
  const csv = 'Question_ID,Assistance\nQ001,Independent\n';
  const imp = im.canonicalize(lp.parseLog(LOG), { questionLogRows: ex.parseCSV(csv) });
  assert.equal(imp.attempts.find(a => a.questionId === 'Q001' && a.round === 1).assistance, 'independent', 'QUESTION_LOG fills unknown assistance');
  const st = { attempts: [], weaknesses: [], reviews: [], questions: [], testCases: [] };
  const r1 = im.merge(st, JSON.parse(JSON.stringify(imp))).report;
  assert.equal(r1.added.attempts, 4);
  const before = JSON.stringify(st);
  const r2 = im.merge(st, JSON.parse(JSON.stringify(im.canonicalize(lp.parseLog(LOG), { questionLogRows: ex.parseCSV(csv) })))).report;
  assert.equal(JSON.stringify(st), before, 'second import changes nothing');
  assert.equal(r2.skipped.attempts, 4);
  const tc = st.testCases[0];
  assert.equal(tc.id, 'TC-001'); assert.equal(tc.status, 'Not Run'); assert.equal(tc.priority, 'High');
  assert.equal(tc.learnerDraft.text, 'Title: SAMPLE DRAFT LOGIN');
  assert.ok(tc.coachReview.en.includes('Verify successful login'));
  assert.equal(tc.title, 'Verify successful login with valid credentials');
  assert.equal(st.attempts.filter(a => a.round === 1 && a.assessment.mode === 'scored-historical').length, 3);
  assert.equal(st.attempts.filter(a => a.round === 2 && a.assessment.score === null).length, 1);
  const w2 = st.weaknesses.find(w => w.id === 'W-002');
  assert.equal(w2.reassessments.length, 1); assert.equal(w2.reassessments[0].questionId, 'Q003');
  assert.equal(rules.canMarkMastered(w2), false, 'imported notes are not app mastery evidence');
  assert.equal(imp.checkpoint.lab.taskId, 'LAB-001');
  // an answer the log gives no date is put on the day before its first review, not on a fixed day; the label comes from the log too
  assert.deepEqual(imp.attempts.filter(a => a.round === 1).map(a => a.timestamp.slice(0, 10)), ['2025-02-27', '2025-03-04', '2025-03-04']);
  assert.equal(imp.attempts.find(a => a.round === 2).checkpoint, 'Round 2');
  assert.ok(imp.checkpoint.nextActionAr.startsWith('التالي'));
});

test('reviews from csv and log merge without duplicates', () => {
  const csvRows = ex.parseCSV('Review_ID,Origin_ID,Topic,Due_Date,Interval,Status,Evidence\nR001,Q001,Objectives,2025-02-28,1 day,Pending,\nR099,Q009,Other,2025-03-30,1 day,Pending,\n');
  const imp = im.canonicalize(lp.parseLog(LOG), { reviewQueueRows: csvRows });
  const ids = imp.reviews.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(imp.reviews.find(r => r.originRef === 'Q001' && r.due === '2025-02-28').legacyId, 'R001');
  assert.ok(imp.reviews.some(r => r.legacyId === 'R099'), 'csv-only rows kept');
  assert.ok(imp.reviews.some(r => r.originRef === 'LAB-001/TC-001-A1' && r.due === '2025-03-25'));
  assert.deepEqual(imp.reviews.find(r => r.originRef === 'Q003').weaknessIds, ['W-002'], 'explicit W reference wins');
});

test('real interview log (only when present locally) imports completely', { skip: !REAL_LOG && 'personal log not present (public repo)' }, () => {
  const p = lp.parseLog(REAL_LOG);
  ['round1', 'weaknesses', 'round2', 'labAttempts'].forEach(k => assert.ok(p[k].length > 0, k));
  const imp = im.canonicalize(p, {});
  assert.equal(imp.attempts.length, p.round1.length + p.round2.length);
  assert.match(imp.checkpoint.sessionId, /^\d{3}[AB]$/);
});

test('public build contains no learner answers', () => {
  assert.equal(content.logImport.attempts.length, 0);
  assert.equal(content.logImport.weaknesses.length, 0);
  assert.equal(content.originalLogMarkdown, '');
  assert.ok(content.meta.dataMode.startsWith('public'));
  if (REAL_LOG) {
    const answers = im.canonicalize(lp.parseLog(REAL_LOG), {}).attempts.map(a => a.originalAnswer).filter(x => x && x.length > 30);
    const blob = JSON.stringify(content);
    answers.forEach(a => assert.ok(!blob.includes(a.slice(0, 40)), 'answer leaked: ' + a.slice(0, 30)));
  }
});

test('weakness mastery requires independent reassessment on a new question', () => {
  const w = { questionIds: ['Q006'], relatedQuestionIds: [], reassessments: [] };
  assert.equal(rules.canMarkMastered(w), false);
  w.reassessments.push({ questionId: 'Q006', independent: true, score: 10, max: 10 });
  assert.equal(rules.canMarkMastered(w), false, 'same question does not count');
  w.reassessments.push({ questionId: 'CT-999', independent: false, score: 10, max: 10 });
  assert.equal(rules.canMarkMastered(w), false, 'assisted does not count');
  w.reassessments.push({ questionId: 'CT-999', independent: true, score: 6, max: 10 });
  assert.equal(rules.canMarkMastered(w), false, 'failed does not count');
  w.reassessments.push({ questionId: 'CT-999', independent: true, score: 9, max: 10 });
  assert.equal(rules.canMarkMastered(w), true);
  const fromLog = { questionIds: ['Q006'], reassessments: [{ questionId: 'Q011', independent: true, score: 9.5, max: 10, source: 'log' }] };
  assert.equal(rules.canMarkMastered(fromLog), false, 'imported notes need app reassessment');
});

test('spaced review dates skip rest days', () => {
  // Friday=5, Saturday=6 rest; 2026-12-16 is a Wednesday
  assert.deepEqual(rules.reviewDates('2026-12-16', [5, 6]), ['2026-12-17', '2026-12-20', '2026-12-23', '2026-12-30']);
  // from a Thursday, +1 (Fri) and +3 (Sun) used to collapse into one Sunday review; all four stay now
  assert.deepEqual(rules.reviewDates('2026-12-17', [5, 6]), ['2026-12-20', '2026-12-21', '2026-12-24', '2026-12-31']);
  // four distinct, increasing study days from every weekday, with common rest-day settings
  [[], [5], [5, 6], [6, 0], [0, 5, 6]].forEach(rest => {
    for (let i = 0; i < 7; i++) {
      const from = util.addDays('2026-12-14', i), ds = rules.reviewDates(from, rest);
      assert.equal(new Set(ds).size, 4, from + ' ' + rest);
      ds.forEach((d, k) => { assert.ok(rules.isStudyDay(d, rest), d); if (k) assert.ok(d > ds[k - 1], from + ' order'); });
      assert.ok(ds[0] > from);
    }
  });
  assert.equal(rules.nextStudyDay('2026-12-18', [5, 6]), '2026-12-20');
  assert.equal(rules.reviewState({ status: 'Pending', due: '2026-12-10' }, '2026-12-16'), 'Overdue');
});

test('timer counts focus time only and survives pause/resume', () => {
  let t = rules.newTimer();
  t = rules.timerStart(t, 0, 'S001');
  t = rules.timerPause(t, 60000);
  assert.equal(rules.elapsedFocusMs(t, 999999), 60000);
  t = rules.timerResume(t, 100000);
  t = rules.timerSwitch(t, 'break', 160000); // +60s focus
  assert.equal(rules.elapsedFocusMs(t, 400000), 120000);
  assert.equal(rules.elapsedBreakMs(t, 220000), 60000);
  t = rules.timerSwitch(t, 'focus', 220000);
  const end = rules.timerEnd(t, 280000);
  assert.equal(end.record.netMs, 180000);
  assert.equal(end.record.breakMs, 60000);
  assert.equal(end.timer.status, 'idle');
  // serialisation round trip (reload)
  const json = JSON.parse(JSON.stringify(rules.timerStart(rules.newTimer(), 1000)));
  assert.equal(rules.elapsedFocusMs(json, 61000), 60000);
});

test('test case status rules block fake results', () => {
  const tc = { id: 'TC-002', title: 'x', expected: 'Error shown', actual: '', executionDate: '', evidence: [] };
  assert.deepEqual(rules.validateTestCaseStatus(tc, 'Pass'), ['actualRequired', 'executionDateRequired', 'evidenceRequired']);
  tc.actual = 'Error "Email is required"'; tc.executionDate = '2026-12-16'; tc.evidenceNote = 'screenshot tc002.png';
  assert.deepEqual(rules.validateTestCaseStatus(tc, 'Pass'), []);
  assert.deepEqual(rules.validateTestCaseStatus(tc, 'Fail'), ['defectOrNoteRequired']);
  assert.deepEqual(rules.validateTestCaseStatus({}, 'Blocked'), ['blockedReasonRequired']);
  assert.ok(rules.validateTestCase({ id: 'bad id', title: '' }).includes('idFormat'));
  assert.ok(rules.validateTestCase({ id: 'TC-1', title: 'a', requirementId: 'A01' }).includes('requirementFormat'));
});

test('bug validation distinguishes observed and hypothetical', () => {
  assert.ok(rules.validateBug({ id: 'BUG-1', summary: 's', kind: 'observed' }).includes('evidenceRequired'));
  assert.deepEqual(rules.validateBug({ id: 'BUG-2', summary: 's', kind: 'hypothetical' }), []);
});

test('flashcard scheduling', () => {
  let c = rules.scheduleCard({ id: 'x' }, 'good', '2026-12-16');
  assert.equal(c.interval, 1); assert.equal(c.due, '2026-12-17');
  c = rules.scheduleCard(c, 'good', '2026-12-17'); assert.equal(c.interval, 6);
  c = rules.scheduleCard(c, 'again', '2026-12-23'); assert.equal(c.interval, 1); assert.equal(c.reps, 0);
  assert.throws(() => rules.scheduleCard(c, 'meh', '2026-12-23'));
});

test('opening questions: day 1 fixed, later days follow block subject and skip answered ones', () => {
  const qs = content.questions;
  assert.deepEqual(rules.pickOpeningQuestions(content, qs, 1, 2, [], 2), ['Q001', 'Q002']);
  const d6 = rules.pickOpeningQuestions(content, qs, 6, 2, [], 2);
  assert.equal(d6.length, 2);
  d6.forEach(id => assert.equal(qs.find(q => q.id === id).subject, 'ctfl'));
  const again = rules.pickOpeningQuestions(content, qs, 6, 2, [{ round: 2, questionId: d6[0] }], 2);
  assert.ok(!again.includes(d6[0]));
});

test('keyword self-check handles Arabic normalisation', () => {
  const r = rules.keyPointCheck('الاختبار بيقلل المخاطر ويزود الثقة', [{ en: 'risk', kw: ['مخاطر'] }, { en: 'confidence', kw: ['ثقة'] }, { en: 'x', kw: ['coverage'] }]);
  assert.deepEqual(r.map(x => x.detected), [true, true, false]);
});

test('CSV round trip, formula guard and template columns', () => {
  const rows = [{ id: 'TC-002', title: 'Empty email, "quoted", comma', steps: '1. a\n2. b', status: 'Not Run', evidence: [] }, { id: 'TC-3', title: '=cmd()' }];
  const csv = ex.toCSV(rows, ex.TEST_CASE_COLUMNS);
  const back = ex.parseCSV(csv);
  assert.equal(back[0].Title, 'Empty email, "quoted", comma');
  assert.equal(back[0].Steps, '1. a\n2. b');
  assert.equal(back[1].Title, "'=cmd()");
  const tpl = fs.readFileSync(path.join(ROOT, 'templates', 'test_cases.csv'), 'utf8').split('\n')[0].trim().split(',');
  const ours = ex.TEST_CASE_COLUMNS.map(c => c.label);
  tpl.forEach(h => assert.ok(ours.includes(h), 'template column ' + h));
});

test('interview log export keeps original text byte-for-byte and re-imports without duplicates', () => {
  const appAttempt = { id: 'ATT-APP-x1', questionId: 'CT-301', round: 2, attemptNo: 1, timestamp: '2026-12-16T10:00:00', originalAnswer: 'my new answer', assessment: { mode: 'coaching' }, weaknessIds: [], source: 'SW Trainer' };
  const md = ex.interviewLogMarkdown(LOG, [appAttempt], {}, [], { lines: ['الأسبوع الفعلي 01، الجلسة 003 A، D002-B01 (SW Trainer — Day 002 / A)', 'التالي: نفذ TC-002'] }, '2026-12-16');
  assert.ok(md.startsWith(LOG.replace(/\s+$/, '')));
  assert.ok(md.includes('### CT-301 — Attempt 01'));
  const p = lp.parseLog(md);
  assert.equal(p.round1.length, 3);
  assert.equal(p.round2.length, 2);
  assert.equal(p.latestCheckpoint.sessionId, '003A', 'exported checkpoint is parseable');
  const st = { attempts: [appAttempt], weaknesses: [], reviews: [], questions: [], testCases: [] };
  const rep = im.merge(st, im.canonicalize(p, {})).report;
  assert.equal(st.attempts.filter(a => a.id === 'ATT-APP-x1').length, 1, 'app attempt not duplicated');
  assert.equal(rep.added.attempts, 4);
});

test('grading prompt bridge: build and strict parse', () => {
  const q = { id: 'CT-302', topic: 'System vs integration', promptEn: 'Explain…', keyPoints: [{ en: 'interfaces' }], modelEn: 'Integration…' };
  const prompt = gp.buildPrompt([{ ref: 'ATT-1', question: q, answer: 'my answer', hintUsed: false }], 'coaching');
  assert.ok(prompt.includes('ref: ATT-1') && prompt.includes('my answer') && prompt.includes(gp.MARK));
  assert.ok(prompt.includes('Do NOT give a numeric score'));
  const reply = 'Here you go:\n```\nBI-GRADE v1\n{"items":[{"ref":"ATT-1","correct":["ok"],"missing":["system level"],"misconceptions":[],"explanationAr":"شرح {مع أقواس}","followUpEn":"Why?","followUpAr":"ليه؟"}]}\n```';
  const r = gp.parseReply(reply, ['ATT-1'], 'coaching');
  assert.equal(r.ok, true); assert.deepEqual(r.items[0].missing, ['system level']); assert.equal(r.items[0].explanationAr, 'شرح {مع أقواس}');
  // scored mode: clamp and recompute totals
  const s = gp.parseReply('BI-GRADE v1 {"items":[{"ref":"Q1","rubric":{"accuracy":5,"completeness":2,"example":1.5,"terminology":1,"total":99}}]}', ['Q1'], 'scored');
  assert.deepEqual(s.items[0].rubric, { accuracy: 4, completeness: 2, example: 1.5, terminology: 1, total: 8.5, max: 10 });
  assert.ok(s.warnings.includes('rubric-clamped:Q1') && s.warnings.includes('total-recomputed:Q1'));
  // coaching mode ignores scores; unknown refs rejected; garbage rejected
  assert.equal(gp.parseReply('{"ref":"ATT-1","rubric":{"accuracy":4,"completeness":3,"example":2,"terminology":1}}', ['ATT-1'], 'coaching').items[0].rubric, undefined);
  assert.equal(gp.parseReply('{"items":[{"ref":"ATT-9"}]}', ['ATT-1'], 'coaching').ok, false);
  assert.equal(gp.parseReply('no json here', ['ATT-1'], 'coaching').ok, false);
  // single object without ref maps to the only expected ref
  assert.equal(gp.parseReply('{"correct":["a"]}', ['ATT-1'], 'coaching').items[0].ref, 'ATT-1');
});

test('question generation bridge validates MCQ structure', () => {
  const pr = gp.buildQuestionPrompt({ subject: 'Selenium', topic: 'explicit waits', type: 'mcq', existing: ['What is a wait?'] });
  assert.ok(pr.includes(gp.QMARK) && pr.includes('What is a wait?') && pr.includes('"options"'));
  const ok = gp.parseQuestionReply('BI-QUESTION v1\n{"promptEn":"Q?","promptAr":"س؟","modelEn":"A","explainAr":"ش","keyPoints":[{"en":"x","ar":"س","kw":["X"]}],"options":[{"id":"A","text":"1"},{"id":"B","text":"2"},{"id":"C","text":"3"},{"id":"D","text":"4"}],"correct":"c"}', 'mcq');
  assert.equal(ok.ok, true); assert.equal(ok.question.correct, 'C'); assert.deepEqual(ok.question.keyPoints[0].kw, ['x']);
  assert.ok(gp.parseQuestionReply('{"promptEn":"Q?","modelEn":"A","options":[{"text":"1"},{"text":"2"}],"correct":"D"}', 'mcq').errors.includes('correct-missing'));
  assert.ok(gp.parseQuestionReply('{"promptEn":"Q?"}', 'written').errors.includes('modelEn-missing'));
});

test('backup validation rejects foreign or malformed files', () => {
  assert.deepEqual(ex.validateBackup({ app: 'sw-trainer', schema: 1, data: { attempts: [{ id: 'a' }] } }), []);
  assert.ok(ex.validateBackup({ app: 'x', schema: 1, data: {} }).includes('wrongApp'));
  assert.ok(ex.validateBackup({ app: 'sw-trainer', schema: 1, data: { evil: [] } }).includes('unknownStore:evil'));
  assert.ok(ex.validateBackup({ app: 'sw-trainer', schema: 1, data: { attempts: [{}] } }).includes('missingId:attempts#0'));
  assert.ok(ex.validateBackup(null).includes('notObject'));
});

test('util.hash is stable and esc escapes HTML', () => {
  assert.equal(util.hash('abc'), util.hash('abc'));
  assert.notEqual(util.hash('abc'), util.hash('abd'));
  assert.equal(util.esc('<b a="1">&</b>'), '&lt;b a=&quot;1&quot;&gt;&amp;&lt;/b&gt;');
});

test('question bank integrity', () => {
  const ids = content.questions.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'question_seed.json'), 'utf8'));
  // 15 log questions (Q001–Q015) + every authored seed question, nothing lost or duplicated
  assert.equal(content.questions.length, seed.questions.length + 15);
  assert.ok(content.questions.length >= 190, 'reviewed v2 set present');
  content.questions.forEach(q => {
    assert.ok(q.promptEn, q.id + ' prompt');
    if (q.options && q.options.length) assert.ok(q.options.some(o => o.id === q.correct), q.id + ' correct option');
    assert.ok(q.modelEn, q.id + ' model answer');
  });
  ['Q007', 'Q008'].forEach(id => assert.equal(content.questions.find(q => q.id === id).type, 'mcq'));
  // reviewed v2, v3 and v4 ids encode their curriculum day (e.g. AU-5903 → day 59); older ids are kept stable for history links
  content.questions.filter(q => ['seed-2', 'seed-3', 'seed-4', 'seed-5', 'seed-6'].includes(q.version)).forEach(q => {
    assert.equal(q.id.replace(/^[A-Z]+-/, '').slice(0, -2), String(q.contentDay), q.id + ' day');
  });
});

test('v3 set (corrected claims) is present and flashcard ids stay append-only', () => {
  const v3 = content.questions.filter(q => q.version === 'seed-3');
  assert.ok(v3.length >= 15, 'v3 questions present');
  assert.ok(v3.every(q => /^Authored for SW Trainer/.test(q.source)), 'v3 questions say they were authored');
  assert.ok(v3.every(q => q.explainAr && q.promptAr), 'v3 questions are bilingual');
  // earlier cards keep their ids; the v3 cards start right after FC-051
  const fc = id => content.flashcards.find(f => f.id === id);
  assert.equal(fc('FC-051').front, 'LinkedHashMap');
  assert.equal(fc('FC-052').front, "'STLC' vs the CTFL test process");
  // SQL Server claims that cannot run in SQLite are labelled as documented, not executed
  ['SQL-2105', 'SQL-2402', 'SQL-2403'].forEach(id =>
    assert.match(content.questions.find(q => q.id === id).source, /documented, not executed/, id));
});

test('Q015 has a model answer and says who wrote it', () => {
  const q = content.questions.find(x => x.id === 'Q015');
  assert.equal(q.topic, 'Test Implementation vs. Test Execution');
  assert.match(q.source, /question text only/);
  assert.match(q.source, /written for SW Trainer from CTFL v4\.0\.1/);
  assert.ok(q.keyPoints.length >= 4 && q.explainAr && q.hint);
});

test('v4 set: market gaps, sourced, bilingual, append-only flashcards', () => {
  const v4 = content.questions.filter(q => q.version === 'seed-4');
  assert.deepEqual(v4.map(q => q.id).sort(), ['EN-3203', 'HR-9802', 'HR-9803', 'MN-1402', 'MN-1403', 'NF-8402', 'NF-8403', 'NF-8404']);
  v4.forEach(q => {
    assert.ok(q.promptAr && q.explainAr && q.modelEn, q.id + ' bilingual');
    assert.match(q.source, /Authored/, q.id + ' says it was authored');
  });
  ['HR-9802', 'HR-9803'].forEach(id => assert.match(content.questions.find(q => q.id === id).source, /coaching guidance/));
  const fc = id => content.flashcards.find(f => f.id === id);
  assert.equal(fc('FC-065').front, 'Running total', 'v3 cards keep their ids');
  assert.equal(fc('FC-066').front, 'Device mode = real device?');
  assert.equal(content.flashcards.filter(f => f.topic !== 'cpp').length, 71, 'cards before v7');
  assert.equal(fc('FC-072').front, 'C build steps', 'v7 C/C++ cards are appended after FC-071');
});

test('content corrections from the 2026-12-17 audit are in place', () => {
  const q = id => content.questions.find(x => x.id === id);
  const fc = id => content.flashcards.find(f => f.id === id);
  assert.match(q('API-401').modelEn, /PATCH is not idempotent by definition \(RFC 5789\)/);
  assert.doesNotMatch(q('AU-5901').modelEn, /never the right choice/);
  assert.doesNotMatch(fc('FC-014').back, /^Likelihood × impact\.$/);
  assert.match(fc('FC-014').back, /quantitative approach the risk level is likelihood × impact; in the qualitative approach it is read from a risk matrix \(5\.2\.3\)/);
  assert.match(fc('FC-040').back, /Check the current entry at glossary\.istqb\.org/);
  assert.match(fc('FC-018').back, /PATCH and POST are not idempotent by definition/);
});

test('supplementary practice adds no hours and keeps the public-site rules', () => {
  const sup = content.practice.tasks.filter(t => t.supplementary);
  assert.deepEqual(sup.map(t => t.id), ['EXT-39', 'EXT-40', 'EXT-41', 'EXT-42', 'EXT-43', 'EXT-44']);
  sup.forEach(t => {
    assert.match(t.taskEn, /no extra hours/, t.id);
    assert.match(t.taskAr, /من غير ساعات زيادة/, t.id);
  });
  const shop = content.practice.sites.find(s => s.id === 'shoplab');
  assert.match(shop.url, /^http:\/\/127\.0\.0\.1:/, 'ShopLab stays local');
  // throttling and emulation happen on ShopLab, never on a public site
  sup.filter(t => /throttl|slower network/i.test(t.taskEn)).forEach(t => assert.equal(t.site, 'shoplab', t.id));
  // nothing is passed without a real result
  assert.match(content.practice.tasks.find(t => t.id === 'EXT-39').taskEn, /never mark it passed/);
  assert.ok(content.practice.rules.some(r => /simulated/.test(r.en) && /Blocked/.test(r.en)));
  // the 600-hour plan is untouched
  assert.equal(content.blocks.reduce((s, b) => s + b.minutes, 0), 36000);
  ['DOC-REPORTS-JOB-MARKET-EGYPT-MD', 'DOC-REPORTS-GAP-ANALYSIS-MD'].forEach(id =>
    assert.ok(content.documents.some(d => d.id === id), id));
});

test('external practice data is consistent and safe', () => {
  const P = content.practice;
  assert.ok(P.tasks.length >= 30 && P.sites.length >= 5);
  const ids = P.tasks.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length);
  const sites = new Set(P.sites.map(s => s.id)), qids = new Set(content.questions.map(q => q.id));
  P.tasks.forEach(t => {
    assert.ok(sites.has(t.site), t.id + ' site');
    assert.ok(t.day >= 1 && t.day <= 100 && t.path.startsWith('/'), t.id + ' day/path');
    assert.ok(t.titleAr && t.taskAr && t.deliverableAr && t.titleEn && t.taskEn, t.id + ' bilingual');
    t.relatedQuestions.forEach(q => assert.ok(qids.has(q), t.id + ' → ' + q));
    assert.ok(!/performance|load test|stress|security scan|penetration/i.test(t.kind), t.id + ' no load/security work on public sites');
  });
  P.sites.forEach(s => assert.match(s.url, /^https?:\/\//));
  assert.ok(P.rules.some(r => /load/.test(r.en) && /security/.test(r.en) && /ShopLab/.test(r.en)), 'safety rule present');
  assert.ok(content.documents.some(d => d.id === 'DOC-SW-TRAINER-DOCS-PRACTICE-SITES-MD'));
});

test('balancedPick spreads interview questions evenly over subjects and puts unseen ones first', () => {
  const pool = [];
  for (let i = 0; i < 40; i++) pool.push({ id: 'CT-' + i, subject: 'ctfl' });
  for (let i = 0; i < 3; i++) pool.push({ id: 'SQL-' + i, subject: 'sql' });
  for (let i = 0; i < 3; i++) pool.push({ id: 'API-' + i, subject: 'api' });
  let s = 5; const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = rules.balancedPick(pool, 6, { 'SQL-0': 1 }, rand);
  const by = {}; pick.forEach(q => { by[q.subject] = (by[q.subject] || 0) + 1; });
  assert.deepEqual(by, { ctfl: 2, sql: 2, api: 2 });
  assert.ok(!pick.some(q => q.id === 'SQL-0'), 'the seen SQL question waits while unseen ones remain');
  assert.equal(new Set(pick.map(q => q.id)).size, 6);
  const all = rules.balancedPick(pool, 100, {}, rand);
  assert.equal(all.length, pool.length, 'never invents or repeats questions');
});

test('admission practice (IQ & English) is labelled general practice and kept out of daily questions', () => {
  ['aptitude', 'english'].forEach(sub => {
    const qs = content.questions.filter(q => q.subject === sub && q.type === 'mcq');
    assert.ok(qs.length >= 40, sub + ': ' + qs.length);
    assert.ok(content.subjects.some(s => s.id === sub), sub + ' is a subject');
    qs.forEach(q => {
      assert.equal(q.type, 'mcq', q.id);
      assert.equal(q.options.length, 4, q.id);
      assert.equal(q.contentDay, 97, q.id);
      assert.match(q.source, /not an ITI question/, q.id);
      assert.ok(q.promptAr && q.explainAr.startsWith('الإجابة ' + q.correct + '.'), q.id);
    });
    const letters = {}; qs.forEach(q => { letters[q.correct] = (letters[q.correct] || 0) + 1; });
    Object.values(letters).forEach(n => assert.ok(n >= Math.floor(qs.length / 4) - 1 && n <= Math.ceil(qs.length / 4) + 1, sub + ' letters ' + JSON.stringify(letters)));
  });
  for (let day = 2; day <= 100; day++) {
    rules.pickOpeningQuestions(content, content.questions, day, 2, [], 2).forEach(id => {
      const q = content.questions.find(x => x.id === id);
      assert.ok(q && q.subject !== 'aptitude' && q.subject !== 'english', 'day ' + day + ' ' + id);
    });
  }
});

test('every curriculum day has a question and every week has a lesson', () => {
  const qDays = new Set(content.questions.map(q => q.contentDay || 1));
  assert.deepEqual(content.days.filter(d => !qDays.has(d.day)).map(d => d.day), []);
  const lDays = new Set(content.lessons.flatMap(l => l.contentDays));
  const weeks = {};
  content.days.forEach(d => { (weeks[d.week] = weeks[d.week] || []).push(d.day); });
  assert.deepEqual(Object.keys(weeks).filter(w => !weeks[w].some(d => lDays.has(d))), []);
  const labs = new Set(content.labTasks.map(l => l.id));
  content.lessons.forEach(l => (l.relatedExercises || []).forEach(x => assert.ok(labs.has(x), l.id + ' ' + x)));
});

test('CT-GenAI items carry a learning objective and say what they are based on', () => {
  const g = content.questions.filter(q => q.subject === 'genai');
  assert.ok(g.length >= 30);
  const chapters = new Set();
  g.filter(q => q.id !== 'GA-7905').forEach(q => {
    assert.match(q.lo || '', /^GenAI-[1-5]\.\d\.\d$/, q.id);
    chapters.add(q.lo[6]);
  });
  assert.deepEqual([...chapters].sort(), ['1', '2', '3', '4', '5']);
  g.filter(q => q.version === 'seed-5' && q.options.length).forEach(q => assert.match(q.source, /Not an ISTQB sample question/, q.id));
  assert.match(content.questions.find(q => q.id === 'GA-7905').source, /OWASP/);
});

test('end-of-day grading picks only own, answered, written attempts that have no chat or AI feedback', () => {
  const qs = { W1: { id: 'W1' }, W2: { id: 'W2' }, M1: { id: 'M1', options: [{ id: 'A' }, { id: 'B' }] } };
  const at = (id, o) => Object.assign({ id, questionId: 'W1', historical: false, originalAnswer: 'my answer', timestamp: '2026-12-17T10:00:00.000Z', assessment: { mode: 'pending' } }, o);
  const list = [
    at('a1'),
    at('a2', { questionId: 'W2', assessment: { mode: 'self-check' }, timestamp: '2026-12-17T08:00:00.000Z' }),
    at('a3', { historical: true }),
    at('a4', { originalAnswer: '   ' }),
    at('a5', { questionId: 'M1', assessment: { mode: 'auto-mcq' } }),
    at('a6', { assessment: { mode: 'chat-coaching' }, feedbackDetail: { missing: [] } }),
    at('a7', { assessment: { mode: 'self-check' }, feedbackDetail: { missing: [] } }),
    at('a8', { questionId: 'GONE' }),
    at('a9', { timestamp: '2026-12-10T08:00:00.000Z' })
  ];
  const q = id => qs[id] || null;
  assert.deepEqual(rules.ungradedWritten(list, q).map(a => a.id), ['a9', 'a2', 'a1']);
  assert.deepEqual(rules.ungradedWritten(list, q, '2026-12-17T00:00:00.000Z').map(a => a.id), ['a2', 'a1']);
  assert.ok(rules.BATCH_LIMIT >= 5 && rules.BATCH_LIMIT <= 20);
});

test('weekly backup reminder: only with learner data, when the last backup is missing or 7+ days old', () => {
  const now = '2026-12-17T12:00:00.000Z';
  assert.deepEqual(rules.backupDue(null, now, false), { due: false, daysSince: null });
  assert.deepEqual(rules.backupDue(null, now, true), { due: true, daysSince: null });
  assert.deepEqual(rules.backupDue('2026-12-11T13:00:00.000Z', now, true), { due: false, daysSince: 5 });
  assert.deepEqual(rules.backupDue('2026-12-10T12:00:00.000Z', now, true), { due: true, daysSince: 7 });
  assert.deepEqual(rules.backupDue('not a date', now, true), { due: true, daysSince: null });
});

test('English writing tasks use the chat-feedback flow with a writing rubric; speaking drills have timers and checklists', () => {
  const gp = require('../js/core/gradeprompt.js');
  const w = content.questions.filter(q => q.subject === 'english' && q.type === 'written');
  assert.equal(w.length, 8);
  w.forEach(q => {
    assert.ok(q.keyPoints.length >= 4 && q.modelEn && q.explainAr, q.id);
    assert.match(q.rubricNote, /grammar and word choice/, q.id);
    assert.equal(q.id.replace(/^[A-Z]+-/, '').slice(0, -2), String(q.contentDay), q.id);
  });
  const prompt = gp.buildPrompt([{ ref: 'r1', question: w[0], answer: 'x' }], 'coaching');
  assert.match(prompt, /Extra grading notes: This is an English writing task/);
  assert.equal(content.speaking.length, 10);
  content.speaking.forEach(d => {
    assert.ok(d.prepSec > 0 && d.speakSec > 0 && d.checklist.length >= 6, d.id);
    assert.ok(content.days.some(x => x.day === d.day), d.id + ' day');
  });
});

test('flashcards unlock with the curriculum and at most N new cards a day; reviews always come back', () => {
  const content = (() => { const sb = { window: {} }; require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'content.js'), 'utf8'), sb); return sb.window.BI_CONTENT; })();
  assert.ok(content.flashcards.every(f => f.day >= 1 && f.day <= 100), 'every content card has a curriculum day');
  const fresh = content.flashcards.map(f => Object.assign({}, f, { due: '2026-12-18', reps: 0, history: [] }));
  const day1 = rules.cardQueue(fresh, { today: '2026-12-18', currentDay: 1, limit: 10 });
  assert.ok(day1.queue.length <= 10 && day1.queue.length > 0, 'day 1 shows a few cards, not all 71: ' + day1.queue.length);
  assert.ok(day1.queue.every(c => c.day === 1));
  assert.ok(day1.locked >= 60);
  const day25 = rules.cardQueue(fresh, { today: '2026-12-18', currentDay: 25, limit: 10 });
  assert.equal(day25.newToday.length, 10, 'capped at 10 new');
  assert.ok(day25.waiting > 0);
  // cards first studied today use up the daily allowance; due reviews are never capped
  const studied = fresh.map((c, i) => i < 4 ? Object.assign({}, c, { reps: 1, history: [{ date: '2026-12-18', grade: 'good' }], due: '2026-12-19' }) : c);
  assert.equal(rules.cardQueue(studied, { today: '2026-12-18', currentDay: 25, limit: 10 }).newToday.length, 6);
  const dueBack = fresh.map((c, i) => i < 30 ? Object.assign({}, c, { reps: 2, history: [{ date: '2026-12-01', grade: 'good' }], due: '2026-12-10' }) : c);
  assert.equal(rules.cardQueue(dueBack, { today: '2026-12-18', currentDay: 1, limit: 10 }).due.length, 30, 'reviews of locked days still come back');
  const again = Object.assign({}, fresh[0], { reps: 0, history: [{ date: '2026-12-17', grade: 'again' }], due: '2026-12-18' });
  assert.equal(rules.cardQueue([again], { today: '2026-12-18', currentDay: 1 }).due.length, 1, "'again' makes a review card, not a new one");
  const mine = { id: 'FC-U-1', source: 'learner', front: 'x', back: 'y', reps: 0, history: [] };
  assert.equal(rules.cardQueue([mine], { today: '2026-12-18', currentDay: 1, limit: 0 }).queue.length, 1, "the learner's own cards are never held back");
});

test('the public build carries no text or file list from the third-party source PDFs', () => {
  const fs = require('fs'); const path = require('path');
  const stub = fs.readFileSync(path.join(__dirname, '..', 'data', 'sources_text.js'), 'utf8');
  assert.ok(stub.length < 1024, 'sources_text.js must be the stub');
  assert.match(stub, /window\.BI_SOURCES_TEXT = \{\};/);
  const content = fs.readFileSync(path.join(__dirname, '..', 'data', 'content.js'), 'utf8');
  assert.match(content, /"sources":\[\]/);
});

test('v7 C/C++ set: subject, balanced answers, verified code, lessons and flashcards on days 36-55', () => {
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'question_seed.json'), 'utf8'));
  const cpp = seed.questions.filter(q => q.subject === 'cpp');
  const mcq = cpp.filter(q => q.options.length);
  assert.ok(mcq.length >= 90 && cpp.length - mcq.length >= 10, 'MCQs and interview questions');
  assert.ok(cpp.every(q => q.version === 'seed-7' && q.contentDay >= 36 && q.contentDay <= 55));
  const letters = {}; mcq.forEach(q => { letters[q.correct] = (letters[q.correct] || 0) + 1; });
  assert.ok(Object.values(letters).every(n => Math.abs(n - mcq.length / 4) <= 1), JSON.stringify(letters));
  const code = mcq.filter(q => /```(c|cpp)\n/.test(q.promptEn));
  assert.ok(code.length >= 80);
  assert.ok(code.every(q => /compiling and running/.test(q.source)), 'code answers say they were run');
  assert.ok(cpp.filter(q => !q.options.length).every(q => q.keyPoints.length >= 5 && q.modelEn && q.explainAr));
  const lessons = seed.lessons.filter(l => l.subject === 'cpp');
  assert.ok(lessons.length >= 12);
  const linked = new Set(lessons.flatMap(l => l.relatedQuestions));
  assert.ok(cpp.every(q => linked.has(q.id)), 'every C/C++ question belongs to a lesson');
  const cards = seed.flashcards.filter(f => f.topic === 'cpp');
  assert.ok(cards.length >= 25 && cards.every(f => f.day >= 36 && f.day <= 55));
  assert.ok(content.subjects.some(s => s.id === 'cpp'));
});
