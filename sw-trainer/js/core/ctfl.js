/* CTFL exam helpers: the official exam structure, chapter-stratified mock selection, the official
   sample exam log, and the CTFL gate. Pure & testable; it never edits records. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.ctfl = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** ISTQB CTFL v4.0 exam: Exam Structure Tables v1.18 (checked 2026-12-17); the same numbers in v1.21 of 2026-11-09 (checked 2026-12-19). */
  var OFFICIAL = {
    questions: 40, minutes: 60, minutesNonNative: 75, passMark: 26, passPct: 65,
    chapters: { 1: 8, 2: 6, 3: 4, 4: 11, 5: 9, 6: 2 },
    kLevels: { K1: 8, K2: 24, K3: 8 },
    /** Questions per chapter and K-level (the same tables, checked 2026-12-18). */
    cells: { 1: { K1: 2, K2: 6 }, 2: { K1: 2, K2: 4 }, 3: { K1: 2, K2: 2 }, 4: { K2: 6, K3: 5 }, 5: { K1: 1, K2: 5, K3: 3 }, 6: { K1: 1, K2: 1 } },
    source: 'ISTQB CTFL v4.0 Exam Structure Tables v1.21 (2026-11-09; same CTFL numbers as v1.18), checked 2026-12-19'
  };
  /** The booking rule of the CTFL + ITI plan (2026-12-18, ASSESSMENT.md): two different official sample sets, first
      attempts, closed book and within the time limit, each at 30/40 or more. SW Trainer mocks are practice only. */
  var BOOK = { score: 30, sets: 2 };
  var GATE_PCT = 75;
  var SAMPLE_SETS = ['A', 'B', 'C', 'D'];
  var CHAPTERS = [1, 2, 3, 4, 5, 6];

  /** Chapter 1-6 of a question, from its learning objective or its "CTFL x.y" / "CTFL Ch.x" label; 0 if unknown. */
  function chapterOf(q) {
    var m = /^FL-(\d)/.exec((q && q.lo) || '') || /CTFL\s*(?:Ch\.?\s*)?(\d)/i.exec((q && q.chapter) || '');
    return m ? +m[1] : 0;
  }

  /** K1-K3 of a question, from its kLevel or a "(K2)" in its chapter label; '' if unknown. */
  function kLevelOf(q) {
    var k = (q && q.kLevel) || ((/\((K[1-3])\)/.exec((q && q.chapter) || '') || [])[1]) || '';
    return /^K[1-3]$/.test(k) ? k : '';
  }

  function cellKeys() {
    var out = [];
    CHAPTERS.forEach(function (c) { Object.keys(OFFICIAL.cells[c]).forEach(function (k) { out.push({ c: c, k: k, n: OFFICIAL.cells[c][k] }); }); });
    return out;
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

  /** How many more mocks of n questions can be drawn with only unseen questions in the official mix
      (for a full 40-question mock: per chapter and K-level). */
  function freshMocksLeft(pool, used, n) {
    n = n || OFFICIAL.questions;
    if (n === OFFICIAL.questions) {
      var freeCell = {};
      pool.forEach(function (x) { if (!used[x.id]) { var key = chapterOf(x) + kLevelOf(x); freeCell[key] = (freeCell[key] || 0) + 1; } });
      return Math.min.apply(null, cellKeys().map(function (cell) { return Math.floor((freeCell[cell.c + cell.k] || 0) / cell.n); }));
    }
    var q = quotas(n), free = {};
    pool.forEach(function (x) { if (!used[x.id]) { var c = chapterOf(x); free[c] = (free[c] || 0) + 1; } });
    return Math.min.apply(null, CHAPTERS.filter(function (c) { return q[c] > 0; }).map(function (c) { return Math.floor((free[c] || 0) / q[c]); }));
  }

  /**
   * Pick n questions in the official chapter mix; a full 40-question mock also follows the official K-level
   * split inside each chapter. Unseen questions come first; a short cell is topped up from its chapter, then
   * from the rest of the pool. Ordered by chapter.
   * Returns { questions, repeats (ids seen in earlier mocks), mix ({chapter: count}), cells ({'4K3': count}) }.
   */
  function pickMock(pool, n, used, rand) {
    rand = rand || Math.random; used = used || {};
    n = Math.max(0, Math.min(n, pool.length));
    var q = quotas(n), byCh = {}, picked = [], taken = {};
    pool.forEach(function (x) { var c = chapterOf(x); (byCh[c] = byCh[c] || []).push(x); });
    function ordered(list) {
      return shuffle(list.filter(function (x) { return !used[x.id]; }), rand).concat(shuffle(list.filter(function (x) { return used[x.id]; }), rand));
    }
    function take(list, k) {
      ordered(list.filter(function (x) { return !taken[x.id]; })).slice(0, k).forEach(function (x) { picked.push(x); taken[x.id] = 1; });
    }
    if (n === OFFICIAL.questions) {
      cellKeys().forEach(function (cell) {
        take((byCh[cell.c] || []).filter(function (x) { return kLevelOf(x) === cell.k; }), cell.n);
      });
    }
    CHAPTERS.forEach(function (c) {
      var have = picked.filter(function (x) { return chapterOf(x) === c; }).length;
      if (have < q[c]) take(byCh[c] || [], q[c] - have);
    });
    if (picked.length < n) {
      ordered(pool.filter(function (x) { return !taken[x.id]; })).slice(0, n - picked.length).forEach(function (x) { picked.push(x); taken[x.id] = 1; });
    }
    var rank = {}; picked.forEach(function (x, i) { rank[x.id] = i; });
    picked.sort(function (a, b) { return (chapterOf(a) - chapterOf(b)) || (rank[a.id] - rank[b.id]); });
    var mix = {}, cells = {};
    picked.forEach(function (x) { var c = chapterOf(x); mix[c] = (mix[c] || 0) + 1; var key = c + kLevelOf(x); cells[key] = (cells[key] || 0) + 1; });
    return { questions: picked, repeats: picked.filter(function (x) { return used[x.id]; }).map(function (x) { return x.id; }), mix: mix, cells: cells };
  }

  /** True when a mock has the official chapter mix; when cells are given, also the official K-level split. */
  function isOfficialMix(mix, cells) {
    var chaptersOk = CHAPTERS.every(function (c) { return (mix[c] || 0) === OFFICIAL.chapters[c]; });
    if (!chaptersOk || !cells) return chaptersOk;
    var expected = 0;
    var ok = cellKeys().every(function (cell) { expected += cell.n; return (cells[cell.c + cell.k] || 0) === cell.n; });
    var total = Object.keys(cells).reduce(function (a, k) { return a + cells[k]; }, 0);
    return ok && total === expected;
  }

  /** Correct answers per K-level for a finished auto-scored mock. */
  function kBreakdown(questions, answers) {
    var rows = {};
    questions.forEach(function (q) {
      var k = kLevelOf(q) || '?', r = rows[k] = rows[k] || { k: k, correct: 0, total: 0, official: OFFICIAL.kLevels[k] || 0 };
      r.total++;
      if ((answers[q.id] || {}).option === q.correct) r.correct++;
    });
    return Object.keys(rows).sort().map(function (k) { return rows[k]; });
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
      missesReviewed: !!input.missesReviewed,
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

  /** Why a record does or does not count toward the booking rule: '' when it counts, else an i18n key. */
  function gateReason(e, first) {
    if (!e || !e.finalized) return 'gateWhyUnfinished';
    if (e.mode === 'ctfl') return 'gateWhyMock';
    if (e.mode !== 'ctfl-official') return 'gateWhyMode';
    if (!e.independent) return 'gateWhyAssisted';
    if (!e.withinTime) return 'gateWhyUntimed';
    if ((first || firstOfficialIds([e]))[e.officialSet] !== e.id) return 'gateWhyRepeatSet';
    if (!(e.score >= BOOK.score)) return 'gateWhyScore';
    return '';
  }

  /**
   * CTFL gate = the plan's booking rule: two different official sample sets whose first recorded attempt was closed
   * book, within the time limit and 30/40 or more. Returns { passed, sets: [set letters that count], counted: [ids] }.
   */
  function gate(exams) {
    exams = exams || [];
    var first = firstOfficialIds(exams), sets = [], counted = [];
    exams.forEach(function (e) {
      if (gateReason(e, first)) return;
      counted.push(e.id); if (sets.indexOf(e.officialSet) < 0) sets.push(e.officialSet);
    });
    sets.sort();
    return { passed: sets.length >= BOOK.sets, sets: sets, counted: counted, need: BOOK.sets, score: BOOK.score };
  }

  return {
    OFFICIAL: OFFICIAL, GATE_PCT: GATE_PCT, BOOK: BOOK, SAMPLE_SETS: SAMPLE_SETS, CHAPTERS: CHAPTERS,
    chapterOf: chapterOf, kLevelOf: kLevelOf, kBreakdown: kBreakdown, quotas: quotas, pickMock: pickMock, freshMocksLeft: freshMocksLeft, isOfficialMix: isOfficialMix,
    chapterBreakdown: chapterBreakdown, officialRecord: officialRecord, firstOfficialIds: firstOfficialIds,
    gateReason: gateReason, gate: gate
  };
});
