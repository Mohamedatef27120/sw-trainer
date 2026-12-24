/* Dashboard, Continue Training, Curriculum, Learning Library. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var views = BI.views = BI.views || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom, R = BI.rules, U = BI.util, UI = BI.ui;
  var St = function () { return BI.store; };
  var C = function () { return St().content(); };
  var PRIO = { 'Very High': 0, 'High': 1, 'Medium': 2, 'Low': 3 };

  function labFor(day) { return C().labTasks.filter(function (l) { return l.day === day; })[0]; }
  function labStatus(id) { var r = St().get('kv', 'lab:' + id); return r ? r.status : 'Not Started'; }
  function pct(a, b) { return b ? Math.round(1000 * a / b) / 10 : 0; }
  // Admission practice (IQ & English) is general practice, never evidence of technical skill.
  var ADMISSION_MODES = { iq: 1, english: 1 };
  var INTERVIEW_MODES = { manual: 1, api: 1, sql: 1, java: 1, automation: 1, iti: 1, hr: 1, mixed: 1 };
  function examsDone(filter) { return St().list('exams').filter(function (e) { return e.finalized && (!filter || filter(e)); }).sort(function (a, b) { return a.finishedAt < b.finishedAt ? -1 : 1; }); }
  BI.metrics = {
    coverage: function () {
      var bs = St().blockStatus(), done = 0;
      C().blocks.forEach(function (b) { if ((bs[b.id] || {}).status === 'Completed') done += b.minutes; });
      return { minutes: done, pct: pct(done, 36000), blocks: Object.keys(bs).filter(function (k) { return bs[k].status === 'Completed'; }).length };
    },
    practical: function () {
      var labsDone = C().labTasks.filter(function (l) { return labStatus(l.id) === 'Completed'; }).length;
      var tcs = St().list('testCases'), exec = tcs.filter(function (t) { return t.status === 'Pass' || t.status === 'Fail'; }).length;
      return { labsDone: labsDone, labs: C().labTasks.length, tcs: tcs.length, executed: exec, blockedTc: tcs.filter(function (t) { return t.status === 'Blocked'; }).length,
        pass: tcs.filter(function (t) { return t.status === 'Pass'; }).length, fail: tcs.filter(function (t) { return t.status === 'Fail'; }).length,
        bugsObserved: St().list('bugs').filter(function (b) { return b.kind === 'observed'; }).length, bugsHypo: St().list('bugs').filter(function (b) { return b.kind === 'hypothetical'; }).length };
    },
    round1: function () {
      var a = St().list('attempts').filter(function (x) { return x.round === 1 && x.historical && x.assessment && x.assessment.score != null; });
      var s = a.reduce(function (t, x) { return t + x.assessment.score; }, 0);
      return { n: a.length, score: s, max: a.length * 10, pct: pct(s, a.length * 10) };
    },
    examsDone: examsDone,
    isAdmission: function (e) { return !!ADMISSION_MODES[e.mode]; },
    isInterview: function (e) { return !!INTERVIEW_MODES[e.mode]; },
    /** Records the gate rules need (js/core/gates.js). */
    gatesData: function () {
      var st = St(), kv = {}, correctOf = {};
      st.list('kv').forEach(function (r) { kv[r.id] = r; });
      st.questions().forEach(function (q) { if (q.correct) correctOf[q.id] = q.correct; });
      return { exams: st.list('exams'), weaknesses: st.list('weaknesses'), reviews: st.list('reviews'), testCases: st.list('testCases'), bugs: st.list('bugs'),
        sqlRuns: st.list('sqlRuns'), apiLogs: st.list('apiLogs'), labTasks: (C().labTasks || []).map(function (l) { return { id: l.id, week: l.week }; }), kv: kv, correctOf: correctOf };
    },
    gates: function () { return BI.gates.evaluate(this.gatesData(), { validateBug: R.validateBug }); },
    gate: function (g, results) {
      var r = (results || this.gates()).filter(function (x) { return x.domain === g.Domain; })[0];
      return r && r.passed ? 'Passed' : 'Pending';
    }
  };

  // ================================================================= TODAY (three things for today)
  /** The single practice item for today: the day's lab, else an open external task, else an unanswered question. */
  function todayPractice(s) {
    var st = St(), lab = labFor(s.day);
    if (lab && labStatus(lab.id) !== 'Completed') return { kind: 'lab', id: lab.id, href: '#/labs/' + lab.id, text: lab.task };
    var tasks = ((C().practice && C().practice.tasks) || []).filter(function (t) { return t.day <= s.day && ((st.get('kv', 'ext:' + t.id) || {}).status || 'Not Started') !== 'Completed'; })
      .sort(function (a, b) { return (b.day - a.day) || (a.id < b.id ? -1 : 1); });
    var ar = BI.i18n.lang() === 'ar';
    if (tasks.length) return { kind: 'ext', id: tasks[0].id, href: '#/labs/ext/' + tasks[0].id, text: ar ? tasks[0].titleAr : tasks[0].titleEn };
    var qid = R.pickOpeningQuestions(C(), st.questions(), s.day, st.settings().round, st.list('attempts'), 1)[0];
    var q = qid && st.question(qid);
    return q ? { kind: 'question', id: q.id, href: '#/bank/' + q.id, text: q.topic } : null;
  }
  views.today = {
    title: 'today',
    render: function () {
      var st = St(), s = UI.currentSession(), pos = st.position() || {}, cfg = st.settings();
      var lastCp = st.list('checkpoints').filter(function (c) { return c.type === 'session-end'; }).sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; })[0];
      var next = lastCp ? (lastCp.nextAction || '') : (pos.nextActionAr || '');
      var due = st.dueReviews(), today = st.today();
      var cards = UI.cardQueue().queue.length;
      var ungraded = R.ungradedWritten(st.list('attempts'), function (id) { return st.question(id); }, U.parseISO(today).toISOString()).length;
      var item = todayPractice(s), todayMin = Math.round(BI.app.todayNetMs() / 60000);
      var h = '<div class="page-head"><div><h1>' + esc(T('today')) + '</h1><p>' + esc(today) + ' · ' + esc(UI.sessionLabel(s)) + '</p></div></div>';
      h += UI.backupReminder();
      if (BI.planUI) h += '<div style="margin-bottom:14px">' + BI.planUI.todayPanel(today, { compact: true }) + '</div>';
      h += '<h2 class="small muted">' + esc(T('todayCurriculum')) + '</h2>';
      h += '<div class="grid cols-3">';
      h += '<section class="panel" data-testid="today-step"><h2>1 · ' + esc(T('todayStep')) + '</h2><p class="small muted">' +
        s.segments.map(function (g) { var b = R.blockById(C(), g.blockId); return esc(g.blockId + ' ' + b.track + ' ' + g.minutes + 'm'); }).join(' + ') + '</p>' +
        (next ? '<p dir="auto"><strong>' + esc(T('lastStop')) + ':</strong> ' + esc(next) + '</p>' : '') +
        '<a class="btn btn-primary" href="#/training">' + esc(T('continueTraining')) + ' →</a></section>';
      h += '<section class="panel" data-testid="today-reviews" data-reviews="' + due.length + '" data-cards="' + cards + '"><h2>2 · ' + esc(T('todayReviews')) + '</h2>' +
        (due.length || cards ? '<ul class="list">' +
          (due.length ? '<li><a href="#/weaknesses/reviews">' + esc(T('todayReviewsDue', { n: due.length })) + '</a>' + '<div class="small muted" dir="auto">' + due.slice(0, 3).map(function (r) { return esc(r.topic || r.id); }).join(' · ') + '</div></li>' : '') +
          (cards ? '<li><a href="#/flashcards">' + esc(T('todayCardsDue', { n: cards })) + '</a></li>' : '') + '</ul>' : UI.empty(T('noDue'), '', 'done')) + '</section>';
      h += '<section class="panel" data-testid="today-practice" data-kind="' + (item ? item.kind : 'none') + '"><h2>3 · ' + esc(T('todayPractice')) + '</h2>' +
        (item ? '<p><strong>' + esc(item.id) + '</strong></p><p class="small" dir="auto">' + esc(String(item.text || '').slice(0, 220)) + '</p><a class="btn" href="' + esc(item.href) + '">' + esc(T('open')) + '</a>' : UI.empty(T('none'))) + '</section>';
      h += '</div>';
      h += '<p class="small muted" style="margin-top:12px" data-testid="today-footer">' + esc(T('todayStudy', { n: todayMin, m: cfg.dailyMinutes })) +
        (ungraded ? ' · <a href="#/grade/today" data-testid="today-grade" data-n="' + ungraded + '">' + esc(T('todayGrade', { n: ungraded })) + '</a>' : '') +
        ' · <a href="#/dashboard">' + esc(T('dashboard')) + '</a></p>';
      return h;
    }
  };

  // ================================================================= DASHBOARD
  views.dashboard = {
    title: 'dashboard', onCoach: true,
    render: function () {
      var st = St(), s = UI.currentSession(), pos = st.position() || {}, cfg = st.settings();
      var day = R.dayOf(C(), s.day), lab = labFor(s.day);
      var net = st.netMinutes(), todayNet = BI.app.todayNetMs() / 60000;
      var cov = BI.metrics.coverage(), pr = BI.metrics.practical(), r1 = BI.metrics.round1();
      var due = st.dueReviews();
      var weak = st.list('weaknesses').filter(function (w) { return w.status !== 'Mastered'; }).sort(function (a, b) { return (PRIO[a.priority] - PRIO[b.priority]) || (a.id < b.id ? -1 : 1); });
      var cp = st.get('checkpoints', 'CP-IMPORTED');
      var lastCp = st.list('checkpoints').filter(function (c) { return c.type === 'session-end'; }).sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; })[0];
      var exams = BI.metrics.examsDone(function (e) { return e.independent && !BI.metrics.isAdmission(e); });
      var interview = exams.filter(BI.metrics.isInterview).slice(-1)[0];
      var mine = st.list('attempts').filter(function (a) { return !a.historical; });
      var subj = R.progressBySubject(C(), st.blockStatus());
      var h = '<div class="page-head"><div><h1>' + esc(T('dashboard')) + '</h1><p>' + esc(C().meta.app) + ' · Beyond ITI</p></div></div>';
      h += UI.backupReminder();
      if (!st.get('kv', 'log:original') && !C().originalLogMarkdown && !st.list('attempts').some(function (a) { return a.source !== 'SW Trainer'; })) {
        h += '<div class="callout info" style="margin-bottom:14px"><strong>' + esc(T('restoreTitle')) + '</strong><br>' + esc(T('restoreBody')) + ' <a class="btn btn-sm" href="#/settings">' + esc(T('restoreGo')) + '</a></div>';
      }
      h += '<section class="panel hero" aria-labelledby="where"><div><div class="where" id="where">' + esc(T('whereYouAre')) + '</div>' +
        '<h2 style="margin:4px 0">' + esc(T('actualWeek')) + ' ' + s.actualWeek + ' · ' + esc(UI.sessionLabel(s)) + '</h2>' +
        '<p class="muted small">' + s.segments.map(function (g) { var b = R.blockById(C(), g.blockId); return esc(g.blockId + ' ' + b.track + ' ' + g.minutes + 'm'); }).join(' + ') + '</p>' +
        '<div class="callout" style="margin-top:8px"><strong>' + esc(T('lastStop')) + ':</strong> <span dir="auto">' + esc(lastCp ? (lastCp.nextAction || '') : (pos.nextActionAr || (cp && cp.nextActionAr) || '—')) + '</span>' +
        '<div class="small muted">' + esc(lastCp ? lastCp.date + ' · SW Trainer' : (cp ? cp.source : '')) + '</div></div></div>' +
        '<div><a class="btn btn-primary btn-lg" href="#/training">' + esc(T('continueTraining')) + ' →</a></div></section>';
      h += '<div class="grid cols-4" style="margin-top:14px">' +
        metric(T('studyHours'), (net / 60).toFixed(1) + ' h', T('of600'), D.bar(net / 360)) +
        metric(T('todayRemaining'), U.minutesLabel(Math.max(0, cfg.dailyMinutes - todayNet), BI.i18n.lang()), U.minutesLabel(todayNet, BI.i18n.lang()) + ' / ' + cfg.dailyMinutes + 'm', D.bar(100 * todayNet / cfg.dailyMinutes)) +
        metric(T('coverage'), cov.pct + '%', T('coverageSub') + ' · ' + cov.blocks + '/360', D.bar(cov.pct)) +
        metric(T('taskCompletion'), pr.labsDone + '/' + pr.labs, T('labsSub', { e: pr.executed, t: pr.tcs }), D.bar(pct(pr.labsDone, pr.labs))) + '</div>';
      h += '<div class="grid cols-3" style="margin-top:14px">';
      h += '<section class="panel"><div class="panel-head"><h2>' + esc(T('currentTask')) + '</h2>' + UI.badge(labStatus(lab.id)) + '</div><p><strong>' + esc(lab.id) + '</strong> · ' + esc(lab.blockId) + '</p><div dir="auto" class="prose">' + D.md(lab.task) + '</div>' +
        (pos.labStatus ? '<p class="small muted">' + esc(pos.labStatus.taskId + ': ' + pos.labStatus.status) + '</p>' : '') +
        '<a class="btn btn-sm" href="#/training/practical">' + esc(T('open')) + '</a></section>';
      h += '<section class="panel"><div class="panel-head"><h2>' + esc(T('dueToday')) + '</h2><span class="badge ' + (due.length ? 'warn' : 'ok') + '">' + due.length + '</span></div>' +
        (due.length ? '<ul class="list">' + due.slice(0, 5).map(function (r) {
          return '<li><div class="row between"><span dir="auto">' + esc(r.topic) + '</span>' + UI.badge(R.reviewState(r, st.today())) + '</div><div class="small muted">' + esc((r.weaknessIds || []).join(', ') + ' · ' + r.due + ' · ' + (r.legacyId || r.originRef)) + '</div></li>';
        }).join('') + '</ul><a class="btn btn-sm" href="#/weaknesses/reviews">' + esc(T('open')) + ' (' + due.length + ')</a>' : UI.empty(T('noDue'), '', 'done')) + '</section>';
      h += '<section class="panel"><div class="panel-head"><h2>' + esc(T('openWeaknesses')) + '</h2><span class="badge">' + weak.length + '</span></div><ul class="list">' + weak.slice(0, 6).map(function (w) {
        return '<li class="row between"><a href="#/weaknesses/' + esc(w.id) + '"><strong>' + esc(w.id) + '</strong> <span dir="auto">' + esc(w.title) + '</span></a><span class="row">' + UI.badge(w.priority) + UI.badge(w.status) + '</span></li>';
      }).join('') + '</ul></section></div>';
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('subjectProgress')) + '</h2>' + C().subjects.map(function (sj) {
        var o = subj[sj.id]; if (!o || !o.planned) return '';
        return '<div style="margin-bottom:9px"><div class="row between small"><span>' + esc(UI.subjectName(sj.id)) + '</span><span class="muted">' + o.completedBlocks + '/' + o.blocks + ' ' + esc(T('blocksDone')) + ' · ' + Math.round(o.planned / 60) + 'h</span></div>' + D.bar(pct(o.completed, o.planned)) + '</div>';
      }).join('') + '</section>';
      h += '<section class="panel"><h2>' + esc(T('pastResults')) + '</h2><div class="grid cols-2"><div><h3>' + esc(T('theory')) + '</h3><dl class="kv">' +
        (r1.n ? '<dt>' + esc(T('historicalRound1')) + '</dt><dd>' + r1.score + '/' + r1.max + ' (' + r1.pct + '%) · ' + esc(T('nAnswers', { n: r1.n })) + '</dd>' : '') +
        '<dt>' + esc(T('myAnswers')) + '</dt><dd>' + mine.length + ' · ' + mine.filter(function (a) { return a.assistance === 'independent'; }).length + ' ' + esc(T('independent')) + '</dd>' +
        '<dt>' + esc(T('demonstrated')) + '</dt><dd data-testid="demonstrated">' + (exams.length ? exams.slice(-3).map(function (e) { return esc(e.modeLabel) + ' ' + e.scorePct + '%'; }).join('<br>') : esc(T('demonstratedNone'))) + '</dd></dl></div>' +
        '<div><h3>' + esc(T('practical')) + '</h3><dl class="kv"><dt>' + esc(T('testcases')) + '</dt><dd>' + pr.tcs + ' · ' + esc(T('stPass')) + ' ' + pr.pass + ' · ' + esc(T('stFail')) + ' ' + pr.fail + ' · ' + esc(T('blocked')) + ' ' + pr.blockedTc + '</dd>' +
        '<dt>' + esc(T('bugs')) + '</dt><dd>' + pr.bugsObserved + ' ' + esc(T('observed')) + ' · ' + pr.bugsHypo + ' ' + esc(T('hypothetical')) + '</dd>' +
        '<dt>' + esc(T('labs')) + '</dt><dd>' + pr.labsDone + '/' + pr.labs + '</dd></dl></div></div>' +
        '<hr class="divider"><h3>' + esc(T('interviewReadiness')) + '</h3><p data-testid="interview-readiness">' + (interview ? esc(interview.modeLabel) + ': ' + interview.scorePct + '% (target 85%) · ' + esc(interview.finishedAt.slice(0, 10)) : esc(T('notAssessed'))) + '</p></section></div>';
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('gates')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('phase')) + '</th><th>' + esc(T('week')) + '</th><th>' + esc(T('domain')) + '</th><th>' + esc(T('target')) + '</th><th>' + esc(T('status')) + '</th></tr></thead><tbody>' +
        (function () { var gres = BI.metrics.gates(); return C().gates.map(function (g) { var passed = BI.metrics.gate(g, gres) === 'Passed'; return '<tr data-gate="' + esc(g.Domain) + '" data-passed="' + (passed ? 'yes' : 'no') + '"><td>' + esc(g.Phase) + '</td><td>' + esc(g.Week) + '</td><td>' + esc(UI.domainLabel(g.Domain)) + '</td><td>' + esc(g.Target) + '</td><td>' + UI.badge(passed ? 'Passed' : 'Pending') + '</td></tr>'; }).join(''); })() +
        '</tbody></table></div><p class="small muted">' + esc(T('gatesNote')) + ' <a href="#/gates" data-testid="gates-link">' + esc(T('gatesDetails')) + '</a></p></section>';
      var act = st.list('activity').sort(function (a, b) { return a.ts < b.ts ? 1 : -1; }).slice(0, 10);
      h += '<section class="panel"><h2>' + esc(T('activity')) + '</h2>' + (act.length ? '<ul class="list">' + act.map(function (a) { return '<li class="small"><span class="muted">' + esc(a.ts.slice(0, 16).replace('T', ' ')) + '</span> · <span dir="auto">' + esc(a.text) + '</span></li>'; }).join('') + '</ul>' : UI.empty(T('noData'))) + '</section></div>';
      return h;
    }
  };
  function metric(label, value, sub, extra) { return '<div class="panel"><div class="metric"><span class="label">' + esc(label) + '</span><span class="value">' + esc(value) + '</span><span class="sub">' + esc(sub) + '</span></div><div style="margin-top:8px">' + (extra || '') + '</div></div>'; }

  // ================================================================= TRAINING
  var STEPS = ['questions', 'practical', 'blocks', 'end'];
  function planFor(s) {
    var plan = St().sessionPlan(s.id);
    if (plan) return plan;
    if (!s.startsWithQuestions) return { questionIds: [], skipped: [] };
    var ids = R.pickOpeningQuestions(C(), St().questions(), s.day, St().settings().round, St().list('attempts'), 2);
    plan = { questionIds: ids, skipped: [], created: St().today() };
    St().setSessionPlan(s.id, plan);
    return plan;
  }
  function questionDone(qid, plan) {
    var round = St().settings().round;
    return plan.skipped.indexOf(qid) >= 0 || St().attemptsFor(qid, round).some(function (a) { return a.assessment && a.assessment.mode !== 'pending'; });
  }
  function questionsComplete(s) { var p = planFor(s); return p.questionIds.every(function (q) { return questionDone(q, p); }); }

  views.training = {
    title: 'continueTraining', onCoach: true,
    render: function (params) {
      var st = St(), s = UI.currentSession(), pos = st.position() || {};
      var step = STEPS.indexOf(params[0]) >= 0 ? params[0] : (pos.step || (s.startsWithQuestions ? 'questions' : 'practical'));
      if (step === 'questions' && !s.startsWithQuestions) step = 'practical';
      var day = R.dayOf(C(), s.day);
      var h = '<div class="page-head"><div><h1>' + esc(UI.sessionLabel(s)) + '</h1><p>' + esc(T('actualWeek')) + ' ' + s.actualWeek + ' · ' + esc(T('contentWeek')) + ' ' + s.contentWeek + ' — ' + esc(C().weeks[s.contentWeek - 1].theme) + ' · 180 min</p></div>' +
        '<div class="row">' + (R.nextSession(C(), s.id) ? '' : '') + '</div></div>';
      h += '<nav class="stepper" aria-label="' + esc(T('sessionSteps')) + '">' + STEPS.map(function (k, i) {
        if (k === 'questions' && !s.startsWithQuestions) return '';
        var label = { questions: T('openingQuestions'), practical: T('practicalTask'), blocks: T('sessionBlocks'), end: T('endAndSave') }[k];
        var done = (k === 'questions' && questionsComplete(s));
        return '<a href="#/training/' + k + '"' + (k === step ? ' aria-current="step"' : '') + ' class="' + (done ? 'done' : '') + '"><span class="n">' + (done ? '✓' : i + (s.startsWithQuestions ? 1 : 0)) + '</span>' + esc(label) + '</a>';
      }).join('') + '</nav>';
      h += '<div class="two-col"><div>' + this['step_' + step](s, day, pos) + '</div><aside class="stack">' + sideReviews() + sideInfo(s) + '</aside></div>';
      return h;
    },
    step_questions: function (s, day, pos) {
      var plan = planFor(s), st = St();
      var h = '<section class="panel"><div class="panel-head"><h2>' + esc(T('openingQuestions')) + '</h2><span class="muted small">' + plan.questionIds.length + '/2</span></div><ul class="list">' +
        plan.questionIds.map(function (qid, i) {
          var q = st.question(qid) || { topic: '' }, done = questionDone(qid, plan);
          var atts = st.attemptsFor(qid, st.settings().round);
          return '<li class="row between"><span><strong>' + esc(qid) + '</strong> <span dir="auto">' + esc(q.topic) + '</span></span><span class="row">' +
            (plan.skipped.indexOf(qid) >= 0 ? '<span class="badge">skipped</span>' : done ? '<span class="badge ok">✓ ' + esc(UI.roundLabel(st.settings().round)) + '#' + atts.length + '</span>' : (atts.length ? '<span class="badge warn">' + esc(T('inProgress')) + '</span>' : UI.badge('Not Started'))) +
            '<a class="btn btn-sm" href="#/bank/' + esc(qid) + '">' + esc(T('details')) + '</a></span></li>';
        }).join('') + '</ul></section>';
      if (plan.questionIds.length < 2) h += '<div class="callout info" style="margin-top:12px">' + esc(T('noBankQuestion')) + ' <button class="btn-sm" data-act="gen-for-session">' + esc(T('genChat')) + '</button> <a class="btn btn-sm" href="#/bank/new">' + esc(T('newQuestion')) + '</a></div>';
      var next = plan.questionIds.filter(function (q) { return !questionDone(q, plan); })[0];
      if (next) {
        var cur = UI.qaState('train');
        if (!cur || cur.qid !== next) UI.qaStart('train', next, { context: 'training', sessionId: s.id, allowSkip: true,
          label: T('questionOf', { n: plan.questionIds.indexOf(next) + 1, m: plan.questionIds.length }) + ' · ' + UI.sessionLabel(s) + ' · ' + s.segments[0].blockId,
          nextLabel: T('next'), onNext: function () { BI.app.render(); },
          onSkip: function () {
            var reason = prompt(BI.i18n.lang() === 'ar' ? 'سبب التخطي؟' : 'Reason for skipping?');
            if (reason == null) return;
            plan.skipped.push(next); plan.skipReasons = (plan.skipReasons || []).concat([{ q: next, reason: reason }]);
            St().setSessionPlan(s.id, plan).then(function () { St().log('skip', 'Skipped ' + next + ': ' + reason); BI.app.render(); });
          } });
        h += '<div style="margin-top:14px">' + UI.qaRender('train') + '</div>';
      } else {
        h += '<div class="callout ok" style="margin-top:14px">' + esc(T('questionsDone')) + '</div><div class="row" style="margin-top:10px"><button class="btn-primary" data-act="to-step" data-step="practical">' + esc(T('goPractical')) + ' →</button>' +
          (plan.questionIds.length < 3 ? '<button data-act="third-q">' + esc(T('thirdQuestion')) + '</button>' : '') + '</div>';
      }
      return h;
    },
    step_practical: function (s, day, pos) {
      var st = St(), lab = labFor(s.day), cfg = st.settings();
      var h = '';
      if (!s.startsWithQuestions) h += '<div class="callout info" style="margin-bottom:12px">' + esc(T('sessionBNoQuestions')) + '</div>';
      var cp = st.get('checkpoints', 'CP-IMPORTED');
      if (cp && cp.sessionId === s.id && !st.list('checkpoints').some(function (c) { return c.type === 'session-end' && c.sessionId === s.id; })) {
        h += '<section class="panel" style="margin-bottom:12px;border-inline-start:4px solid var(--info)"><h2>' + esc(T('importedCheckpoint')) + '</h2><p class="small muted">' + esc(cp.source) + '</p><div class="prose" dir="rtl">' + D.md(cp.text) + '</div></section>';
      }
      var tcs = st.list('testCases').filter(function (t) { return t.labId === lab.id; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      var ev = st.list('evidence').filter(function (e) { return e.labId === lab.id; });
      h += '<section class="panel"><div class="panel-head"><h2>' + esc(T('practicalTask')) + ' · ' + esc(lab.id) + '</h2>' + UI.badge(labStatus(lab.id)) + '</div>' +
        '<div class="prose" dir="auto">' + D.md(lab.task) + '</div>' +
        '<details style="margin-top:8px"><summary class="small">' + esc(T('details')) + ' — ' + esc(T('day')) + ' ' + U.pad3(s.day) + '</summary><div class="prose small" dir="auto">' + D.md(day.intro) + '</div></details>' +
        '<div class="row" style="margin-top:12px"><a class="btn" href="' + esc(cfg.shoplabUrl) + '" target="_blank" rel="noopener">' + esc(T('openShopLab')) + ' ↗</a>' +
        '<a class="btn" href="#/library/doc/DOC-LAB-REQUIREMENTS-MD">' + esc(T('requirements')) + '</a><a class="btn" href="#/library/doc/DOC-LAB-API-MD">' + esc(T('apiContract')) + '</a>' +
        '<a class="btn" href="#/labs/' + esc(lab.id) + '">' + esc(T('labs')) + '</a></div></section>';
      h += '<section class="panel" style="margin-top:12px"><div class="panel-head"><h2>' + esc(T('testcases')) + ' (' + tcs.length + ')</h2><button class="btn-primary btn-sm" data-act="new-tc" data-lab="' + esc(lab.id) + '">' + esc(T('newTestCase')) + '</button></div>' +
        (tcs.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>REQ</th><th>' + esc(T('title')) + '</th><th>' + esc(T('status')) + '</th><th>' + esc(T('fieldsOrigin')) + '</th></tr></thead><tbody>' + tcs.map(function (t) {
          return '<tr class="clickable" data-act="goto" data-href="#/testcases/' + esc(t.id) + '"><td><a href="#/testcases/' + esc(t.id) + '">' + esc(t.id) + '</a></td><td>' + esc(t.requirementId) + '</td><td dir="auto">' + esc(t.title) + '</td><td>' + UI.badge(t.status) + '</td><td class="small muted">' + esc(t.fieldsOrigin || 'learner') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : UI.empty(T('empty'))) + '</section>';
      var notes = st.get('kv', 'notes:' + s.id);
      h += '<section class="panel" style="margin-top:12px"><h2>' + esc(T('evidence')) + '</h2>' + UI.evidenceList(ev.map(function (e) { return e.file; }), false) +
        '<label class="btn btn-sm" style="margin-top:8px">' + esc(T('attachEvidence')) + '<input type="file" class="sr-only" data-change="lab-evidence" data-lab="' + esc(lab.id) + '" multiple></label>' +
        '<div class="field" style="margin-top:12px"><label for="pnotes">' + esc(T('practicalNotes')) + '</label><textarea id="pnotes" dir="auto" data-change="practical-notes">' + esc(notes ? notes.text : '') + '</textarea><div class="hint">' + esc(T('savedOnBlur')) + '</div></div>' +
        '<div class="row"><button class="btn-primary" data-act="to-step" data-step="blocks">' + esc(T('sessionBlocks')) + ' →</button></div></section>';
      // optional external practice for this content week (unlocked up to today's content day)
      var P = C().practice || { tasks: [] }, wk = Math.ceil(s.day / 5), ar = BI.i18n.lang() === 'ar';
      var ext = P.tasks.filter(function (t) { return Math.ceil(t.day / 5) === wk && t.day <= s.day; });
      if (ext.length) {
        h += '<section class="panel tight" style="margin-top:12px" data-testid="ext-week"><h3>' + esc(T('extThisWeek')) + '</h3><ul class="list">' + ext.map(function (t) {
          var rec = st.get('kv', 'ext:' + t.id) || { status: 'Not Started' };
          return '<li class="row between"><a href="#/labs/ext/' + esc(t.id) + '"><strong>' + esc(t.id) + '</strong> <span dir="' + D.blockDir(ar ? t.titleAr : t.titleEn) + '">' + esc(ar ? t.titleAr : t.titleEn) + '</span></a>' + UI.badge(rec.status) + '</li>';
        }).join('') + '</ul><p class="small muted">' + esc(T('extIntroTitle')) + '</p></section>';
      }
      return h;
    },
    step_blocks: function (s) {
      var bs = St().blockStatus();
      var h = '<section class="panel"><h2>' + esc(T('sessionBlocks')) + '</h2><p class="small muted">' + esc(T('blockNoteRequired')) + '</p>';
      s.segments.forEach(function (g) {
        var b = R.blockById(C(), g.blockId), cur = bs[g.blockId] || {};
        h += '<form class="seg-block" data-form="block-status" data-block="' + esc(b.id) + '"><div class="head"><div><strong>' + esc(b.id) + '</strong> · ' + esc(b.track) + ' · ' + g.minutes + ' min' +
          (g.range ? ' <span class="badge info">' + esc(T('minutesRange', { a: g.range[0], b: g.range[1] })) + '</span>' : '') + '</div>' + UI.badge(cur.status || 'Not Started') + '</div>' +
          '<div class="prose small ltr">' + D.md(b.text) + '</div><div class="form-grid" style="margin-top:8px"><div class="field"><label>' + esc(T('blockStatus')) + '</label><select name="status">' +
          ['Not Started', 'In Progress', 'Completed', 'Blocked'].map(function (x) { return '<option value="' + x + '"' + ((cur.status || 'Not Started') === x ? ' selected' : '') + '>' + esc(T({ 'Not Started': 'notStarted', 'In Progress': 'inProgress', 'Completed': 'completed', 'Blocked': 'blocked' }[x])) + '</option>'; }).join('') +
          '</select></div><div class="field"><label>' + esc(T('evidenceNote')) + '</label><input type="text" name="note" dir="auto" value="' + esc(cur.note || '') + '"></div></div><button class="btn-sm" type="submit">' + esc(T('save')) + '</button></form>';
      });
      return h + '<div class="row"><button class="btn-primary" data-act="to-step" data-step="end">' + esc(T('endAndSave')) + ' →</button></div></section>';
    },
    step_end: function (s) {
      var st = St(), nx = R.nextSession(C(), s.id);
      var mins = st.netMinutes(function (r) { return r.sessionId === s.id; }) + BI.rules.elapsedFocusMs(BI.app.timer(), Date.now()) / 60000;
      var atts = st.list('attempts').filter(function (a) { return a.sessionId === s.id; });
      var bs = st.blockStatus(), lab = labFor(s.day);
      var ev = st.list('evidence').filter(function (e) { return e.labId === lab.id; });
      var suggested = (st.position() || {}).nextActionAr || '';
      var h = '<section class="panel"><h2>' + esc(T('sessionSummary')) + '</h2><dl class="kv"><dt>' + esc(T('netMinutes')) + '</dt><dd>' + Math.round(mins) + ' / 180' + (BI.app.timer().status !== 'idle' ? ' (timer running — end it to save)' : '') + '</dd>' +
        '<dt>' + esc(T('attemptsThisSession')) + '</dt><dd>' + atts.length + ' (' + atts.filter(function (a) { return a.assistance === 'independent'; }).length + ' ' + esc(T('independent')) + ')</dd>' +
        '<dt>' + esc(T('sessionBlocks')) + '</dt><dd>' + s.segments.map(function (g) { return esc(g.blockId) + ' ' + UI.badge((bs[g.blockId] || {}).status || 'Not Started'); }).join(' · ') + '</dd>' +
        '<dt>' + esc(T('evidence')) + '</dt><dd>' + ev.length + ' · ' + esc(lab.id) + ' ' + UI.badge(labStatus(lab.id)) + '</dd>' +
        '<dt>' + esc(T('reviewsDue')) + '</dt><dd>' + st.dueReviews().length + '</dd></dl>' +
        '<form data-form="end-session" style="margin-top:12px"><div class="field"><label for="nexta">' + esc(T('nextAction')) + '</label><textarea id="nexta" name="next" dir="auto" required>' + esc(suggested) + '</textarea></div>' +
        '<div class="field"><label for="blk">' + esc(T('blocked')) + ' / ' + esc(T('notes')) + '</label><textarea id="blk" name="notes" dir="auto"></textarea></div>' +
        '<div class="row"><button class="btn" type="submit" name="mode" value="stay">' + esc(T('saveCheckpoint')) + '</button>' +
        (nx ? '<button class="btn-primary" type="submit" name="mode" value="next">' + esc(T('saveAndNext')) + ' (' + esc(UI.sessionLabel(nx)) + ')</button>' : '') +
        '<button type="button" data-act="dl-checkpoint">' + esc(T('downloadCheckpoint')) + '</button></div></form></section>';
      return h;
    },
    actions: {
      'to-step': function (el) { return St().setPosition({ step: el.dataset.step }).then(function () { location.hash = '#/training/' + el.dataset.step; }); },
      'new-tc': function (el) { UI.openTcEditor(null, { labId: el.dataset.lab, module: 'Authentication' }); },
      goto: function (el, e) { if (e.target.tagName !== 'A') location.hash = el.dataset.href; },
      'third-q': function () {
        var s = UI.currentSession(), plan = planFor(s);
        var reason = prompt(BI.i18n.lang() === 'ar' ? 'إيه النقطة اللي معطلة العملي والسؤال التالت هيفكها؟' : 'Which point blocks the practical that a 3rd question would unblock?');
        if (!reason) return;
        var extra = R.pickOpeningQuestions(C(), St().questions(), s.day, St().settings().round, St().list('attempts').concat(plan.questionIds.map(function (q) { return { round: St().settings().round, questionId: q }; })), 1);
        if (!extra.length) return D.toast(T('noResults'), 'bad');
        plan.questionIds.push(extra[0]); plan.thirdReason = reason;
        return St().setSessionPlan(s.id, plan).then(function () { location.hash = '#/training/questions'; BI.app.render(); });
      },
      'dl-checkpoint': function () { D.download('daily_lab_checkpoint_' + UI.currentSession().label + '.md', checkpointMd(UI.currentSession(), (document.getElementById('nexta') || {}).value || '')); },
      'review-now': function (el) { openReview(el.dataset.id); },
      'gen-for-session': function () {
        var s = UI.currentSession(), b = R.blockById(C(), s.segments[0].blockId);
        UI.openQuestionGen({ subject: b.subject, topic: b.text, day: s.day, onSaved: function (q) {
          var plan = planFor(s); if (plan.questionIds.indexOf(q.id) < 0 && plan.questionIds.length < 3) plan.questionIds.push(q.id);
          St().setSessionPlan(s.id, plan).then(function () { location.hash = '#/training/questions'; BI.app.render(); });
        } });
      }
    },
    forms: {
      'block-status': function (form) {
        var f = D.formData(form);
        return St().setBlockStatus(form.dataset.block, f.status, f.note).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); }).catch(function (e) {
          D.toast(e.message === 'blockEvidenceRequired' || e.message === 'blockReasonRequired' ? T('blockNoteRequired') : e.message, 'bad');
        });
      },
      'end-session': function (form, e) {
        var f = D.formData(form), mode = (e.submitter && e.submitter.value) || 'stay', s = UI.currentSession(), nx = R.nextSession(C(), s.id);
        if (!f.next.trim()) return D.toast(T('required') + ': ' + T('nextAction'), 'bad');
        var st = St(), bs = st.blockStatus();
        var cp = { sessionId: s.id, sessionLabel: UI.sessionLabel(s), actualWeek: s.actualWeek, blockId: s.segments[0].blockId, nextAction: f.next, notes: f.notes,
          netMinutes: Math.round(st.netMinutes(function (r) { return r.sessionId === s.id; })), blocks: s.segments.map(function (g) { return { id: g.blockId, status: (bs[g.blockId] || {}).status || 'Not Started' }; }),
          lines: ['الأسبوع الفعلي ' + s.actualWeek + '، الجلسة ' + s.label + ' ' + s.part + '، ' + s.segments[0].blockId + ' (SW Trainer — Day ' + U.pad3(s.day) + ' / ' + s.part + ')', 'الوقت الصافي المسجل في المؤقت: ' + Math.round(st.netMinutes(function (r) { return r.sessionId === s.id; })) + ' دقيقة.', 'التالي: ' + f.next].concat(f.notes ? ['ملاحظات: ' + f.notes] : []) };
        return st.saveCheckpoint(cp).then(function () {
          var patch = { nextActionAr: f.next, lastCheckpointId: cp.id };
          if (mode === 'next' && nx) Object.assign(patch, { sessionId: nx.id, step: nx.startsWithQuestions ? 'questions' : 'practical' });
          return st.setPosition(patch);
        }).then(function () { D.toast(T('saved'), 'ok'); location.hash = mode === 'next' ? '#/training' : '#/dashboard'; BI.app.render(); });
      }
    },
    changes: {
      'practical-notes': function (el) { var s = UI.currentSession(); return St().put('kv', { id: 'notes:' + s.id, text: el.value }).then(function () { D.toast(T('saved'), 'ok'); }); },
      'lab-evidence': function (el) {
        var s = UI.currentSession(), files = Array.prototype.slice.call(el.files || []);
        return Promise.all(files.map(function (f) {
          if (f.size > 15 * 1024 * 1024) { D.toast(f.name + ': > 15 MB', 'bad'); return null; }
          return St().saveFile(f).then(function (ref) { return St().put('evidence', { id: U.uid('ev'), labId: el.dataset.lab, sessionId: s.id, file: ref, date: St().today() }); });
        })).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    }
  };
  function sideReviews() {
    var due = St().dueReviews();
    return '<section class="panel tight"><div class="panel-head"><h3>' + esc(T('dueReviewsPanel')) + '</h3><span class="badge ' + (due.length ? 'warn' : 'ok') + '">' + due.length + '</span></div>' +
      (due.length ? '<ul class="list">' + due.slice(0, 6).map(function (r) {
        return '<li><div dir="auto" class="small">' + esc(r.topic) + '</div><div class="row between"><span class="small muted">' + esc((r.weaknessIds || []).join(', ') + ' · ' + r.due) + '</span><button class="btn-sm" data-act="review-now" data-id="' + esc(r.id) + '">' + esc(T('reviewNow')) + '</button></div></li>';
      }).join('') + '</ul>' + (due.length > 6 ? '<a class="small" href="#/weaknesses/reviews">+' + (due.length - 6) + '</a>' : '') : '<p class="small muted">' + esc(T('noDue')) + '</p>') + '</section>';
  }
  function sideInfo(s) {
    return '<section class="panel tight"><h3>' + esc(T('session')) + ' ' + esc(s.label) + '</h3><ul class="list small">' + s.segments.map(function (g) {
      var b = R.blockById(C(), g.blockId); return '<li><strong>' + esc(g.blockId) + '</strong> ' + esc(b.track) + ' · ' + g.minutes + 'm' + (g.range ? ' (' + g.range.join('–') + ')' : '') + '</li>';
    }).join('') + '</ul><p class="small muted">' + esc(UI.splitRuleText(C().meta.splitRule)) + '</p></section>';
  }
  function checkpointMd(s, next) {
    var st = St(), bs = st.blockStatus(), lab = labFor(s.day);
    return ['# Daily lab checkpoint — ' + UI.sessionLabel(s), '', '- Date: ' + st.today(), '- Actual week: ' + s.actualWeek + ' · content week ' + s.contentWeek,
      '- Net minutes (timer): ' + Math.round(st.netMinutes(function (r) { return r.sessionId === s.id; })),
      '- Blocks: ' + s.segments.map(function (g) { return g.blockId + ' ' + ((bs[g.blockId] || {}).status || 'Not Started'); }).join('; '),
      '- Lab: ' + lab.id + ' — ' + labStatus(lab.id),
      '- Test cases: ' + st.list('testCases').filter(function (t) { return t.labId === lab.id; }).map(function (t) { return t.id + ' ' + t.status; }).join(', '),
      '- Next action: ' + next, '', 'No result is recorded without real execution evidence.', ''].join('\n');
  }
  function openReview(rid) {
    var st = St(), r = st.get('reviews', rid); if (!r) return;
    var w = (r.weaknessIds || []).map(function (id) { return st.get('weaknesses', id); }).filter(Boolean);
    var own = {}; w.forEach(function (x) { (x.questionIds || []).concat(x.relatedQuestionIds || []).forEach(function (q) { own[q] = 1; }); });
    var subjects = {}; Object.keys(own).forEach(function (q) { var qq = st.question(q); if (qq) subjects[qq.subject] = 1; });
    if (!Object.keys(subjects).length) subjects.ctfl = 1;
    var day = UI.currentSession().day;
    var cands = st.questions().filter(function (q) { return subjects[q.subject] && !own[q.id] && (q.contentDay || 1) <= Math.max(day, 2) + 3; })
      .sort(function (a, b) { return (st.attemptsFor(a.id).length - st.attemptsFor(b.id).length) || ((a.contentDay || 1) - (b.contentDay || 1)); });
    var h = '<div class="modal-head"><h2 id="modal-title">' + esc(T('reviewNow')) + ' · ' + esc(r.legacyId || r.originRef) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div>' +
      '<p dir="auto"><strong>' + esc(r.topic) + '</strong> · ' + esc(r.due) + ' · ' + w.map(function (x) { return esc(x.id + ' ' + x.title); }).join(', ') + '</p>' +
      '<p class="small muted">' + esc(T('masteryRule')) + '</p><div class="field"><label for="rv-q">' + esc(T('newQuestion')) + '</label><select id="rv-q">' +
      cands.slice(0, 40).map(function (q) { return '<option value="' + esc(q.id) + '">' + esc(q.id + ' — ' + q.topic + (st.attemptsFor(q.id).length ? ' (seen)' : '')) + '</option>'; }).join('') + '</select></div>' +
      '<div class="row"><button class="btn-primary" data-act="rv-start" data-review="' + esc(rid) + '">' + esc(T('start')) + '</button>' +
      '<button data-act="rv-manual" data-review="' + esc(rid) + '">' + esc(T('done')) + ' (' + esc(T('notes')) + ')</button></div><div id="rv-area"></div>';
    D.modal(h, { wide: true, sticky: true });
  }
  BI.comp.actions['rv-start'] = function (el) {
    var rid = el.dataset.review, qid = document.getElementById('rv-q').value, r = St().get('reviews', rid);
    UI.qaStart('review', qid, { context: 'review', label: 'Review ' + (r.legacyId || r.originRef), onSaved: function (a) {
      var area = document.getElementById('rv-area');
      var passedDefault = a.assessment.mode === 'auto-mcq' ? a.assessment.correct : (a.assessment.missingPoints || []).length === 0;
      area.insertAdjacentHTML('beforeend', '<form class="panel tight" data-form="rv-outcome" data-review="' + esc(rid) + '" data-attempt="' + esc(a.id) + '" data-q="' + esc(qid) + '" style="margin-top:10px"><h3>' + esc(T('results')) + '</h3>' +
        '<label class="check"><input type="checkbox" name="passed"' + (passedDefault ? ' checked' : '') + '> ' + esc(T('passed')) + '</label>' +
        '<p class="small muted">' + esc(T('independent')) + ': ' + esc(a.assistance === 'independent' ? T('yes') : T('no') + ' (' + a.assistance + ')') + '</p>' +
        '<button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>');
    } });
    document.getElementById('rv-area').innerHTML = UI.qaRender('review');
  };
  BI.comp.forms['rv-outcome'] = function (form) {
    var st = St(), r = st.get('reviews', form.dataset.review), a = st.get('attempts', form.dataset.attempt), passed = form.elements.passed.checked;
    var tasks = [st.completeReview(r.id, { passed: passed, evidence: 'Attempt ' + a.id + ' on ' + form.dataset.q, attemptId: a.id })];
    (r.weaknessIds || []).forEach(function (wid) { tasks.push(st.addReassessment(wid, { questionId: form.dataset.q, attemptId: a.id, passed: passed, independent: a.assistance === 'independent', note: 'Review ' + (r.legacyId || r.originRef) })); });
    return Promise.all(tasks).then(function () { D.closeModal(); D.toast(T('saved'), 'ok'); BI.app.render(); });
  };
  BI.comp.actions['rv-manual'] = function (el) {
    var note = prompt(BI.i18n.lang() === 'ar' ? 'دليل المراجعة (إيه اللي عملته؟)' : 'Review evidence (what did you do?)');
    if (!note) return;
    var passed = confirm(BI.i18n.lang() === 'ar' ? 'هل المراجعة نجحت؟' : 'Did the review pass?');
    return St().completeReview(el.dataset.review, { passed: passed, evidence: note }).then(function () { D.closeModal(); BI.app.render(); });
  };
  BI.openReview = openReview;

  // ================================================================= CURRICULUM
  views.curriculum = {
    title: 'curriculum',
    render: function (params) {
      var tab = params[0] === 'content' ? 'content' : 'schedule', st = St(), cur = UI.currentSession(), bs = st.blockStatus();
      var filter = (st.get('kv', 'ui:curFilter') || {}).subject || '';
      var h = '<div class="page-head"><div><h1>' + esc(T('curriculum')) + '</h1><p>' + esc(T('curriculumSub')) + '</p></div>' +
        '<div class="row"><label class="sr-only" for="cf">' + esc(T('subject')) + '</label><select id="cf" data-change="cur-filter" style="width:auto"><option value="">' + esc(T('all')) + '</option>' +
        C().subjects.map(function (s) { return '<option value="' + s.id + '"' + (filter === s.id ? ' selected' : '') + '>' + esc(UI.subjectName(s.id)) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="tabs" role="tablist"><a role="tab" href="#/curriculum" aria-selected="' + (tab === 'schedule') + '">' + esc(T('schedule40')) + '</a><a role="tab" href="#/curriculum/content" aria-selected="' + (tab === 'content') + '">' + esc(T('contentWeeks20')) + '</a></div>';
      if (tab === 'schedule') {
        for (var w = 1; w <= 40; w++) {
          var ss = C().sessions.filter(function (s) { return s.actualWeek === w; });
          h += '<section class="panel tight" style="margin-bottom:10px"><div class="panel-head"><h3>' + esc(T('actualWeek')) + ' ' + w + '</h3><span class="small muted">' + esc(T('contentWeek')) + ' ' + ss[0].contentWeek + (ss[4] && ss[4].contentWeek !== ss[0].contentWeek ? '–' + ss[4].contentWeek : '') + '</span></div><div class="week-grid">' +
            ss.map(function (s) {
              var done = s.segments.every(function (g) { return (bs[g.blockId] || {}).status === 'Completed'; });
              var dim = filter && !s.segments.some(function (g) { return R.blockById(C(), g.blockId).subject === filter; });
              return '<button class="sess' + (s.id === cur.id ? ' current' : '') + (done ? ' done' : '') + '" style="' + (dim ? 'opacity:.35' : '') + '" data-act="sess" data-id="' + s.id + '"><div class="t">' + esc(s.label) + ' · D' + U.pad3(s.day) + '/' + s.part + (s.id === cur.id ? ' ◀' : '') + '</div>' +
                s.segments.map(function (g) { var b = R.blockById(C(), g.blockId); return '<div>' + esc(b.track) + ' ' + g.minutes + 'm ' + ((bs[g.blockId] || {}).status === 'Completed' ? '✓' : (bs[g.blockId] || {}).status === 'Blocked' ? '⛔' : '') + '</div>'; }).join('') + '</button>';
            }).join('') + '</div></section>';
        }
      } else {
        h += C().weeks.map(function (wk) {
          var days = C().days.filter(function (d) { return d.week === wk.week; });
          return '<details class="panel tight" style="margin-bottom:8px"><summary><strong>' + esc(T('contentWeek')) + ' ' + wk.week + '</strong> — ' + esc(wk.theme) + '</summary><p class="small" dir="auto">' + esc(wk.deliverables) + '</p>' +
            days.map(function (d) {
              return '<h3 style="margin-top:10px">' + esc(T('day')) + ' ' + U.pad3(d.day) + '</h3><ul class="list">' + d.blockIds.map(function (id) {
                var b = R.blockById(C(), id);
                if (filter && b.subject !== filter) return '';
                return '<li class="row between"><span><a href="#/library/lesson/' + esc(id) + '"><strong>' + esc(id) + '</strong></a> ' + esc(b.track) + ' · ' + b.minutes + 'm<br><span class="small muted ltr">' + esc(b.text.slice(0, 160)) + '</span></span>' + UI.badge((bs[id] || {}).status || 'Not Started') + '</li>';
              }).join('') + '</ul>';
            }).join('') + '</details>';
        }).join('');
      }
      return h;
    },
    actions: {
      sess: function (el) {
        var s = R.sessionById(C(), el.dataset.id), bs = St().blockStatus();
        D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(UI.sessionLabel(s)) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><p class="muted">' + esc(T('actualWeek')) + ' ' + s.actualWeek + ' · ' + esc(T('contentWeek')) + ' ' + s.contentWeek + '</p>' +
          s.segments.map(function (g) { var b = R.blockById(C(), g.blockId); return '<div class="seg-block"><div class="head"><strong>' + esc(b.id + ' · ' + b.track + ' · ' + g.minutes + 'm' + (g.range ? ' (' + g.range.join('–') + ')' : '')) + '</strong>' + UI.badge((bs[b.id] || {}).status || 'Not Started') + '</div><div class="prose small ltr">' + D.md(b.text) + '</div></div>'; }).join('') +
          '<p class="small" dir="auto"><strong>' + esc(T('practicalTask')) + ':</strong> ' + esc(labFor(s.day).task) + '</p>' +
          '<div class="row"><button class="btn-primary" data-act="jump" data-id="' + s.id + '">' + esc(T('jumpSession')) + '</button></div>', { wide: true });
      },
      jump: function (el) {
        var s = R.sessionById(C(), el.dataset.id);
        return D.confirm(T('jumpSession'), '<p>' + esc(T('jumpConfirm')) + '</p>').then(function (ok) {
          if (!ok) return;
          return St().setPosition({ sessionId: s.id, step: s.startsWithQuestions ? 'questions' : 'practical' }).then(function () { St().log('position', 'Moved to ' + UI.sessionLabel(s)); location.hash = '#/training'; });
        });
      }
    },
    changes: { 'cur-filter': function (el) { return St().put('kv', { id: 'ui:curFilter', subject: el.value }).then(function () { BI.app.render(); }); } }
  };

  // ================================================================= LIBRARY
  function lessonFor(block) {
    return C().lessons.filter(function (l) { return l.subject === block.subject && (l.contentDays || []).indexOf(block.day) >= 0; })[0] ||
      C().lessons.filter(function (l) { return (l.contentDays || []).indexOf(block.day) >= 0 && block.subject === 'ctfl' && l.subject === 'ctfl'; })[0] || null;
  }
  function relatedQuestions(subject, day) { return St().questions().filter(function (q) { return q.subject === subject && Math.abs((q.contentDay || 1) - day) <= 1; }); }
  function noteBox(ref) {
    var n = St().get('notes', 'note:' + ref), bm = St().get('bookmarks', 'bm:' + ref);
    return '<section class="panel tight"><div class="panel-head"><h3>' + esc(T('myNotes')) + '</h3><button class="btn-sm" data-act="bm" data-ref="' + esc(ref) + '" aria-pressed="' + (!!bm) + '">' + (bm ? '★ ' + esc(T('bookmarked')) : '☆ ' + esc(T('bookmark'))) + '</button></div>' +
      '<textarea dir="auto" data-change="note" data-ref="' + esc(ref) + '" aria-label="' + esc(T('myNotes')) + '">' + esc(n ? n.text : '') + '</textarea></section>';
  }
  function highlight(text, q) {
    var safe = esc(text); if (!q) return safe;
    var re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return safe.replace(re, function (m) { return '<mark>' + m + '</mark>'; });
  }
  // The source PDFs are not part of the repository. When the app runs from its local server, the server lists the files
  // the learner keeps in ../sources (/api/sources); a personal build may also carry a list in content.js.
  var localSources = null;
  function loadLocalSources(cb) {
    if (localSources !== null) return cb();
    if (!/^https?:$/.test(location.protocol) || typeof fetch !== 'function') { localSources = []; return cb(); }
    fetch('api/sources', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : { sources: [] }; })
      .then(function (j) { localSources = Array.isArray(j && j.sources) ? j.sources : []; })
      .catch(function () { localSources = []; })
      .then(cb);
  }
  function allSources() {
    var seen = {}, out = [];
    (C().sources || []).concat(localSources || []).forEach(function (s) { if (!seen[s.file]) { seen[s.file] = true; out.push(s); } });
    return out;
  }
  function ensureSources(cb) {
    if (root.BI_SOURCES_TEXT) return cb();
    var s = document.createElement('script'); s.src = 'data/sources_text.js';
    s.onload = cb; s.onerror = function () { root.BI_SOURCES_TEXT = {}; cb(); };
    document.head.appendChild(s);
  }
  views.library = {
    title: 'library', onCoach: true,
    render: function (params) {
      var kind = params[0], id = params.slice(1).join('/');
      if (kind === 'lesson') return this.lesson(id);
      if (kind === 'doc') return this.doc(id);
      if (kind === 'mydoc') return this.mydoc(id);
      if (kind === 'source') return this.source(id);
      if (kind === 'subject') return this.subject(id);
      if (kind === 'search') return this.search(id);
      var st = St();
      var h = '<div class="page-head"><div><h1>' + esc(T('library')) + '</h1><p>' + esc(T('libraryPath')) + '</p></div><form class="row" data-form="lib-search" role="search"><input type="search" name="q" placeholder="' + esc(T('search')) + '…" aria-label="' + esc(T('search')) + '" style="width:260px"><button>' + esc(T('search')) + '</button></form></div>';
      h += '<div class="grid cols-3">' + C().subjects.map(function (s) {
        var n = C().blocks.filter(function (b) { return b.subject === s.id; }).length, ls = C().lessons.filter(function (l) { return l.subject === s.id; }).length;
        return '<a class="panel" style="text-decoration:none;color:inherit" href="#/library/subject/' + s.id + '"><h3>' + esc(UI.subjectName(s.id)) + '</h3><p class="small muted">' + n + ' ' + esc(T('lessons')) + ' (blocks) · ' + ls + ' authored</p></a>';
      }).join('') + '</div>';
      var bms = st.list('bookmarks');
      if (bms.length) h += '<section class="panel" style="margin-top:14px"><h2>★ ' + esc(T('bookmarked')) + '</h2><ul class="list">' + bms.map(function (b) { return '<li><a href="' + esc(b.href) + '">' + esc(b.title) + '</a></li>'; }).join('') + '</ul></section>';
      var groups = {};
      C().documents.forEach(function (d) { (groups[d.group] = groups[d.group] || []).push(d); });
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('documents')) + '</h2><div class="grid cols-3">' + Object.keys(groups).map(function (g) {
        return '<div><h3>' + esc(BI.i18n.has('dg_' + g) ? T('dg_' + g) : g) + '</h3><ul class="list small">' + groups[g].map(function (d) { return '<li><a href="#/library/doc/' + esc(d.id) + '">' + esc(d.title) + '</a> <span class="muted">' + esc(d.path) + '</span></li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></section>';
      if (localSources === null) loadLocalSources(function () { if (location.hash.replace(/\/$/, '') === '#/library') BI.app.render(); });
      var srcs = allSources();
      if (srcs.length || st.ownSources()) h += '<section class="panel" style="margin-top:14px" data-testid="sources"><h2>' + esc(T('sources')) + '</h2>' + (srcs.length ? '<ul class="list" data-testid="sources-list">' + srcs.map(function (s) {
        return '<li class="row between"><span><a href="#/library/source/' + encodeURIComponent(s.file) + '">' + esc(s.file) + '</a> <span class="muted small">' + Math.round(s.bytes / 1024) + ' KB</span></span>' +
          (s.kind === 'pdf' && location.protocol !== 'file:' ? '<a class="btn btn-sm" href="/sources/' + encodeURIComponent(s.file) + '" target="_blank" rel="noopener">' + esc(T('openPdf')) + ' ↗</a>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="small muted" data-testid="sources-empty" data-state="' + (localSources === null ? 'loading' : 'none') + '">' + esc(localSources === null ? T('loadingSources') : T('sourcesEmpty')) + '</p>') + '<p class="small muted">' + esc(T('pdfNote')) + '</p></section>';
      var mine = st.list('docs');
      h += '<section class="panel" style="margin-top:14px"><div class="panel-head"><h2>' + esc(T('myContent')) + '</h2><div class="row"><button class="btn-sm" data-act="new-doc">' + esc(T('newDoc')) + '</button><label class="btn btn-sm">' + esc(T('importFile')) + '<input type="file" class="sr-only" accept=".md,.txt,text/markdown,text/plain" data-change="import-doc"></label></div></div>' +
        (mine.length ? '<ul class="list">' + mine.map(function (d) { return '<li><a href="#/library/mydoc/' + esc(d.id) + '">' + esc(d.title) + '</a> <span class="small muted">' + esc(d.subject || '') + '</span></li>'; }).join('') + '</ul>' : UI.empty(T('empty'))) + '</section>';
      var terms = st.list('terms');
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('terms')) + '</h2><form class="form-grid" data-form="add-term"><div class="field"><label>' + esc(T('term')) + '</label><input type="text" name="term" required dir="auto"></div><div class="field"><label>' + esc(T('definition')) + '</label><input type="text" name="definition" dir="auto" required></div><div><button type="submit">' + esc(T('addTerm')) + '</button></div></form>' +
        (terms.length ? '<dl class="kv" style="margin-top:10px">' + terms.map(function (t) { return '<dt dir="auto">' + esc(t.term) + '</dt><dd dir="auto">' + esc(t.definition) + ' <button class="btn-sm btn-ghost" data-act="del-term" data-id="' + esc(t.id) + '" aria-label="' + esc(T('delete')) + '">✕</button></dd>'; }).join('') + '</dl>' : '') + '</section>';
      return h;
    },
    subject: function (sid) {
      var weeks = {}, h = '<div class="page-head"><div><a href="#/library">' + UI.backArrow() + ' ' + esc(T('library')) + '</a><h1>' + esc(UI.subjectName(sid)) + '</h1></div></div>';
      var ls = C().lessons.filter(function (l) { return l.subject === sid; });
      if (ls.length) h += '<section class="panel"><h2>' + esc(T('coreLessons')) + '</h2><ul class="list">' + ls.map(function (l) { return '<li><a href="#/library/lesson/' + esc(l.id) + '">' + esc(l.title) + '</a> <span class="small muted">' + esc(l.module) + '</span></li>'; }).join('') + '</ul></section>';
      C().blocks.filter(function (b) { return b.subject === sid; }).forEach(function (b) { (weeks[b.week] = weeks[b.week] || []).push(b); });
      Object.keys(weeks).forEach(function (w) {
        h += '<section class="panel tight" style="margin-top:10px"><h3>Module · ' + esc(T('contentWeek')) + ' ' + w + ' — ' + esc(C().weeks[w - 1].theme) + '</h3><ul class="list">' + weeks[w].map(function (b) {
          return '<li><a href="#/library/lesson/' + esc(b.id) + '"><strong>' + esc(b.id) + '</strong></a> · ' + esc(b.track) + ' <span class="small muted ltr">' + esc(b.text.slice(0, 140)) + '</span></li>';
        }).join('') + '</ul></section>';
      });
      return h;
    },
    lesson: function (id) {
      var authored = C().lessons.filter(function (l) { return l.id === id; })[0];
      var block = R.blockById(C(), id);
      var L = authored || (block && lessonFor(block));
      var h = '<div class="page-head"><div><a href="#/library' + (block ? '/subject/' + block.subject : '') + '">' + UI.backArrow() + ' ' + esc(block ? UI.subjectName(block.subject) : T('library')) + '</a><h1>' + esc(block ? block.id + ' · ' + block.track : L.title) + '</h1>' +
        (block ? '<p>' + esc(T('contentWeek')) + ' ' + block.week + ' · ' + esc(T('day')) + ' ' + U.pad3(block.day) + ' · ' + block.minutes + ' min</p>' : '<p>' + esc(L.module) + '</p>') + '</div>' +
        (BI.coach.status().available ? '<button data-act="explain" data-id="' + esc(id) + '">' + esc(T('explainWithCoach')) + '</button>' : '') + '</div>' +
        (block ? UI.seqNav(C().blocks.map(function (x) { return x.id; }), id, function (x) { return '#/library/lesson/' + x; }, function (x) { return x; })
          : UI.seqNav(C().lessons.map(function (x) { return x.id; }), id, function (x) { return '#/library/lesson/' + x; }, function (x) { var y = C().lessons.filter(function (l) { return l.id === x; })[0]; return y ? y.title : x; })) +
        '<div class="two-col"><div class="stack">';
      if (block) h += '<section class="panel"><h2>' + esc(T('objectives')) + ' ' + esc(T('fromBlock')) + '</h2><div class="prose ltr">' + D.md(block.text) + '</div></section>';
      if (L) {
        h += '<section class="panel"><h2>' + esc(L.title) + '</h2>' + (authored ? '' : '<p class="small muted">' + esc(T('coreLessonLinked')) + '</p>') +
          '<h3>' + esc(T('objectives')) + '</h3><ul>' + L.objectives.map(function (o) { return '<li class="ltr">' + esc(o) + '</li>'; }).join('') + '</ul>' +
          '<h3>' + esc(T('concept')) + '</h3>' + UI.bi(L.conceptEn, L.conceptAr) +
          '<h3>' + esc(T('terms')) + '</h3><p class="ltr">' + L.terms.map(function (t) { return '<span class="badge" style="margin:2px">' + esc(t) + '</span>'; }).join(' ') + '</p>' +
          '<h3>' + esc(T('practicalExample')) + '</h3><div class="prose ltr">' + D.md(L.example) + '</div>' +
          '<h3>' + esc(T('commonMistakes')) + '</h3><ul>' + L.mistakes.map(function (m) { return '<li class="ltr">' + esc(m) + '</li>'; }).join('') + '</ul>' +
          '<h3>' + esc(T('interviewRelevance')) + '</h3><p class="ltr">' + esc(L.interview) + '</p>' +
          '<h3>' + esc(T('references')) + '</h3><ul>' + L.references.map(function (r) { return '<li class="ltr">' + esc(r) + '</li>'; }).join('') + '</ul></section>';
      } else h += '<div class="callout info">' + esc(T('notAuthored')) + '</div>';
      var ai = St().get('kv', 'explain:' + id);
      if (ai) h += '<section class="panel"><h2>AI · ' + esc(T('concept')) + '</h2><div class="prose">' + D.md(ai.text) + '</div><p class="small muted">' + esc(T('aiGeneratedNote', { model: ai.model || '', date: ai.date })) + '</p></section>';
      var rq = L && L.relatedQuestions ? L.relatedQuestions.map(function (q) { return St().question(q); }).filter(Boolean) : [];
      if (block) relatedQuestions(block.subject, block.day).forEach(function (q) { if (rq.indexOf(q) < 0) rq.push(q); });
      h += '<section class="panel"><h2>' + esc(T('relatedQuestions')) + '</h2>' + (rq.length ? '<ul class="list">' + rq.map(function (q) { return '<li><a href="#/bank/' + esc(q.id) + '">' + esc(q.id) + '</a> <span dir="auto">' + esc(q.topic) + '</span> <span class="badge">' + esc(q.type) + '</span></li>'; }).join('') + '</ul>' : UI.empty(T('empty'))) + '</section>';
      // ITI admission: the C/C++ lessons that sit on this content day (reading and practice, no extra hours)
      var cppLessons = block && block.subject !== 'cpp' ? C().lessons.filter(function (l) { return l.subject === 'cpp' && (l.contentDays || []).indexOf(block.day) >= 0; }) : [];
      if (cppLessons.length) {
        var cppQs = St().questions().filter(function (q) { return q.subject === 'cpp' && q.contentDay === block.day; }).length;
        h += '<section class="panel" data-testid="cpp-today"><h2>' + esc(T('cppToday')) + '</h2><ul class="list">' + cppLessons.map(function (l) {
          return '<li><a href="#/library/lesson/' + esc(l.id) + '" dir="ltr">' + esc(l.title) + '</a></li>'; }).join('') + '</ul><p class="small muted">' + esc(T('cppTodayNote', { n: cppQs })) + '</p></section>';
      }
      var labs = block ? [labFor(block.day)] : (L.relatedExercises || []).map(function (x) { return C().labTasks.filter(function (l) { return l.id === x; })[0]; }).filter(Boolean);
      h += '<section class="panel"><h2>' + esc(T('relatedExercises')) + '</h2><ul class="list">' + labs.map(function (l) { return '<li><a href="#/labs/' + esc(l.id) + '">' + esc(l.id) + '</a> <span dir="auto" class="small">' + esc(l.task.slice(0, 160)) + '</span></li>'; }).join('') + '</ul>' +
        (block ? '<p class="small muted">' + esc(T('references')) + ': curriculum/WEEK_' + U.pad(block.week) + '.md</p>' : '') + '</section>';
      return h + '</div><aside class="stack">' + noteBox('lesson:' + id) + '</aside></div>';
    },
    doc: function (id) {
      var d = C().documents.filter(function (x) { return x.id === id; })[0];
      if (!d) return UI.empty(T('notFound'));
      return '<div class="page-head"><div><a href="#/library">' + UI.backArrow() + ' ' + esc(T('library')) + '</a><h1>' + esc(d.title) + '</h1><p>' + esc(d.path) + ' · ' + esc(T('readOnlyOriginal')) + '</p></div></div><div class="two-col"><article class="panel prose">' + D.md(d.markdown) + '</article><aside>' + noteBox('doc:' + id) + '</aside></div>';
    },
    mydoc: function (id) {
      var d = St().get('docs', id); if (!d) return UI.empty(T('notFound'));
      return '<div class="page-head"><div><a href="#/library">' + UI.backArrow() + ' ' + esc(T('library')) + '</a><h1 dir="auto">' + esc(d.title) + '</h1></div><div class="row"><button data-act="edit-doc" data-id="' + esc(id) + '">' + esc(T('edit')) + '</button><button class="btn-danger" data-act="del-doc" data-id="' + esc(id) + '">' + esc(T('delete')) + '</button></div></div><article class="panel prose">' + D.md(d.markdown) + '</article>';
    },
    source: function (file) {
      if (localSources === null) { loadLocalSources(function () { BI.app.render(); }); return '<div class="loading"><div class="spinner"></div></div>'; }
      if (!root.BI_SOURCES_TEXT) { ensureSources(function () { BI.app.render(); }); return '<div class="loading"><div class="spinner"></div></div>'; }
      var txt = root.BI_SOURCES_TEXT[file];
      var s = allSources().filter(function (x) { return x.file === file; })[0] || (txt != null ? { file: file, kind: String(file).split('.').pop().toLowerCase() } : null);
      if (!s) return UI.empty(T('notFound'));
      return '<div class="page-head"><div><a href="#/library">' + UI.backArrow() + ' ' + esc(T('library')) + '</a><h1>' + esc(file) + '</h1><p>' + esc(T('pdfNote')) + '</p></div>' +
        (s.kind === 'pdf' && location.protocol !== 'file:' ? '<a class="btn" href="/sources/' + encodeURIComponent(file) + '" target="_blank" rel="noopener">' + esc(T('openPdf')) + ' ↗</a>' : '') + '</div>' +
        '<div class="two-col"><article class="panel"><pre style="white-space:pre-wrap;direction:auto;text-align:start">' + esc(txt || T('sourceTextMissing')) + '</pre></article><aside>' + noteBox('source:' + file) + '</aside></div>';
    },
    search: function (q) {
      q = (q || '').trim();
      var h = '<div class="page-head"><div><a href="#/library">' + UI.backArrow() + ' ' + esc(T('library')) + '</a><h1>' + esc(T('searchResults')) + ': “' + esc(q) + '”</h1></div><form class="row" data-form="lib-search"><input type="search" name="q" value="' + esc(q) + '" aria-label="' + esc(T('search')) + '"><button>' + esc(T('search')) + '</button></form></div>';
      if (q.length < 2) return h + UI.empty(T('noResults'));
      if (!root.BI_SOURCES_TEXT) ensureSources(function () { if (location.hash.indexOf('#/library/search') === 0) BI.app.render(); });
      var nq = R.normalizeForMatch(q), res = [];
      function test(text, item) { var nt = R.normalizeForMatch(text), i = nt.indexOf(nq); if (i >= 0) { item.snip = String(text).slice(Math.max(0, i - 80), i + 140); res.push(item); } }
      C().lessons.forEach(function (l) { test(l.title + ' ' + l.conceptEn + ' ' + l.conceptAr, { href: '#/library/lesson/' + l.id, title: l.title, kind: 'lesson' }); });
      C().blocks.forEach(function (b) { test(b.text, { href: '#/library/lesson/' + b.id, title: b.id + ' ' + b.track, kind: 'block' }); });
      C().documents.forEach(function (d) { test(d.markdown, { href: '#/library/doc/' + d.id, title: d.title, kind: 'doc' }); });
      St().questions().forEach(function (x) { test(x.promptEn + ' ' + (x.promptAr || '') + ' ' + x.topic, { href: '#/bank/' + x.id, title: x.id + ' ' + x.topic, kind: 'question' }); });
      St().list('notes').forEach(function (n) { test(n.text, { href: n.href || '#/library', title: n.ref, kind: 'note' }); });
      St().list('docs').forEach(function (d) { test(d.title + ' ' + d.markdown, { href: '#/library/mydoc/' + d.id, title: d.title, kind: 'my' }); });
      Object.keys(root.BI_SOURCES_TEXT || {}).forEach(function (f) { test(root.BI_SOURCES_TEXT[f], { href: '#/library/source/' + encodeURIComponent(f), title: f, kind: 'source' }); });
      return h + (res.length ? '<ul class="list panel">' + res.slice(0, 80).map(function (r) { return '<li><a href="' + esc(r.href) + '">' + esc(r.title) + '</a> <span class="badge">' + esc(r.kind) + '</span><div class="small muted" dir="auto">…' + highlight(r.snip, q) + '…</div></li>'; }).join('') + '</ul>' : UI.empty(T('noResults')));
    },
    actions: {
      bm: function (el) {
        var ref = el.dataset.ref, cur = St().get('bookmarks', 'bm:' + ref);
        if (cur) return St().del('bookmarks', cur.id).then(function () { BI.app.render(); });
        return St().put('bookmarks', { id: 'bm:' + ref, ref: ref, href: location.hash, title: document.querySelector('h1').textContent, date: St().today() }).then(function () { BI.app.render(); });
      },
      explain: function (el) {
        var id = el.dataset.id, b = R.blockById(C(), id), L = C().lessons.filter(function (l) { return l.id === id; })[0];
        el.disabled = true; el.textContent = '…';
        return BI.coach.ask('explain', { topic: b ? b.text : L.title, track: b ? b.track : L.subject, lesson: L || (b && lessonFor(b)) || null }).then(function (r) {
          return St().put('kv', { id: 'explain:' + id, text: r.text, model: r.model, date: St().today() });
        }).then(function () { BI.app.render(); }).catch(function (e) { el.disabled = false; el.textContent = T('explainWithCoach'); throw e; });
      },
      'new-doc': function () { docEditor({}); },
      'edit-doc': function (el) { docEditor(St().get('docs', el.dataset.id)); },
      'del-doc': function (el) { return D.confirm(T('delete'), '<p>' + esc(St().get('docs', el.dataset.id).title) + '</p>', T('delete'), true).then(function (ok) { if (ok) return St().del('docs', el.dataset.id).then(function () { location.hash = '#/library'; }); }); },
      'del-term': function (el) { return St().del('terms', el.dataset.id).then(function () { BI.app.render(); }); }
    },
    forms: {
      'lib-search': function (form) { location.hash = '#/library/search/' + encodeURIComponent(form.elements.q.value); },
      'add-term': function (form) { var f = D.formData(form); return St().put('terms', { id: U.uid('term'), term: f.term, definition: f.definition }).then(function () { BI.app.render(); }); }
    },
    changes: {
      note: function (el) { return St().put('notes', { id: 'note:' + el.dataset.ref, ref: el.dataset.ref, href: location.hash, text: el.value }).then(function () { D.toast(T('saved'), 'ok'); }); },
      'import-doc': function (el) {
        var f = el.files[0]; if (!f) return;
        if (!/\.(md|txt|markdown)$/i.test(f.name) || f.size > 2 * 1024 * 1024) return D.toast(T('invalidFile') + ' (.md/.txt, ≤ 2 MB)', 'bad');
        return D.readText(f).then(function (txt) { return St().put('docs', { id: U.uid('doc'), title: f.name.replace(/\.(md|txt|markdown)$/i, ''), markdown: txt, created: St().today(), source: 'Imported file: ' + f.name }); })
          .then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    }
  };
  function docEditor(d) {
    D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(d.id ? T('edit') : T('newDoc')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><form data-form="save-doc" data-id="' + esc(d.id || '') + '">' +
      '<div class="field"><label>' + esc(T('title')) + '</label><input type="text" name="title" required dir="auto" value="' + esc(d.title || '') + '"></div>' +
      '<div class="field"><label>' + esc(T('subject')) + '</label><select name="subject">' + C().subjects.map(function (s) { return '<option value="' + s.id + '"' + (d.subject === s.id ? ' selected' : '') + '>' + esc(UI.subjectName(s.id)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(T('body')) + '</label><textarea name="markdown" dir="auto" style="min-height:260px">' + esc(d.markdown || '') + '</textarea></div><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>', { wide: true });
  }
  BI.comp.forms['save-doc'] = function (form) {
    var f = D.formData(form), id = form.dataset.id || U.uid('doc');
    if (!f.title.trim()) return D.toast(T('required'), 'bad');
    var cur = St().get('docs', id) || { created: St().today() };
    return St().put('docs', Object.assign({}, cur, { id: id, title: f.title, subject: f.subject, markdown: f.markdown })).then(function () { D.closeModal(); location.hash = '#/library/mydoc/' + id; BI.app.render(); });
  };
})(typeof self !== 'undefined' ? self : this);
