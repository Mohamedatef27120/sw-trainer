/* Shared UI components: labels, question practice card, evidence, test case editor. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom, R = BI.rules, U = BI.util;
  var St = function () { return BI.store; };
  var comp = BI.comp = { actions: {}, forms: {}, changes: {}, inputs: {} };

  // ---------------------------------------------------------------- labels
  function C() { return St().content(); }
  function subjectName(id) { var s = C().subjects.filter(function (x) { return x.id === id; })[0]; return s ? (BI.i18n.lang() === 'ar' ? s.ar : s.en) : (id || '—'); }
  function sessionLabel(s) { if (!s) return '—'; return T('session') + ' ' + s.label + ' · ' + T('day') + ' ' + U.pad3(s.day) + ' / ' + s.part; }
  var STATUS_CLASS = { 'Pass': 'ok', 'Completed': 'ok', 'Done': 'ok', 'Mastered': 'ok', 'Passed': 'ok', 'Fail': 'bad', 'Blocked': 'bad', 'Overdue': 'bad', 'Open': 'bad',
    'Needs Practice': 'warn', 'Due': 'warn', 'In Progress': 'info', 'Improving': 'info', 'Pending Reassessment': 'info', 'Not Run': '', 'Not Started': '', 'Upcoming': '',
    'Very High': 'bad', 'High': 'warn', 'Medium': 'info', 'Low': '' };
  var STATUS_T = { 'Not Started': 'notStarted', 'In Progress': 'inProgress', 'Completed': 'completed', 'Blocked': 'blocked', 'Overdue': 'overdue', 'Due': 'due', 'Upcoming': 'upcoming', 'Done': 'done',
    'Passed': 'stPassed', 'Pending': 'stPending', 'Open': 'stOpen', 'Improving': 'stImproving', 'Needs Practice': 'stNeedsPractice',
    'Pending Reassessment': 'stPendingReassessment', 'Mastered': 'stMastered', 'Pass': 'stPass', 'Fail': 'stFail', 'Not Run': 'stNotRun' };
  function badge(status, extra) {
    var label = STATUS_T[status] ? T(STATUS_T[status]) : status;
    return '<span class="badge ' + (STATUS_CLASS[status] || '') + ' ' + (extra || '') + '">' + esc(label) + '</span>';
  }
  function statusLabel(status) { return STATUS_T[status] ? T(STATUS_T[status]) : status; }
  var DIFF_T = { 'Beginner': 'dfBeginner', 'Intermediate': 'dfIntermediate', 'Advanced': 'dfAdvanced', 'Real Interview Level': 'dfInterview' };
  var PRIO_T = { 'Very High': 'prVeryHigh', 'High': 'prHigh', 'Medium': 'prMedium', 'Low': 'prLow' };
  /** Display labels for stored English values (the stored value never changes). */
  function diffLabel(d) { return DIFF_T[d] ? T(DIFF_T[d]) : (d || ''); }
  function prioLabel(p) { return PRIO_T[p] ? T(PRIO_T[p]) : (p || ''); }
  /** The build tool writes the session-split rule in English; show the translated sentence when it is the known one. */
  function splitRuleText(s) { return /^STUDY_3H\.md \(authoritative\)/.test(s || '') ? T('splitRule') : (s || ''); }
  /** Display name of a mastery-gate domain (the stored name stays English, as in ASSESSMENT.md). */
  function domainLabel(d) { var k = 'gd_' + String(d || '').toLowerCase().replace(/[^a-z0-9]+/g, '_'); return BI.i18n.dict[k] ? T(k) : d; }
  function bi(en, ar) {
    return (en ? '<div class="ltr prose" lang="en">' + D.md(en) + '</div>' : '') + (ar ? '<div class="rtl prose" lang="ar" style="margin-top:8px">' + D.md(ar) + '</div>' : '');
  }
  /** art: another drawing than the usual one, where having nothing left is good news. */
  function empty(title, body, art) { return '<div class="empty">' + BI.art.scene(art || 'empty') + '<strong>' + esc(title) + '</strong>' + (body ? esc(body) : '') + '</div>'; }
  /** The ladybug and one line it says: a scene of js/ui/art.js and a cheer_* text. Which line: js/core/cheer.js. */
  function cheer(art, key, vars, testid) { return '<div class="cheer" data-testid="' + (testid || 'cheer') + '" data-line="' + key + '">' + BI.art.scene(art) + '<p class="bubble">' + esc(T(key, vars)) + '</p></div>'; }
  function currentSession() { var p = St().position(); return R.sessionById(C(), p ? p.sessionId : 'S001') || C().sessions[0]; }

  // ---------------------------------------------------------------- question practice card
  var QA = {};   // instance -> state
  function qaStart(inst, qid, ctx) {
    QA[inst] = { qid: qid, ctx: ctx || {}, phase: 'answer', hints: [], hintUsed: false, attempt: null, ai: null, modelShown: false, busy: false };
  }
  function qaRender(inst) {
    var s = QA[inst]; if (!s) return '';
    var q = St().question(s.qid);
    if (!q) return '<div class="callout bad">' + esc(T('notFound')) + ': ' + esc(s.qid) + '</div>';
    var h = '<div class="panel qcard" data-qa="' + inst + '"><div class="panel-head"><div class="row"><strong>' + esc(q.id) + '</strong> <span class="muted">' + esc(q.topic || '') + '</span></div>' +
      '<div class="row"><span class="badge accent">' + esc(subjectName(q.subject)) + '</span><span class="badge">' + esc(q.type) + '</span><span class="badge">' + esc(diffLabel(q.difficulty)) + '</span></div></div>';
    if (s.ctx.label) h += '<p class="muted small">' + esc(s.ctx.label) + '</p>';
    h += '<div class="prompt-en ltr prose" lang="en">' + D.md(q.promptEn) + '</div>' + (q.promptAr ? '<div class="prompt-ar rtl prose" lang="ar">' + D.md(q.promptAr) + '</div>' : '');
    h += '<hr class="divider">';
    var isMcq = q.options && q.options.length;
    if (s.phase === 'answer') {
      if (isMcq) {
        h += '<fieldset style="border:0;padding:0;margin:0"><legend class="sr-only">Options</legend>' + q.options.map(function (o) {
          return '<label class="option ltr"><input type="radio" name="qa-opt-' + inst + '" value="' + esc(o.id) + '"> <span><strong>' + esc(o.id) + '.</strong> ' + esc(o.text) + '</span></label>';
        }).join('') + '</fieldset>';
        h += '<div class="field"><label for="qa-ans-' + inst + '">' + esc(T('yourAnswer')) + ' — ' + esc(T('optional')) + ': reason</label><textarea id="qa-ans-' + inst + '" dir="auto"></textarea></div>';
      } else {
        h += '<div class="field"><label for="qa-ans-' + inst + '">' + esc(T('yourAnswer')) + '</label><textarea class="answer" id="qa-ans-' + inst + '" dir="auto"></textarea></div>';
      }
      if (s.hints.length) h += '<div class="callout info" role="note"><strong>' + esc(T('hint')) + ':</strong> ' + s.hints.map(function (x) { return '<span dir="' + D.blockDir(x) + '">' + esc(x) + '</span>'; }).join('<br>') + '</div>';
      h += '<div class="row" style="margin-top:10px"><button class="btn-primary" data-act="qa-submit" data-inst="' + inst + '">' + esc(T('submitAnswer')) + '</button>' +
        '<button data-act="qa-hint" data-inst="' + inst + '"' + (s.busy ? ' disabled' : '') + '>' + esc(T('hint')) + '</button>' +
        (s.ctx.allowSkip ? '<button class="btn-ghost" data-act="qa-skip" data-inst="' + inst + '">' + esc(T('skipQuestion')) + '</button>' : '') + '</div>';
      return h + '</div>';
    }
    // After an answer the card shows only the verdict, the right answer, a short explanation and one button.
    // Everything else (the frozen answer, attempt details, key points, the coach, the weakness choice) folds under
    // «More details», so studying stays quiet; the button saves with the weakness choice as it stands there.
    var a = s.attempt, done = s.phase === 'done';
    if (isMcq) {
      h += '<p class="qa-verdict ' + (a.assessment.correct ? 'ok' : 'bad') + '" data-testid="qa-verdict">' + BI.art.scene(a.assessment.correct ? 'right' : 'wrong') + '<span>' + esc(a.assessment.correct ? T('correct') : T('incorrect')) + '</span></p>';
      h += '<div>' + q.options.map(function (o) {
        var cls = o.id === q.correct ? 'correct' : (o.id === a.selectedOption ? 'wrong' : '');
        return '<div class="option ltr ' + cls + '"><strong>' + esc(o.id) + '.</strong> ' + esc(o.text) + '</div>';
      }).join('') + '</div>';
      if (q.explainAr) h += '<div class="rtl prose qa-explain" lang="ar">' + D.md(q.explainAr) + '</div>';
      else if (q.modelEn) h += '<div class="ltr prose qa-explain" lang="en">' + D.md(q.modelEn) + '</div>';
    } else {
      h += '<div class="panel tight"><h3>' + esc(T('modelEn')) + '</h3><div class="ltr prose" lang="en">' + D.md(q.modelEn || '—') + '</div></div>';
      if (q.explainAr) h += '<div class="rtl prose qa-explain" lang="ar">' + D.md(q.explainAr) + '</div>';
    }
    if (!done) h += '<div class="row qa-go-row"><button class="btn-primary" type="submit" form="qa-weak-' + inst + '" data-testid="qa-go" aria-keyshortcuts="Enter">' + esc(s.ctx.nextLabel || T('saveAndContinue')) + '</button></div>';
    else h += '<div class="callout ok" style="margin-top:10px">' + esc(T('saved')) + (a.nextReview ? ' · ' + esc(T('nextReview')) + ': ' + esc(a.nextReview) : '') + '</div>' +
      (s.ctx.nextLabel ? '<div class="row qa-go-row"><button class="btn-primary" data-act="qa-next" data-inst="' + inst + '">' + esc(s.ctx.nextLabel) + '</button></div>' : '');
    h += '<details class="qa-more" data-testid="qa-more"' + (s.moreOpen ? ' open' : '') + '><summary data-act="qa-more" data-inst="' + inst + '">' + esc(T('moreDetails')) + '</summary>';
    h += '<h3>' + esc(T('originalAnswer')) + '</h3>';
    if (isMcq) h += '<p class="ltr"><strong>' + esc(a.selectedOption || '—') + '</strong></p>';
    h += '<div class="answer-frozen" dir="auto">' + esc(a.originalAnswer || '—') + '</div>';
    h += '<p class="small muted">' + esc(a.hintUsed ? T('hintUsed') : T('independent')) + ' · ' + esc(a.assistance) + ' · ' + esc(roundLabel(a.round)) + '#' + a.attemptNo + '</p>';
    var checks = R.keyPointCheck(a.originalAnswer, q.keyPoints || []);
    if (checks.length) {
      h += '<div class="panel tight" style="margin-top:10px"><h3>' + esc(T('keyPoints')) + '</h3><p class="small muted">' + esc(T('heuristicNote')) + '</p>' +
        checks.map(function (c, i) {
          var checked = s.covered ? s.covered[i] : c.detected;
          return '<label class="kp"><input type="checkbox" data-change="qa-kp" data-inst="' + inst + '" data-i="' + i + '"' + (checked ? ' checked' : '') + (s.phase === 'done' ? ' disabled' : '') + '>' +
            '<span><span class="ltr">' + esc(c.en) + '</span>' + (c.ar && c.ar !== c.en ? ' — <span class="rtl">' + esc(c.ar) + '</span>' : '') +
            ' <span class="badge ' + (c.detected ? 'ok' : '') + '">' + esc(c.detected ? T('detected') : T('notDetected')) + '</span></span></label>';
        }).join('') + '</div>';
    }
    // AI coach
    var cs = BI.coach.status();
    h += '<div class="panel tight" style="margin-top:10px"><div class="panel-head"><h3>' + esc(T('coachSays')) + '</h3>' +
      (cs.available ? '<button data-act="qa-ai" data-inst="' + inst + '"' + (s.busy || s.ai ? ' disabled' : '') + '>' + esc(s.busy ? '…' : T('askCoach')) + '</button>' : '<span class="badge">' + esc(T('coachOffline')) + '</span>') + '</div>';
    if (!cs.available) h += '<p class="small muted">' + esc(T('coachOfflineBody')) + '</p>';
    if (s.ai) {
      var j = s.ai.json;
      if (j) {
        h += (j.correct && j.correct.length ? '<h3>' + esc(T('gotRight')) + '</h3><ul>' + j.correct.map(function (x) { return '<li dir="auto">' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          (j.missing && j.missing.length ? '<h3>' + esc(T('missing')) + '</h3><ul>' + j.missing.map(function (x) { return '<li dir="auto">' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          (j.misconceptions && j.misconceptions.length ? '<h3>' + esc(T('misconceptions')) + '</h3><ul>' + j.misconceptions.map(function (x) { return '<li dir="auto">' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          (j.explanationAr ? '<div class="rtl prose">' + D.md(j.explanationAr) + '</div>' : '') +
          (j.followUpEn ? '<div class="callout info" style="margin-top:8px"><strong>' + esc(T('followUp')) + ':</strong> <span class="ltr">' + esc(j.followUpEn) + '</span><br><span class="rtl">' + esc(j.followUpAr || '') + '</span></div>' : '');
      } else h += '<div class="prose">' + D.md(s.ai.text) + '</div>';
      if (s.ai.json && s.ai.json.comment) h += '<p class="small" dir="auto"><strong>Note:</strong> ' + esc(s.ai.json.comment) + '</p>';
      h += '<p class="small muted">AI · ' + esc(s.ai.model || '') + ' — verify against the model answer and syllabus.</p>';
    }
    if (!s.ai) h += chatBridge('qa', inst, s.promptShown ? s.promptText : null);
    h += '</div>';
    // the full model answer, its source line and any worked example
    if (isMcq && q.explainAr && q.modelEn) h += '<div class="panel tight" style="margin-top:10px"><h3>' + esc(T('modelEn')) + '</h3><div class="ltr prose" lang="en">' + D.md(q.modelEn) + '</div></div>';
    if (q.rationale) h += '<p class="small muted ltr">' + esc(q.rationale) + '</p>';
    if (q.example) h += '<div class="panel tight" style="margin-top:10px"><h3>' + esc(T('practicalExample')) + '</h3><div class="prose">' + D.md(q.example) + '</div></div>';
    if (q.expectedResult) h += '<div class="panel tight" style="margin-top:10px"><h3>' + esc(T('expected')) + '</h3>' + resultTable(q.expectedResult) + (q.solution ? '<pre>' + esc(q.solution) + '</pre>' : '') + '</div>';
    h += '<div class="row" style="margin-top:8px">' + reportButton(q.id) + '</div>';
    // weakness choice: pre-set, so the main button can save without opening this part
    if (!done) {
      var ws = St().list('weaknesses').filter(function (w) { return w.status !== 'Mastered'; });
      var suggested = ws.filter(function (w) { return (w.questionIds || []).indexOf(q.id) >= 0; }).map(function (w) { return w.id; });
      var missing = checks.filter(function (c, i) { return !(s.covered ? s.covered[i] : c.detected); }).map(function (c) { return c.en; });
      var wrong = missing.length || (isMcq && !a.assessment.correct);
      // a wrong answer on a topic that already has an open weakness joins it, instead of opening a second one with the same name
      var topic = String(q.topic || '').trim().toLowerCase();
      var sameTopic = topic ? ws.filter(function (w) { return String(w.title || '').trim().toLowerCase() === topic; }).map(function (w) { return w.id; }) : [];
      var pick = suggested[0] || (wrong ? sameTopic[0] : null);
      var def = suggested.length ? 'link' : (wrong ? (sameTopic.length ? 'link' : 'new') : 'none');
      h += '<form class="panel tight" style="margin-top:10px" id="qa-weak-' + inst + '" data-form="qa-weak" data-inst="' + inst + '"><h3>' + esc(T('weaknessStep')) + '</h3>' +
        '<label class="check"><input type="radio" name="wmode" value="link"' + (def === 'link' ? ' checked' : '') + '> ' + esc(T('linkWeakness')) + '</label>' +
        '<select name="wid" aria-label="' + esc(T('linkWeakness')) + '">' + ws.map(function (w) { return '<option value="' + esc(w.id) + '"' + (pick === w.id ? ' selected' : '') + '>' + esc(w.id + ' — ' + w.title) + '</option>'; }).join('') + '</select>' +
        '<label class="check" style="margin-top:8px"><input type="radio" name="wmode" value="new"' + (def === 'new' ? ' checked' : '') + '> ' + esc(T('newWeakness')) + '</label>' +
        '<div class="form-grid"><div class="field"><label>' + esc(T('title')) + '</label><input type="text" name="wtitle" value="' + esc(q.topic || q.id) + '"></div>' +
        '<div class="field"><label>' + esc(T('priority')) + '</label><select name="wprio"><option value="High">' + esc(T('prHigh')) + '</option><option value="Medium" selected>' + esc(T('prMedium')) + '</option><option value="Low">' + esc(T('prLow')) + '</option><option value="Very High">' + esc(T('prVeryHigh')) + '</option></select></div>' +
        '<div class="field full"><label>' + esc(T('description')) + '</label><textarea name="wdesc" dir="auto">' + esc(missing.join('\n')) + '</textarea></div></div>' +
        '<label class="check"><input type="radio" name="wmode" value="none"' + (def === 'none' ? ' checked' : '') + '> ' + esc(T('noWeakness')) + '</label>' +
        '<div class="field"><label>' + esc(T('notes')) + '</label><textarea name="notes" dir="auto" placeholder="' + esc(T('reviewNotePh')) + '"></textarea></div>' +
        '</form>';
    }
    return h + '</details></div>';
  }
  function resultTable(rows) {
    if (!rows || !rows.length) return '';
    return '<div class="table-wrap ltr"><table class="data"><thead><tr>' + rows[0].map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function repaint(inst) {
    var el = document.querySelector('[data-qa="' + inst + '"]');
    if (el) { var tmp = document.createElement('div'); tmp.innerHTML = qaRender(inst); el.replaceWith(tmp.firstChild); }
  }
  // ---------------------------------------------------------------- weekly backup reminder
  /** The learner has records of their own (not just seeded content or an imported log). */
  function hasLearnerData() {
    var st = St();
    return st.list('attempts').some(function (a) { return !a.historical; }) || st.list('exams').length > 0 || st.list('bugs').length > 0 ||
      st.list('sqlRuns').length > 0 || st.list('apiLogs').length > 0 || st.list('evidence').length > 0 || st.list('studySessions').length > 0 ||
      st.list('testCases').some(function (t) { return !/import/i.test(t.source || ''); });
  }
  function backupState() {
    var last = (St().get('kv', 'lastBackup') || {}).at || null;
    return Object.assign({ last: last }, R.backupDue(last, new Date().toISOString(), hasLearnerData(), 7));
  }
  function backupReminder() {
    var b = backupState();
    if (!b.due) return '';
    return '<div class="callout warn" style="margin-bottom:14px" data-testid="backup-reminder" data-days="' + (b.daysSince == null ? 'never' : b.daysSince) + '"><strong>' + esc(T('backupDueTitle')) + '</strong><br>' +
      esc(b.daysSince == null ? T('backupDueNever') : T('backupDueDays', { n: b.daysSince })) +
      ' <button class="btn-sm btn-primary" data-act="backup-now">' + esc(T('backupNow')) + '</button></div>';
  }
  comp.actions['backup-now'] = function () {
    D.download('sw-trainer-backup-' + St().today() + '.json', JSON.stringify(St().exportBackup()), 'application/json');
    return St().put('kv', { id: 'lastBackup', at: new Date().toISOString() }).then(function () { St().log('backup', 'Backup downloaded from the reminder'); D.toast(T('saved'), 'ok'); BI.app.render(); });
  };
  comp.actions['qa-hint'] = function (el) {
    var inst = el.dataset.inst, s = QA[inst], q = St().question(s.qid);
    s.hintUsed = true;
    var draft = (document.getElementById('qa-ans-' + inst) || {}).value || '';
    if (s.hints.length === 0 && q.hint) { s.hints.push(q.hint); s.draft = draft; repaint(inst); restoreDraft(inst, draft); return; }
    if (BI.coach.status().available) {
      s.busy = true; repaint(inst); restoreDraft(inst, draft);
      return BI.coach.ask('hint', { question: q.promptEn, questionAr: q.promptAr, keyPointCount: (q.keyPoints || []).length, previousHints: s.hints, learnerDraft: draft })
        .then(function (r) { s.hints.push(r.text); }).catch(function (e) { D.toast(e.message, 'bad'); })
        .finally(function () { s.busy = false; repaint(inst); restoreDraft(inst, draft); });
    }
    if (s.hints.length === 0) s.hints.push(BI.i18n.lang() === 'ar' ? 'ابدأ بتعريف قصير، وبعدين ' + ((q.keyPoints || []).length || 3) + ' نقاط أساسية، وفي الآخر مثال من ShopLab.' : 'Start with a short definition, then cover about ' + ((q.keyPoints || []).length || 3) + ' key points, and finish with a ShopLab example.');
    else D.toast(BI.i18n.lang() === 'ar' ? 'مفيش تلميحات زيادة من غير المدرب الذكي.' : 'No further offline hints.', '');
    repaint(inst); restoreDraft(inst, draft);
  };
  function restoreDraft(inst, draft) { var t = document.getElementById('qa-ans-' + inst); if (t && draft) t.value = draft; }
  comp.actions['qa-submit'] = function (el) {
    var inst = el.dataset.inst, s = QA[inst], q = St().question(s.qid);
    var ans = (document.getElementById('qa-ans-' + inst) || {}).value || '';
    var opt = document.querySelector('input[name="qa-opt-' + inst + '"]:checked');
    if (q.options && q.options.length && !opt) { D.toast(T('required') + ': ' + T('correctOption'), 'bad'); return; }
    if (!(q.options && q.options.length) && !ans.trim()) { D.toast(T('required') + ': ' + T('yourAnswer'), 'bad'); return; }
    if (s.saving) return;   // a second Enter or click while the first is saving must not record a second attempt
    s.saving = true;
    return St().recordAttempt({ questionId: q.id, answer: ans, selectedOption: opt ? opt.value : null, hintUsed: s.hintUsed, hints: s.hints,
      context: s.ctx.context, sessionId: s.ctx.sessionId, checkpointLabel: s.ctx.label }).then(function (a) {
      s.saving = false; s.attempt = a; s.phase = 'feedback'; repaint(inst);
      var go = document.querySelector('[data-qa="' + inst + '"] [data-testid=qa-go]');
      if (go) go.focus({ preventScroll: true });   // Enter now presses it
    }, function (e) { s.saving = false; throw e; });
  };
  comp.actions['qa-more'] = function (el) { var s = QA[el.dataset.inst]; if (s) s.moreOpen = !el.parentNode.open; };
  comp.changes['qa-kp'] = function (el) {
    var s = QA[el.dataset.inst];
    var boxes = document.querySelectorAll('[data-qa="' + el.dataset.inst + '"] [data-change="qa-kp"]');
    s.covered = Array.prototype.map.call(boxes, function (b) { return b.checked; });
  };
  comp.actions['qa-ai'] = function (el) {
    var inst = el.dataset.inst, s = QA[inst], q = St().question(s.qid);
    s.busy = true; repaint(inst);
    return BI.coach.ask('evaluate', { question: q.promptEn, questionAr: q.promptAr, options: q.options, correctOption: q.correct, keyPoints: q.keyPoints,
      modelAnswer: q.modelEn, arabicExplanation: q.explainAr, learnerAnswer: s.attempt.originalAnswer, selectedOption: s.attempt.selectedOption, hintUsed: s.hintUsed })
      .then(function (r) { s.ai = r; }).catch(function (e) { D.toast(e.message, 'bad'); })
      .finally(function () { s.busy = false; repaint(inst); });
  };
  comp.forms['qa-weak'] = function (form) {
    var inst = form.dataset.inst, s = QA[inst], q = St().question(s.qid), f = D.formData(form), a = s.attempt;
    if (s.saving) return;
    var checks = R.keyPointCheck(a.originalAnswer, q.keyPoints || []);
    var covered = checks.map(function (c, i) { return s.covered ? s.covered[i] : c.detected; });
    var assessment = { mode: s.ai ? (s.ai.model === 'Claude chat (pasted)' ? 'chat-coaching' : 'ai-coaching') : (a.assessment.mode === 'auto-mcq' ? 'auto-mcq' : 'self-check'),
      coveredPoints: checks.filter(function (c, i) { return covered[i]; }).map(function (c) { return c.en; }),
      missingPoints: checks.filter(function (c, i) { return !covered[i]; }).map(function (c) { return c.en; }) };
    var fbText = [s.ai ? (s.ai.json ? JSON.stringify(s.ai.json) : s.ai.text) : '', f.notes].filter(Boolean).join('\n\n');
    var p;
    if (f.wmode === 'link' && f.wid) p = St().linkWeakness(f.wid, { questionId: q.id, note: q.id + ' attempt ' + a.attemptNo + (assessment.missingPoints.length ? ' — missing: ' + assessment.missingPoints.join('; ') : '') + (f.notes ? ' — ' + f.notes : '') }).then(function () { return f.wid; });
    else if (f.wmode === 'new') {
      if (!f.wtitle.trim()) { D.toast(T('required') + ': ' + T('title'), 'bad'); return; }
      p = St().createWeakness({ title: f.wtitle, questionIds: [q.id], description: f.wdesc, originalMistake: a.originalAnswer, correctExplanation: (q.modelEn || '') + '\n\n' + (q.explainAr || ''), priority: f.wprio, note: 'From ' + q.id + ' attempt ' + a.attemptNo }).then(function (w) { return w.id; });
    } else p = Promise.resolve(null);
    s.saving = true;
    return p.then(function (wid) {
      var tasks = [];
      if (wid) tasks.push(St().scheduleReviews({ originRef: q.id + '-R' + a.round + 'A' + a.attemptNo, weaknessIds: [wid], topic: q.topic }));
      return Promise.all(tasks).then(function (res) {
        var first = res[0] && res[0][0] ? res[0][0].due : null;
        return St().attachFeedback(a.id, { text: fbText, detail: s.ai ? s.ai.json || null : null, assessment: assessment, reviewNotes: f.notes }).then(function (n) {
          n.weaknessIds = wid ? [wid] : []; n.nextReview = first;
          return St().put('attempts', n).then(function () {
            s.saving = false; s.attempt = n;
            // where the card has a next step (question bank, training), saving goes straight to it
            if (s.ctx.onNext) { if (s.ctx.onSaved) s.ctx.onSaved(n); return s.ctx.onNext(n); }
            s.phase = 'done'; repaint(inst); if (s.ctx.onSaved) s.ctx.onSaved(n);
          });
        });
      });
    }).catch(function (e) { s.saving = false; throw e; });
  };
  /** Enter moves on without the mouse: on an answered card it presses the card's main button; on an unanswered
   *  multiple-choice card with an option picked it submits. Ctrl+Enter submits a written answer from its box.
   *  Typing in a text field, and Enter on a button, link or menu, keep their usual behaviour. */
  function qaKey(e) {
    if (e.key !== 'Enter' || e.shiftKey || e.altKey || e.isComposing || document.getElementById('modal')) return;
    var t = e.target || {}, tag = t.tagName, ctrl = e.ctrlKey || e.metaKey;
    var card = t.closest ? t.closest('[data-qa]') : null;
    if (!card) { var all = document.querySelectorAll('[data-qa]'); if (all.length !== 1) return; card = all[0]; }
    var go = card.querySelector('[data-testid=qa-go], [data-act=qa-next]');
    var submit = card.querySelector('[data-act=qa-submit]');
    if (tag === 'TEXTAREA') { if (ctrl && submit && /^qa-ans-/.test(t.id)) { e.preventDefault(); submit.click(); } return; }
    if (ctrl || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || t.isContentEditable) return;
    if (tag === 'INPUT' && t.type !== 'radio' && t.type !== 'checkbox') return;
    if (!go && submit && card.querySelector('input[name^="qa-opt-"]:checked')) go = submit;
    if (go && !go.disabled) { e.preventDefault(); go.click(); }
  }
  comp.actions['qa-next'] = function (el) { var s = QA[el.dataset.inst]; if (s.ctx.onNext) s.ctx.onNext(s.attempt); };
  comp.actions['qa-skip'] = function (el) { var s = QA[el.dataset.inst]; if (s.ctx.onSkip) s.ctx.onSkip(); };

  // ---------------------------------------------------------------- evidence
  function evidenceList(refs, removable, owner) {
    if (!refs || !refs.length) return '<p class="small muted">' + esc(T('none')) + '</p>';
    return '<ul class="list">' + refs.map(function (r) {
      return '<li class="row between"><span>📎 <a href="#" data-act="ev-open" data-id="' + esc(r.id) + '">' + esc(r.name) + '</a> <span class="muted small">' + Math.round((r.size || 0) / 1024) + ' KB</span></span>' +
        (removable ? '<button class="btn-sm btn-ghost" data-act="ev-remove" data-owner="' + esc(owner) + '" data-id="' + esc(r.id) + '">' + esc(T('delete')) + '</button>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  comp.actions['ev-open'] = function (el, e) {
    e.preventDefault();
    var f = St().get('files', el.dataset.id); if (!f) return D.toast(T('notFound'), 'bad');
    if (/^image\//.test(f.type)) D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(f.name) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><img src="' + f.dataUrl + '" alt="' + esc(f.name) + '" style="max-width:100%">', { wide: true });
    else fetch(f.dataUrl).then(function (r) { return r.blob(); }).then(function (b) { D.download(f.name, b); });
  };

  // ---------------------------------------------------------------- test case editor (modal)
  function nextTcId() {
    var max = 0; St().list('testCases').forEach(function (t) { var m = /^TC-(\d+)$/.exec(t.id); if (m) max = Math.max(max, +m[1]); });
    return 'TC-' + U.pad3(max + 1);
  }
  function tcForm(tc, isNew) {
    var f = function (name, label, type, full) {
      var v = tc[name] == null ? '' : tc[name];
      var input = type === 'area' ? '<textarea name="' + name + '" id="tc-' + name + '" dir="auto">' + esc(v) + '</textarea>' : '<input type="text" name="' + name + '" id="tc-' + name + '" dir="auto" value="' + esc(v) + '">';
      return '<div class="field' + (full ? ' full' : '') + '"><label for="tc-' + name + '">' + esc(T(label)) + '</label>' + input + '</div>';
    };
    return '<form data-form="tc-save" data-new="' + (isNew ? 1 : 0) + '"><div class="form-grid">' +
      '<div class="field"><label for="tc-id">' + esc(T('tcId')) + '</label><input type="text" id="tc-id" name="id" value="' + esc(tc.id) + '"' + (isNew ? '' : ' readonly') + ' required pattern="TC-[A-Za-z0-9\\-]+"></div>' +
      f('requirementId', 'requirementId') + f('module', 'module') +
      '<div class="field"><label for="tc-priority">' + esc(T('priority')) + '</label><select id="tc-priority" name="priority">' + ['High', 'Medium', 'Low'].map(function (p) { return '<option' + (tc.priority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      f('title', 'title', 'text', true) + f('technique', 'technique') + f('labId', 'lab') +
      f('preconditions', 'preconditions', 'area', true) + f('testData', 'testData', 'area') + f('steps', 'steps', 'area') + f('expected', 'expected', 'area', true) +
      '</div><p class="small muted">' + esc(T('tcRuleNote')) + '</p><div class="row"><button class="btn-primary" type="submit">' + esc(T('save')) + '</button><button type="button" data-act="close-modal">' + esc(T('cancel')) + '</button></div></form>';
  }
  function openTcEditor(id, defaults) {
    var tc = id ? Object.assign({}, St().get('testCases', id)) : Object.assign({ id: nextTcId(), status: 'Not Run', priority: 'High', evidence: [], history: [] }, defaults || {});
    D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(id ? T('edit') + ' ' + id : T('newTestCase')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div>' + tcForm(tc, !id), { wide: true });
  }
  comp.forms['tc-save'] = function (form) {
    var f = D.formData(form), isNew = form.dataset.new === '1';
    if (isNew && St().get('testCases', f.id)) { D.toast(f.id + ' already exists', 'bad'); return; }
    var cur = isNew ? { evidence: [], history: [], status: 'Not Run' } : St().get('testCases', f.id);
    var tc = Object.assign({}, cur, f);
    var errs = R.validateTestCase(tc);
    if (errs.length) { D.toast(errs.join(', '), 'bad'); return; }
    tc.history = (tc.history || []).concat([{ id: U.uid('th'), date: St().today(), type: isNew ? 'created' : 'edited', note: isNew ? 'Created by learner' : 'Edited by learner' }]);
    if (!isNew && cur.fieldsOrigin && cur.fieldsOrigin.indexOf('coach') === 0) tc.fieldsOrigin = 'learner edit of ' + cur.fieldsOrigin;
    if (isNew) tc.fieldsOrigin = 'learner';
    return St().put('testCases', tc).then(function () { D.closeModal(); D.toast(T('saved'), 'ok'); St().log('testcase', (isNew ? 'Created ' : 'Edited ') + tc.id, tc.id); BI.app.render(); });
  };

  // ---------------------------------------------------------------- free grading bridge (Claude chat copy/paste)
  var GP = BI.gradeprompt;
  function chatBridge(kind, key, promptText) {
    return '<details class="seg-block" style="margin-top:10px"' + (promptText || !BI.coach.status().available ? ' open' : '') + '><summary><strong>' + esc(T('chatGrade')) + '</strong> <span class="badge ok">' + esc(T('free')) + '</span></summary>' +
      '<ol class="small" style="padding-inline-start:20px"><li>' + esc(T('chatStep1')) + '</li><li>' + esc(T('chatStep2')) + '</li><li>' + esc(T('chatStep3')) + '</li></ol>' +
      '<div class="row"><button type="button" data-act="' + kind + '-copy-prompt" data-key="' + esc(key) + '">' + esc(T('copyPrompt')) + '</button>' +
      '<a class="btn btn-sm" href="https://claude.ai" target="_blank" rel="noopener noreferrer">claude.ai ↗</a></div>' +
      (promptText ? '<div class="field" style="margin-top:8px"><label for="' + kind + '-prompt-' + esc(key) + '">' + esc(T('copyFallback')) + '</label><textarea id="' + kind + '-prompt-' + esc(key) + '" class="ltr" readonly style="min-height:120px;font-family:var(--mono);font-size:12px">' + esc(promptText) + '</textarea></div>' : '') +
      '<div class="field" style="margin-top:8px"><label for="' + kind + '-paste-' + esc(key) + '">' + esc(T('pasteReply')) + '</label><textarea id="' + kind + '-paste-' + esc(key) + '" class="ltr" placeholder="' + esc(GP.MARK) + ' {...}"></textarea></div>' +
      '<button type="button" class="btn-primary" data-act="' + kind + '-paste" data-key="' + esc(key) + '">' + esc(T('applyGrading')) + '</button>' +
      '<p class="small muted">' + esc(T('chatModelNote')) + '</p></details>';
  }
  function copyText(text, textareaId) {
    function fallback() {
      var ta = document.getElementById(textareaId);
      if (!ta) return false;
      ta.focus(); ta.select();
      try { return document.execCommand('copy'); } catch (e) { return false; }
    }
    if (navigator.clipboard && root.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    return Promise.resolve(fallback());
  }
  function itemFor(a) { return { ref: a.id, question: St().question(a.questionId) || { id: a.questionId }, answer: a.originalAnswer, selectedOption: a.selectedOption, hintUsed: a.hintUsed }; }
  function markPromptShown(a) {
    var n = Object.assign({}, St().get('attempts', a.id), { modelShown: true, gradingPromptAt: new Date().toISOString() });
    return St().put('attempts', n).then(function () { return n; });
  }
  function parseErrorsText(res) { return (res.errors.concat(res.warnings)).join(', '); }
  comp.actions['qa-copy-prompt'] = function (el) {
    var inst = el.dataset.key, s = QA[inst];
    var text = GP.buildPrompt([itemFor(s.attempt)], 'coaching');
    s.promptShown = true; s.promptText = text;
    return markPromptShown(s.attempt).then(function (n) {
      s.attempt = n; repaint(inst);
      return copyText(text, 'qa-prompt-' + inst).then(function (ok) { D.toast(ok ? T('copied') : T('copyFallback'), ok ? 'ok' : ''); });
    });
  };
  comp.actions['qa-paste'] = function (el) {
    var inst = el.dataset.key, s = QA[inst], txt = (document.getElementById('qa-paste-' + inst) || {}).value || '';
    var res = GP.parseReply(txt, [s.attempt.id], 'coaching');
    if (!res.ok) return D.toast(T('parseFailed') + ' (' + parseErrorsText(res) + ')', 'bad');
    s.ai = { json: res.items[0], text: txt, model: 'Claude chat (pasted)', warnings: res.warnings };
    if (res.warnings.length) D.toast(res.warnings.join(', '));
    repaint(inst);
    D.toast(T('gradingApplied'), 'ok');
  };
  comp.actions['att-copy-prompt'] = function (el) {
    var a = St().get('attempts', el.dataset.key);
    var text = GP.buildPrompt([itemFor(a)], 'coaching');
    return markPromptShown(a).then(function () {
      var box = document.getElementById('att-prompt-wrap-' + a.id);
      if (box) box.innerHTML = '<div class="field"><label for="att-prompt-' + esc(a.id) + '">' + esc(T('copyFallback')) + '</label><textarea id="att-prompt-' + esc(a.id) + '" class="ltr" readonly style="min-height:120px;font-family:var(--mono);font-size:12px">' + esc(text) + '</textarea></div>';
      return copyText(text, 'att-prompt-' + a.id).then(function (ok) { D.toast(ok ? T('copied') : T('copyFallback'), ok ? 'ok' : ''); });
    });
  };
  comp.actions['att-paste'] = function (el) {
    var a = St().get('attempts', el.dataset.key), txt = (document.getElementById('att-paste-' + a.id) || {}).value || '';
    var res = GP.parseReply(txt, [a.id], 'coaching');
    if (!res.ok) return D.toast(T('parseFailed') + ' (' + parseErrorsText(res) + ')', 'bad');
    var it = res.items[0];
    var summary = [it.correct.length ? 'Correct: ' + it.correct.join('; ') : '', it.missing.length ? 'Missing: ' + it.missing.join('; ') : '',
      it.misconceptions.length ? 'Misconceptions: ' + it.misconceptions.join('; ') : '', it.explanationAr].filter(Boolean).join('\n\n');
    return St().attachFeedback(a.id, { text: summary, detail: it, assessment: { mode: 'chat-coaching', missingPoints: it.missing } }).then(function () { D.toast(T('gradingApplied'), 'ok'); BI.app.render(); });
  };
  function attemptBridge(a) {
    return '<div class="seg-block" style="margin-top:8px"><strong class="small">' + esc(T('chatGrade')) + '</strong> <span class="badge ok">' + esc(T('free')) + '</span>' +
      '<div class="row" style="margin-top:6px"><button type="button" class="btn-sm" data-act="att-copy-prompt" data-key="' + esc(a.id) + '">' + esc(T('copyPrompt')) + '</button></div><div id="att-prompt-wrap-' + esc(a.id) + '"></div>' +
      '<div class="field" style="margin-top:6px"><label for="att-paste-' + esc(a.id) + '">' + esc(T('pasteReply')) + '</label><textarea id="att-paste-' + esc(a.id) + '" class="ltr"></textarea></div>' +
      '<button type="button" class="btn-sm btn-primary" data-act="att-paste" data-key="' + esc(a.id) + '">' + esc(T('applyGrading')) + '</button></div>';
  }

  // ---------------------------------------------------------------- question generator (Claude chat bridge, free)
  var GEN = {};
  function openQuestionGen(o) {
    GEN = Object.assign({ subject: 'ctfl', topic: '', difficulty: 'Intermediate', type: 'written', day: 1 }, o || {});
    var subjOpts = C().subjects.map(function (s) { return '<option value="' + s.id + '"' + (GEN.subject === s.id ? ' selected' : '') + '>' + esc(subjectName(s.id)) + '</option>'; }).join('');
    D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('genChat')) + ' <span class="badge ok">' + esc(T('free')) + '</span></h2><button data-act="close-modal">' + esc(T('close')) + '</button></div>' +
      '<form data-form="gen-chat-prompt"><div class="form-grid"><div class="field"><label>' + esc(T('subject')) + '</label><select name="subject">' + subjOpts + '</select></div>' +
      '<div class="field"><label>' + esc(T('type')) + '</label><select name="type">' + ['written', 'scenario', 'mcq'].map(function (t) { return '<option' + (GEN.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(T('difficulty')) + '</label><select name="difficulty">' + ['Beginner', 'Intermediate', 'Advanced', 'Real Interview Level'].map(function (t) { return '<option' + (GEN.difficulty === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(T('day')) + '</label><input type="number" name="day" min="1" max="100" value="' + esc(GEN.day) + '"></div>' +
      '<div class="field full"><label>' + esc(T('topic')) + '</label><textarea name="topic" dir="auto" required>' + esc(GEN.topic) + '</textarea></div></div>' +
      '<button class="btn-primary" type="submit">' + esc(T('copyPrompt')) + '</button> <a class="btn btn-sm" href="https://claude.ai" target="_blank" rel="noopener noreferrer">claude.ai ↗</a></form>' +
      '<div id="gen-prompt-wrap"></div><div class="field" style="margin-top:10px"><label for="gen-paste">' + esc(T('pasteReply')) + '</label><textarea id="gen-paste" class="ltr" placeholder="' + esc(GP.QMARK) + ' {...}"></textarea></div>' +
      '<button class="btn-primary" data-act="gen-chat-apply">' + esc(T('saveToBank')) + '</button><p class="small muted">' + esc(T('genChatNote')) + '</p>', { wide: true, sticky: true });
  }
  comp.forms['gen-chat-prompt'] = function (form) {
    var f = D.formData(form);
    Object.assign(GEN, { subject: f.subject, type: f.type, difficulty: f.difficulty, day: parseInt(f.day, 10) || 1, topic: f.topic });
    var existing = St().questions().filter(function (q) { return q.subject === f.subject; }).map(function (q) { return q.promptEn; });
    var req = /shoplab|cart|login|checkout|coupon|REQ-/i.test(f.topic) ? (C().documents.filter(function (d) { return d.path === 'lab/REQUIREMENTS.md'; })[0] || {}).markdown : '';
    var text = GP.buildQuestionPrompt({ subject: subjectName(f.subject), topic: f.topic, difficulty: f.difficulty, type: f.type, day: GEN.day, existing: existing, contract: req });
    document.getElementById('gen-prompt-wrap').innerHTML = '<div class="field" style="margin-top:8px"><label for="gen-prompt">' + esc(T('copyFallback')) + '</label><textarea id="gen-prompt" class="ltr" readonly style="min-height:120px;font-family:var(--mono);font-size:12px">' + esc(text) + '</textarea></div>';
    return copyText(text, 'gen-prompt').then(function (ok) { D.toast(ok ? T('copied') : T('copyFallback'), ok ? 'ok' : ''); });
  };
  comp.actions['gen-chat-apply'] = function () {
    var res = GP.parseQuestionReply((document.getElementById('gen-paste') || {}).value, GEN.type);
    if (!res.ok) return D.toast(T('parseFailed') + ' (' + res.errors.join(', ') + ')', 'bad');
    var q = Object.assign(res.question, { subject: GEN.subject, topic: GEN.topic.split('\n')[0].slice(0, 90), type: res.question.options.length ? 'mcq' : (GEN.type === 'mcq' ? 'written' : GEN.type),
      difficulty: GEN.difficulty, contentDay: GEN.day, source: 'Claude chat (unverified — review against the syllabus)', version: 'chat-1' });
    return St().saveCustomQuestion(q).then(function (saved) {
      St().log('question', 'Added ' + saved.id + ' from Claude chat', saved.id);
      D.closeModal(); D.toast(T('saved'), 'ok');
      if (GEN.onSaved) GEN.onSaved(saved); else location.hash = '#/bank/' + saved.id;
    });
  };

  // ---------------------------------------------------------------- "report a problem with this question" (stays on this device)
  var ISSUE_KINDS = ['wrongKey', 'unclear', 'fact', 'typo', 'translation', 'other'];
  function questionIssues(qid) {
    return St().list('kv').filter(function (r) { return /^qissue:/.test(r.id) && (!qid || r.questionId === qid); })
      .sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  function reportButton(qid) {
    var open = questionIssues(qid).filter(function (r) { return r.status === 'open'; }).length;
    return '<button class="btn-ghost" data-act="q-report" data-id="' + esc(qid) + '" data-testid="q-report">⚑ ' + esc(T('reportProblem')) + '</button>' +
      (open ? ' <a class="badge warn" href="#/issues" data-testid="q-reported">' + esc(T('reportedOpen', { n: open })) + '</a>' : '');
  }
  comp.actions['q-report'] = function (el) {
    var qid = el.dataset.id;
    D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('reportTitle', { id: qid })) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div>' +
      '<form data-form="q-report-save" data-id="' + esc(qid) + '"><p class="small muted">' + esc(T('reportIntro')) + '</p>' +
      '<div class="field"><label for="qr-kind">' + esc(T('reportKind')) + '</label><select id="qr-kind" name="kind">' +
      ISSUE_KINDS.map(function (k) { return '<option value="' + k + '">' + esc(T('rk_' + k)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="qr-note">' + esc(T('reportNote')) + '</label><textarea id="qr-note" name="note" dir="auto" required placeholder="' + esc(T('reportNoteHint')) + '"></textarea></div>' +
      '<div class="row" style="justify-content:flex-end"><button type="button" data-act="close-modal">' + esc(T('cancel')) + '</button><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></div></form>');
  };
  comp.forms['q-report-save'] = function (form) {
    var f = D.formData(form), note = String(f.note || '').trim().slice(0, 2000);
    if (!note) { D.toast(T('reportNeedNote'), 'bad'); return; }
    var rec = { id: 'qissue:' + U.uid('i'), questionId: form.dataset.id, kind: ISSUE_KINDS.indexOf(f.kind) >= 0 ? f.kind : 'other', note: note,
      status: 'open', date: St().today(), at: new Date().toISOString(), content: (St().get('kv', 'seed') || {}).version || '' };
    return St().put('kv', rec).then(function () {
      St().log('issue', 'Reported a problem with ' + rec.questionId + ' (' + rec.kind + ')', rec.id);
      D.closeModal(); D.toast(T('reportSaved'), 'ok'); BI.app.render();
    });
  };
  /** Markdown for the reported problems, to paste into a chat with Claude or save as a file. Holds no answers. */
  function issuesMarkdown(list) {
    var lines = ['# SW Trainer — reported question problems (' + St().today() + ')', '',
      'Content version: ' + (((St().get('kv', 'seed') || {}).version) || '?') + ' · open: ' + list.length, '',
      'Please check each question against its source, fix it if needed, and say what you changed.', ''];
    list.forEach(function (r) {
      var q = St().question(r.questionId) || {};
      lines.push('## ' + r.questionId + ' — ' + T('rk_' + r.kind) + ' (' + r.date + ')', '');
      if (q.topic) lines.push('- Topic: ' + q.topic);
      if (q.lo || q.chapter) lines.push('- Syllabus: ' + (q.lo || q.chapter));
      if (q.promptEn) lines.push('- Question: ' + q.promptEn.replace(/\n+/g, ' '));
      (q.options || []).forEach(function (o) { lines.push('  - ' + o.id + '. ' + o.text + (o.id === q.correct ? '  ← marked correct' : '')); });
      if (q.source) lines.push('- Source: ' + q.source);
      lines.push('- My note: ' + r.note.replace(/\n+/g, ' '), '');
    });
    return lines.join('\n');
  }

  /** The arrow of a link back to a parent page: it points to the start of the reading direction. */
  function backArrow() { return BI.i18n.lang() === 'ar' ? '→' : '←'; }
  /**
   * Previous / next in an ordered list, shown under a page's title: ids in order, the current id, href(id) and label(id).
   * Shows the position ("3 of 20"); at either end that side is shown switched off. Nothing when the list has one item
   * or the id is not in it.
   */
  function seqNav(ids, id, href, label) {
    var n = BI.nav.neighbours(ids, id);
    if (!n || n.total < 2) return '';
    var rtl = BI.i18n.lang() === 'ar';
    var side = function (to, cls, key, arrow, first) {
      var inner = first ? arrow + ' <span>' + esc(T(key)) + (to ? '<span class="seq-label"> · ' + esc(label(to)) + '</span>' : '') + '</span>'
        : '<span>' + esc(T(key)) + (to ? '<span class="seq-label"> · ' + esc(label(to)) + '</span>' : '') + '</span> ' + arrow;
      return to ? '<a class="btn btn-sm ' + cls + '" rel="' + (cls === 'seq-prev' ? 'prev' : 'next') + '" href="' + esc(href(to)) + '">' + inner + '</a>'
        : '<span class="btn btn-sm ' + cls + '" aria-disabled="true">' + inner + '</span>';
    };
    return '<nav class="seq-nav" aria-label="' + esc(T('seqNav')) + '" data-testid="seq-nav" data-pos="' + n.pos + '" data-total="' + n.total + '">' +
      side(n.prev, 'seq-prev', 'seqPrev', rtl ? '→' : '←', true) +
      '<span class="seq-pos small muted">' + esc(T('seqPos', { i: n.pos, n: n.total })) + '</span>' +
      side(n.next, 'seq-next', 'seqNext', rtl ? '←' : '→', false) + '</nav>';
  }

  /** Today's flashcards: due reviews plus new cards the curriculum has reached (rules.cardQueue). */
  function cardQueue() {
    var st = St();
    return R.cardQueue(st.list('flashcards'), { today: st.today(), currentDay: currentSession().day, limit: st.settings().newCardsPerDay });
  }

  /** «Training round n · », only for somebody who has answers from more than one round. */
  function roundLabel(n) {
    var all = St().list('attempts'), many = all.some(function (a) { return a.round !== all[0].round; });
    return many ? T('round') + ' ' + n + ' · ' : '';
  }

  /** Where «Open ShopLab» goes: the shop that opens in the browser, unless Settings names another address (a copy that runs on the computer). */
  function shopUrl() {
    var u = St().settings().shoplabUrl;
    return u && !/^http:\/\/127\.0\.0\.1:8765\/?$/.test(u) ? u : 'js/shoplab/index.html';
  }

  BI.ui = { shopUrl: shopUrl, cheer: cheer, roundLabel: roundLabel, subjectName: subjectName, domainLabel: domainLabel, splitRuleText: splitRuleText, diffLabel: diffLabel, prioLabel: prioLabel, cardQueue: cardQueue, reportButton: reportButton, questionIssues: questionIssues, issuesMarkdown: issuesMarkdown, issueKinds: ISSUE_KINDS, sessionLabel: sessionLabel, badge: badge, statusLabel: statusLabel, bi: bi, empty: empty, currentSession: currentSession,
    qaStart: qaStart, qaRender: qaRender, qaKey: qaKey, chatBridge: chatBridge, backupReminder: backupReminder, backupState: backupState, hasLearnerData: hasLearnerData, openQuestionGen: openQuestionGen, copyText: copyText, attemptBridge: attemptBridge, qaState: function (i) { return QA[i]; }, seqNav: seqNav, backArrow: backArrow, evidenceList: evidenceList, openTcEditor: openTcEditor, nextTcId: nextTcId, resultTable: resultTable };
})(typeof self !== 'undefined' ? self : this);
