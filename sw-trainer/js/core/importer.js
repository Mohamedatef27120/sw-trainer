/* Converts a parsed interview log (logparser) into canonical, idempotent records and merges them. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./util.js'), require('./logparser.js'));
  else { root.BI = root.BI || {}; root.BI.importer = factory(root.BI.util, root.BI.logparser); }
})(typeof self !== 'undefined' ? self : this, function (util, logparser) {
  'use strict';
  var INTERVALS = ['1 day', '3 days', '7 days', '14 days'];

  function attemptId(qid, round, no, original) {
    return 'ATT-' + util.hash([qid, round, no, util.normalize(original)].join('|'));
  }
  function reviewId(originRef, due) { return 'RV-' + util.hash(originRef + '|' + due); }

  function reviewSet(originRef, dates, weaknessIds, topic, source) {
    return dates.map(function (d, i) {
      return { id: reviewId(originRef, d), originRef: originRef, weaknessIds: weaknessIds.slice(), topic: topic,
        due: d, interval: INTERVALS[i] || ('+' + (i + 1)), status: 'Pending', evidence: '', source: source, history: [] };
    });
  }

  function parseReassessments(notes) {
    var out = [];
    (notes || []).forEach(function (n) {
      var q = /(Q\d{3})/.exec(n);
      var s = /(\d+(?:\.\d+)?)\s*\/\s*10/.exec(n);
      var d = logparser.extractDates(n)[0] || null;
      if (!q) return;
      var a = logparser.classifyAssistance(n);
      out.push({ id: 'RA-' + util.hash(n), date: d, questionId: q[1], score: s ? parseFloat(s[1]) : null, max: 10,
        assistance: a, independent: a === 'independent', note: n, source: 'log' });
    });
    return out;
  }

  /**
   * @param {object} parsed  logparser.parseLog result
   * @param {object} opts    {sourceName, reviewQueueRows (optional csv rows), today (ISO date, for an answer the log gives no date)}
   */
  function canonicalize(parsed, opts) {
    opts = opts || {};
    var src = opts.sourceName || 'Beyond_ITI_Interview_Log.md';
    var known = parsed.round1.concat(parsed.round2).map(function (a) { return a.date; }).filter(Boolean).sort();
    var undated = known[0] || opts.today || util.isoDate(new Date());
    /** An answer the log gives no date: the day before its first review (reviews begin a day later), else the log's first date. */
    function dateOf(a, reviews) { return a.date || (reviews && reviews.length ? util.addDays(reviews[0], -1) : undated); }
    var out = { attempts: [], weaknesses: [], reviews: [], questions: [], testCases: [], checkpoint: null, warnings: (parsed.warnings || []).slice() };
    var wById = {};

    // --- weaknesses
    parsed.weaknesses.forEach(function (w) {
      var created = { id: 'WH-' + util.hash(w.id + '|created'), date: null, type: 'imported', note: 'Imported from ' + src + ' — status text: ' + (w.statusText || '—'), source: src };
      var notes = (w.attemptNotes || []).map(function (n) {
        return { id: 'WH-' + util.hash(w.id + '|' + n), date: logparser.extractDates(n)[0] || null, type: 'attempt-note', note: n, source: src };
      });
      var rec = { id: w.id, title: w.title, questionIds: w.questionIds, relatedQuestionIds: w.relatedQuestionIds,
        reviewNoteIds: w.reviewNoteIds, taskIds: [], description: w.description, originalMistake: '',
        correctExplanation: w.correction, reassessmentPlan: w.reassessmentPlan, priority: w.priority,
        status: w.status, statusText: w.statusText, history: [created].concat(notes),
        reassessments: parseReassessments(w.attemptNotes), source: src, raw: w.raw };
      wById[w.id] = rec;
      out.weaknesses.push(rec);
    });

    function weaknessesForRN(rnId, qid, explicit) {
      if (explicit && explicit.length) return explicit;
      var ids = out.weaknesses.filter(function (w) { return w.reviewNoteIds.indexOf(rnId) >= 0; }).map(function (w) { return w.id; });
      if (!ids.length) ids = out.weaknesses.filter(function (w) { return w.questionIds.indexOf(qid) >= 0; }).map(function (w) { return w.id; });
      return ids;
    }

    // --- round 1 attempts & questions
    parsed.round1.forEach(function (q) {
      var f = q.fields;
      var rn = parsed.reviewNotes.filter(function (r) { return r.questionId === q.questionId; })[0];
      var wids = rn ? weaknessesForRN(rn.id, q.questionId, rn.explicitWeaknesses) : [];
      if (q.assistance === 'unknown' && opts.questionLogRows) {
        var row = opts.questionLogRows.filter(function (r) { return r.Question_ID === q.questionId; })[0];
        if (row && row.Assistance) q.assistance = row.Assistance.toLowerCase() === 'hint' ? 'hint' : (row.Assistance.toLowerCase() === 'independent' ? 'independent' : 'unknown');
      }
      wids.forEach(function (wid) { if (wById[wid] && !wById[wid].originalMistake && f.improve) wById[wid].originalMistake = f.improve; });
      out.attempts.push({
        id: attemptId(q.questionId, 1, 1, f.original || ''), questionId: q.questionId, round: 1, attemptNo: 1,
        source: src, historical: true, originalAnswer: f.original || '', assistance: q.assistance,
        hintUsed: q.assistance === 'hint', feedback: [f.strengths, f.improve, f.notes].filter(Boolean).join('\n\n'),
        example: f.example || '', modelEn: f.modelEn || '', explainAr: f.modelAr || '', phrases: f.phrases || '',
        assessment: { mode: 'scored-historical', score: q.score, max: 10, text: f.score || '' },
        weaknessIds: wids, reviewNotes: f.review || '', timestamp: dateOf(q, rn && rn.dates) + 'T12:00:00',
        checkpoint: q.meta, raw: q.raw
      });
      out.questions.push({
        id: q.questionId, subject: 'ctfl', topic: q.title,
        type: q.options.length ? 'mcq' : (/Scenario/i.test(f.questionEn || '') ? 'scenario' : 'written'),
        difficulty: q.options.length || /Scenario|requirement states/i.test(f.questionEn || '') ? 'Intermediate' : 'Beginner',
        promptEn: q.options.length ? (f.questionEn || '').split('\n').filter(function (l) { return !/^\s*[A-D]\.\s/.test(l); }).join('\n').trim() : (f.questionEn || ''),
        promptAr: f.questionAr || '', options: q.options, correct: q.correct, modelEn: f.modelEn || '', explainAr: f.modelAr || '',
        example: f.example || '', keyPoints: [], source: src + ' (round 1)', version: 'log', contentDay: 1, chapter: 'CTFL Ch.1'
      });
      if (rn && rn.dates.length) out.reviews = out.reviews.concat(reviewSet(q.questionId, rn.dates, wids, q.title, src + ' ' + rn.id));
    });

    if (parsed.progress && parsed.progress.nextQuestionId && !out.questions.some(function (x) { return x.id === parsed.progress.nextQuestionId; })) {
      out.questions.push({ id: parsed.progress.nextQuestionId, subject: 'ctfl', topic: parsed.progress.nextQuestionTitle, type: 'scenario',
        difficulty: 'Intermediate', promptEn: parsed.progress.nextQuestionEn, promptAr: parsed.progress.nextQuestionAr, options: [], correct: null,
        modelEn: '', explainAr: '', keyPoints: [], source: src + ' (round 1 next question, not yet answered)', version: 'log', contentDay: 1, chapter: 'CTFL Ch.1' });
    }

    // --- round 2 attempts
    parsed.round2.forEach(function (a) {
      var wids = a.weaknessNotes.map(function (n) { return n.weaknessId; });
      out.attempts.push({
        id: a.appAttemptId || attemptId(a.questionId, 2, a.attemptNo, a.originalAnswer), questionId: a.questionId, round: a.roundLabel ? parseInt(a.roundLabel, 10) : 2, attemptNo: a.attemptNo,
        source: src, historical: false, originalAnswer: a.originalAnswer, assistance: a.assistance, hintUsed: a.assistance === 'hint',
        feedback: [a.assessment, a.comment].filter(Boolean).join('\n\n'), modelEn: a.modelEn, explainAr: a.modelAr,
        assessment: { mode: 'coaching', score: null, max: null, text: a.assessment },
        weaknessIds: wids, reviewNotes: a.weaknessNotes.map(function (n) { return n.label + ': ' + n.text; }).join('\n\n'),
        timestamp: dateOf(a) + 'T12:00:00', checkpoint: a.session || 'Round 2', raw: a.raw
      });
      a.weaknessNotes.forEach(function (n) {
        var w = wById[n.weaknessId];
        if (w) w.history.push({ id: 'WH-' + util.hash(n.weaknessId + '|' + n.text), date: a.date, type: 'round2-note', note: a.questionId + ' attempt ' + a.attemptNo + ': ' + n.text, source: src });
        if (n.dates.length) out.reviews = out.reviews.concat(reviewSet(a.questionId + '-A' + a.attemptNo, n.dates, [n.weaknessId], (w && w.title) || n.weaknessId, src + ' ' + n.label));
      });
    });

    // --- lab attempts -> test cases (learner draft and coach review kept separately)
    parsed.labAttempts.forEach(function (l) {
      var cr = {};
      (l.coachReviewEn || '').split('\n').forEach(function (ln) {
        var s = ln.replace(/^\s*-\s*/, '');
        s.split(/[;.]\s+(?=[A-Z][A-Za-z ]+:)/).forEach(function (part) {
          var m = /^([A-Z][A-Za-z ]+):\s*(.*)$/.exec(part.trim());
          if (m) cr[m[1].trim().toLowerCase()] = m[2].replace(/\.$/, '').trim();
        });
      });
      out.testCases.push({
        id: l.testCaseId, labId: l.labId, requirementId: cr['requirement id'] || l.requirementIds[0] || '', module: 'Authentication',
        title: cr.title || '', preconditions: cr.preconditions || '', testData: cr['test data'] || '', steps: cr.steps || '',
        expected: cr['expected result'] || '', actual: '', priority: (cr.priority || '').replace(/\s*\(.*\)/, '') || 'High',
        status: 'Not Run', executionDate: '', evidence: [], defectId: '', reviewComments: l.qualitative,
        fieldsOrigin: 'coach-reviewed (imported from log, not an independent learner attempt)',
        learnerDraft: { text: l.learnerDraft, date: l.date, attemptNo: l.attemptNo, source: src },
        coachReview: { en: l.coachReviewEn, ar: l.coachReviewAr, qualitative: l.qualitative, date: l.date, source: src },
        history: [{ id: 'TH-' + util.hash(l.raw), date: l.date, type: 'imported', note: 'Learner draft + coach review imported from ' + src }],
        raw: l.raw
      });
      l.weaknessNotes.forEach(function (n) {
        var w = wById[n.weaknessId];
        if (w) {
          w.history.push({ id: 'WH-' + util.hash(n.weaknessId + '|' + n.text), date: l.date, type: 'lab-note', note: l.labId + ' ' + l.testCaseId + ': ' + n.text, source: src });
          if (w.taskIds.indexOf(l.labId) < 0) w.taskIds.push(l.labId);
        }
        if (n.dates.length) out.reviews = out.reviews.concat(reviewSet(l.labId + '/' + l.testCaseId + '-A' + l.attemptNo, n.dates, [n.weaknessId], (w && w.title) || n.weaknessId, src + ' ' + n.label));
      });
    });

    // --- legacy REVIEW_QUEUE.csv rows (merge by originRef+due)
    (opts.reviewQueueRows || []).forEach(function (r) {
      var id = reviewId(r.Origin_ID, r.Due_Date);
      var existing = out.reviews.filter(function (x) { return x.id === id; })[0];
      if (existing) { existing.legacyId = r.Review_ID; return; }
      var wids = out.weaknesses.filter(function (w) { return w.questionIds.indexOf(r.Origin_ID) >= 0; }).map(function (w) { return w.id; });
      out.reviews.push({ id: id, legacyId: r.Review_ID, originRef: r.Origin_ID, weaknessIds: wids, topic: r.Topic, due: r.Due_Date,
        interval: r.Interval, status: r.Status || 'Pending', evidence: r.Evidence || '', source: 'state/REVIEW_QUEUE.csv', history: [] });
    });

    // dedupe reviews by id (same origin+date from two notes)
    var seen = {};
    out.reviews = out.reviews.filter(function (r) {
      if (seen[r.id]) { seen[r.id].weaknessIds = uniq(seen[r.id].weaknessIds.concat(r.weaknessIds)); return false; }
      seen[r.id] = r; return true;
    });

    // --- checkpoint
    var cp = parsed.latestCheckpoint;
    if (cp) {
      var lab = /(LAB-\d{3}):\s*([^.;\n]+)/.exec(cp.raw);
      out.checkpoint = { id: 'CP-' + util.hash(cp.raw), source: src + ' — ' + cp.title, date: cp.date, round: /الجولة الثانية/.test(cp.raw) ? 2 : null,
        sessionId: cp.sessionId, blockId: cp.blockId, actualWeek: cp.actualWeek, nextActionAr: cp.nextAction,
        lab: lab ? { taskId: lab[1], status: lab[2].trim() } : null, lines: cp.lines, raw: cp.raw, allCheckpoints: parsed.checkpoints.length };
    } else out.warnings.push('No checkpoint section found in log.');
    return out;
  }

  function uniq(a) { var s = {}; return a.filter(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }

  /**
   * Merge canonical import into current state collections without overwriting user data.
   * state: {attempts:[], weaknesses:[], reviews:[], questions:[], testCases:[]}
   * Returns {state, report:{added:{}, skipped:{}, updated:{}}}
   */
  function merge(state, imp) {
    var report = { added: {}, skipped: {}, updated: {} };
    function bump(k, kind) { report[kind][k] = (report[kind][k] || 0) + 1; }
    ['attempts', 'reviews', 'questions'].forEach(function (k) {
      var ids = {}; (state[k] || []).forEach(function (x) { ids[x.id] = 1; });
      state[k] = state[k] || [];
      (imp[k] || []).forEach(function (x) { if (ids[x.id]) bump(k, 'skipped'); else { state[k].push(x); ids[x.id] = 1; bump(k, 'added'); } });
    });
    state.weaknesses = state.weaknesses || [];
    (imp.weaknesses || []).forEach(function (w) {
      var cur = state.weaknesses.filter(function (x) { return x.id === w.id; })[0];
      if (!cur) { state.weaknesses.push(w); bump('weaknesses', 'added'); return; }
      var hids = {}; cur.history.forEach(function (h) { hids[h.id] = 1; });
      var rids = {}; (cur.reassessments || []).forEach(function (r) { rids[r.id] = 1; });
      var changed = false;
      w.history.forEach(function (h) { if (!hids[h.id]) { cur.history.push(h); changed = true; } });
      (w.reassessments || []).forEach(function (r) { if (!rids[r.id]) { cur.reassessments.push(r); changed = true; } });
      w.questionIds.forEach(function (q) { if (cur.questionIds.indexOf(q) < 0) { cur.questionIds.push(q); changed = true; } });
      (w.taskIds || []).forEach(function (t) { if (cur.taskIds.indexOf(t) < 0) { cur.taskIds.push(t); changed = true; } });
      bump('weaknesses', changed ? 'updated' : 'skipped');
    });
    state.testCases = state.testCases || [];
    (imp.testCases || []).forEach(function (tc) {
      var cur = state.testCases.filter(function (x) { return x.id === tc.id; })[0];
      if (!cur) { state.testCases.push(tc); bump('testCases', 'added'); return; }
      if (!cur.learnerDraft && tc.learnerDraft) { cur.learnerDraft = tc.learnerDraft; cur.coachReview = cur.coachReview || tc.coachReview; bump('testCases', 'updated'); }
      else bump('testCases', 'skipped');
    });
    return { state: state, report: report };
  }

  return { canonicalize: canonicalize, merge: merge, attemptId: attemptId, reviewId: reviewId };
});
