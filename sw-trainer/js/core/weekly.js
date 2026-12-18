/* Weekly review (ASSESSMENT.md): theory, practice, communication, coverage and outstanding blockers, reported
   separately — never one mastery percentage. Counts only what the saved records show for the chosen 7 days.
   Pure & testable; it never edits records. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.weekly = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PASS_RATIO = 0.8; // same line as the readiness page and the mastery rule

  function day(v) { return String(v || '').slice(0, 10); }
  function inRange(v, r) { var d = day(v); return !!d && d >= r.from && d <= r.to; }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

  /** The 7 days that end on `to` (inclusive). */
  function range(to) { return { from: addDays(to, -6), to: to }; }

  function passed(a) {
    var s = a.assessment || {};
    if (s.mode === 'auto-mcq') return s.correct === true;
    return s.score != null && !!s.max && s.score / s.max >= PASS_RATIO;
  }

  /**
   * data: { attempts, exams, testCases, bugs, sqlRuns, apiLogs, reviews, weaknesses, studySessions, blockStatus,
   *         kv:{id:record}, subjectOf:{questionId:subject}, typeOf:{questionId:type}, blocksPlanned:[blockId] }
   * Returns { range, time, theory, practice, communication, coverage, blockers } — counts only.
   */
  function summarize(data, r) {
    var d = data || {}, L = function (k) { return d[k] || []; }, kv = d.kv || {}, subjectOf = d.subjectOf || {}, typeOf = d.typeOf || {};
    var att = L('attempts').filter(function (a) { return !a.historical && inRange(a.timestamp, r); });
    var indep = att.filter(function (a) { return a.assistance === 'independent'; });
    var bySubject = {};
    att.forEach(function (a) {
      var s = subjectOf[a.questionId] || 'other', row = bySubject[s] = bySubject[s] || { subject: s, answered: 0, independent: 0, passedIndependent: 0 };
      row.answered++;
      if (a.assistance === 'independent') { row.independent++; if (passed(a)) row.passedIndependent++; }
    });
    var exams = L('exams').filter(function (e) { return e.finalized && inRange(e.finishedAt, r); }).map(function (e) {
      return { id: e.id, mode: e.mode, label: e.modeLabel || e.mode, scorePct: e.scorePct, independent: !!e.independent,
        fresh: !(e.repeats || []).length, selfReported: !!e.selfReported };
    });
    var executions = 0;
    L('testCases').forEach(function (t) {
      (t.history || []).forEach(function (h) { if (h.type === 'execution' && inRange(h.date, r) && /^(Pass|Fail)/.test(h.note || '')) executions++; });
    });
    var kvIn = function (prefix) {
      return Object.keys(kv).filter(function (k) { return k.indexOf(prefix) === 0 && kv[k].status === 'Completed' && inRange(kv[k].date, r); }).length;
    };
    var english = att.filter(function (a) { return subjectOf[a.questionId] === 'english' && typeOf[a.questionId] === 'written'; });
    var minutes = Math.round(L('studySessions').filter(function (s) { return inRange(s.date, r); }).reduce(function (t, s) { return t + (s.netMs || 0); }, 0) / 60000);
    var studyDays = {}; L('studySessions').forEach(function (s) { if (inRange(s.date, r) && s.netMs > 0) studyDays[day(s.date)] = 1; });
    var blocksDone = L('blockStatus').filter(function (b) { return b.status === 'Completed' && inRange(b.date, r); }).map(function (b) { return b.id; });
    var planned = d.blocksPlanned || [];
    var plannedDone = planned.filter(function (id) { return blocksDone.indexOf(id) >= 0 || ((L('blockStatus').filter(function (b) { return b.id === id; })[0] || {}).status === 'Completed'); });
    var reviewsDone = L('reviews').filter(function (x) { return inRange(x.completedAt, r) && /^Done/.test(x.status || ''); });

    return {
      range: r,
      time: { minutes: minutes, days: Object.keys(studyDays).length },
      theory: {
        answered: att.length, independent: indep.length, assisted: att.length - indep.length,
        passedIndependent: indep.filter(passed).length,
        bySubject: Object.keys(bySubject).sort().map(function (k) { return bySubject[k]; }),
        exams: exams,
        reviewsPassed: reviewsDone.filter(function (x) { return x.status === 'Done'; }).length,
        reviewsNeedPractice: reviewsDone.filter(function (x) { return x.status !== 'Done'; }).length
      },
      practice: {
        executions: executions,
        bugs: L('bugs').filter(function (b) { return inRange(b.createdAt || b.updatedAt, r); }).length,
        labs: kvIn('lab:'), external: kvIn('ext:'),
        sqlRuns: L('sqlRuns').filter(function (x) { return inRange(x.date, r) && String(x.actual || '').trim(); }).length,
        apiLogs: L('apiLogs').filter(function (x) { return inRange(x.date, r) && (x.result === 'Pass' || x.result === 'Fail'); }).length
      },
      communication: {
        writingAnswered: english.length,
        writingWithFeedback: english.filter(function (a) { return !!a.feedbackDetail; }).length,
        speakingDrills: Object.keys(kv).filter(function (k) { return /^speak:/.test(k) && inRange(kv[k].date, r); }).length
      },
      coverage: { blocksCompleted: blocksDone.length, plannedThisWeek: planned.length, plannedDone: plannedDone.length },
      blockers: {
        overdueReviews: L('reviews').filter(function (x) { return x.status === 'Pending' && x.due < r.to; }).length,
        highWeaknesses: L('weaknesses').filter(function (w) { return w.status !== 'Mastered' && /High/.test(w.priority || ''); }).length,
        blockedTests: L('testCases').filter(function (t) { return t.status === 'Blocked'; }).length,
        blockedBlocks: L('blockStatus').filter(function (b) { return b.status === 'Blocked'; }).length,
        ungraded: L('attempts').filter(function (a) {
          return !a.historical && typeOf[a.questionId] && typeOf[a.questionId] !== 'mcq' && String(a.originalAnswer || '').trim() && !a.feedbackDetail &&
            (!a.assessment || a.assessment.mode === 'pending' || a.assessment.mode === 'self-check');
        }).length,
        openQuestionReports: Object.keys(kv).filter(function (k) { return /^qissue:/.test(k) && kv[k].status === 'open'; }).length
      }
    };
  }

  /** Markdown for the weekly review, with the learner's numbers only (no answers). */
  function markdown(s, t) {
    t = t || function (k) { return k; };
    var L = [];
    L.push('# ' + t('weeklyTitle') + ' — ' + s.range.from + ' → ' + s.range.to, '');
    L.push(t('weeklyNoScore'), '');
    L.push('## ' + t('wkTime'), '- ' + t('wkMinutes') + ': ' + s.time.minutes + ' · ' + t('wkDays') + ': ' + s.time.days, '');
    L.push('## ' + t('wkTheory'),
      '- ' + t('wkAnswered') + ': ' + s.theory.answered + ' (' + t('wkIndependent') + ' ' + s.theory.independent + ', ' + t('wkAssisted') + ' ' + s.theory.assisted + ')',
      '- ' + t('wkPassedIndependent') + ': ' + s.theory.passedIndependent,
      '- ' + t('wkReviews') + ': ' + s.theory.reviewsPassed + ' ✓ / ' + s.theory.reviewsNeedPractice + ' ✗');
    s.theory.bySubject.forEach(function (b) { L.push('  - ' + b.subject + ': ' + b.answered + ' / ' + b.independent + ' / ' + b.passedIndependent); });
    s.theory.exams.forEach(function (e) {
      L.push('- ' + e.label + ': ' + (e.scorePct == null ? '—' : e.scorePct + '%') + (e.independent ? '' : ' (' + t('wkAssisted') + ')') +
        (e.fresh ? '' : ' (' + t('wkRepeat') + ')') + (e.selfReported ? ' (' + t('wkSelfReported') + ')' : ''));
    });
    L.push('', '## ' + t('wkPractice'),
      '- ' + t('wkExecutions') + ': ' + s.practice.executions, '- ' + t('wkBugs') + ': ' + s.practice.bugs,
      '- ' + t('wkLabs') + ': ' + s.practice.labs + ' · ' + t('wkExternal') + ': ' + s.practice.external,
      '- SQL: ' + s.practice.sqlRuns + ' · API: ' + s.practice.apiLogs, '');
    L.push('## ' + t('wkCommunication'),
      '- ' + t('wkWriting') + ': ' + s.communication.writingAnswered + ' (' + t('wkWithFeedback') + ' ' + s.communication.writingWithFeedback + ')',
      '- ' + t('wkSpeaking') + ': ' + s.communication.speakingDrills, '');
    L.push('## ' + t('wkCoverage'),
      '- ' + t('wkBlocks') + ': ' + s.coverage.blocksCompleted + ' · ' + t('wkPlanned') + ': ' + s.coverage.plannedDone + '/' + s.coverage.plannedThisWeek, '');
    L.push('## ' + t('wkBlockers'),
      '- ' + t('wkOverdue') + ': ' + s.blockers.overdueReviews, '- ' + t('wkHighWeak') + ': ' + s.blockers.highWeaknesses,
      '- ' + t('wkBlockedTests') + ': ' + s.blockers.blockedTests + ' · ' + t('wkBlockedBlocks') + ': ' + s.blockers.blockedBlocks,
      '- ' + t('wkUngraded') + ': ' + s.blockers.ungraded, '- ' + t('wkReports') + ': ' + s.blockers.openQuestionReports);
    return L.join('\n');
  }

  return { range: range, summarize: summarize, markdown: markdown, addDays: addDays };
});
