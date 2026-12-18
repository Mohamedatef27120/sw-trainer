/* Business rules: schedule, spaced repetition, timer math, validation, mastery. Pure & testable. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./util.js'));
  else { root.BI = root.BI || {}; root.BI.rules = factory(root.BI.util); }
})(typeof self !== 'undefined' ? self : this, function (util) {
  'use strict';

  // ------------------------------------------------------------ study days & spaced review
  /** restDays: array of JS weekday numbers (0=Sun … 6=Sat). */
  function isStudyDay(iso, restDays) { return (restDays || []).indexOf(util.parseISO(iso).getDay()) < 0; }
  function nextStudyDay(iso, restDays) {
    var d = iso, guard = 0;
    while (!isStudyDay(d, restDays) && guard++ < 7) d = util.addDays(d, 1);
    return d;
  }
  var REVIEW_OFFSETS = [1, 3, 7, 14];
  /** ASSESSMENT.md: +1/+3/+7/+14 calendar days, moved to the next study day when needed.
   *  After a rest-day shift two offsets can land on the same day (from a Thursday with Fri/Sat off, +1 and +3 both
   *  become Sunday). Every review is kept: a later one moves to the next study day after the review before it. */
  function reviewDates(fromIso, restDays) {
    var out = [];
    REVIEW_OFFSETS.forEach(function (n) {
      var d = nextStudyDay(util.addDays(fromIso, n), restDays);
      if (out.length && d <= out[out.length - 1]) d = nextStudyDay(util.addDays(out[out.length - 1], 1), restDays);
      out.push(d);
    });
    return out;
  }
  function reviewState(review, todayIso) {
    if (review.status !== 'Pending') return review.status;
    if (review.due < todayIso) return 'Overdue';
    if (review.due === todayIso) return 'Due';
    return 'Upcoming';
  }

  // ------------------------------------------------------------ flashcards (SM-2 lite)
  function scheduleCard(card, grade, todayIso) {
    var c = Object.assign({ ease: 2.5, interval: 0, reps: 0, history: [] }, card);
    var g = { again: 0, hard: 1, good: 2, easy: 3 }[grade];
    if (g === undefined) throw new Error('Unknown grade ' + grade);
    if (g === 0) { c.reps = 0; c.interval = 1; c.ease = Math.max(1.3, c.ease - 0.2); }
    else {
      c.reps += 1;
      if (c.reps === 1) c.interval = g === 3 ? 3 : 1;
      else if (c.reps === 2) c.interval = g === 1 ? 3 : (g === 3 ? 8 : 6);
      else c.interval = Math.max(1, Math.round(c.interval * (g === 1 ? 1.2 : c.ease * (g === 3 ? 1.3 : 1))));
      c.ease = Math.max(1.3, c.ease + (g === 1 ? -0.15 : g === 3 ? 0.15 : 0));
    }
    c.lastReview = todayIso;
    c.due = util.addDays(todayIso, c.interval);
    c.history = (c.history || []).concat([{ date: todayIso, grade: grade, interval: c.interval }]);
    return c;
  }

  /**
   * Flashcards for today. Studied cards come back when due. New content cards unlock on the curriculum day of their
   * topic, at most `limit` new cards per day (cards first studied today count). The learner's own cards are never held back.
   * o: { today, currentDay, limit }
   */
  var NEW_CARDS_PER_DAY = 10;
  function cardQueue(cards, o) {
    o = o || {};
    var today = o.today, limit = o.limit == null ? NEW_CARDS_PER_DAY : o.limit, day = o.currentDay || 1;
    var live = (cards || []).filter(function (c) { return !c.archived; });
    var isNew = function (c) { return !(c.reps > 0) && !(c.history || []).length; };
    var mine = function (c) { return c.source === 'learner' || /^FC-U-/.test(c.id || ''); };
    var firstToday = live.filter(function (c) { return (c.history || []).length && c.history[0].date === today; }).length;
    var due = live.filter(function (c) { return !isNew(c) && (!c.due || c.due <= today); })
      .sort(function (a, b) { return (a.due || '') < (b.due || '') ? -1 : (a.due || '') > (b.due || '') ? 1 : (a.id < b.id ? -1 : 1); });
    var own = live.filter(function (c) { return isNew(c) && mine(c); });
    var fresh = live.filter(function (c) { return isNew(c) && !mine(c) && (c.day || 1) <= day; })
      .sort(function (a, b) { return ((a.day || 1) - (b.day || 1)) || (a.id < b.id ? -1 : 1); });
    var newToday = fresh.slice(0, Math.max(0, limit - firstToday));
    return { due: due, newToday: newToday.concat(own), queue: due.concat(newToday, own),
      waiting: fresh.length - newToday.length, locked: live.filter(function (c) { return isNew(c) && !mine(c) && (c.day || 1) > day; }).length };
  }

  // ------------------------------------------------------------ timer (net study time only)
  function newTimer() { return { status: 'idle', mode: 'focus', startedAt: null, accumulatedMs: 0, breakMs: 0, segmentStart: null, sessionId: null, pomodoro: null }; }
  function elapsedFocusMs(t, now) {
    var ms = t.accumulatedMs;
    if (t.status === 'running' && t.mode === 'focus' && t.segmentStart != null) ms += Math.max(0, now - t.segmentStart);
    return ms;
  }
  function elapsedBreakMs(t, now) {
    var ms = t.breakMs;
    if (t.status === 'running' && t.mode === 'break' && t.segmentStart != null) ms += Math.max(0, now - t.segmentStart);
    return ms;
  }
  function settle(t, now) {
    var n = Object.assign({}, t);
    if (n.status === 'running' && n.segmentStart != null) {
      var d = Math.max(0, now - n.segmentStart);
      if (n.mode === 'focus') n.accumulatedMs += d; else n.breakMs += d;
    }
    n.segmentStart = null;
    return n;
  }
  function timerStart(t, now, sessionId) {
    if (t.status === 'running') return t;
    var n = Object.assign({}, t, { status: 'running', segmentStart: now, mode: t.mode || 'focus' });
    if (n.startedAt == null) n.startedAt = now;
    if (sessionId) n.sessionId = sessionId;
    return n;
  }
  function timerPause(t, now) { if (t.status !== 'running') return t; var n = settle(t, now); n.status = 'paused'; return n; }
  function timerResume(t, now) { if (t.status !== 'paused') return t; return Object.assign({}, t, { status: 'running', segmentStart: now }); }
  function timerSwitch(t, mode, now) {
    var n = settle(t, now); n.mode = mode;
    if (t.status === 'running') n.segmentStart = now;
    return n;
  }
  function timerEnd(t, now) {
    var n = settle(t, now);
    return { record: { start: n.startedAt, end: now, netMs: n.accumulatedMs, breakMs: n.breakMs, sessionId: n.sessionId }, timer: newTimer() };
  }

  // ------------------------------------------------------------ validation
  function validateTestCaseStatus(tc, status) {
    var errs = [];
    if (['Not Run', 'Pass', 'Fail', 'Blocked'].indexOf(status) < 0) errs.push('invalidStatus');
    if (status === 'Pass' || status === 'Fail') {
      if (!String(tc.actual || '').trim()) errs.push('actualRequired');
      if (!tc.executionDate) errs.push('executionDateRequired');
      if (!(tc.evidence && tc.evidence.length) && !String(tc.evidenceNote || '').trim()) errs.push('evidenceRequired');
      if (!String(tc.expected || '').trim()) errs.push('expectedRequired');
    }
    if (status === 'Fail' && !tc.defectId && !String(tc.failureNote || '').trim()) errs.push('defectOrNoteRequired');
    if (status === 'Blocked' && !String(tc.blockedReason || tc.actual || '').trim()) errs.push('blockedReasonRequired');
    return errs;
  }
  function validateTestCase(tc) {
    var errs = [];
    if (!/^TC-[A-Za-z0-9-]+$/.test(tc.id || '')) errs.push('idFormat');
    if (!String(tc.title || '').trim()) errs.push('titleRequired');
    if (tc.requirementId && !/^REQ-[A-Z]\d{2}(\s*,\s*REQ-[A-Z]\d{2})*$/.test(tc.requirementId)) errs.push('requirementFormat');
    return errs.concat(tc.status && tc.status !== 'Not Run' ? validateTestCaseStatus(tc, tc.status) : []);
  }
  function validateBug(b) {
    var errs = [];
    if (!/^BUG-[A-Za-z0-9-]+$/.test(b.id || '')) errs.push('idFormat');
    if (!String(b.summary || '').trim()) errs.push('summaryRequired');
    if (b.kind !== 'observed' && b.kind !== 'hypothetical') errs.push('kindRequired');
    if (b.kind === 'observed') {
      ['steps', 'expected', 'actual', 'environment'].forEach(function (k) { if (!String(b[k] || '').trim()) errs.push(k + 'Required'); });
      if (!(b.evidence && b.evidence.length) && !String(b.evidenceNote || '').trim()) errs.push('evidenceRequired');
    }
    return errs;
  }

  // ------------------------------------------------------------ mastery
  /** A weakness can be Mastered only with an independent reassessment on a NEW question/scenario that passed. */
  function masteryEvidence(w) {
    var own = (w.questionIds || []).concat(w.relatedQuestionIds || []);
    return (w.reassessments || []).filter(function (r) {
      var passed = r.passed === true || (r.score != null && r.max && r.score / r.max >= 0.8);
      return r.independent === true && passed && r.questionId && own.indexOf(r.questionId) < 0 && r.newScenario !== false && r.source !== 'log';
    });
  }
  function canMarkMastered(w) { return masteryEvidence(w).length > 0; }

  // ------------------------------------------------------------ schedule
  function sessionById(content, id) { return content.sessions.filter(function (s) { return s.id === id; })[0] || null; }
  function nextSession(content, id) { var s = sessionById(content, id); return s ? sessionById(content, 'S' + util.pad3(s.number + 1)) : null; }
  function dayOf(content, n) { return content.days.filter(function (d) { return d.day === n; })[0] || null; }
  function blockById(content, id) { return content.blocks.filter(function (b) { return b.id === id; })[0] || null; }

  /** Choose up to `max` opening questions for a content day (session A only). */
  function pickOpeningQuestions(content, questions, day, round, attempts, max) {
    max = max || 2;
    var firstBlock = blockById(content, (dayOf(content, day) || {}).blockIds ? dayOf(content, day).blockIds[0] : '');
    var subject = firstBlock ? firstBlock.subject : 'ctfl';
    var done = {};
    (attempts || []).forEach(function (a) { if (a.round === round) done[a.questionId] = 1; });
    if (day === 1) {
      return ['Q001', 'Q002'];
    }
    var pool = questions.filter(function (q) { return q.subject === subject && (q.contentDay || 1) <= day && !done[q.id] && q.type !== 'sql'; });
    pool.sort(function (a, b) {
      var da = Math.abs(day - (a.contentDay || 1)), db = Math.abs(day - (b.contentDay || 1));
      return da - db || (a.type === 'mcq') - (b.type === 'mcq') || (a.id < b.id ? -1 : 1);
    });
    return pool.slice(0, max).map(function (q) { return q.id; });
  }

  /**
   * Pick n questions spread evenly over their subjects (round robin, subjects in random order).
   * Inside each subject unseen questions come first. Used by multi-subject interview practice, so one
   * large subject (for example the CTFL MCQs) cannot crowd out the others.
   */
  function balancedPick(pool, n, used, rand) {
    rand = rand || Math.random; used = used || {};
    function sh(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var groups = {}, order = [];
    pool.forEach(function (q) { if (!groups[q.subject]) { groups[q.subject] = []; order.push(q.subject); } groups[q.subject].push(q); });
    order.forEach(function (s) { groups[s] = sh(groups[s].filter(function (q) { return !used[q.id]; })).concat(sh(groups[s].filter(function (q) { return used[q.id]; }))); });
    order = sh(order);
    var out = [];
    while (out.length < n) {
      var added = false;
      for (var i = 0; i < order.length && out.length < n; i++) { var g = groups[order[i]]; if (g.length) { out.push(g.shift()); added = true; } }
      if (!added) break;
    }
    return out;
  }

  /**
   * Weekly backup reminder. Data lives in one browser, so remind when the learner has their own records and
   * the last backup is missing or at least `days` old. Returns {due, daysSince (null if never)}.
   */
  function backupDue(lastBackupIso, nowIso, hasLearnerData, days) {
    days = days || 7;
    if (!hasLearnerData) return { due: false, daysSince: lastBackupIso ? Math.floor((Date.parse(nowIso) - Date.parse(lastBackupIso)) / 86400000) : null };
    if (!lastBackupIso || isNaN(Date.parse(lastBackupIso))) return { due: true, daysSince: null };
    var since = Math.floor((Date.parse(nowIso) - Date.parse(lastBackupIso)) / 86400000);
    return { due: since >= days, daysSince: since };
  }

  /** At most this many answers go into one end-of-day grading prompt, so the chat reply stays complete. */
  var BATCH_LIMIT = 12;
  /**
   * Written answers that still wait for feedback: the learner's own attempts (not imported) on written
   * questions, with an answer, and with no chat or AI feedback yet (pending or keyword self-check only).
   * sinceIso (optional) keeps attempts recorded at or after that instant. Oldest first.
   */
  function ungradedWritten(attempts, questionOf, sinceIso) {
    return (attempts || []).filter(function (a) {
      if (!a || a.historical || !String(a.originalAnswer || '').trim()) return false;
      var q = questionOf(a.questionId);
      if (!q || (q.options && q.options.length)) return false;
      var m = (a.assessment || {}).mode;
      if (a.feedbackDetail || (m !== 'pending' && m !== 'self-check')) return false;
      return !sinceIso || String(a.timestamp || '') >= sinceIso;
    }).sort(function (x, y) { return x.timestamp < y.timestamp ? -1 : x.timestamp > y.timestamp ? 1 : 0; });
  }

  // ------------------------------------------------------------ keyword self-check (offline heuristic)
  function normalizeForMatch(s) {
    return String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }
  function keyPointCheck(answer, keyPoints) {
    var a = normalizeForMatch(answer);
    return (keyPoints || []).map(function (k) {
      var hits = (k.kw || []).filter(function (w) { return w && a.indexOf(normalizeForMatch(w)) >= 0; });
      return { en: k.en, ar: k.ar, detected: hits.length > 0, hits: hits };
    });
  }

  function progressBySubject(content, blockStatus) {
    var out = {};
    content.subjects.forEach(function (s) { out[s.id] = { planned: 0, completed: 0, blocked: 0, blocks: 0, completedBlocks: 0 }; });
    content.blocks.forEach(function (b) {
      var o = out[b.subject]; if (!o) return;
      o.planned += b.minutes; o.blocks += 1;
      var st = (blockStatus[b.id] || {}).status;
      if (st === 'Completed') { o.completed += b.minutes; o.completedBlocks += 1; }
      if (st === 'Blocked') o.blocked += b.minutes;
    });
    return out;
  }

  return {
    isStudyDay: isStudyDay, nextStudyDay: nextStudyDay, reviewDates: reviewDates, reviewState: reviewState, REVIEW_OFFSETS: REVIEW_OFFSETS,
    scheduleCard: scheduleCard, cardQueue: cardQueue, NEW_CARDS_PER_DAY: NEW_CARDS_PER_DAY,
    newTimer: newTimer, elapsedFocusMs: elapsedFocusMs, elapsedBreakMs: elapsedBreakMs, timerStart: timerStart, timerPause: timerPause,
    timerResume: timerResume, timerSwitch: timerSwitch, timerEnd: timerEnd,
    validateTestCaseStatus: validateTestCaseStatus, validateTestCase: validateTestCase, validateBug: validateBug,
    masteryEvidence: masteryEvidence, canMarkMastered: canMarkMastered,
    sessionById: sessionById, nextSession: nextSession, dayOf: dayOf, blockById: blockById, pickOpeningQuestions: pickOpeningQuestions,
    keyPointCheck: keyPointCheck, normalizeForMatch: normalizeForMatch, progressBySubject: progressBySubject, balancedPick: balancedPick,
    ungradedWritten: ungradedWritten, BATCH_LIMIT: BATCH_LIMIT, backupDue: backupDue
  };
});
