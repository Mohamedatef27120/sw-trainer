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

test('the plan checklist has its ten items; the days link to public courses, each in one part of the day', () => {
  assert.equal(P.MILESTONES.length, 10);
  const by = slot => P.LINKS.filter(l => l.slots.includes(slot)).map(l => l.id);
  assert.deepEqual([by('ctfl'), by('exams'), by('java'), by('cpp'), by('courses')], [['ctflCourse', 'syllabus'], ['samples'], ['javaPlaylist'], ['cCourse', 'cppCourse', 'w3c', 'w3cpp'], ['introCourse', 'tcCourse', 'itiValues']]);
  assert.equal(new Set(P.LINKS.map(l => l.url)).size, P.LINKS.length, 'no link twice');
  assert.equal(P.SOURCES, undefined, 'a table of sources is private to a learner: js/core/ownsources.js');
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

// ---- v8.3: a new learner chooses the start day
test('the days offered: the first study day from today and the coming Saturday; one Saturday on a Thursday or a Friday', () => {
  const show = d => P.startOptions(d).map(o => o.when + ':' + o.date);
  assert.deepEqual(show('2026-12-23'), ['today:2026-12-23', 'saturday:2026-12-26'], 'Wednesday');
  assert.deepEqual(show('2026-12-24'), ['saturday:2026-12-26'], 'Thursday is for review');
  assert.deepEqual(show('2026-12-25'), ['tomorrow:2026-12-26'], 'Friday is off');
  assert.deepEqual(show('2026-12-26'), ['today:2026-12-26', 'saturday:2027-01-02'], 'Saturday offers itself and the next one');
  assert.deepEqual(show('2026-12-27'), ['today:2026-12-27', 'saturday:2027-01-02'], 'Sunday, across the new year');
  for (let i = 0; i < 400; i++) {
    const today = P.addDays('2026-12-19', i), o = P.startOptions(today);
    assert.ok(o.length >= 1 && o.length <= 2, today);
    o.forEach(x => {
      assert.ok(x.date >= today && x.date <= P.addDays(today, 7), today + ' -> ' + x.date);
      assert.deepEqual(P.dayPlan(x.date, { settings: { start: x.date } }).tasks, ['diag'], 'every offered day is a study day: the plan starts on it');
    });
  }
});

test('a typed start day may be up to a year away in either direction; a mistyped year is refused', () => {
  assert.equal(P.startOk('2026-12-01', '2026-12-23'), true, 'I already started');
  assert.equal(P.startOk('2027-09-01', '2026-12-23'), true);
  ['2062-12-23', '2025-12-01', '2028-01-01', '2026-13-45', '2027-02-30', '', undefined].forEach(d => assert.equal(P.startOk(d, '2026-12-23'), false, String(d)));
  const r = P.startRange('2026-12-23');
  assert.ok(P.startOk(r.min, '2026-12-23') && P.startOk(r.max, '2026-12-23'), 'the ends of the range the date field shows are accepted');
});

test('who is asked: a chosen day is kept, a plan already followed here is confirmed, everybody else is asked', () => {
  assert.equal(P.startState({ start: '2027-01-02' }, { kind: 'old' }), 'set');
  assert.equal(P.startState({ start: 'x' }, { kind: 'new' }), 'ask');
  assert.equal(P.startState(null, { kind: 'old' }), 'confirm');
  assert.equal(P.startState(null, { kind: 'new' }), 'ask');
  assert.equal(P.startState(null, null), 'ask', 'never somebody else\'s dates by default');
});

test('a plan counts as followed only after a tick in it; answers, filters and language do not', () => {
  const kv = (...ids) => ({ kv: ids.map(id => ({ id })) });
  assert.equal(P.originOf(kv('settings', 'position', 'filters:bank', 'plan:S001', 'lab:LAB-001')), 'new');
  ['plan:ch', 'plan:milestones', 'plan:day:2026-12-20'].forEach(id => assert.equal(P.originOf(kv(id)), 'old', id));
  assert.equal(P.originOf({ kv: { a: { id: 'plan:ch' } } }), 'old', 'the store keeps rows by id');
  assert.equal(P.originOf({ kv: [{ id: 'plan:ch' }, { id: 'plan:settings', start: '2026-12-22' }] }), 'new', 'a saved start needs no confirming');
  assert.equal(P.originOf({ kv: [{ id: 'plan:ch' }, { id: 'plan:origin', kind: 'new' }] }), 'new', 'what was written at the first start stays');
  assert.equal(P.originOf({}), 'new'); assert.equal(P.originOf(), 'new');
});

test('a late start has no made-up ITI date: no ITI month, no countdown, and preparation goes on', () => {
  assert.equal(P.defaultIti('2026-12-19'), '2027-05-01');
  assert.equal(P.defaultIti('2027-03-05'), '2027-05-01', 'the last start that leaves a day after weeks 1-8');
  assert.equal(P.defaultIti('2027-03-06'), '', 'from here the expected month comes before the preparation');
  assert.equal(P.defaultIti('2027-10-02'), '');
  const s = { start: '2027-06-05' };
  assert.equal(P.settings(s).itiDate, '');
  assert.equal(P.phaseOf('2027-06-05', s), 'ctfl', 'a start after May 2027 still begins with CTFL');
  assert.equal(P.phaseOf('2027-07-31', s), 'iti'); assert.equal(P.phaseOf('2029-01-01', s), 'iti');
  assert.deepEqual(P.dayPlan('2027-06-05', { settings: s }).tasks, ['diag']);
  const c = P.countdowns('2027-06-05', s);
  assert.equal(c.iti, ''); assert.equal(c.itiDays, null); assert.equal(c.ctflDays, 35);
});

test('the ITI date is optional: an emptied one stays empty, a typed one is kept, one before the start is ignored', () => {
  assert.equal(P.settings({ start: '2026-12-19', itiDate: '' }).itiDate, '');
  assert.equal(P.phaseOf('2027-05-10', { start: '2026-12-19', itiDate: '' }), 'iti');
  assert.equal(P.settings({ start: '2027-06-05', itiDate: '2027-11-01' }).itiDate, '2027-11-01');
  assert.equal(P.settings({ start: '2026-12-22', itiDate: '2026-12-01' }).itiDate, '2027-05-01');
});

test('the 40-week schedule starts on the learner\'s own date: theirs in the planner, the first session, the plan start, or today', () => {
  const o = { planStart: '2027-01-05', firstSession: '2027-01-03', start: '2027-01-02', today: '2027-02-01' };
  assert.equal(P.curriculumStart(o), '2027-01-05');
  assert.equal(P.curriculumStart({ ...o, planStart: '' }), '2027-01-03');
  assert.equal(P.curriculumStart({ start: '2027-01-02', today: '2027-02-01' }), '2027-01-02');
  assert.equal(P.curriculumStart({ start: '', today: '2027-02-01' }), '2027-02-01');
});
