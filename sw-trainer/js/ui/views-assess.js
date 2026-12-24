/* Exams & Interviews simulator, Weaknesses & Reviews. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var views = BI.views = BI.views || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom, R = BI.rules, U = BI.util, UI = BI.ui, GP = BI.gradeprompt;
  var St = function () { return BI.store; };
  var C = function () { return St().content(); };

  var MODES = [
    { id: 'ctfl', en: 'ISTQB CTFL Mock', ar: 'امتحان ISTQB تجريبي', subjects: ['ctfl'], mcqOnly: true, full: 40, perQ: 1.5 },
    { id: 'manual', en: 'Manual Testing Interview', ar: 'مقابلة Manual Testing', subjects: ['manual', 'design'], n: 6, perQ: 5 },
    { id: 'api', en: 'API Testing Interview', ar: 'مقابلة API Testing', subjects: ['api'], n: 5, perQ: 5 },
    { id: 'sql', en: 'SQL Interview', ar: 'مقابلة SQL', subjects: ['sql'], n: 6, perQ: 5 },
    { id: 'java', en: 'Java & OOP Interview', ar: 'مقابلة Java وOOP', subjects: ['java'], n: 6, perQ: 5 },
    { id: 'automation', en: 'Automation Interview', ar: 'مقابلة Automation', subjects: ['automation'], n: 5, perQ: 5 },
    { id: 'foundations', en: 'Technical Foundations Interview', ar: 'مقابلة الأساسيات التقنية', subjects: ['foundations', 'engineering'], n: 6, perQ: 4 },
    { id: 'genai', en: 'CT-GenAI practice', ar: 'تدريب CT-GenAI', subjects: ['genai'], n: 10, perQ: 2 },
    { id: 'iti', en: 'ITI Technical Interview Practice', ar: 'تدريب مقابلة ITI التقنية', subjects: ['ctfl', 'manual', 'design', 'api', 'sql', 'java', 'cpp', 'dsa', 'ps'], n: 8, perQ: 4 },
    { id: 'hr', en: 'HR Interview Practice', ar: 'تدريب مقابلة HR', subjects: ['capstone'], n: 3, perQ: 4 },
    { id: 'mixed', en: 'Mixed Technical Assessment', ar: 'تقييم تقني مختلط', subjects: null, exclude: ['aptitude', 'english'], n: 10, perQ: 3 },
    { id: 'iq', en: 'Admission practice: IQ & problem solving', ar: 'تدريب القبول: IQ وحل المشكلات', subjects: ['aptitude'], mcqOnly: true, full: 20, perQ: 1.5, admission: true },
    { id: 'english', en: 'Admission practice: English', ar: 'تدريب القبول: الإنجليزي', subjects: ['english'], mcqOnly: true, full: 20, perQ: 1.5, admission: true },
    { id: 'cpp', en: 'Admission practice: C & C++ (technical exam)', ar: 'تدريب القبول: C وC++ (الامتحان التقني)', subjects: ['cpp'], mcqOnly: true, full: 20, perQ: 1.5, admission: true },
    { id: 'dsa', en: 'Admission practice: data structures & algorithms', ar: 'تدريب القبول: الـdata structures والـalgorithms', subjects: ['dsa'], mcqOnly: true, full: 20, perQ: 1.5, admission: true }
  ];
  function mode(id) { return MODES.filter(function (m) { return m.id === id; })[0]; }
  function modeLabel(m) { return BI.i18n.lang() === 'ar' ? m.ar : m.en; }
  function isMcq(q) { return q.options && q.options.length; }
  function pool(m) {
    return St().questions().filter(function (q) {
      if (m.subjects && m.subjects.indexOf(q.subject) < 0) return false;
      if (m.exclude && m.exclude.indexOf(q.subject) >= 0) return false;
      if (m.mcqOnly && !isMcq(q)) return false;
      if (!q.modelEn && !isMcq(q)) return false; // need a reference to grade
      return true;
    });
  }
  function usedBefore(m) { var u = {}; St().list('exams').filter(function (e) { return e.mode === m.id; }).forEach(function (e) { e.questionIds.forEach(function (q) { u[q] = 1; }); }); return u; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var tick = null;

  function scoreOf(e, q) {
    var g = (e.grades || {})[q.id];
    if (isMcq(q)) return ((e.answers[q.id] || {}).option === q.correct) ? 10 : 0;
    return g && g.rubric ? g.rubric.total : null;
  }

  views.exams = {
    title: 'exams', onCoach: true,
    render: function (params) {
      if (tick) { clearInterval(tick); tick = null; }
      if (params[0] === 'run') return this.run(params[1]);
      if (params[0] === 'result') return this.result(params[1]);
      var st = St(), running = st.list('exams').filter(function (e) { return e.status === 'running'; })[0];
      var h = '<div class="page-head"><div><h1>' + esc(T('exams')) + '</h1><p>' + esc(T('examsSub')) + '</p></div></div>';
      if (running) h += '<div class="callout warn" style="margin-bottom:12px">' + esc(modeLabel(mode(running.mode))) + ' — ' + esc(T('inProgress')) + ' <a class="btn btn-sm" href="#/exams/run/' + esc(running.id) + '">' + esc(T('resume')) + '</a></div>';
      h += '<div class="grid cols-3">' + MODES.map(function (m) {
        var p = pool(m), used = usedBefore(m), fresh = p.filter(function (q) { return !used[q.id]; }).length;
        var n = m.mcqOnly ? Math.min(m.full, p.length) : Math.min(m.n, p.length);
        var extra = '';
        if (m.id === 'ctfl') {
          var O = BI.ctfl.OFFICIAL, left = BI.ctfl.freshMocksLeft(p, used, O.questions);
          extra = '<p class="small" data-testid="ctfl-official-info">' + esc(T('ctflOfficialInfo', { q: O.questions, min: O.minutes, nn: O.minutesNonNative, pass: O.passMark, pct: O.passPct, book: BI.ctfl.BOOK.score + '/' + O.questions })) + '</p>' +
            '<p class="small muted" data-testid="ctfl-fresh-left" data-n="' + left + '">' + esc(T('ctflFreshLeft', { n: left })) + '</p>';
        }
        if (m.admission) extra = '<p class="small" data-testid="admission-note">' + esc(T({ cpp: 'cppNote', dsa: 'dsaNote' }[m.id] || 'admissionNote')) + '</p>';
        return '<form class="panel" data-form="exam-start" data-mode="' + m.id + '"><h3>' + esc(modeLabel(m)) + '</h3><p class="small muted">' + esc(T('poolLine', { n: p.length, f: fresh })) + (m.mcqOnly && p.length < m.full ? ' · ' + esc(T('notFullLength', { n: p.length })) : '') + '</p>' + extra +
          '<div class="form-grid"><div class="field"><label>' + esc(T('questionsCount')) + '</label><input type="number" name="n" min="1" max="' + Math.max(1, p.length) + '" value="' + Math.max(1, n) + '"></div>' +
          '<div class="field"><label>' + esc(T('minutes')) + '</label><input type="number" name="minutes" min="1" max="240" value="' + Math.max(1, Math.round(n * m.perQ)) + '"></div></div>' +
          '<label class="check"><input type="checkbox" name="independent" checked> ' + esc(T('independentDecl')) + '</label>' +
          '<button class="btn-primary" type="submit"' + (p.length && !running ? '' : ' disabled') + '>' + esc(T('startExam')) + '</button></form>';
      }).join('') + '</div>';
      h += officialPanel();
      var done = st.list('exams').filter(function (e) { return e.status !== 'running'; }).sort(function (a, b) { return a.startedAt < b.startedAt ? 1 : -1; });
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('results')) + '</h2>' + (done.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('date')) + '</th><th>' + esc(T('mode')) + '</th><th>' + esc(T('questionsCount')) + '</th><th>' + esc(T('score')) + '</th><th>' + esc(T('independent')) + '</th><th>' + esc(T('status')) + '</th></tr></thead><tbody>' +
        done.map(function (e) { return '<tr class="clickable" data-act="goto" data-href="#/exams/result/' + esc(e.id) + '"><td>' + esc((e.finishedAt || e.submittedAt || e.startedAt).slice(0, 16).replace('T', ' ')) + '</td><td>' + esc(e.modeLabel) + (e.fullLength ? ' <span class="badge info">' + esc(T('fullLength')) + '</span>' : '') + (e.selfReported ? ' <span class="badge">' + esc(T('selfReported')) + '</span>' : '') + '</td><td>' + (e.mode === 'ctfl-official' ? e.max : e.questionIds.length) + '</td><td>' + (e.finalized ? e.scorePct + '%' : '—') + (e.gradedBySelf ? ' <span class="badge">' + esc(T('selfGraded')) + '</span>' : '') + '</td><td>' + esc(e.independent ? T('yes') : T('no')) + '</td><td>' + esc(e.finalized ? T('done') : T('gradeWritten')) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : UI.empty(T('noData'))) + '</section>';
      return h;
    },
    run: function (id) {
      var e = St().get('exams', id); if (!e) return UI.empty(T('notFound'));
      if (e.status !== 'running') { location.hash = '#/exams/result/' + id; return ''; }
      var i = Math.min(e.cur || 0, e.questionIds.length - 1), q = St().question(e.questionIds[i]), ans = e.answers[q.id] || {};
      var h = '<div class="page-head"><div><h1>' + esc(e.modeLabel) + '</h1><p>' + esc(T('questionOf', { n: i + 1, m: e.questionIds.length })) + ' · ' + esc(e.independent ? T('independent') : T('assisted')) + '</p></div>' +
        '<div class="panel tight" aria-live="polite"><span class="small muted">' + esc(T('timeLeft')) + '</span> <strong id="exam-left" class="big-timer" style="font-size:24px">--:--</strong></div></div>';
      h += '<section class="panel qcard" data-exam="' + esc(id) + '"><div class="panel-head"><strong>' + esc(q.id) + '</strong>' + (e.flags && e.flags[q.id] ? '<span class="badge warn">⚑</span>' : '') + '</div>' +
        '<div class="prompt-en ltr prose" lang="en">' + D.md(q.promptEn) + '</div>' + (q.promptAr ? '<div class="prompt-ar rtl prose" lang="ar">' + D.md(q.promptAr) + '</div>' : '') + '<hr class="divider">';
      if (isMcq(q)) h += q.options.map(function (o) { return '<label class="option ltr"><input type="radio" name="ex-opt" value="' + esc(o.id) + '"' + (ans.option === o.id ? ' checked' : '') + ' data-change="ex-ans" data-q="' + esc(q.id) + '"> <span><strong>' + esc(o.id) + '.</strong> ' + esc(o.text) + '</span></label>'; }).join('');
      else h += '<label for="ex-text" class="sr-only">' + esc(T('yourAnswer')) + '</label><textarea id="ex-text" class="answer" dir="auto" data-change="ex-ans" data-q="' + esc(q.id) + '">' + esc(ans.text || '') + '</textarea>';
      h += '<div class="row between" style="margin-top:12px"><div class="row"><button data-act="ex-nav" data-d="-1"' + (i === 0 ? ' disabled' : '') + '>' + esc(T('previous')) + '</button><button data-act="ex-nav" data-d="1"' + (i === e.questionIds.length - 1 ? ' disabled' : '') + '>' + esc(T('next')) + '</button>' +
        '<button data-act="ex-flag" data-q="' + esc(q.id) + '">⚑ ' + esc(T('flag')) + '</button></div><button class="btn-primary" data-act="ex-submit">' + esc(T('submitExam')) + '</button></div></section>';
      h += '<nav class="row" style="margin-top:12px" aria-label="' + esc(T('examQuestionsNav')) + '">' + e.questionIds.map(function (qid, k) {
        var a = e.answers[qid] || {}, answered = a.option || (a.text && a.text.trim());
        return '<button class="btn-sm' + (k === i ? ' btn-primary' : '') + '" data-act="ex-go" data-i="' + k + '" aria-label="' + (k + 1) + '">' + (k + 1) + (answered ? ' ✓' : '') + (e.flags && e.flags[qid] ? ' ⚑' : '') + '</button>';
      }).join('') + '</nav><p class="small muted">' + esc(T('answersHidden')) + '</p>';
      return h;
    },
    mount: function (rootEl, params) {
      if (params[0] !== 'run') return;
      var id = params[1];
      var upd = function () {
        var e = St().get('exams', id); if (!e || e.status !== 'running') { clearInterval(tick); return; }
        var left = Math.max(0, new Date(e.deadline) - Date.now());
        var el = document.getElementById('exam-left'); if (el) el.textContent = BI.app.fmt(left);
        if (left <= 0) { clearInterval(tick); submitExam(id, true); }
      };
      upd(); tick = setInterval(upd, 1000);
    },
    result: function (id) {
      var st = St(), e = st.get('exams', id); if (!e) return UI.empty(T('notFound'));
      if (e.mode === 'ctfl-official') return officialResult(e);
      var qs = e.questionIds.map(function (q) { return st.question(q); }).filter(Boolean);
      var written = qs.filter(function (q) { return !isMcq(q); });
      var h = '<div class="page-head"><div><a href="#/exams">' + UI.backArrow() + ' ' + esc(T('exams')) + '</a><h1>' + esc(e.modeLabel) + ' · ' + esc(T('results')) + '</h1><p>' + esc((e.submittedAt || '').slice(0, 16).replace('T', ' ')) + ' · ' + esc(e.independent ? T('independent') : T('assisted')) +
        (e.autoSubmitted ? ' · auto-submitted (time up)' : '') + (e.fullLength ? ' · full length' : (e.mode === 'ctfl' ? ' · ' + esc(T('notFullLength', { n: qs.length })) : '')) + '</p></div>' +
        (e.finalized ? '<div class="metric"><span class="label">' + esc(T('score')) + '</span><span class="value">' + e.scorePct + '%</span></div>' : '') + '</div>' + (e.finalized ? resultCheer(e) : '');
      if (!e.finalized && written.length) {
        var cs = BI.coach.status();
        h += '<section class="panel" style="margin-bottom:12px"><h2>' + esc(T('gradeWritten')) + '</h2><p class="small muted">' + esc(T('rubricLine')) + '</p>' +
          '<div class="row"><button data-act="ex-copy" data-id="' + esc(id) + '">' + esc(T('copyPrompt')) + ' (' + written.length + ')</button><a class="btn btn-sm" href="https://claude.ai" target="_blank" rel="noopener noreferrer">claude.ai ↗</a>' +
          (cs.available ? '<button data-act="ex-ai" data-id="' + esc(id) + '">' + esc(T('askCoach')) + '</button>' : '') + '</div><div id="ex-prompt-wrap"></div>' +
          '<div class="field" style="margin-top:8px"><label for="ex-paste">' + esc(T('pasteReply')) + '</label><textarea id="ex-paste" class="ltr"></textarea></div><button class="btn-primary btn-sm" data-act="ex-paste" data-id="' + esc(id) + '">' + esc(T('applyGrading')) + '</button>' +
          '<p class="small muted">' + esc(T('chatStep2')) + ' Suggested scores fill the rubric below; you confirm them with “' + esc(T('finalize')) + '”.</p></section>';
      }
      if (e.mode === 'ctfl' && e.finalized) h += ctflSummary(e, qs);
      h += '<form data-form="ex-finalize" data-id="' + esc(id) + '">' + qs.map(function (q, k) {
        var a = e.answers[q.id] || {}, g = (e.grades || {})[q.id] || {}, sc = scoreOf(e, q);
        var r = g.rubric || {};
        var block = '<section class="panel" style="margin-bottom:10px"><div class="panel-head"><strong>' + (k + 1) + '. ' + esc(q.id) + ' · <span dir="auto">' + esc(q.topic) + '</span></strong>' +
          (sc != null ? '<span class="badge ' + (sc >= 7 ? 'ok' : sc >= 5 ? 'warn' : 'bad') + '">' + sc + '/10</span>' : '') + '</div>' + UI.bi(q.promptEn, q.promptAr);
        if (isMcq(q)) block += q.options.map(function (o) { return '<div class="option ltr ' + (o.id === q.correct ? 'correct' : o.id === a.option ? 'wrong' : '') + '"><strong>' + esc(o.id) + '.</strong> ' + esc(o.text) + (o.id === a.option ? ' ← ' + esc(T('yourAnswer').split(' ')[0]) : '') + '</div>'; }).join('') + (q.rationale ? '<p class="small muted ltr">' + esc(q.rationale) + '</p>' : '');
        else {
          block += '<h3>' + esc(T('originalAnswer')) + '</h3><div class="answer-frozen" dir="auto">' + esc(a.text || '—') + '</div>';
          if (g.feedback) block += '<div class="callout info" style="margin-top:8px"><div class="small"><strong>' + esc(g.by || '') + '</strong></div>' + (g.feedback.missing && g.feedback.missing.length ? '<div class="small"><strong>' + esc(T('missing')) + ':</strong> <span dir="auto">' + esc(g.feedback.missing.join('; ')) + '</span></div>' : '') + (g.feedback.explanationAr ? '<div class="rtl small">' + esc(g.feedback.explanationAr) + '</div>' : '') + '</div>';
          if (!e.finalized) block += '<div class="row" style="margin-top:8px">' + [['accuracy', 4], ['completeness', 3], ['example', 2], ['terminology', 1]].map(function (x) {
            return '<label class="small" style="font-weight:600">' + x[0] + ' /' + x[1] + ' <input type="number" name="' + esc(q.id) + '__' + x[0] + '" min="0" max="' + x[1] + '" step="0.5" value="' + (r[x[0]] != null ? r[x[0]] : '') + '" style="width:72px"></label>';
          }).join('') + '</div>';
        }
        block += '<details style="margin-top:8px"><summary>' + esc(T('modelEn')) + ' / ' + esc(T('explainAr')) + '</summary>' + UI.bi(q.modelEn, q.explainAr) + '</details></section>';
        return block;
      }).join('');
      if (!e.finalized) h += '<div class="row"><button class="btn-primary" type="submit">' + esc(T('finalize')) + '</button></div>';
      h += '</form>';
      if (e.finalized) {
        var weak = qs.filter(function (q) { var s = scoreOf(e, q); return s != null && s < 7; });
        var strong = qs.filter(function (q) { var s = scoreOf(e, q); return s != null && s >= 8; });
        h += '<div class="grid cols-2"><section class="panel"><h2>' + esc(T('strengths')) + '</h2>' + (strong.length ? '<ul>' + strong.map(function (q) { return '<li dir="auto">' + esc(q.topic) + '</li>'; }).join('') + '</ul>' : UI.empty(T('none'))) + '</section>' +
          '<section class="panel"><h2>' + esc(T('weakTopics')) + '</h2>' + (weak.length ? '<ul>' + weak.map(function (q) { return '<li dir="auto">' + esc(q.topic) + ' (' + scoreOf(e, q) + '/10)</li>'; }).join('') + '</ul>' +
            (e.weaknessesCreated ? '<p class="small muted">✓ ' + esc(T('saved')) + '</p>' : '<button data-act="ex-weak" data-id="' + esc(id) + '">' + esc(T('createWeakFromMisses')) + '</button>') : UI.empty(T('none'))) +
          '</section></div>' + (mode(e.mode) ? '<div class="row" style="margin-top:12px"><form data-form="exam-start" data-mode="' + esc(e.mode) + '"><input type="hidden" name="n" value="' + e.questionIds.length + '"><input type="hidden" name="minutes" value="' + e.durationMin + '"><input type="hidden" name="independent" value="on"><button class="btn-primary" type="submit">' + esc(T('retest')) + '</button></form></div>' : '');
      }
      return h;
    },
    actions: {
      goto: function (el) { location.hash = el.dataset.href; },
      'off-reviewed': function (el) {
        var e = Object.assign({}, St().get('exams', el.dataset.id)); if (!e || e.mode !== 'ctfl-official') return;
        return D.confirm(T('offMarkReviewed'), '<p>' + esc(T('offMarkReviewedBody')) + '</p>', T('confirm')).then(function (ok) {
          if (!ok) return;
          e.missesReviewed = true; e.missesReviewedAt = new Date().toISOString();
          return St().put('exams', e).then(function () { St().log('exam', 'Official sample ' + e.officialSet + ': missed questions reviewed (self-reported)', e.id); BI.app.render(); });
        });
      },
      'off-del': function (el) {
        var e = St().get('exams', el.dataset.id); if (!e || e.mode !== 'ctfl-official') return;
        return D.confirm(T('offDelete'), '<p>' + esc(T('offDeleteBody', { set: e.officialSet, date: e.finishedAt.slice(0, 10) })) + '</p>', T('offDelete'), true).then(function (ok) {
          if (!ok) return;
          return St().del('exams', e.id).then(function () { St().log('exam', 'Deleted official sample exam record ' + e.officialSet + ' (' + e.finishedAt.slice(0, 10) + ')', e.id); location.hash = '#/exams'; });
        });
      },
      'ex-nav': function (el) { return move(+el.dataset.d); },
      'ex-go': function (el) { var e = cur(); saveCurrent(); e = cur(); e.cur = +el.dataset.i; return St().put('exams', e).then(function () { BI.app.render(); }); },
      'ex-flag': function (el) { var e = cur(); saveCurrent(); e = cur(); e.flags = e.flags || {}; e.flags[el.dataset.q] = !e.flags[el.dataset.q]; return St().put('exams', e).then(function () { BI.app.render(); }); },
      'ex-submit': function () {
        saveCurrent(); var e = cur(); var un = e.questionIds.filter(function (q) { var a = e.answers[q] || {}; return !a.option && !(a.text && a.text.trim()); }).length;
        return D.confirm(T('submitExam'), '<p>' + (un ? un + ' unanswered. ' : '') + 'Answers cannot be changed after submitting.</p>', T('submitExam')).then(function (ok) { if (ok) return submitExam(e.id, false); });
      },
      'ex-copy': function (el) {
        var e = St().get('exams', el.dataset.id), items = writtenItems(e);
        var text = GP.buildPrompt(items, 'scored');
        document.getElementById('ex-prompt-wrap').innerHTML = '<div class="field" style="margin-top:8px"><label for="ex-prompt">' + esc(T('copyFallback')) + '</label><textarea id="ex-prompt" class="ltr" readonly style="min-height:120px;font-family:var(--mono);font-size:12px">' + esc(text) + '</textarea></div>';
        return UI.copyText(text, 'ex-prompt').then(function (ok) { D.toast(ok ? T('copied') : T('copyFallback'), ok ? 'ok' : ''); });
      },
      'ex-paste': function (el) { return applyGrades(el.dataset.id, document.getElementById('ex-paste').value, 'Claude chat (pasted)'); },
      'ex-ai': function (el) {
        var e = St().get('exams', el.dataset.id); el.disabled = true; el.textContent = '…';
        return BI.coach.ask('grade', { prompt: GP.buildPrompt(writtenItems(e), 'scored') }).then(function (r) { return applyGrades(e.id, r.text, 'AI coach · ' + (r.model || '')); })
          .catch(function (err) { el.disabled = false; el.textContent = T('askCoach'); throw err; });
      },
      'ex-weak': function (el) {
        var st = St(), e = st.get('exams', el.dataset.id);
        var misses = e.questionIds.map(function (q) { return st.question(q); }).filter(function (q) { var s = scoreOf(e, q); return q && s != null && s < 7; });
        var chain = Promise.resolve();
        misses.forEach(function (q) {
          chain = chain.then(function () {
            var existing = st.list('weaknesses').filter(function (w) { return w.status !== 'Mastered' && (w.questionIds || []).indexOf(q.id) >= 0; })[0];
            var p = existing ? st.linkWeakness(existing.id, { questionId: q.id, note: e.modeLabel + ' ' + e.id + ': ' + scoreOf(e, q) + '/10' }).then(function () { return existing.id; })
              : st.createWeakness({ title: q.topic, questionIds: [q.id], description: 'Missed in ' + e.modeLabel + ' (' + scoreOf(e, q) + '/10)', correctExplanation: (q.modelEn || '') + '\n\n' + (q.explainAr || ''), priority: 'High' }).then(function (w) { return w.id; });
            return p.then(function (wid) { return st.scheduleReviews({ originRef: e.id + '-' + q.id, weaknessIds: [wid], topic: q.topic }); });
          });
        });
        return chain.then(function () { e.weaknessesCreated = true; return st.put('exams', e); }).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    },
    forms: {
      'exam-start': function (form) {
        var f = D.formData(form), m = mode(form.dataset.mode), p = pool(m), used = usedBefore(m);
        var n = Math.max(1, Math.min(p.length, parseInt(f.n, 10) || 1)), pick, mix = null, cells = null;
        if (m.id === 'ctfl') {
          var mk = BI.ctfl.pickMock(p, n, used); pick = mk.questions; mix = mk.mix; cells = mk.cells;
        } else {
          pick = R.balancedPick(p, n, used);
        }
        if (pick.some(function (q) { return used[q.id]; })) D.toast(T('someRepeat'), '');
        var mins = Math.max(1, Math.min(240, parseInt(f.minutes, 10) || n));
        var now = new Date();
        var e = { id: 'EX-' + U.uid('e'), mode: m.id, modeLabel: m.en, questionIds: pick.map(function (q) { return q.id; }), answers: {}, flags: {}, cur: 0,
          startedAt: now.toISOString(), durationMin: mins, deadline: new Date(now.getTime() + mins * 60000).toISOString(), status: 'running',
          independent: f.independent === true || f.independent === 'on',
          fullLength: m.id === 'ctfl' ? pick.length >= m.full && !!mix && BI.ctfl.isOfficialMix(mix, cells) : false,
          repeats: pick.filter(function (q) { return used[q.id]; }).map(function (q) { return q.id; }) };
        if (mix) e.chapterMix = mix;
        if (cells) e.cellMix = cells;
        return St().put('exams', e).then(function () { St().log('exam', 'Started ' + e.modeLabel + ' (' + pick.length + ' q)', e.id); location.hash = '#/exams/run/' + e.id; });
      },
      'ctfl-official': function (form) {
        var f = D.formData(form);
        var res = BI.ctfl.officialRecord({ set: f.set, date: f.date, score: f.score, minutesUsed: f.minutesUsed, nonNative: f.nonNative === true, independent: f.independent === true, missesReviewed: f.missesReviewed === true, note: f.note }, St().today());
        if (res.errors.length) return D.toast(res.errors.map(function (k) { return T(k); }).join(' · '), 'bad');
        var e = Object.assign({ id: 'EX-' + U.uid('o'), modeLabel: 'ISTQB CTFL official sample exam ' + res.record.officialSet, createdAt: new Date().toISOString() }, res.record);
        return St().put('exams', e).then(function () { St().log('exam', 'Recorded official sample exam ' + e.officialSet + ': ' + e.score + '/' + e.max + ' (self-reported)', e.id); location.hash = '#/exams/result/' + e.id; });
      },
      'ex-finalize': function (form) {
        var st = St(), e = Object.assign({}, st.get('exams', form.dataset.id)), f = D.formData(form);
        var qs = e.questionIds.map(function (q) { return st.question(q); }).filter(Boolean);
        e.grades = Object.assign({}, e.grades || {});
        var missing = [];
        qs.forEach(function (q) {
          if (isMcq(q)) { e.grades[q.id] = { by: 'auto', rubric: { total: (e.answers[q.id] || {}).option === q.correct ? 10 : 0, max: 10 } }; return; }
          var r = {}, sum = 0, ok = true;
          [['accuracy', 4], ['completeness', 3], ['example', 2], ['terminology', 1]].forEach(function (x) {
            var v = parseFloat(f[q.id + '__' + x[0]]);
            if (!isFinite(v) || v < 0 || v > x[1]) ok = false; else { r[x[0]] = v; sum += v; }
          });
          if (!ok) { missing.push(q.id); return; }
          r.total = sum; r.max = 10;
          var prev = e.grades[q.id] || {};
          var suggested = prev.rubric && prev.suggested && ['accuracy', 'completeness', 'example', 'terminology'].every(function (k) { return prev.rubric[k] === r[k]; });
          e.grades[q.id] = Object.assign({}, prev, { rubric: r, by: suggested ? prev.by + ' (confirmed by learner)' : (prev.by ? prev.by + ' (adjusted by learner)' : 'self-graded'), suggested: false });
        });
        if (missing.length) return D.toast(T('required') + ': rubric ' + missing.join(', '), 'bad');
        var total = qs.reduce(function (s, q) { return s + e.grades[q.id].rubric.total; }, 0);
        e.scorePct = Math.round(1000 * total / (qs.length * 10)) / 10;
        e.gradedBySelf = qs.some(function (q) { return !isMcq(q) && /self-graded/.test(e.grades[q.id].by); });
        e.finalized = true; e.finishedAt = new Date().toISOString(); e.status = 'finalized';
        // mirror every answer into the attempts history (scored, exam context)
        var chain = Promise.resolve();
        qs.forEach(function (q) {
          chain = chain.then(function () {
            var a = e.answers[q.id] || {};
            return st.recordAttempt({ questionId: q.id, answer: a.text || '', selectedOption: a.option || null, hintUsed: !e.independent, context: 'exam:' + e.mode, checkpointLabel: e.modeLabel + ' ' + e.id })
              .then(function (att) {
                var g = e.grades[q.id];
                return st.attachFeedback(att.id, { text: (g.feedback ? JSON.stringify(g.feedback) : ''), detail: g.feedback || null,
                  assessment: { mode: 'scored', score: g.rubric.total, max: 10, gradedBy: g.by, independent: e.independent, examId: e.id } });
              });
          });
        });
        return chain.then(function () { return st.put('exams', e); }).then(function () { st.log('exam', 'Finalized ' + e.modeLabel + ': ' + e.scorePct + '%', e.id); BI.app.render(); });
      }
    },
    changes: { 'ex-ans': function () { saveCurrent(); } }
  };
  function officialPanel() {
    var O = BI.ctfl.OFFICIAL, today = St().today();
    return '<section class="panel" style="margin-top:14px" data-testid="ctfl-official-panel"><h2>' + esc(T('offTitle')) + '</h2><p class="small muted">' + esc(T('offIntro', { q: O.questions, min: O.minutes, nn: O.minutesNonNative })) + '</p>' +
      '<form data-form="ctfl-official"><div class="form-grid">' +
      '<div class="field"><label for="off-set">' + esc(T('offSet')) + '</label><select id="off-set" name="set">' + BI.ctfl.SAMPLE_SETS.map(function (x) { return '<option value="' + x + '">' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="off-date">' + esc(T('date')) + '</label><input id="off-date" type="date" name="date" value="' + esc(today) + '" max="' + esc(today) + '" required></div>' +
      '<div class="field"><label for="off-score">' + esc(T('offScore', { q: O.questions })) + '</label><input id="off-score" type="number" name="score" min="0" max="' + O.questions + '" step="1" required></div>' +
      '<div class="field"><label for="off-min">' + esc(T('offMinutes')) + '</label><input id="off-min" type="number" name="minutesUsed" min="1" max="240" step="1" value="' + O.minutes + '" required></div></div>' +
      '<label class="check"><input type="checkbox" name="nonNative" checked> ' + esc(T('offNonNative', { nn: O.minutesNonNative, min: O.minutes })) + '</label>' +
      '<label class="check"><input type="checkbox" name="independent" checked> ' + esc(T('offIndependent')) + '</label>' +
      '<label class="check"><input type="checkbox" name="missesReviewed"> ' + esc(T('offMissesReviewed')) + '</label>' +
      '<div class="field full"><label for="off-note">' + esc(T('notes')) + '</label><textarea id="off-note" name="note" dir="auto" style="min-height:60px"></textarea></div>' +
      '<button class="btn-primary" type="submit">' + esc(T('offRecord')) + '</button></form></section>';
  }
  function gateLine(e) {
    var why = BI.ctfl.gateReason(e, BI.ctfl.firstOfficialIds(St().list('exams')));
    var h = '<p data-testid="gate-line" data-counts="' + (why ? 'no' : 'yes') + '"><strong>' + esc(T('ctflGateLine')) + ':</strong> ' +
      (why ? esc(T('gateNoCount')) + ' — ' + esc(T(why)) : '<span class="badge ok">' + esc(T('gateCounts')) + '</span>') + '</p>';
    if (!why) {
      var mc = BI.gates.missesCorrected(e, BI.metrics.gatesData());
      h += '<p class="small" data-testid="misses-line" data-ok="' + (mc.ok ? 'yes' : 'no') + '">' +
        (mc.ok ? '✓ ' + esc(T('missesCorrectedYes')) : '✗ ' + esc(e.mode === 'ctfl-official' ? T('missesOfficialNo') : T('missesCorrectedNo', { n: mc.open.length }))) + '</p>';
    }
    return h;
  }
  /** One line after an exam, by its score. */
  function resultCheer(e) { var c = BI.cheer.result(e.scorePct); return c ? UI.cheer(c.art, c.key) : ''; }
  function officialResult(e) {
    var O = BI.ctfl.OFFICIAL;
    var h = '<div class="page-head"><div><a href="#/exams">' + UI.backArrow() + ' ' + esc(T('exams')) + '</a><h1>' + esc(T('offTitleOne', { set: e.officialSet })) + '</h1><p>' + esc(e.finishedAt.slice(0, 10)) + ' · ' + esc(T('selfReported')) + ' · ' + esc(e.independent ? T('independent') : T('assisted')) + '</p></div>' +
      '<div class="metric"><span class="label">' + esc(T('score')) + '</span><span class="value">' + e.score + '/' + e.max + '</span></div></div>' + resultCheer(e);
    h += '<section class="panel" data-testid="official-result"><dl class="kv">' +
      '<dt>' + esc(T('score')) + '</dt><dd>' + e.score + '/' + e.max + ' (' + e.scorePct + '%)</dd>' +
      '<dt>' + esc(T('offPassMark')) + '</dt><dd>' + O.passMark + '/' + O.questions + ' (' + O.passPct + '%) — ' + esc(e.passedOfficial ? T('offPassed') : T('offNotPassed')) + '</dd>' +
      '<dt>' + esc(T('offMinutes')) + '</dt><dd>' + e.minutesUsed + ' / ' + e.limitMin + ' min — ' + esc(e.withinTime ? T('offWithinTime') : T('offOverTime')) + '</dd>' +
      (e.note ? '<dt>' + esc(T('notes')) + '</dt><dd dir="auto">' + esc(e.note) + '</dd>' : '') + '</dl>' + gateLine(e) +
      '<p class="small muted">' + esc(T('offHonesty')) + '</p>' +
      (e.missesReviewed ? '' : '<button class="btn-sm" data-act="off-reviewed" data-id="' + esc(e.id) + '" data-testid="off-reviewed">' + esc(T('offMarkReviewed')) + '</button> ') +
      '<button class="btn-sm" data-act="off-del" data-id="' + esc(e.id) + '">' + esc(T('offDelete')) + '</button></section>';
    return h;
  }
  function ctflSummary(e, qs) {
    var O = BI.ctfl.OFFICIAL, rows = BI.ctfl.chapterBreakdown(qs, e.answers || {}), correct = rows.reduce(function (s, r) { return s + r.correct; }, 0);
    return '<section class="panel" style="margin-bottom:12px" data-testid="ctfl-summary"><h2>' + esc(T('byChapter')) + '</h2>' +
      '<p>' + esc(T('offPassMark')) + ': ' + O.passMark + '/' + O.questions + ' (' + O.passPct + '%) · ' + esc(T('yourResult')) + ': ' + correct + '/' + qs.length + '</p>' + gateLine(e) +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('chapter')) + '</th><th>' + esc(T('correctOfTotal')) + '</th><th>' + esc(T('officialShare')) + '</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr data-chapter="' + r.chapter + '"><td>' + (r.chapter || '?') + '</td><td>' + r.correct + '/' + r.total + '</td><td>' + r.official + '/' + O.questions + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      '<h3 style="margin-top:10px">' + esc(T('byKLevel')) + '</h3><div class="table-wrap"><table class="data" data-testid="k-breakdown"><thead><tr><th>' + esc(T('kLevel')) + '</th><th>' + esc(T('correctOfTotal')) + '</th><th>' + esc(T('officialShare')) + '</th></tr></thead><tbody>' +
      BI.ctfl.kBreakdown(qs, e.answers || {}).map(function (r) { return '<tr data-k="' + esc(r.k) + '"><td>' + esc(r.k) + '</td><td>' + r.correct + '/' + r.total + '</td><td>' + r.official + '/' + O.questions + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="small muted">' + esc(T('byChapterHint')) + ' ' + esc(T('byKLevelHint')) + '</p></section>';
  }
  function cur() { var id = (location.hash.split('/')[3] || ''); return Object.assign({}, St().get('exams', id)); }
  function saveCurrent() {
    var e = cur(); if (!e || e.status !== 'running') return;
    var q = St().question(e.questionIds[e.cur || 0]); if (!q) return;
    var a = {};
    if (isMcq(q)) { var o = document.querySelector('input[name="ex-opt"]:checked'); if (o) a.option = o.value; }
    else { var t = document.getElementById('ex-text'); if (t) a.text = t.value; }
    e.answers = Object.assign({}, e.answers); e.answers[q.id] = a;
    St().put('exams', e);
  }
  function move(d) { saveCurrent(); var e = cur(); e.cur = Math.max(0, Math.min(e.questionIds.length - 1, (e.cur || 0) + d)); return St().put('exams', e).then(function () { BI.app.render(); }); }
  function submitExam(id, auto) {
    var e = Object.assign({}, St().get('exams', id)); if (e.status !== 'running') return Promise.resolve();
    e.status = 'submitted'; e.submittedAt = new Date().toISOString(); e.autoSubmitted = !!auto;
    var qs = e.questionIds.map(function (q) { return St().question(q); });
    if (qs.every(isMcq)) { // finalize immediately (auto-scored)
      e.grades = {}; var total = 0;
      qs.forEach(function (q) { var ok = (e.answers[q.id] || {}).option === q.correct; e.grades[q.id] = { by: 'auto', rubric: { total: ok ? 10 : 0, max: 10 } }; total += ok ? 10 : 0; });
      e.scorePct = Math.round(1000 * total / (qs.length * 10)) / 10; e.finalized = true; e.finishedAt = e.submittedAt; e.status = 'finalized';
      return St().put('exams', e).then(function () {
        var chain = Promise.resolve();
        qs.forEach(function (q) {
          chain = chain.then(function () {
            var a = e.answers[q.id] || {};
            return St().recordAttempt({ questionId: q.id, answer: '', selectedOption: a.option || null, hintUsed: !e.independent, context: 'exam:' + e.mode, checkpointLabel: e.modeLabel + ' ' + e.id })
              .then(function (att) { return St().attachFeedback(att.id, { text: '', assessment: { mode: 'scored', score: e.grades[q.id].rubric.total, max: 10, gradedBy: 'auto', independent: e.independent, examId: e.id } }); });
          });
        });
        return chain;
      }).then(function () { St().log('exam', 'Finished ' + e.modeLabel + ': ' + e.scorePct + '%', e.id); location.hash = '#/exams/result/' + id; });
    }
    return St().put('exams', e).then(function () { location.hash = '#/exams/result/' + id; });
  }
  function writtenItems(e) {
    return e.questionIds.map(function (qid) { return St().question(qid); }).filter(function (q) { return q && !isMcq(q); })
      .map(function (q) { var a = e.answers[q.id] || {}; return { ref: q.id, question: q, answer: a.text || '', hintUsed: !e.independent }; });
  }
  function applyGrades(id, text, by) {
    var e = Object.assign({}, St().get('exams', id)), refs = writtenItems(e).map(function (x) { return x.ref; });
    var res = GP.parseReply(text, refs, 'scored');
    if (!res.ok) { D.toast(T('parseFailed') + ' (' + res.errors.concat(res.warnings).join(', ') + ')', 'bad'); return Promise.resolve(); }
    e.grades = Object.assign({}, e.grades || {});
    res.items.forEach(function (it) { if (it.rubric) e.grades[it.ref] = { rubric: it.rubric, by: by, suggested: true, feedback: { correct: it.correct, missing: it.missing, misconceptions: it.misconceptions, explanationAr: it.explanationAr } }; });
    if (res.warnings.length) D.toast(res.warnings.join(', '));
    return St().put('exams', e).then(function () { D.toast(T('gradingApplied'), 'ok'); BI.app.render(); });
  }

  // ================================================================= END-OF-DAY GRADING (one chat prompt for many answers)
  function localMidnightIso(daysBack) { var d = U.parseISO(U.addDays(St().today(), -(daysBack || 0))); return d.toISOString(); }
  function ungraded(scope) { return R.ungradedWritten(St().list('attempts'), function (id) { return St().question(id); }, localMidnightIso(scope === 'week' ? 6 : 0)); }
  function batchItem(a) { return { ref: a.id, question: St().question(a.questionId) || { id: a.questionId }, answer: a.originalAnswer, selectedOption: a.selectedOption, hintUsed: a.hintUsed }; }
  // ================================================================= MASTERY GATES (ASSESSMENT.md), as checklists
  function gateCheckText(c) {
    if (c.key === 'exam') { var m = mode(c.mode); return T('gate_exam', { mode: m ? modeLabel(m) : c.mode, need: c.need, have: c.have }); }
    if (c.key === 'labs') return T('gate_labs', { weeks: c.weeks[0] + '–' + c.weeks[c.weeks.length - 1], have: c.have });
    return T('gate_' + c.key, { have: c.have, need: c.need });
  }
  function gateCheckLink(c) {
    return { exam: '#/exams', ctflOfficialSets: '#/exams', tcExecuted: '#/testcases', bugsComplete: '#/bugs',
      apiLogs: '#/labs', sqlRuns: '#/labs', labs: '#/labs' }[c.key] || '#/exams';
  }
  views.gates = {
    title: 'gates',
    render: function () {
      var res = BI.metrics.gates(), rows = C().gates;
      var h = '<div class="page-head"><div><h1>' + esc(T('gates')) + '</h1><p>' + esc(T('gatesIntro')) + '</p></div></div>';
      h += '<div class="grid cols-2">' + rows.map(function (g) {
        var r = res.filter(function (x) { return x.domain === g.Domain; })[0] || { checks: [], passed: false };
        return '<section class="panel" data-testid="gate-card" data-gate="' + esc(g.Domain) + '" data-passed="' + (r.passed ? 'yes' : 'no') + '"><div class="row between"><h2>' + esc(UI.domainLabel(g.Domain)) + '</h2>' +
          UI.badge(r.passed ? 'Passed' : 'Pending') + '</div><p class="small muted">' + esc(T('gateWhen', { phase: g.Phase, week: g.Week, target: g.Target })) + '</p><ul class="list">' +
          r.checks.map(function (c) {
            return '<li data-check="' + esc(c.key + (c.mode ? ':' + c.mode : '')) + '" data-ok="' + (c.ok ? 'yes' : 'no') + '">' + (c.ok ? '✓ ' : '✗ ') +
              '<a href="' + gateCheckLink(c) + '">' + esc(gateCheckText(c)) + '</a>' + (c.detail ? '<div class="small muted">' + esc(T('gateMissedList', { list: c.detail })) + '</div>' : '') + '</li>';
          }).join('') + '</ul></section>';
      }).join('') + '</div><p class="small muted" style="margin-top:12px">' + esc(T('gatesNote')) + '</p>';
      return h;
    }
  };

  views.grade = {
    title: 'grade',
    render: function (params) {
      var scope = params[0] === 'week' ? 'week' : 'today', all = ungraded(scope), batch = all.slice(0, R.BATCH_LIMIT);
      var nToday = ungraded('today').length, nWeek = ungraded('week').length, pending = St().get('kv', 'grade:batch');
      var h = '<div class="page-head"><div><h1>' + esc(T('grade')) + '</h1><p>' + esc(T('gradeIntro')) + '</p></div></div>';
      h += '<div class="row" style="margin-bottom:12px" role="tablist">' +
        '<a class="btn btn-sm' + (scope === 'today' ? ' btn-primary' : '') + '" href="#/grade/today" data-testid="grade-today" data-n="' + nToday + '">' + esc(T('gradeToday', { n: nToday })) + '</a>' +
        '<a class="btn btn-sm' + (scope === 'week' ? ' btn-primary' : '') + '" href="#/grade/week" data-testid="grade-week" data-n="' + nWeek + '">' + esc(T('gradeWeek', { n: nWeek })) + '</a></div>';
      if (!batch.length && !(pending && pending.ids && pending.ids.length)) return h + UI.empty(T('gradeNone'));
      if (batch.length) {
        h += '<section class="panel"><h2>' + esc(T('gradeBatch', { n: batch.length })) + '</h2>' + (all.length > batch.length ? '<p class="small muted">' + esc(T('gradeMore', { n: all.length - batch.length, max: R.BATCH_LIMIT })) + '</p>' : '') +
          '<ul class="list" data-testid="grade-list">' + batch.map(function (a) {
            var q = St().question(a.questionId) || {};
            return '<li data-ref="' + esc(a.id) + '"><strong>' + esc(a.questionId) + '</strong> · <span dir="auto">' + esc(q.topic || '') + '</span> <span class="small muted">' + esc(U.isoDate(new Date(a.timestamp))) + '</span>' +
              '<div class="small muted" dir="auto">' + esc(String(a.originalAnswer).slice(0, 140)) + (String(a.originalAnswer).length > 140 ? '…' : '') + '</div></li>';
          }).join('') + '</ul>' +
          '<div class="row" style="margin-top:8px"><button class="btn-primary" data-act="bg-copy" data-scope="' + scope + '">' + esc(T('gradeCopy', { n: batch.length })) + '</button>' +
          '<a class="btn btn-sm" href="https://claude.ai" target="_blank" rel="noopener noreferrer">claude.ai ↗</a></div><div id="bg-prompt-wrap"></div></section>';
      }
      if (pending && pending.ids && pending.ids.length) {
        h += '<section class="panel" style="margin-top:12px" data-testid="grade-paste"><h2>' + esc(T('pasteReply')) + '</h2><p class="small muted">' + esc(T('gradePending', { n: pending.ids.length, date: String(pending.at || '').slice(0, 16).replace('T', ' ') })) + '</p>' +
          '<div class="field"><label for="bg-paste">' + esc(T('pasteReply')) + '</label><textarea id="bg-paste" class="ltr"></textarea></div>' +
          '<button class="btn-primary btn-sm" data-act="bg-apply">' + esc(T('applyGrading')) + '</button>' +
          '<p class="small muted">' + esc(T('gradeOriginals')) + '</p></section>';
      }
      return h;
    },
    actions: {
      'bg-copy': function (el) {
        var batch = ungraded(el.dataset.scope).slice(0, R.BATCH_LIMIT);
        if (!batch.length) return;
        var text = GP.buildPrompt(batch.map(batchItem), 'coaching');
        var now = new Date().toISOString(), chain = Promise.resolve();
        batch.forEach(function (a) { chain = chain.then(function () { return St().put('attempts', Object.assign({}, St().get('attempts', a.id), { modelShown: true, gradingPromptAt: now })); }); });
        return chain.then(function () { return St().put('kv', { id: 'grade:batch', ids: batch.map(function (a) { return a.id; }), at: now }); }).then(function () {
          BI.app.render();
          var box = document.getElementById('bg-prompt-wrap');
          if (box) box.innerHTML = '<div class="field" style="margin-top:8px"><label for="bg-prompt">' + esc(T('copyFallback')) + '</label><textarea id="bg-prompt" class="ltr" readonly style="min-height:140px;font-family:var(--mono);font-size:12px">' + esc(text) + '</textarea></div>';
          return UI.copyText(text, 'bg-prompt').then(function (ok) { D.toast(ok ? T('copied') : T('copyFallback'), ok ? 'ok' : ''); });
        });
      },
      'bg-apply': function () {
        var st = St(), pending = st.get('kv', 'grade:batch') || {}, ids = pending.ids || [];
        var res = GP.parseReply((document.getElementById('bg-paste') || {}).value || '', ids, 'coaching');
        if (!res.ok) { D.toast(T('parseFailed') + ' (' + res.errors.concat(res.warnings).join(', ') + ')', 'bad'); return; }
        var chain = Promise.resolve(), done = [];
        res.items.forEach(function (it) {
          if (!st.get('attempts', it.ref)) return;
          var summary = [it.correct.length ? 'Correct: ' + it.correct.join('; ') : '', it.missing.length ? 'Missing: ' + it.missing.join('; ') : '',
            it.misconceptions.length ? 'Misconceptions: ' + it.misconceptions.join('; ') : '', it.explanationAr].filter(Boolean).join('\n\n');
          chain = chain.then(function () {
            return st.attachFeedback(it.ref, { text: summary, detail: it, assessment: { mode: 'chat-coaching', missingPoints: it.missing, batch: pending.at || true } }).then(function () { done.push(it.ref); });
          });
        });
        return chain.then(function () {
          var left = ids.filter(function (x) { return done.indexOf(x) < 0; });
          return st.put('kv', { id: 'grade:batch', ids: left, at: pending.at }).then(function () {
            st.log('grading', 'End-of-day chat feedback applied to ' + done.length + ' answer(s)' + (left.length ? '; ' + left.length + ' not in the reply' : ''), done.join(','));
            D.toast(T('gradeApplied', { n: done.length }) + (left.length ? ' · ' + T('gradeLeft', { n: left.length }) : ''), left.length ? '' : 'ok');
            BI.app.render();
          });
        });
      }
    }
  };

  // ================================================================= WEAKNESSES & REVIEWS
  var STATUSES = ['Open', 'Needs Practice', 'Improving', 'Pending Reassessment', 'Mastered'];
  views.weaknesses = {
    title: 'weaknesses',
    render: function (params) {
      var tab = params[0] === 'reviews' ? 'reviews' : (params[0] ? 'detail' : 'list');
      var due = St().dueReviews().length;
      var h = '<div class="page-head"><div><h1>' + esc(T('weaknesses')) + '</h1><p>' + esc(T('masteryRule')) + '</p></div></div>' +
        '<div class="tabs" role="tablist"><a role="tab" href="#/weaknesses" aria-selected="' + (tab !== 'reviews') + '">' + esc(T('weaknesses')) + '</a><a role="tab" href="#/weaknesses/reviews" aria-selected="' + (tab === 'reviews') + '">' + esc(T('reviewsTab')) + ' <span class="badge ' + (due ? 'warn' : '') + '">' + due + '</span></a></div>';
      if (tab === 'reviews') return h + this.reviews();
      if (tab === 'detail') return h + this.detail(params[0]);
      var st = St(), f = st.get('kv', 'ui:wFilter') || {};
      var ws = st.list('weaknesses').filter(function (w) { return (!f.status || w.status === f.status) && (!f.priority || w.priority === f.priority); }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      var nextRev = {};
      st.list('reviews').filter(function (r) { return r.status === 'Pending'; }).forEach(function (r) { (r.weaknessIds || []).forEach(function (w) { if (!nextRev[w] || r.due < nextRev[w]) nextRev[w] = r.due; }); });
      h += '<form class="panel tight row" data-form="w-filter" style="margin-bottom:12px"><select name="status" aria-label="' + esc(T('status')) + '"><option value="">' + esc(T('status')) + ': ' + esc(T('all')) + '</option>' + STATUSES.map(function (s) { return '<option value="' + s + '"' + (f.status === s ? ' selected' : '') + '>' + esc(UI.statusLabel(s)) + '</option>'; }).join('') + '</select>' +
        '<select name="priority" aria-label="' + esc(T('priority')) + '"><option value="">' + esc(T('priority')) + ': ' + esc(T('all')) + '</option>' + ['Very High', 'High', 'Medium', 'Low'].map(function (s) { return '<option value="' + s + '"' + (f.priority === s ? ' selected' : '') + '>' + esc(UI.prioLabel(s)) + '</option>'; }).join('') + '</select><button type="submit">' + esc(T('filter')) + '</button></form>';
      h += '<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>' + esc(T('title')) + '</th><th>' + esc(T('priority')) + '</th><th>' + esc(T('status')) + '</th><th>' + esc(T('relatedQ')) + '</th><th>' + esc(T('nextReview')) + '</th><th>' + esc(T('reassessment')) + '</th></tr></thead><tbody>' +
        ws.map(function (w) {
          return '<tr class="clickable" data-act="goto" data-href="#/weaknesses/' + esc(w.id) + '"><td><a href="#/weaknesses/' + esc(w.id) + '">' + esc(w.id) + '</a></td><td dir="auto">' + esc(w.title) + '</td><td>' + UI.badge(w.priority) + '</td><td>' + UI.badge(w.status) + '</td><td>' + esc((w.questionIds || []).join(', ')) + '</td><td>' + esc(nextRev[w.id] || '—') + '</td><td>' + (w.reassessments || []).length + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      return h;
    },
    detail: function (id) {
      var st = St(), w = st.get('weaknesses', id); if (!w) return UI.empty(T('notFound'));
      var canMaster = R.canMarkMastered(w);
      var revs = st.list('reviews').filter(function (r) { return (r.weaknessIds || []).indexOf(id) >= 0; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      var h = '<div class="page-head"><div><a href="#/weaknesses">' + UI.backArrow() + ' ' + esc(T('weaknesses')) + '</a><h1>' + esc(w.id) + ' · <span dir="auto">' + esc(w.title) + '</span></h1><p>' + esc(w.source || '') + '</p></div><div class="row">' + UI.badge(w.priority) + UI.badge(w.status) +
        '<button class="btn-primary" data-act="w-practice" data-id="' + esc(id) + '">' + esc(T('practiceNow')) + '</button><button data-act="w-flash" data-id="' + esc(id) + '">' + esc(T('makeFlashcard')) + '</button></div></div>';
      h += '<div class="two-col"><div class="stack"><section class="panel"><dl class="kv"><dt>' + esc(T('relatedQ')) + '</dt><dd>' + (w.questionIds || []).map(function (q) { return '<a href="#/bank/' + esc(q) + '">' + esc(q) + '</a>'; }).join(', ') +
        ((w.relatedQuestionIds || []).filter(function (q) { return w.questionIds.indexOf(q) < 0; }).length ? ' · related: ' + w.relatedQuestionIds.filter(function (q) { return w.questionIds.indexOf(q) < 0; }).join(', ') : '') + '</dd>' +
        '<dt>' + esc(T('relatedTasks')) + '</dt><dd>' + ((w.taskIds || []).map(function (t) { return '<a href="#/labs/' + esc(t) + '">' + esc(t) + '</a>'; }).join(', ') || '—') + '</dd>' +
        '<dt>' + esc(T('priority')) + '</dt><dd>' + esc(w.priority) + (w.priorityText ? ' — <span dir="auto">' + esc(w.priorityText) + '</span>' : '') + '</dd></dl></section>' +
        '<section class="panel"><h3>' + esc(T('description')) + '</h3><div class="prose" dir="auto">' + D.md(w.description || '—') + '</div>' +
        (w.originalMistake ? '<h3>' + esc(T('originalMistake')) + '</h3><div class="prose" dir="auto">' + D.md(w.originalMistake) + '</div>' : '') +
        '<h3>' + esc(T('correctExplanation')) + '</h3><div class="prose" dir="auto">' + D.md(w.correctExplanation || '—') + '</div>' +
        (w.reassessmentPlan ? '<h3>' + esc(T('recordReassessment')) + ' — plan</h3><div class="prose" dir="auto">' + D.md(w.reassessmentPlan) + '</div>' : '') + '</section>' +
        '<section class="panel"><h3>' + esc(T('reassessment')) + '</h3>' + ((w.reassessments || []).length ? '<ul class="list">' + w.reassessments.map(function (r) {
          return '<li class="small"><strong>' + esc((r.date || '') + ' · ' + (r.questionId || '')) + '</strong> ' + (r.score != null ? r.score + '/' + (r.max || 10) + ' ' : '') + (r.passed != null ? UI.badge(r.passed ? 'Passed' : 'Fail') : '') +
            ' <span class="badge">' + esc(r.independent ? T('independent') : (r.assistance || T('assisted'))) + '</span>' + (r.source === 'log' ? ' <span class="badge">' + esc(T('fromLog')) + '</span>' : '') + (r.newScenario === false ? ' <span class="badge">' + esc(T('sameQuestion')) + '</span>' : '') + (r.note ? '<div dir="auto" class="muted">' + esc(r.note) + '</div>' : '') + '</li>';
        }).join('') + '</ul>' : UI.empty(T('none'))) + '</section>' +
        '<section class="panel"><h3>' + esc(T('history')) + '</h3><ul class="list small">' + (w.history || []).map(function (x) { return '<li dir="auto"><span class="muted">' + esc((x.date || '—') + ' · ' + x.type) + '</span> — ' + esc(x.note || '') + '</li>'; }).join('') + '</ul>' +
        (w.raw ? '<details><summary class="small">' + esc(T('originalLogSection')) + '</summary><div class="prose small">' + D.md(w.raw) + '</div></details>' : '') + '</section></div>';
      h += '<aside class="stack"><form class="panel tight" data-form="w-status" data-id="' + esc(id) + '"><h3>' + esc(T('status')) + '</h3><select name="status">' + STATUSES.map(function (s) { return '<option' + (w.status === s ? ' selected' : '') + (s === 'Mastered' && !canMaster ? ' disabled' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
        '<p class="small muted">' + esc(canMaster ? '✓ independent pass on a new question recorded' : T('masteryRule')) + '</p><div class="field"><label>' + esc(T('notes')) + '</label><input type="text" name="note" dir="auto"></div><button type="submit">' + esc(T('save')) + '</button></form>' +
        '<form class="panel tight" data-form="w-edit" data-id="' + esc(id) + '"><h3>' + esc(T('edit')) + '</h3><div class="field"><label>' + esc(T('title')) + '</label><input type="text" name="title" dir="auto" value="' + esc(w.title) + '"></div>' +
        '<div class="field"><label>' + esc(T('priority')) + '</label><select name="priority">' + ['Very High', 'High', 'Medium', 'Low'].map(function (s) { return '<option' + (w.priority === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div><button type="submit">' + esc(T('save')) + '</button></form>' +
        '<section class="panel tight"><h3>' + esc(T('reviewsTab')) + '</h3><ul class="list small">' + revs.map(function (r) { return '<li class="row between"><span>' + esc(r.due + ' · ' + r.interval) + '</span>' + UI.badge(R.reviewState(r, st.today())) + '</li>'; }).join('') + '</ul></section></aside></div>';
      return h;
    },
    reviews: function () {
      var st = St(), today = st.today(), all = st.list('reviews').sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      var groups = { Overdue: [], Due: [], Upcoming: [], Done: [] };
      all.forEach(function (r) { var s = R.reviewState(r, today); (groups[s] || groups.Done).push(r); });
      return Object.keys(groups).map(function (g) {
        var rows = groups[g]; if (!rows.length) return '';
        return '<section class="panel" style="margin-bottom:12px"><h2>' + esc(T({ Overdue: 'overdue', Due: 'due', Upcoming: 'upcoming', Done: 'done' }[g])) + ' (' + rows.length + ')</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('date')) + '</th><th>' + esc(T('topic')) + '</th><th>' + esc(T('weaknessId')) + '</th><th>Origin</th><th>Interval</th><th></th></tr></thead><tbody>' +
          rows.slice(0, g === 'Upcoming' || g === 'Done' ? 30 : 200).map(function (r) {
            return '<tr><td>' + esc(r.due) + '</td><td dir="auto">' + esc(r.topic) + '</td><td>' + (r.weaknessIds || []).map(function (w) { return '<a href="#/weaknesses/' + esc(w) + '">' + esc(w) + '</a>'; }).join(', ') + '</td><td class="small">' + esc(r.legacyId ? r.legacyId + ' · ' : '') + esc(r.originRef) + '</td><td class="small">' + esc(r.interval) + '</td><td>' +
              (r.status === 'Pending' ? '<button class="btn-sm" data-act="review-now" data-id="' + esc(r.id) + '">' + esc(T('reviewNow')) + '</button>' : esc(r.status) + (r.evidence ? ' <span class="small muted" dir="auto">' + esc(r.evidence.slice(0, 60)) + '</span>' : '')) + '</td></tr>';
          }).join('') + '</tbody></table></div></section>';
      }).join('') || UI.empty(T('noDue'), '', 'done');
    },
    actions: {
      goto: function (el, e) { if (e.target.tagName !== 'A') location.hash = el.dataset.href; },
      'review-now': function (el) { BI.openReview(el.dataset.id); },
      'w-flash': function (el) { var w = St().get('weaknesses', el.dataset.id); return BI.makeFlashcard(w.title + '\n' + (w.description || '').slice(0, 300), w.correctExplanation || '', '', w.id, w.id); },
      'w-practice': function (el) {
        // a fresh question → reassessment evidence
        var st = St(), w = st.get('weaknesses', el.dataset.id);
        var own = {}; (w.questionIds || []).concat(w.relatedQuestionIds || []).forEach(function (q) { own[q] = 1; });
        var subj = {}; Object.keys(own).forEach(function (q) { var qq = st.question(q); if (qq) subj[qq.subject] = 1; }); if (!Object.keys(subj).length) subj.ctfl = 1;
        var cands = st.questions().filter(function (q) { return subj[q.subject] && !own[q.id]; }).sort(function (a, b) { return st.attemptsFor(a.id).length - st.attemptsFor(b.id).length || (a.contentDay || 1) - (b.contentDay || 1); });
        D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(w.id) + ' · ' + esc(T('practiceNow')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><p class="small muted">' + esc(T('masteryRule')) + '</p>' +
          '<div class="field"><label for="wp-q">' + esc(T('newQuestion')) + '</label><select id="wp-q">' + cands.slice(0, 40).map(function (q) { return '<option value="' + esc(q.id) + '">' + esc(q.id + ' — ' + q.topic + (st.attemptsFor(q.id).length ? ' (seen)' : '')) + '</option>'; }).join('') + '</select></div>' +
          '<button class="btn-primary" data-act="wp-start" data-w="' + esc(w.id) + '">' + esc(T('start')) + '</button><div id="wp-area"></div>', { wide: true, sticky: true });
      }
    },
    forms: {
      'w-filter': function (form) { return St().put('kv', Object.assign({ id: 'ui:wFilter' }, D.formData(form))).then(function () { BI.app.render(); }); },
      'w-status': function (form) {
        var f = D.formData(form);
        return St().setWeaknessStatus(form.dataset.id, f.status, f.note).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); }).catch(function (e) { D.toast(e.message === 'masteryEvidenceMissing' ? T('masteryRule') : e.message, 'bad'); });
      },
      'w-edit': function (form) {
        var f = D.formData(form), w = Object.assign({}, St().get('weaknesses', form.dataset.id));
        if (!f.title.trim()) return D.toast(T('required'), 'bad');
        w.history = w.history.concat([{ id: U.uid('wh'), date: St().today(), type: 'edited', note: 'Title/priority edited' + (w.priority !== f.priority ? ' (' + w.priority + ' → ' + f.priority + ')' : '') }]);
        w.title = f.title; w.priority = f.priority;
        return St().put('weaknesses', w).then(function () { BI.app.render(); });
      }
    }
  };
  BI.comp.actions['wp-start'] = function (el) {
    var wid = el.dataset.w, qid = document.getElementById('wp-q').value;
    UI.qaStart('wprac', qid, { context: 'reassessment', label: 'Reassessment for ' + wid, onSaved: function (a) {
      var passedDefault = a.assessment.mode === 'auto-mcq' ? a.assessment.correct : (a.assessment.missingPoints || []).length === 0;
      document.getElementById('wp-area').insertAdjacentHTML('beforeend', '<form class="panel tight" data-form="wp-outcome" data-w="' + esc(wid) + '" data-attempt="' + esc(a.id) + '" data-q="' + esc(qid) + '" style="margin-top:10px">' +
        '<label class="check"><input type="checkbox" name="passed"' + (passedDefault ? ' checked' : '') + '> ' + esc(T('passed')) + '</label><p class="small muted">' + esc(T('independent')) + ': ' + esc(a.assistance === 'independent' ? T('yes') : T('no') + ' (' + a.assistance + ')') + '</p><button class="btn-primary" type="submit">' + esc(T('recordReassessment')) + '</button></form>');
    } });
    document.getElementById('wp-area').innerHTML = UI.qaRender('wprac');
  };
  BI.comp.forms['wp-outcome'] = function (form) {
    var a = St().get('attempts', form.dataset.attempt);
    return St().addReassessment(form.dataset.w, { questionId: form.dataset.q, attemptId: a.id, passed: form.elements.passed.checked, independent: a.assistance === 'independent' })
      .then(function () { D.closeModal(); D.toast(T('saved'), 'ok'); BI.app.render(); });
  };

  // ================================================================= JOB READINESS (evidence from saved records only)
  var RS_CLASS = { both: 'ok', answersOnly: 'warn', practiceOnly: 'warn', answersNoPracticeSource: 'info', none: '', unmeasured: 'info' };
  function readinessData() {
    var st = St(), c = C(), kv = {};
    st.list('kv').forEach(function (r) { kv[r.id] = r; });
    return BI.readiness.compute({
      questions: st.questions().map(function (q) { return { id: q.id, subject: q.subject, type: q.type }; }),
      attempts: st.list('attempts'), exams: st.list('exams'), testCases: st.list('testCases'), bugs: st.list('bugs'),
      sqlRuns: st.list('sqlRuns'), apiLogs: st.list('apiLogs'), weaknesses: st.list('weaknesses'), reviews: st.list('reviews'),
      correctOf: BI.metrics.gatesData().correctOf,
      labTasks: (c.labTasks || []).map(function (l) { return { id: l.id, week: l.week }; }),
      practiceTasks: ((c.practice && c.practice.tasks) || []).map(function (t) { return { id: t.id, subject: t.subject }; }),
      kv: kv
    }, { validateBug: R.validateBug });
  }
  function readinessRow(r, sample, ar) {
    var practice = r.practice.length ? r.practice.map(function (p) { return '<li data-kind="' + esc(p.kind) + '" data-n="' + p.count + '">' + esc(T('pk_' + p.kind)) + ': <strong>' + p.count + '</strong></li>'; }).join('') : '<li class="muted">' + esc(T('pkNone')) + '</li>';
    var info = '';
    Object.keys(r.info).forEach(function (k) {
      var v = r.info[k];
      if (k === 'ctflGate') info += '<li>' + esc(T('ctflGateLine')) + ': ' + esc(v ? T('gatePassed') : T('gateNotYet')) + '</li>';
      else if (v) info += '<li class="muted" data-info="' + esc(k) + '" data-n="' + v + '">' + esc(T('info_' + k, { n: v })) + '</li>';
    });
    var answers = r.status === 'unmeasured' ? '<span class="muted">—</span>' : esc(T('nOfM', { n: r.answers.passed, m: r.answers.pool }));
    practice = (r.status === 'unmeasured' ? '<li class="muted">' + esc(T('englishNote')) + '</li>' : practice) + info;
    return '<tr data-testid="readiness-row" data-skill="' + esc(r.id) + '" data-status="' + esc(r.status) + '"><td dir="auto"><strong>' + esc(ar ? r.ar : r.en) + '</strong></td>' +
      '<td>' + (r.listings != null ? esc(T('nOfM', { n: r.listings, m: sample.listings })) : '—') + '</td><td>' + answers + '</td>' +
      '<td><ul class="list small" style="margin:0">' + practice + '</ul></td>' +
      '<td><span class="badge ' + (RS_CLASS[r.status] || '') + '">' + esc(T('rs_' + r.status)) + '</span></td>' +
      '<td><a class="btn btn-sm" href="' + esc(r.href) + '">' + esc(T('readinessGo')) + '</a></td></tr>';
  }
  views.readiness = {
    title: 'readiness',
    render: function () {
      var ar = BI.i18n.lang() === 'ar', res = readinessData(), sample = res.sample;
      var h = '<div class="page-head"><div><h1>' + esc(T('readiness')) + '</h1><p>' + esc(T('readinessSub')) + '</p></div></div>';
      h += '<section class="callout info" style="margin-bottom:12px" data-testid="readiness-rules"><strong>' + esc(T('readinessRulesTitle')) + '</strong><ul class="small">' +
        '<li>' + esc(T('readinessRule1', { pct: Math.round(res.passRatio * 100) })) + '</li><li>' + esc(T('readinessRule2')) + '</li><li>' + esc(T('readinessRule3')) + '</li>' +
        '<li>' + esc(T(res.historicalAttempts ? 'readinessRule4' : 'readinessRule4own', { h: res.historicalAttempts, a: res.assistedAttempts })) + '</li></ul></section>';
      ['essential', 'frequent', 'competitive', 'applying'].forEach(function (tier) {
        var rows = res.rows.filter(function (r) { return r.tier === tier; });
        if (!rows.length) return;
        h += '<section class="panel" style="margin-bottom:12px"><h2>' + esc(T('tier_' + tier)) + '</h2><p class="small muted">' + esc(T('tierNote_' + tier)) + '</p>' +
          '<div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('skill')) + '</th><th>' + esc(T('marketListings')) + '</th><th>' + esc(T('indepAnswers')) + '</th><th>' +
          esc(T('practicalEvidence')) + '</th><th>' + esc(T('status')) + '</th><th></th></tr></thead><tbody>' +
          rows.map(function (r) { return readinessRow(r, sample, ar); }).join('') + '</tbody></table></div></section>';
      });
      h += '<p class="small muted">' + esc(T('readinessSource', { n: sample.listings, date: sample.date })) +
        ' <a href="#/library/doc/DOC-REPORTS-JOB-MARKET-EGYPT-MD">' + esc(T('readinessReport')) + '</a> · <a href="#/library/doc/DOC-REPORTS-GAP-ANALYSIS-MD">' + esc(T('readinessGaps')) + '</a></p>';
      return h;
    }
  };
  BI.examModes = MODES;
})(typeof self !== 'undefined' ? self : this);
