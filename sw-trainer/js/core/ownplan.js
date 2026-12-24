/* A study plan of the learner's own: they choose the hours of a day, the weekdays they study, a review day, the subjects
   and the hours each one needs; everything else is worked out from that, day by day from the start. Pure & testable.
   The ready plan (js/core/plan.js) is what a learner follows when they choose nothing.
   How a day is shared: the main work (CTFL until its hours are done and through the two weeks for the real exam, then ITI
   preparation) gets about 60% of it, and the other subjects take turns in the rest. A subject that reached its hours drops
   out, and its time goes to what is left. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.ownplan = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * The subjects and the hours suggested for each; the learner can change them. ctfl, practice, java, cpp, english, iq and iti: what
   * the ready plan gives each one from its start to the ITI month. sql, api and auto: their hours in the app's own curriculum.
   */
  var HOURS = { ctfl: 75, practice: 15, api: 20, sql: 30, java: 75, cpp: 20, auto: 120, english: 55, iq: 40, iti: 165 };
  var TOPICS = Object.keys(HOURS);
  var ITI = ['dsa', 'cps', 'interview'];         // the three parts of ITI preparation
  var MIN_DAY = 30, MAX_DAY = 600, STEP = 30;    // minutes of a study day
  var MAX_HOURS = 600;                           // of one subject
  var REVIEW = 60, EXAM_DAYS = 14;               // the review day (shorter when the study days are); the days kept for the real CTFL exam after the study is done
  var LIMIT = 366 * 6;                           // a plan that is not over after six years has no finish date
  var ALL = [0, 1, 2, 3, 4, 5, 6];

  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dow(iso) { return new Date(iso + 'T00:00:00Z').getUTCDay(); }
  function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
  function floor5(n) { return Math.floor(n / 5) * 5; }

  /**
   * A record that makes a plan, or null. own = { minutes, days, review, hours, done }: minutes of a study day; days = the weekdays
   * studied (0 = Sunday … 6 = Saturday), at least one; review = the weekday of the one-hour review, or null; hours = { topic: hours },
   * at least one topic; done = { topic: minutes } studied before the plan's start, when a plan that already runs is arranged again.
   * Every weekday that is neither is off.
   */
  function clean(o) {
    if (!o || typeof o !== 'object') return null;
    var list = (Array.isArray(o.days) ? o.days : []).map(Number), days = ALL.filter(function (d) { return list.indexOf(d) >= 0; });
    var minutes = Math.round(Number(o.minutes) / STEP) * STEP, review = o.review === null || o.review === undefined || o.review === '' ? null : Number(o.review), hours = {}, done = {};
    TOPICS.forEach(function (t) {
      var h = Math.round(Number((o.hours || {})[t])), m = Math.round(Number((o.done || {})[t]));
      if (h >= 1) hours[t] = Math.min(h, MAX_HOURS);
      if (m >= 1) done[t] = Math.min(m, MAX_HOURS * 60);
    });
    if (!days.length || !Object.keys(hours).length || !(minutes >= MIN_DAY && minutes <= MAX_DAY)) return null;
    if (ALL.indexOf(review) < 0 || days.indexOf(review) >= 0) review = null;
    var out = { minutes: minutes, days: days, review: review, hours: hours };
    if (Object.keys(done).length) out.done = done;
    return out;
  }

  /**
   * How a day is shared: { main, parts: [minutes…] }. main = the main work; parts = the other subjects of that day: one to three of at
   * most 90 minutes beside the main work, one to four when they have the day to themselves. Together they are always the whole day.
   * alone = in a day too short to share (under an hour) the main work and the others take whole days, two to one: whose day it is.
   */
  function share(minutes, main, others, alone) {
    if (!others) return { main: main ? minutes : 0, parts: [] };
    if (main && minutes < 60) return alone ? { main: minutes, parts: [] } : { main: 0, parts: [minutes] };
    var rest = main ? minutes - Math.round(minutes * 0.6 / 15) * 15 : minutes, n = Math.min(others, main ? 3 : 4, Math.max(1, Math.round(rest / 60)));
    var each = main ? Math.min(90, floor5(rest / n)) : floor5(minutes / n), parts = [];
    for (var i = 0; i < n; i++) parts.push(i || main ? each : minutes - each * (n - 1));
    return { main: main ? minutes - each * n : 0, parts: parts };
  }

  /** study | review | rest: the day the learner chose to begin is always studied, and every other day goes by the weekdays they chose. */
  function kindOf(own, date, start) { var d = dow(date); return date === start || own.days.indexOf(d) >= 0 ? 'study' : d === own.review ? 'review' : 'rest'; }
  /** The first of the learner's weekly study days on or after a date. */
  function nextStudyDay(date, own) { while (own.days.indexOf(dow(date)) < 0) date = addDays(date, 1); return date; }

  /**
   * The whole plan from its start, assuming every study day is kept. Returns
   *   days    { date: { kind, phase, n, step, blocks: [{ id, minutes }] } } up to the last day with something to do
   *   finish  { topic: the day its hours are done } (the day before the start for one that needed nothing more), end = the last of them
   *           ('' when it is not over within six years), weeks = calendar weeks from the start to it
   *   steps   { 1-5: { from, to } } the five steps of the CTFL part; examFrom, examTo = the two weeks for the real exam ('' without CTFL)
   * phase: ctfl | exam | iti | own (only the other subjects are left). examDone = the day the real exam was taken, or ''.
   */
  function build(own, start, examDone) {
    var left = {}, finish = {}, days = {}, steps = {}, queue = [], before = addDays(start, -1), out = { start: start, days: days, finish: finish, steps: steps, examFrom: '', examTo: '', end: '', weeks: 0, last: start };
    var taken = examDone && examDone >= start ? examDone : '', n = 0, itiTurn = 0, goal = (own.hours.ctfl || 0) * 60;
    var open = function (t) { return left[t] > 0; };
    Object.keys(own.hours).forEach(function (t) {
      left[t] = own.hours[t] * 60 - ((own.done || {})[t] || 0);
      if (t === 'ctfl' && examDone && !taken) left[t] = goal = 0;                                 // the real exam was taken before this plan began: nothing left to study, no exam weeks
      if (!open(t)) finish[t] = before; else if (t !== 'ctfl' && t !== 'iti') queue.push(t);
    });
    var give = function (t, m, date) { left[t] -= m; if (left[t] <= 0) finish[t] = date; };
    for (var k = 0, date = start; k < LIMIT; k++, date = addDays(date, 1)) {
      if (taken && open('ctfl') && date > taken) { left.ctfl = 0; finish.ctfl = taken; }          // the real exam came before the hours were done
      if (goal && !open('ctfl') && !out.examFrom) { out.examFrom = addDays(finish.ctfl, 1); out.examTo = taken || addDays(finish.ctfl, EXAM_DAYS); }
      var phase = open('ctfl') ? 'ctfl' : out.examTo && date <= out.examTo ? 'exam' : open('iti') ? 'iti' : 'own';
      if (phase === 'own' && !queue.length) break;
      var kind = kindOf(own, date, start), day = days[date] = { kind: kind, phase: phase, n: 0, step: 0, blocks: [] };
      out.last = date;
      if (kind === 'review') day.blocks.push({ id: 'review', minutes: Math.min(REVIEW, own.minutes) });
      if (kind !== 'study') continue;
      day.n = ++n;
      var main = phase === 'own' ? '' : phase === 'iti' ? 'iti' : 'ctfl', sp = share(own.minutes, !!main, queue.length, n % 3 !== 0);
      if (main === 'ctfl' && phase === 'ctfl') {
        day.step = Math.min(5, Math.floor((goal - left.ctfl) * 5 / goal) + 1);
        steps[day.step] = { from: (steps[day.step] || day).from || date, to: date };
      }
      if (main === 'ctfl' && sp.main) { day.blocks.push({ id: 'ctfl', minutes: sp.main }); if (phase === 'ctfl') give('ctfl', sp.main, date); }
      if (main === 'iti' && sp.main) {
        var parts = Math.min(3, Math.max(1, Math.round(sp.main / 60))), each = floor5(sp.main / parts);
        for (var i = 0; i < parts; i++) day.blocks.push({ id: ITI[itiTurn++ % 3], minutes: i ? each : sp.main - each * (parts - 1) });
        give('iti', sp.main, date);
      }
      queue.splice(0, sp.parts.length).forEach(function (t, k) {
        day.blocks.push({ id: t, minutes: sp.parts[k] }); give(t, sp.parts[k], date);
        if (open(t)) queue.push(t);
      });
    }
    var over = TOPICS.every(function (t) { return !own.hours[t] || finish[t]; });
    if (over) { out.end = TOPICS.reduce(function (a, t) { return finish[t] > a ? finish[t] : a; }, start); out.weeks = Math.ceil((daysBetween(start, out.end) + 1) / 7); }
    return out;
  }

  /** The same plan is asked for many times while a page is drawn, so the last few are kept. */
  var kept = [];
  function plan(own, start, examDone) {
    var key = JSON.stringify([own, start, examDone || '']), hit = kept.filter(function (x) { return x.key === key; })[0];
    if (!hit) { kept.unshift(hit = { key: key, plan: build(own, start, examDone) }); kept.length = Math.min(kept.length, 6); }
    return hit.plan;
  }

  /** The study targets that go with it: minutes a day and a week, and the weekdays off. */
  function targets(own) {
    return { dailyMinutes: own.minutes, weeklyMinutes: own.minutes * own.days.length + (own.review === null ? 0 : Math.min(REVIEW, own.minutes)),
      restDays: ALL.filter(function (d) { return own.days.indexOf(d) < 0 && d !== own.review; }) };
  }
  /** What the form shows first: two hours on five days from the start day, CTFL and hands-on practice. */
  function suggestion(start) {
    return { minutes: 120, days: ALL.filter(function (d) { return [0, 1, 2, 3, 4].some(function (k) { return dow(addDays(start, k)) === d; }); }), review: null, hours: { ctfl: HOURS.ctfl, practice: HOURS.practice } };
  }

  return { TOPICS: TOPICS, HOURS: HOURS, MIN_DAY: MIN_DAY, MAX_DAY: MAX_DAY, STEP: STEP, MAX_HOURS: MAX_HOURS, EXAM_DAYS: EXAM_DAYS,
    clean: clean, share: share, kindOf: kindOf, nextStudyDay: nextStudyDay, build: build, plan: plan, targets: targets, suggestion: suggestion };
});
