/* CTFL exam helpers: the official exam structure, chapter-stratified mock selection, the official
   sample exam log, and the CTFL gate. Pure & testable; it never edits records. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.ctfl = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** ISTQB CTFL v4.0 exam: Exam Structure Tables v1.18, checked 2026-12-17. */
  var OFFICIAL = {
    questions: 40, minutes: 60, minutesNonNative: 75, passMark: 26, passPct: 65,
    chapters: { 1: 8, 2: 6, 3: 4, 4: 11, 5: 9, 6: 2 },
    kLevels: { K1: 8, K2: 24, K3: 8 },
    source: 'ISTQB CTFL v4.0 Exam Structure Tables v1.18 (checked 2026-12-17)'
  };
  /** The learner's own gate (ASSESSMENT.md): 90% on two distinct unseen full timed mocks on different days. */
  var GATE_PCT = 90;
  var SAMPLE_SETS = ['A', 'B', 'C', 'D'];
  var CHAPTERS = [1, 2, 3, 4, 5, 6];

  /** Chapter 1-6 of a question, from its learning objective or its "CTFL x.y" / "CTFL Ch.x" label; 0 if unknown. */
  function chapterOf(q) {
    var m = /^FL-(\d)/.exec((q && q.lo) || '') || /CTFL\s*(?:Ch\.?\s*)?(\d)/i.exec((q && q.chapter) || '');
    return m ? +m[1] : 0;
  }

  /** Split n questions over the official chapter mix (largest remainder; ties go to the lower chapter). */
  function quotas(n) {
    var out = {}, rest = [], given = 0;
    CHAPTERS.forEach(function (c) {
      var exact = n * OFFICIAL.chapters[c] / OFFICIAL.questions;
      out[c] = Math.floor(exact); given += out[c]; rest.push({ c: c, r: exact - out[c] });
    });
    rest.sort(function (a, b) { return (b.r - a.r) || (a.c - b.c); });
    for (var i = 0; given < n; i++, given++) out[rest[i % rest.length].c]++;
    return out;
  }

  function shuffle(a, rand) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /** How many more mocks of n questions can be drawn with only unseen questions in the official mix. */
  function freshMocksLeft(pool, used, n) {
    n = n || OFFICIAL.questions;
    var q = quotas(n), free = {};
    pool.forEach(function (x) { if (!used[x.id]) { var c = chapterOf(x); free[c] = (free[c] || 0) + 1; } });
    return Math.min.apply(null, CHAPTERS.filter(function (c) { return q[c] > 0; }).map(function (c) { return Math.floor((free[c] || 0) / q[c]); }));
  }

  /**
   * Pick n questions in the official chapter mix. Inside each chapter unseen questions come first;
   * a chapter without enough questions is topped up from the rest of the pool. Ordered by chapter.
   * Returns { questions, repeats (ids seen in earlier mocks), mix ({chapter: count}) }.
   */
  function pickMock(pool, n, used, rand) {
    rand = rand || Math.random; used = used || {};
    n = Math.max(0, Math.min(n, pool.length));
    var q = quotas(n), byCh = {}, picked = [], taken = {};
    pool.forEach(function (x) { var c = chapterOf(x); (byCh[c] = byCh[c] || []).push(x); });
    function ordered(list) {
      return shuffle(list.filter(function (x) { return !used[x.id]; }), rand).concat(shuffle(list.filter(function (x) { return used[x.id]; }), rand));
    }
    CHAPTERS.forEach(function (c) {
      ordered(byCh[c] || []).slice(0, q[c]).forEach(function (x) { picked.push(x); taken[x.id] = 1; });
    });
    if (picked.length < n) {
      ordered(pool.filter(function (x) { return !taken[x.id]; })).slice(0, n - picked.length).forEach(function (x) { picked.push(x); taken[x.id] = 1; });
    }
    var rank = {}; picked.forEach(function (x, i) { rank[x.id] = i; });
    picked.sort(function (a, b) { return (chapterOf(a) - chapterOf(b)) || (rank[a.id] - rank[b.id]); });
    var mix = {}; picked.forEach(function (x) { var c = chapterOf(x); mix[c] = (mix[c] || 0) + 1; });
    return { questions: picked, repeats: picked.filter(function (x) { return used[x.id]; }).map(function (x) { return x.id; }), mix: mix };
  }

  /** True when a mock has the official length and chapter mix. */
  function isOfficialMix(mix) {
    return CHAPTERS.every(function (c) { return (mix[c] || 0) === OFFICIAL.chapters[c]; });
  }

  /** Correct answers per chapter for a finished auto-scored mock. */
  function chapterBreakdown(questions, answers) {
    var rows = {};
    questions.forEach(function (q) {
      var c = chapterOf(q), r = rows[c] = rows[c] || { chapter: c, correct: 0, total: 0, official: OFFICIAL.chapters[c] || 0 };
      r.total++;
      if ((answers[q.id] || {}).option === q.correct) r.correct++;
    });
    return Object.keys(rows).map(function (k) { return rows[k]; }).sort(function (a, b) { return a.chapter - b.chapter; });
  }

  function isIsoDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
    var d = new Date(s + 'T00:00:00Z');
    return !isNaN(d) && d.toISOString().slice(0, 10) === s;
  }

  /**
   * Check a self-reported official sample exam result. Returns { errors: [i18n keys], record }.
   * today is the learner's local date (YYYY-MM-DD); results from the future are refused.
   */
  function officialRecord(input, today) {
    var errors = [], set = String(input.set || '').toUpperCase(), date = String(input.date || '');
    var score = Number(input.score), used = Number(input.minutesUsed), nonNative = !!input.nonNative;
    if (SAMPLE_SETS.indexOf(set) < 0) errors.push('offErrSet');
    if (!isIsoDate(date) || (today && date > today)) errors.push('offErrDate');
    if (!(score >= 0 && score <= OFFICIAL.questions && Math.floor(score) === score) || input.score === '' || input.score == null) errors.push('offErrScore');
    if (!(used >= 1 && used <= 240 && Math.floor(used) === used)) errors.push('offErrMinutes');
    var limit = nonNative ? OFFICIAL.minutesNonNative : OFFICIAL.minutes;
    var record = errors.length ? null : {
      mode: 'ctfl-official', officialSet: set, selfReported: true, independent: !!input.independent,
      score: score, max: OFFICIAL.questions, scorePct: Math.round(1000 * score / OFFICIAL.questions) / 10,
      passedOfficial: score >= OFFICIAL.passMark, limitMin: limit, minutesUsed: used, withinTime: used <= limit,
      nonNative: nonNative, note: String(input.note || '').trim().slice(0, 500),
      fullLength: true, finalized: true, status: 'finalized', questionIds: [], answers: {},
      startedAt: date + 'T12:00:00.000Z', finishedAt: date + 'T12:00:00.000Z', submittedAt: date + 'T12:00:00.000Z'
    };
    return { errors: errors, record: record };
  }

  /** The first recorded attempt of each official set (by date, then creation) is the only fresh one. */
  function firstOfficialIds(exams) {
    var first = {};
    exams.filter(function (e) { return e.mode === 'ctfl-official'; })
      .sort(function (a, b) { return (a.finishedAt || '') < (b.finishedAt || '') ? -1 : (a.finishedAt || '') > (b.finishedAt || '') ? 1 : ((a.createdAt || '') < (b.createdAt || '') ? -1 : 1); })
      .forEach(function (e) { if (!first[e.officialSet]) first[e.officialSet] = e.id; });
    return first;
  }

  /** Why a record does or does not count toward the gate: '' when it counts, else an i18n key. */
  function gateReason(e, first) {
    if (!e || !e.finalized) return 'gateWhyUnfinished';
    if (e.mode !== 'ctfl' && e.mode !== 'ctfl-official') return 'gateWhyMode';
    if (!e.independent) return 'gateWhyAssisted';
    if (e.mode === 'ctfl') {
      if (!e.fullLength) return 'gateWhyShort';
      if (e.repeats && e.repeats.length) return 'gateWhyRepeats';
      if (e.durationMin != null && e.durationMin > OFFICIAL.minutesNonNative) return 'gateWhyUntimed';
    } else {
      if (!e.withinTime) return 'gateWhyUntimed';
      if ((first || firstOfficialIds([e]))[e.officialSet] !== e.id) return 'gateWhyRepeatSet';
    }
    if (!(e.scorePct >= GATE_PCT)) return 'gateWhyScore';
    return '';
  }

  /**
   * CTFL gate: two qualifying results on different days. A result qualifies when it is independent,
   * scores >= 90%, and is either a full unseen app mock within 75 minutes or the first recorded
   * attempt of an official sample set, kept to its time limit.
   */
  function gate(exams) {
    exams = exams || [];
    var first = firstOfficialIds(exams), days = {}, counted = [];
    exams.forEach(function (e) {
      if (gateReason(e, first)) return;
      counted.push(e.id); days[String(e.finishedAt || '').slice(0, 10)] = 1;
    });
    var list = Object.keys(days).sort();
    return { passed: list.length >= 2, days: list, counted: counted };
  }

  return {
    OFFICIAL: OFFICIAL, GATE_PCT: GATE_PCT, SAMPLE_SETS: SAMPLE_SETS, CHAPTERS: CHAPTERS,
    chapterOf: chapterOf, quotas: quotas, pickMock: pickMock, freshMocksLeft: freshMocksLeft, isOfficialMix: isOfficialMix,
    chapterBreakdown: chapterBreakdown, officialRecord: officialRecord, firstOfficialIds: firstOfficialIds,
    gateReason: gateReason, gate: gate
  };
});
