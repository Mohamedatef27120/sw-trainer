/* Mastery gates from ASSESSMENT.md, as checklists the app can verify from saved records. Pure & testable.
   A gate passes only when every check passes; nothing here is estimated or averaged, and a missing check
   says exactly what is still needed. Thresholds are the learner's own training targets, not ITI's. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ctfl.js'));
  else { root.BI = root.BI || {}; root.BI.gates = factory(root.BI.ctfl); }
})(typeof self !== 'undefined' ? self : this, function (CTFL) {
  'use strict';

  /** Exam mode, target and evidence per gate (the Domain names match the gate table in the content). */
  var DEFS = [
    { domain: 'CTFL', pct: 90, ctfl: true },
    { domain: 'Manual/design and reports', pct: 90, exams: ['manual'], labWeeks: [1, 2, 3, 4], tcExecuted: 1, bugsComplete: 1 },
    { domain: 'API and SQL', pct: 85, exams: ['api', 'sql'], apiLogs: 1, sqlRuns: 1 },
    { domain: 'Technical foundations', pct: 85, exams: ['foundations'], labWeeks: [5, 6, 7] },
    { domain: 'Programming and OOP', pct: 85, exams: ['java'], labWeeks: [8, 9, 10, 11] },
    { domain: 'Automation', pct: 85, exams: ['automation'], labWeeks: [12, 13, 14, 15] },
    { domain: 'GenAI and extensions', pct: 85, exams: ['genai'], labWeeks: [16, 17, 18] },
    { domain: 'Capstone and interview', pct: 85, exams: ['mixed'], labWeeks: [19, 20] }
  ];

  function day(iso) { return String(iso || '').slice(0, 10); }

  /** Independent, finalized, unseen (no repeated questions) and at or above the target. */
  function examQualifies(e, mode, pct) {
    return !!e && e.mode === mode && !!e.finalized && !!e.independent && !(e.repeats || []).length &&
      typeof e.scorePct === 'number' && e.scorePct >= pct;
  }

  /** Questions missed in a finished auto-scored mock (unanswered counts as missed). */
  function missedIds(e, correctOf) {
    return (e.questionIds || []).filter(function (id) { return correctOf[id] && ((e.answers || {})[id] || {}).option !== correctOf[id]; });
  }

  /**
   * "Correct every missed concept" (ASSESSMENT.md): every missed question is linked to a weakness, and a review of
   * that weakness was passed on or after the exam day. Official sample results carry the learner's own statement.
   */
  function missesCorrected(e, d) {
    if (e.mode === 'ctfl-official') return { ok: !!e.missesReviewed, open: e.missesReviewed ? [] : ['?'] };
    var open = missedIds(e, d.correctOf).filter(function (qid) {
      var wids = d.weaknesses.filter(function (w) { return (w.questionIds || []).indexOf(qid) >= 0; }).map(function (w) { return w.id; });
      if (!wids.length) return true;
      return !d.reviews.some(function (r) {
        return r.status === 'Done' && day(r.completedAt) >= day(e.finishedAt) && (r.weaknessIds || []).some(function (w) { return wids.indexOf(w) >= 0; });
      });
    });
    return { ok: !open.length, open: open };
  }

  function labsDone(weeks, d) {
    return d.labTasks.filter(function (l) { return weeks.indexOf(l.week) >= 0 && (d.kv['lab:' + l.id] || {}).status === 'Completed'; }).length;
  }

  function hasEvidence(tc) { return (tc.evidence || []).length > 0 || !!String(tc.evidenceNote || '').trim(); }

  /**
   * data: { exams, weaknesses, reviews, testCases, bugs, sqlRuns, apiLogs, labTasks:[{id,week}], kv:{id:record},
   *         correctOf:{questionId: letter} }   opts: { validateBug: fn(bug) -> [problems] }
   * Returns [{ domain, pct, passed, checks:[{key, ok, have, need, detail}] }].
   */
  function evaluate(data, opts) {
    opts = opts || {};
    var d = {};
    ['exams', 'weaknesses', 'reviews', 'testCases', 'bugs', 'sqlRuns', 'apiLogs', 'labTasks'].forEach(function (k) { d[k] = (data && data[k]) || []; });
    d.kv = (data && data.kv) || {}; d.correctOf = (data && data.correctOf) || {};
    return DEFS.map(function (g) {
      var checks = [];
      if (g.ctfl) {
        var first = CTFL.firstOfficialIds(d.exams), counted = d.exams.filter(function (e) { return !CTFL.gateReason(e, first); });
        var corrected = counted.filter(function (e) { return missesCorrected(e, d).ok; });
        var days = {}, daysCorrected = {};
        counted.forEach(function (e) { days[day(e.finishedAt)] = 1; });
        corrected.forEach(function (e) { daysCorrected[day(e.finishedAt)] = 1; });
        var open = [];
        counted.forEach(function (e) { open = open.concat(missesCorrected(e, d).open.filter(function (q) { return q !== '?'; })); });
        checks.push({ key: 'ctflTwoDays', ok: Object.keys(days).length >= 2, have: Object.keys(days).length, need: 2 });
        checks.push({ key: 'ctflMissesCorrected', ok: Object.keys(daysCorrected).length >= 2, have: Object.keys(daysCorrected).length, need: 2,
          detail: open.length ? open.slice(0, 12).join(', ') : '' });
      }
      (g.exams || []).forEach(function (m) {
        var best = d.exams.filter(function (e) { return e.mode === m && e.finalized && e.independent; })
          .reduce(function (b, e) { return Math.max(b, typeof e.scorePct === 'number' ? e.scorePct : 0); }, 0);
        var ok = d.exams.some(function (e) { return examQualifies(e, m, g.pct); });
        checks.push({ key: 'exam', mode: m, ok: ok, have: Math.round(best), need: g.pct });
      });
      if (g.tcExecuted) {
        var tcs = d.testCases.filter(function (t) { return !/imported/i.test(t.fieldsOrigin || '') && (t.status === 'Pass' || t.status === 'Fail') && hasEvidence(t); }).length;
        checks.push({ key: 'tcExecuted', ok: tcs >= g.tcExecuted, have: tcs, need: g.tcExecuted });
      }
      if (g.bugsComplete) {
        // observed, or labelled hypothetical when no real defect was found (ASSESSMENT.md); either way written in full
        var bugs = d.bugs.filter(function (b) {
          return (b.kind === 'observed' || b.kind === 'hypothetical') && (!opts.validateBug || !opts.validateBug(b).length) &&
            ['steps', 'expected', 'actual', 'environment'].every(function (k) { return String(b[k] || '').trim(); });
        }).length;
        checks.push({ key: 'bugsComplete', ok: bugs >= g.bugsComplete, have: bugs, need: g.bugsComplete });
      }
      if (g.apiLogs) {
        var api = d.apiLogs.filter(function (r) { return r.result === 'Pass' || r.result === 'Fail'; }).length;
        checks.push({ key: 'apiLogs', ok: api >= g.apiLogs, have: api, need: g.apiLogs });
      }
      if (g.sqlRuns) {
        var sql = d.sqlRuns.filter(function (r) { return String(r.actual || '').trim() && !/^Not run/i.test(r.env || ''); }).length;
        checks.push({ key: 'sqlRuns', ok: sql >= g.sqlRuns, have: sql, need: g.sqlRuns });
      }
      if (g.labWeeks) {
        var labs = labsDone(g.labWeeks, d);
        checks.push({ key: 'labs', weeks: g.labWeeks, ok: labs >= 1, have: labs, need: 1 });
      }
      return { domain: g.domain, pct: g.pct, passed: checks.every(function (c) { return c.ok; }), checks: checks };
    });
  }

  return { DEFS: DEFS, evaluate: evaluate, examQualifies: examQualifies, missedIds: missedIds, missesCorrected: missesCorrected };
});
