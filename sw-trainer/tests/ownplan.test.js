/* node --test tests/*.test.js — a plan of the learner's own (js/core/ownplan.js) and how js/core/plan.js follows it. */
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('../js/core/ownplan.js');
const P = require('../js/core/plan.js');

const START = '2026-12-24';   // a Thursday
const TWO_HOURS = { minutes: 120, days: [0, 1, 2, 3, 4], review: null, hours: { ctfl: 75, practice: 15 } };
const own = o => O.clean(Object.assign({}, TWO_HOURS, o));
const plan = (o, start, exam) => O.build(own(o), start || START, exam || '');
const sum = (p, t) => Object.values(p.days).reduce((n, d) => n + d.blocks.filter(b => P.topicOf(b) === t && !(t === 'ctfl' && d.phase !== 'ctfl')).reduce((m, b) => m + b.minutes, 0), 0);
/** The kv rows a learner leaves who ticks everything on the first n days of a plan. */
const ticks = (p, n) => Object.keys(p.days).sort().slice(0, n).filter(d => p.days[d].blocks.length).map(d => ({ id: 'plan:day:' + d, date: d, done: Object.fromEntries(p.days[d].blocks.map(b => [b.id, true])) }));

test('a record makes a plan only with an hour count, a subject and a study day; what does not fit is dropped', () => {
  assert.equal(O.clean(null), null); assert.equal(O.clean({}), null);
  assert.equal(own({ days: [] }), null, 'no study day'); assert.equal(own({ hours: {} }), null, 'no subject');
  assert.equal(own({ hours: { ctfl: 0, sql: 'x' } }), null, 'no hours'); assert.equal(own({ minutes: 0 }), null); assert.equal(own({ minutes: 9999 }), null);
  assert.deepEqual(own({ days: ['4', 1, 1, 9], minutes: '95', review: '1', hours: { ctfl: '75', java: 9999, other: 5 } }), { minutes: 90, days: [1, 4], review: null, hours: { ctfl: 75, java: 600 } },
    'text from a form becomes numbers, the review cannot be on a study day, a subject has 600 hours at most');
  assert.equal(own({ review: 5 }).review, 5); assert.equal(own({ review: '' }).review, null);
  assert.deepEqual(own({ done: { ctfl: 300, java: 0, other: 50 } }).done, { ctfl: 300 });
  assert.deepEqual(O.clean(JSON.parse(JSON.stringify(own({ review: 5, done: { ctfl: 300 } })))), own({ review: 5, done: { ctfl: 300 } }), 'a saved record reads back the same');
});

test('any number of study days from one to seven, any day off, any subjects: every day is exactly the hours that were chosen', () => {
  const daySets = [[5], [6, 0], [1, 3, 5], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 6], [0, 1, 2, 3, 4, 5, 6]];
  const topicSets = [{ ctfl: 75 }, { sql: 30 }, { ctfl: 75, practice: 15 }, { sql: 30, java: 75, english: 55 }, { ctfl: 40, iti: 60 }, { iti: 165, iq: 40, cpp: 20 }, O.HOURS];
  for (const minutes of [30, 60, 90, 120, 210, 300, 600]) for (const days of daySets) for (const hours of topicSets) {
    const review = [2, 5, null].find(r => !days.includes(r)), o = O.clean({ minutes, days, review, hours }), p = O.build(o, START, ''), at = JSON.stringify([minutes, days, hours]);
    assert.equal(p.start, START, 'the day that was chosen is the first day: ' + at);
    Object.entries(p.days).forEach(([date, d]) => {
      const w = P.dow(date), want = date === START || days.includes(w) ? 'study' : w === review ? 'review' : 'rest';
      assert.equal(d.kind, want, date + ' ' + at);
      assert.equal(d.blocks.reduce((n, b) => n + b.minutes, 0), want === 'study' ? minutes : want === 'review' ? Math.min(60, minutes) : 0, date + ' ' + at);
      assert.equal(new Set(d.blocks.map(b => b.id)).size, d.blocks.length, 'a part appears once a day: ' + date + ' ' + at);
      assert.ok(d.blocks.every(b => b.minutes > 0));
    });
    if (!p.end) { assert.ok(minutes * days.length < 180, 'only a very light week does not end within six years: ' + at); continue; }
    Object.keys(o.hours).forEach(t => {
      assert.ok((days.includes(P.dow(p.finish[t])) || p.finish[t] === START) && p.finish[t] <= p.end, t + ' ' + at);
      const got = sum(p, t); assert.ok(got >= o.hours[t] * 60 && got < o.hours[t] * 60 + 600, t + ' got ' + got + ' ' + at);
    });
    assert.equal(p.end, Object.values(p.finish).sort().pop()); assert.equal(p.weeks, Math.ceil((P.daysBetween(p.start, p.end) + 1) / 7));
  }
});

test('«when will I finish?» for the plan the form suggests: two hours, five days', () => {
  const s = O.suggestion(START);
  assert.deepEqual(s.days, [0, 1, 4, 5, 6], 'the five days from a Thursday start'); assert.deepEqual(Object.keys(s.hours), ['ctfl', 'practice']);
  const p = O.build(O.clean(s), START, '');
  assert.equal(p.end, '2027-02-22'); assert.equal(p.weeks, 9); assert.equal(p.examFrom, '2027-02-23'); assert.equal(p.examTo, '2027-03-08');
  assert.equal(P.daysBetween(p.examFrom, p.examTo) + 1, O.EXAM_DAYS);
  assert.deepEqual(p.days[START], { kind: 'study', phase: 'ctfl', n: 1, step: 1, blocks: [{ id: 'ctfl', minutes: 75 }, { id: 'practice', minutes: 45 }] });
});

test('today or tomorrow: the plan begins on the day that was chosen, and a weekly day off is studied that once', () => {
  const o = own({ days: [0, 1, 2, 3], review: 5 });                       // Thursday is off, Friday is the review day
  [START, '2026-12-25', '2026-12-26'].forEach(d => {
    const p = O.build(o, d, ''), day = P.dayPlan(d, { settings: { start: d, own: o } });
    assert.equal(p.start, d); assert.deepEqual([day.kind, day.blocks.reduce((n, b) => n + b.minutes, 0)], ['study', 120], d); assert.deepEqual(day.tasks, ['diag'], 'it is day one: ' + d);
    assert.equal(P.dayPlan(P.addDays(d, 7), { settings: { start: d, own: o } }).kind, P.dow(d) === 5 ? 'review' : 'rest', 'a week later the same weekday goes by the plan');
  });
  assert.ok(O.build(o, START, '').end <= O.build(o, '2026-12-25', '').end, 'beginning today never ends later than beginning tomorrow');
  assert.equal(O.nextStudyDay(START, o), '2026-12-27'); assert.equal(O.nextStudyDay('2026-12-28', o), '2026-12-28');
});

test('more hours or more days never make the plan longer', () => {
  const end = (minutes, days) => plan({ minutes, days, hours: { ctfl: 75, java: 75, sql: 30 } }).end;
  const five = [0, 1, 2, 3, 4];
  [60, 90, 120, 180, 240, 300].reduce((was, m) => { const e = end(m, five); if (was) assert.ok(e <= was, m + ' minutes'); return e; }, '');
  [[4], [3, 4], [2, 3, 4], [1, 2, 3, 4], five, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]].reduce((was, d) => { const e = end(120, d); if (was) assert.ok(e <= was, d.length + ' days'); return e; }, '');
});

test('the CTFL part runs in five steps, one after the other, then the exam weeks, then the rest', () => {
  const p = plan({ minutes: 180, hours: { ctfl: 75, java: 75, iti: 60 } });
  [2, 3, 4, 5].forEach(n => assert.ok(p.steps[n].from > p.steps[n - 1].to && p.steps[n].to >= p.steps[n].from, 'step ' + n));
  assert.equal(p.steps[1].from, START); assert.equal(p.steps[5].to, p.finish.ctfl); assert.equal(p.examFrom, P.addDays(p.finish.ctfl, 1));
  const phases = [...new Set(Object.keys(p.days).sort().map(d => p.days[d].phase))];
  assert.deepEqual(phases.slice(0, 3), ['ctfl', 'exam', 'iti']);
  assert.ok(Object.values(p.days).every(d => d.phase === 'ctfl' || !d.step), 'steps only in the CTFL part');
  assert.deepEqual(Object.values(plan({ hours: { sql: 30, java: 20 } }).days)[0].phase, 'own', 'no CTFL and no ITI: the subjects share the days');
});

test('a plan that already runs is arranged again: the hours that were ticked count, and nothing else moves', () => {
  const s = { start: START, own: TWO_HOURS }, p = P.ownPlan(s, ''), again = '2027-01-07', kv = ticks(p, P.daysBetween(START, again));
  const done = P.ticked(kv, s, '', again);
  assert.deepEqual(done, { ctfl: 750, practice: 450 }, 'ten days of 75 + 45 minutes');
  const q = O.build(own({ done }), again, '');
  assert.equal(q.end, p.end, 'every day was kept, so the end stays'); assert.deepEqual(q.finish, p.finish);
  assert.deepEqual(q.steps[2], p.steps[2]); assert.equal(q.steps[1].from, again);
  // half of it was missed: the end moves by the days that were lost
  const half = P.ticked(kv.slice(0, 5), s, '', again), late = O.build(own({ done: half }), again, '');
  assert.ok(late.end > p.end); assert.equal(P.ownPlan({ start: again, own: own({ done: half }) }, '').end, late.end);
  // arranged again twice: the ticks of both parts add up
  const s2 = { start: again, own: own({ done }) }, kv2 = kv.concat(ticks(P.ownPlan(s2, ''), 7));
  assert.equal(P.ticked(kv2, s2, '').ctfl, 750 + 5 * 75);
  assert.equal(P.ticked(kv2, s2, '', again).ctfl, 750, 'before the new start only what it brought with it');
});

test('a subject that was finished before needs no more days; with nothing left there is no plan to follow', () => {
  const p = plan({ done: { ctfl: 75 * 60 } });
  assert.equal(p.finish.ctfl, P.addDays(START, -1)); assert.equal(p.examFrom, START, 'the exam weeks open at once'); assert.deepEqual(p.steps, {});
  const q = plan({ hours: { sql: 10, java: 10 }, done: { sql: 600 } });
  assert.ok(Object.values(q.days).every(d => d.blocks.every(b => b.id !== 'sql'))); assert.equal(q.finish.sql, P.addDays(START, -1));
  assert.deepEqual(plan({ hours: { sql: 10 }, done: { sql: 900 } }).days, {});
});

test('the real exam: taken early it ends the CTFL part, taken before the plan it leaves no CTFL at all', () => {
  const early = plan({}, START, '2027-01-20');
  assert.equal(early.finish.ctfl, '2027-01-20'); assert.equal(early.examTo, '2027-01-20');
  assert.ok(Object.keys(early.days).filter(d => d > '2027-01-20').every(d => early.days[d].blocks.every(b => b.id !== 'ctfl')));
  const before = plan({}, START, '2026-12-01');
  assert.equal(before.examFrom, ''); assert.ok(Object.values(before.days).every(d => d.blocks.every(b => b.id !== 'ctfl')));
  const inWindow = plan({ hours: { ctfl: 20, java: 40 } }, START, '2027-01-21');
  assert.ok(inWindow.finish.ctfl < '2027-01-21' && inWindow.examTo === '2027-01-21', 'the exam weeks end on the exam day');
});

test('the study targets and the days off follow the choice', () => {
  assert.deepEqual(O.targets(own({})), { dailyMinutes: 120, weeklyMinutes: 600, restDays: [5, 6] });
  assert.deepEqual(O.targets(own({ review: 5 })), { dailyMinutes: 120, weeklyMinutes: 660, restDays: [6] });
  assert.deepEqual(O.targets(own({ days: [0, 1, 2, 3, 4, 5, 6] })), { dailyMinutes: 120, weeklyMinutes: 840, restDays: [] });
  assert.deepEqual(O.targets(own({ minutes: 30, days: [2], review: 5 })), { dailyMinutes: 30, weeklyMinutes: 60, restDays: [0, 1, 3, 4, 6] });
  assert.deepEqual(P.targets({ start: START }), { dailyMinutes: 300, weeklyMinutes: 1560, restDays: [3] }, 'the ready plan from a Thursday: Wednesday is off');
  assert.deepEqual(P.targets({ start: START, own: TWO_HOURS }), O.targets(own({})));
});

test('js/core/plan.js follows the learner\'s own plan day by day', () => {
  const s = { start: START, own: Object.assign({}, TWO_HOURS, { review: 5, hours: { ctfl: 10, sql: 6, iti: 20 } }) }, o = { settings: s, chapters: {}, examDone: '' };
  assert.equal(P.settings(s).own.minutes, 120); assert.equal(P.settings({ start: START }).own, null);
  assert.equal(P.settings({ start: '2026-12-25', own: TWO_HOURS }).start, '2026-12-25', 'the chosen day stays, a day off too');
  const d1 = P.dayPlan(START, o);
  assert.deepEqual([d1.kind, d1.phase, d1.step, d1.chapter], ['study', 'ctfl', 1, 1]); assert.deepEqual(d1.tasks, ['diag']); assert.deepEqual(d1.blocks[0].chapters, [1, 2]);
  assert.equal(P.dayPlan('2026-12-25', o).kind, 'review'); assert.equal(P.dayPlan('2026-12-26', o).kind, 'rest'); assert.equal(P.dayPlan('2026-12-23', o).kind, 'before');
  const p = P.ownPlan(s, ''), exam = P.dayPlan(P.addDays(p.examFrom, 0), o);
  assert.ok(Object.keys(p.days).every(d => P.phaseOf(d, s, '') === p.days[d].phase)); assert.equal(P.phaseOf(P.addDays(p.last, 1), s, ''), 'done'); assert.equal(P.dayPlan(P.addDays(p.last, 1), o).kind, 'done');
  assert.equal(exam.phase, 'exam');
  const c = P.countdowns(START, s, '');
  assert.equal(c.ctflWindow, p.examFrom); assert.equal(c.end, p.end); assert.equal(c.endDays, P.daysBetween(START, p.end));
  assert.equal(P.countdowns(START, { start: START }, '').end, undefined, 'the ready plan has no end of its own');
  // ITI only when it was chosen
  assert.equal(P.settings(s).itiDate, P.ITI_DATE); assert.equal(P.settings({ start: START, own: TWO_HOURS, itiDate: '2027-06-01' }).itiDate, '');
  const none = { start: START, own: { minutes: 60, days: [4], hours: { sql: 5 } } }, cn = P.countdowns(START, none, '');
  assert.deepEqual([cn.ctflWindow, cn.ctflDays, cn.iti, cn.itiDays], ['', null, '', null]);
});

test('ITI preparation gives its three parts turns, and SQL joins the problem solving only when it is not a subject of its own', () => {
  const s = { start: START, own: { minutes: 180, days: [0, 1, 2, 3, 4], hours: { iti: 30 } } }, o = { settings: s };
  assert.deepEqual(P.dayPlan(START, o).blocks.map(b => b.id), ['dsa', 'cps', 'interview']);
  const cps = own => Object.keys(P.ownPlan({ start: START, own }, '').days).flatMap(d => P.dayPlan(d, { settings: { start: START, own } }).blocks.filter(b => b.id === 'cps'));
  assert.ok(cps(s.own).some(b => b.sql)); assert.ok(cps(Object.assign({}, s.own, { hours: { iti: 30, sql: 10 } })).every(b => !b.sql));
});

test('the ticks of the ready plan count for the same subjects when a learner arranges a plan later', () => {
  const s = { start: '2026-12-19' }, kv = ['2026-12-19', '2026-12-20', '2026-12-23', '2026-12-24'].map(d => ({ id: 'plan:day:' + d, date: d, done: { ctfl: true, prog: true, lang: true, review: true } }));
  assert.deepEqual(P.ticked(kv, s, ''), { ctfl: 540, java: 120, english: 120, iq: 60, cpp: 60 });
  assert.deepEqual(P.ticked(kv, s, '', '2026-12-20'), { ctfl: 180, java: 60, english: 60 });
  assert.deepEqual(P.ticked([{ id: 'plan:day:2026-12-01', date: '2026-12-01', done: { ctfl: true } }, { id: 'timer' }], s, ''), {}, 'a day before the plan is not part of it');
  // the exam weeks have a CTFL part every day too, but its hours were for studying it and are done
  const inExam = P.addDays('2026-12-19', 36), o = { settings: { start: START, own: TWO_HOURS }, examDone: '' }, exam = P.addDays(P.ownPlan(o.settings, '').examFrom, 0), day = [0, 1, 2, 3, 4, 5, 6].map(k => P.addDays(exam, k)).find(d => P.dayPlan(d, o).kind === 'study');
  assert.equal(P.dayPlan(inExam, { settings: s }).phase, 'exam'); assert.deepEqual(P.ticked([{ id: 'plan:day:' + inExam, date: inExam, done: { ctfl: true, prog: true } }], s, ''), { java: 60 });
  assert.equal(P.dayPlan(day, o).blocks[0].id, 'ctfl'); assert.deepEqual(P.ticked([{ id: 'plan:day:' + day, date: day, done: { ctfl: true } }], o.settings, ''), {});
  assert.equal(P.topicOf({ id: 'courses' }), 'practice'); assert.equal(P.topicOf({ id: 'dsa' }), 'iti'); assert.equal(P.topicOf({ id: 'review' }), '');
});

test('a stage is announced once, on its first study day', () => {
  const o = { settings: { start: '2026-12-19' }, examDone: '' }, seen = [];
  for (let k = 0; k < 90; k++) { const x = P.stageStart(P.addDays('2026-12-19', k), o); if (x) seen.push([k, x]); }
  assert.deepEqual(seen, [[0, 'ctfl1'], [7, 'ctfl2'], [14, 'ctfl3'], [21, 'ctfl4'], [28, 'ctfl5'], [35, 'exam'], [49, 'bridge'], [56, 'iti']]);
  const mine = { settings: { start: START, own: { minutes: 120, days: [1, 5], review: 0, hours: { ctfl: 10, java: 20 } } }, examDone: '' }, own2 = [];
  const p = P.ownPlan(mine.settings, ''); Object.keys(p.days).sort().forEach(d => { const x = P.stageStart(d, mine); if (x) own2.push(x); });
  assert.deepEqual(own2, ['ctfl1', 'ctfl2', 'ctfl3', 'ctfl4', 'ctfl5', 'exam', 'own']);
});
