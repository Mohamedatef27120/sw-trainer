/* node --test tests/ — the CTFL v4 + ITI plan (js/core/plan.js) follows the plan document of 2026-12-18. */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/core/plan.js');

const ids = p => p.blocks.map(b => b.id);
const mins = p => p.blocks.reduce((t, b) => t + b.minutes, 0);

test('the default plan starts on Saturday 19 December 2026; a plan week is the 7 days from the start', () => {
  assert.equal(P.START, '2026-12-19');
  assert.equal(P.dow(P.START), 6, 'Saturday');
  assert.equal(P.weekIndex(P.START, '2026-12-18'), 0);
  assert.equal(P.weekIndex(P.START, '2026-12-25'), 1);
  assert.equal(P.weekIndex(P.START, '2026-12-26'), 2);
  assert.equal(P.settings({ start: '2026-12-22' }).start, '2026-12-22', 'the start can be any day; it is kept as chosen');
  assert.equal(P.settings({ start: 'nope' }).start, P.START);
  assert.deepEqual(P.weekRange(P.START, 4), { from: '2027-01-09', to: '2027-01-15', studyTo: '2027-01-13' }, 'week 4 = 9-13 January');
});

test('a study day is 5 net hours: 3 h CTFL, 1 h programming, 1 h English or IQ', () => {
  const sat = P.dayPlan('2026-12-19');
  assert.equal(sat.kind, 'study'); assert.equal(sat.phase, 'ctfl');
  assert.deepEqual(ids(sat), ['ctfl', 'prog', 'lang']); assert.equal(mins(sat), 300);
  assert.deepEqual(sat.tasks, ['diag'], 'the diagnostic mock is on the first day only');
  assert.deepEqual(P.dayPlan('2026-12-26').tasks, []);
  const plan = {};
  ['2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23'].forEach(d => {
    const p = P.dayPlan(d); plan[p.dow] = p.blocks[1].lang + '/' + p.blocks[2].topic;
  });
  assert.deepEqual(plan, { 6: 'java/english', 0: 'java/iq', 1: 'java/english', 2: 'java/iq', 3: 'cpp/english' }, 'Sat-Tue Java, Wed C/C++; English Sat/Mon/Wed, IQ Sun/Tue');
});

test('Thursday is a one-hour review and Friday is off; nothing before the start', () => {
  const thu = P.dayPlan('2026-12-24'), fri = P.dayPlan('2026-12-25');
  assert.equal(thu.kind, 'review'); assert.deepEqual(ids(thu), ['review']); assert.equal(mins(thu), 60);
  assert.equal(fri.kind, 'rest'); assert.equal(mins(fri), 0);
  assert.equal(P.dayPlan('2026-12-18').kind, 'before');
  assert.equal(P.plannedMinutes('2026-12-19') * 5 + P.plannedMinutes('2026-12-24'), 1560, 'a full week is 26 hours');
});

test('the 4-hour fallback: 2.5 h CTFL, 1 h programming, 30 min English or IQ', () => {
  const p = P.dayPlan('2026-12-19', { settings: { fallback: true } });
  assert.deepEqual(p.blocks.map(b => b.id + ':' + b.minutes), ['ctfl:150', 'prog:60', 'lang:30']);
});

test('weeks 4 and 5 hold the mocks and the official sample exams', () => {
  assert.deepEqual(P.dayPlan('2027-01-09').tasks, ['reviewHard', 'mock2', 'officialA']);
  assert.deepEqual(P.dayPlan('2027-01-16').tasks, ['officialB', 'officialCD']);
  assert.deepEqual(P.CTFL_WEEKS[2].chapters, [2, 3, 4]);
});

test('phases: CTFL weeks 1-5, the exam window, the short-course week, ITI preparation, the ITI month', () => {
  assert.equal(P.phaseOf('2027-01-20'), 'ctfl');
  assert.equal(P.phaseOf('2027-01-23'), 'exam');
  assert.equal(P.phaseOf('2027-02-06'), 'bridge', 'week 8 when no exam date is recorded');
  assert.equal(P.phaseOf('2027-02-13'), 'iti');
  assert.equal(P.phaseOf('2027-05-01'), 'itiMonth');
  assert.equal(P.phaseOf('2027-01-30', {}, '2027-01-28'), 'bridge', 'the week after a recorded exam');
  assert.equal(P.phaseOf('2027-02-06', {}, '2027-01-28'), 'iti');
  assert.equal(P.phaseOf('2027-03-01', { itiDate: '2027-03-01' }), 'itiMonth', 'the ITI date can move');
  assert.equal(P.dayPlan('2027-01-23').tasks[0], 'examWindow');
  assert.deepEqual(ids(P.dayPlan('2027-02-06')), ['courses', 'prog', 'lang']);
});

test('ITI preparation: DS&A, C + problem solving (+ SQL on Sunday and Tuesday), interview, then programming and English/IQ', () => {
  const sat = P.dayPlan('2027-02-13'), sun = P.dayPlan('2027-02-14'), tue = P.dayPlan('2027-02-16'), wed = P.dayPlan('2027-02-17');
  assert.deepEqual(ids(sat), ['dsa', 'cps', 'interview', 'prog', 'lang']); assert.equal(mins(sat), 300);
  assert.equal(sat.blocks[1].sql, false); assert.equal(sun.blocks[1].sql, true); assert.equal(tue.blocks[1].sql, true);
  assert.equal(wed.blocks[3].lang, 'cpp');
});

test('chapters: the current one is the first not done; behind lists the chapters due before this week', () => {
  assert.equal(P.currentChapter({}), 1);
  assert.equal(P.currentChapter({ 1: { status: 'done' }, 2: { status: 'doing' } }), 2);
  assert.equal(P.currentChapter({ 1: { status: 'done' }, 2: { status: 'done' }, 3: { status: 'done' }, 4: { status: 'done' }, 5: { status: 'done' }, 6: { status: 'done' } }), 0);
  assert.deepEqual(P.behindChapters({}, 1), []);
  assert.deepEqual(P.behindChapters({ 1: { status: 'done' } }, 3), [2, 3]);
  const p = P.dayPlan('2027-01-02', { chapters: { 1: { status: 'done' } } });
  assert.equal(p.chapter, 2); assert.deepEqual(p.behind, [2, 3]);
});

test('booking rule: first attempt of each official set, closed book, in time, 30/40 or more; two sets needed', () => {
  const off = (id, set, day, score, o) => Object.assign({ id, mode: 'ctfl-official', officialSet: set, finalized: true, independent: true, withinTime: true, score, max: 40, finishedAt: day + 'T12:00:00Z' }, o);
  let g = P.bookingGate([]);
  assert.equal(g.passed, false); assert.equal(g.counted, 0); assert.equal(g.sets.length, 4);
  g = P.bookingGate([off('a', 'A', '2027-01-12', 30), off('a2', 'A', '2027-01-14', 39), off('b', 'B', '2027-01-17', 28)]);
  assert.equal(g.counted, 1);
  assert.equal(g.sets[0].score, 30, 'the first attempt of A is the one shown');
  assert.equal(g.sets[1].why, 'gateWhyScore');
  g = P.bookingGate([off('a', 'A', '2027-01-12', 30), off('b', 'B', '2027-01-17', 31), { id: 'm', mode: 'ctfl', finalized: true, scorePct: 100, finishedAt: '2027-01-13T10:00:00Z' }]);
  assert.equal(g.passed, true);
  assert.equal(P.bookingGate([off('a', 'A', '2027-01-12', 35, { withinTime: false }), off('b', 'B', '2027-01-17', 31)]).passed, false);
});

test('app mocks after the start date are the plan mocks 1 and 2, oldest first', () => {
  const m = (id, day, o) => Object.assign({ id, mode: 'ctfl', finalized: true, finishedAt: day + 'T10:00:00Z' }, o);
  const list = P.appMocks([m('late', '2027-01-11'), m('early', '2026-12-19'), m('old', '2026-12-01'), m('open', '2027-01-12', { finalized: false })], '2026-12-19');
  assert.deepEqual(list.map(e => e.id), ['early', 'late']);
});

test('chapter practice counts each CTFL question once, by its latest graded attempt', () => {
  const qs = [{ id: 'q1', subject: 'ctfl', lo: 'FL-1.1.1' }, { id: 'q2', subject: 'ctfl', lo: 'FL-1.2.1' }, { id: 'q3', subject: 'ctfl', chapter: 'CTFL 4.2' }, { id: 'j1', subject: 'java' }];
  const at = (q, ts, a, o) => Object.assign({ questionId: q, timestamp: ts, assessment: a }, o);
  const res = P.chapterPractice(qs, [
    at('q1', '2026-12-19T10:00', { mode: 'auto-mcq', correct: false }), at('q1', '2026-12-20T10:00', { mode: 'auto-mcq', correct: true }),
    at('q2', '2026-12-19T10:00', { mode: 'pending' }), at('q3', '2026-12-19T10:00', { mode: 'rubric', score: 7, max: 10 }),
    at('q2', '2026-12-01T10:00', { mode: 'auto-mcq', correct: true }, { historical: true }), at('j1', '2026-12-19T10:00', { mode: 'auto-mcq', correct: true })
  ]);
  assert.deepEqual(res[1], { total: 2, answered: 1, right: 1 }, 'q1 latest is right; q2 only pending or historical');
  assert.deepEqual(res[4], { total: 1, answered: 1, right: 0 }, '7/10 is below 80%');
  assert.deepEqual(res[6], { total: 0, answered: 0, right: 0 });
});

test('every source has an https link or is a book/file without one', () => {
  P.SOURCES.forEach(s => assert.ok(s.url === '' || /^https:\/\//.test(s.url), s.id));
  assert.deepEqual(P.SOURCES.filter(s => !s.url).map(s => s.id), ['iqBooks', 'englishFiles']);
  assert.equal(P.MILESTONES.length, 10, 'the ten items of the plan checklist');
});

test('a start on any weekday: every 7-day plan week keeps 5 study days, the Thursday review and the Friday rest', () => {
  for (let i = 0; i < 7; i++) {
    const start = P.addDays('2026-12-19', i), o = { settings: { start } };
    assert.equal(P.settings(o.settings).start, start);
    assert.equal(P.dayPlan(P.addDays(start, -1), o).kind, 'before');
    for (const w of [1, 2, 4]) {
      const r = P.weekRange(start, w), kinds = [];
      for (let k = 0; k < 7; k++) kinds.push(P.dayPlan(P.addDays(r.from, k), o).kind);
      assert.equal(kinds.filter(k => k === 'study').length, 5, 'week ' + w + ' from ' + start);
      assert.equal(kinds.filter(k => k === 'review').length, 1);
      assert.equal(kinds.filter(k => k === 'rest').length, 1);
      let mins = 0; for (let k = 0; k < 7; k++) mins += P.plannedMinutes(P.addDays(r.from, k), o);
      assert.equal(mins, 1560, 'a full plan week is 26 hours');
      assert.ok([4, 5].indexOf(P.dow(r.studyTo)) < 0 && r.studyTo >= r.from && r.studyTo <= r.to, 'studyTo is a study day in the week');
    }
  }
});

test('the diagnostic mock is on the first study day, even when the start is a Thursday or a Friday', () => {
  const tue = { settings: { start: '2026-12-22' } };
  assert.equal(P.firstStudyDay('2026-12-22'), '2026-12-22');
  assert.deepEqual(P.dayPlan('2026-12-22', tue).tasks, ['diag']);
  assert.equal(P.weekIndex('2026-12-22', '2026-12-28'), 1); assert.equal(P.weekIndex('2026-12-22', '2026-12-29'), 2);
  const thu = { settings: { start: '2026-12-24' } };
  assert.equal(P.firstStudyDay('2026-12-24'), '2026-12-26', 'Thursday start -> the first study day is Saturday');
  assert.equal(P.dayPlan('2026-12-24', thu).kind, 'review');
  assert.deepEqual(P.dayPlan('2026-12-26', thu).tasks, ['diag']);
  assert.deepEqual(P.weekRange('2026-12-24', 1), { from: '2026-12-24', to: '2026-12-30', studyTo: '2026-12-30' });
});

test('countdowns: days to the start, to the CTFL exam window (week 6) and to ITI; a recorded exam replaces the CTFL countdown', () => {
  const c = P.countdowns('2026-12-18', {});
  assert.deepEqual(c, { start: '2026-12-19', startDays: 1, ctflWindow: '2027-01-23', ctflDays: 36, examDone: '', iti: '2027-05-01', itiDays: 134 });
  assert.equal(P.countdowns('2027-01-25', {}).ctflDays, 0, 'never below zero once the window is open');
  const done = P.countdowns('2027-01-30', {}, '2027-01-28');
  assert.equal(done.ctflDays, null); assert.equal(done.examDone, '2027-01-28'); assert.equal(done.itiDays, 91);
  const tue = P.countdowns('2026-12-22', { start: '2026-12-22', itiDate: '2027-06-01' });
  assert.equal(tue.ctflWindow, '2027-01-26', 'the window follows a start on any day'); assert.equal(tue.itiDays, 161);
});
