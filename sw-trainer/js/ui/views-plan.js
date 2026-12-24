/* Study Planner (timer, targets, schedule projection), Progress Analytics, Settings & Backup. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var views = BI.views = BI.views || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom, R = BI.rules, U = BI.util, UI = BI.ui, EX = BI.exporters;
  var St = function () { return BI.store; };
  var C = function () { return St().content(); };
  var DAYS = [['0', 'Sun / الأحد'], ['1', 'Mon / الاثنين'], ['2', 'Tue / الثلاثاء'], ['3', 'Wed / الأربعاء'], ['4', 'Thu / الخميس'], ['5', 'Fri / الجمعة'], ['6', 'Sat / السبت']];

  function weekStart(iso) { return BI.plan.weekStart(iso, BI.planUI ? BI.planUI.startDay() : ''); } // the plan's own week, once a start day is chosen
  function studyDaysFrom(startIso, count, rest) {
    var out = [], d = R.nextStudyDay(startIso, rest), guard = 0;
    while (out.length < count && guard++ < 2000) { out.push(d); d = R.nextStudyDay(U.addDays(d, 1), rest); }
    return out;
  }
  function planStart() {
    return BI.plan.curriculumStart({ planStart: St().settings().planStart, firstSession: St().list('studySessions').map(function (r) { return r.date; }).sort()[0],
      start: BI.planUI ? BI.planUI.startDay() : '', today: St().today() });
  }

  // ================================================================= PLANNER
  views.planner = {
    title: 'planner',
    render: function () {
      var st = St(), cfg = st.settings(), t = BI.app.timer(), now = Date.now(), today = st.today();
      var todayNet = BI.app.todayNetMs() / 60000;
      var ws = weekStart(today);
      var weekNet = st.netMinutes(function (r) { return r.date >= ws; }) + (t.status !== 'idle' ? R.elapsedFocusMs(t, now) / 60000 : 0);
      var h = '<div class="page-head"><div><h1>' + esc(T('planner')) + '</h1><p>' + esc(T('plannerSub', { min: cfg.dailyMinutes, days: 7 - cfg.restDays.length })) + '</p></div></div>';
      h += '<div class="grid cols-3"><section class="panel" style="text-align:center"><div class="metric"><span class="label">' + esc(t.mode === 'break' && t.status !== 'idle' ? T('break') : T('focus')) + ' · net</span></div>' +
        '<div class="big-timer" id="big-timer" aria-live="off">' + BI.app.fmt(R.elapsedFocusMs(t, now)) + '</div><div class="row" style="justify-content:center;margin-top:10px">' +
        (t.status === 'idle' ? '<button class="btn-primary btn-lg" data-timer="start">' + esc(T('start')) + '</button>' :
          (t.status === 'running' ? '<button data-timer="pause">' + esc(T('pause')) + '</button>' : '<button class="btn-primary" data-timer="resume">' + esc(T('resume')) + '</button>') +
          (t.mode === 'focus' ? '<button data-timer="break">' + esc(T('break')) + '</button>' : '<button data-timer="focus">' + esc(T('focus')) + '</button>') + '<button class="btn-danger" data-timer="end">' + esc(T('endSession')) + '</button>') +
        '</div><p class="small muted" style="margin-top:8px">' + esc(T('breaksNote')) + '</p></section>' +
        '<section class="panel"><div class="metric"><span class="label">' + esc(T('timerToday')) + '</span><span class="value">' + Math.round(todayNet) + ' / ' + cfg.dailyMinutes + '</span></div>' + D.bar(100 * todayNet / cfg.dailyMinutes, todayNet >= cfg.dailyMinutes ? 'ok' : '') +
        '<div class="metric" style="margin-top:14px"><span class="label">' + esc(T('thisWeekFrom', { day: T('plan_d' + BI.plan.dow(ws)) })) + '</span><span class="value">' + Math.round(weekNet) + ' / ' + cfg.weeklyMinutes + '</span></div>' + D.bar(100 * weekNet / cfg.weeklyMinutes) + '</section>' +
        '<form class="panel" data-form="pomo"><h3>' + esc(T('pomodoro')) + '</h3><label class="check"><input type="checkbox" name="pomodoroEnabled"' + (cfg.pomodoroEnabled ? ' checked' : '') + '> ' + esc(T('on')) + '</label>' +
        '<div class="form-grid"><div class="field"><label>' + esc(T('focus')) + ' ' + esc(T('minParen')) + '</label><input type="number" name="pomodoroFocus" min="5" max="180" value="' + cfg.pomodoroFocus + '"></div><div class="field"><label>' + esc(T('break')) + ' ' + esc(T('minParen')) + '</label><input type="number" name="pomodoroBreak" min="1" max="60" value="' + cfg.pomodoroBreak + '"></div>' +
        '<div class="field"><label>' + esc(T('dailyTarget')) + '</label><input type="number" name="dailyMinutes" min="30" max="600" value="' + cfg.dailyMinutes + '"></div><div class="field"><label>' + esc(T('weeklyTarget')) + '</label><input type="number" name="weeklyMinutes" min="60" max="4000" value="' + cfg.weeklyMinutes + '"></div></div>' +
        '<div class="row"><button type="submit">' + esc(T('save')) + '</button>' + (root.Notification && Notification.permission === 'default' ? '<button type="button" data-act="notif">🔔</button>' : '') + '</div></form></div>';
      // projection
      var cur = UI.currentSession(), rest = cfg.restDays, start = planStart();
      var plannedDates = studyDaysFrom(start, 200, rest);
      var plannedToday = plannedDates[cur.number - 1];
      var remaining = 200 - cur.number + 1;
      var projected = studyDaysFrom(today, remaining, rest);
      var behind = plannedToday && start <= today ? studyDaysBetween(plannedToday, today, rest) : 0; // nobody is ahead or behind before the first day
      h += '<section class="panel" style="margin-top:14px"><div class="panel-head"><h2>' + esc(T('schedule40')) + '</h2><form class="row" data-form="plan-start"><label for="ps" class="small">' + esc(T('planStart')) + '</label><input type="date" id="ps" name="planStart" value="' + esc(start) + '" style="width:auto"><button class="btn-sm" type="submit">' + esc(T('save')) + '</button>' +
        '<button class="btn-sm" type="button" data-act="rebase">' + esc(T('replanToday')) + '</button></form></div>' +
        '<dl class="kv"><dt>' + esc(T('current')) + '</dt><dd>' + esc(UI.sessionLabel(cur)) + ' · ' + esc(T('plannedFor', { date: plannedToday || '—' })) + '</dd><dt>' + esc(T('remainingSessions')) + '</dt><dd>' + remaining + '</dd>' +
        '<dt>' + esc(T('projectedEnd')) + '</dt><dd>' + esc(projected[projected.length - 1] || '—') + (behind > 0 ? ' <span class="badge warn">' + esc(T('daysBehind', { n: behind })) + '</span>' : behind < 0 ? ' <span class="badge ok">' + esc(T('daysAhead', { n: -behind })) + '</span>' : ' <span class="badge ok">' + esc(T('onPlan')) + '</span>') + '</dd></dl>' +
        '<p class="small muted">' + esc(T('replanNote')) + '</p>' +
        '<details><summary>' + esc(T('weekDates')) + '</summary><div class="table-wrap" style="margin-top:8px"><table class="data"><thead><tr><th>' + esc(T('actualWeek')) + '</th><th>' + esc(T('sessionsCol')) + '</th><th>' + esc(T('plannedDates')) + '</th><th>' + esc(T('projectedDates')) + '</th></tr></thead><tbody>' +
        Array.apply(null, Array(40)).map(function (_, w) {
          var a = w * 5, b = a + 4;
          var proj = a >= cur.number - 1 ? (projected[a - (cur.number - 1)] || '') + ' → ' + (projected[b - (cur.number - 1)] || '') : 'done/past';
          return '<tr' + (cur.actualWeek === w + 1 ? ' style="background:var(--accent-soft)"' : '') + '><td>' + (w + 1) + '</td><td>' + U.pad3(a + 1) + '–' + U.pad3(b + 1) + '</td><td>' + esc(plannedDates[a] + ' → ' + plannedDates[b]) + '</td><td>' + esc(proj) + '</td></tr>';
        }).join('') + '</tbody></table></div></details></section>';
      var hist = st.list('studySessions').sort(function (a, b) { return (a.start || 0) < (b.start || 0) ? 1 : -1; });
      h += '<section class="panel" style="margin-top:14px"><div class="panel-head"><h2>' + esc(T('sessionHistory')) + '</h2><button class="btn-sm" data-act="manual-session">+ ' + esc(T('manualEntry')) + '</button></div>' + (hist.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('date')) + '</th><th>' + esc(T('session')) + '</th><th>Net</th><th>' + esc(T('break')) + '</th><th>' + esc(T('notes')) + '</th></tr></thead><tbody>' +
        hist.map(function (r) { var s = R.sessionById(C(), r.sessionId); return '<tr><td>' + esc(r.date) + (r.start ? ' <span class="small muted">' + esc(new Date(r.start).toTimeString().slice(0, 5)) + '–' + esc(new Date(r.end).toTimeString().slice(0, 5)) + '</span>' : '') + '</td><td>' + esc(s ? s.label + ' D' + U.pad3(s.day) + '/' + s.part : '—') + '</td><td>' + Math.round(r.netMs / 60000) + ' min</td><td>' + Math.round((r.breakMs || 0) / 60000) + ' min</td><td>' + (r.manual ? '<span class="badge warn">manual</span> ' : '') + esc(r.note || '') + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : UI.empty(T('noData'))) + '</section>';
      return h;
    },
    mount: function () {
      var tick = setInterval(function () {
        var el = document.getElementById('big-timer'); if (!el) { clearInterval(tick); return; }
        el.textContent = BI.app.fmt(R.elapsedFocusMs(BI.app.timer(), Date.now()));
      }, 1000);
    },
    actions: {
      notif: function () { return Notification.requestPermission().then(function () { BI.app.render(); }); },
      rebase: function () {
        var cur = UI.currentSession(), rest = St().settings().restDays, d = R.nextStudyDay(St().today(), rest), n = cur.number - 1;
        while (n > 0) { d = U.addDays(d, -1); while (!R.isStudyDay(d, rest)) d = U.addDays(d, -1); n--; }
        return St().setSettings({ planStart: d }).then(function () { St().log('plan', 'Re-planned: plan start ' + d); BI.app.render(); });
      },
      'manual-session': function () {
        D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('manualStudyEntry')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><form data-form="manual-session"><div class="form-grid">' +
          '<div class="field"><label>' + esc(T('date')) + '</label><input type="date" name="date" value="' + St().today() + '" required></div><div class="field"><label>' + esc(T('manualMinutes')) + '</label><input type="number" name="min" min="1" max="600" required></div>' +
          '<div class="field full"><label>' + esc(T('manualNoteLabel')) + '</label><input type="text" name="note" required dir="auto"></div></div><p class="small muted">' + esc(T('manualFlagged')) + '</p><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>');
      }
    },
    forms: {
      pomo: function (form) {
        var f = D.formData(form);
        return St().setSettings({ pomodoroEnabled: !!f.pomodoroEnabled, pomodoroFocus: clamp(f.pomodoroFocus, 5, 180, 50), pomodoroBreak: clamp(f.pomodoroBreak, 1, 60, 10),
          dailyMinutes: clamp(f.dailyMinutes, 30, 600, 180), weeklyMinutes: clamp(f.weeklyMinutes, 60, 4000, 900) }).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); });
      },
      'plan-start': function (form) { var v = form.elements.planStart.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return D.toast(T('required'), 'bad'); return St().setSettings({ planStart: v }).then(function () { BI.app.render(); }); },
      'manual-session': function (form) {
        var f = D.formData(form), min = parseInt(f.min, 10);
        if (!(min > 0 && min <= 600) || !f.note.trim()) return D.toast(T('required'), 'bad');
        return St().addStudySession({ date: f.date, netMs: min * 60000, breakMs: 0, manual: true, note: f.note, sessionId: (St().position() || {}).sessionId }).then(function () { D.closeModal(); BI.app.render(); });
      }
    }
  };
  var lastImport = null;
  BI.comp.actions['adopt-cp'] = function () {
    if (!lastImport || !lastImport.checkpoint) return;
    return St().adoptCheckpoint(lastImport.checkpoint).then(function () { D.closeModal(); D.toast(T('saved'), 'ok'); location.hash = '#/training'; BI.app.render(); });
  };
  function clamp(v, a, b, d) { v = parseInt(v, 10); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
  function studyDaysBetween(a, b, rest) { // positive if b is after a
    if (a === b) return 0;
    var sign = a < b ? 1 : -1, n = 0, d = a, guard = 0;
    while (d !== b && guard++ < 2000) { d = U.addDays(d, sign); if (R.isStudyDay(d, rest)) n++; }
    return n * sign;
  }

  // ================================================================= ANALYTICS
  views.analytics = {
    title: 'analytics',
    render: function () {
      var st = St(), today = st.today();
      var h = '<div class="page-head"><div><h1>' + esc(T('analytics')) + '</h1><p>' + esc(T('analyticsSub')) + '</p></div></div>';
      // study hours per week (last 12 weeks)
      var weeks = []; var ws = weekStart(today);
      for (var i = 11; i >= 0; i--) weeks.push(U.addDays(ws, -7 * i));
      var perWeek = weeks.map(function (w) { var end = U.addDays(w, 7); return st.netMinutes(function (r) { return r.date >= w && r.date < end; }) / 60; });
      h += '<div class="grid cols-2"><section class="panel"><h2>' + esc(T('studyHoursWeek')) + '</h2>' + (perWeek.some(function (x) { return x > 0; }) ? D.barChart(weeks.map(function (w, k) { return { label: w.slice(5), value: perWeek[k], display: perWeek[k].toFixed(1) + 'h' }; }), { max: 15, label: T('studyHoursWeek') }) : UI.empty(T('noData'))) + '</section>';
      var cov = BI.metrics.coverage(), pr = BI.metrics.practical();
      var ex = BI.metrics.examsDone(function (e) { return e.independent && !BI.metrics.isAdmission(e); });
      var demo = ex.length ? ex.reduce(function (s, e) { return s + e.scorePct; }, 0) / ex.length : 0;
      h += '<section class="panel"><h2>' + esc(T('coverageVs')) + '</h2>' +
        '<div style="margin-bottom:10px"><div class="row between small"><span>' + esc(T('coverage')) + '</span><span>' + cov.pct + '%</span></div>' + D.bar(cov.pct) + '</div>' +
        '<div style="margin-bottom:10px"><div class="row between small"><span>' + esc(T('taskCompletion')) + ' (labs)</span><span>' + Math.round(100 * pr.labsDone / pr.labs) + '%</span></div>' + D.bar(100 * pr.labsDone / pr.labs, 'ok') + '</div>' +
        '<div><div class="row between small"><span>' + esc(T('demonstrated')) + ' (independent exams avg, n=' + ex.length + ')</span><span>' + (ex.length ? demo.toFixed(1) + '%' : '—') + '</span></div>' + D.bar(demo, 'warn') + '</div>' +
        '<p class="small muted" style="margin-top:8px">' + esc(T('threeMeasures')) + '</p></section></div>';
      // attempts
      var atts = st.list('attempts');
      var byRound = {};
      atts.forEach(function (a) { var k = (UI.roundLabel(a.round) || T('attempts') + ' · ').slice(0, -3) + (a.historical ? ' (' + T('fromLog') + ')' : ''); byRound[k] = byRound[k] || { independent: 0, hint: 0, 'after-correction': 0, assisted: 0, other: 0 }; var key = byRound[k][a.assistance] != null ? a.assistance : 'other'; byRound[k][key]++; });
      var r1 = atts.filter(function (a) { return a.round === 1 && a.historical && a.assessment && a.assessment.score != null; }).sort(function (a, b) { return a.questionId < b.questionId ? -1 : 1; });
      h += '<div class="grid' + (r1.length ? ' cols-2' : '') + '" style="margin-top:14px"><section class="panel"><h2>' + esc(T('indepVsAssisted')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th></th><th>' + esc(T('independent')) + '</th><th>' + esc(T('hint')) + '</th><th>' + esc(T('afterCorrection')) + '</th><th>' + esc(T('assisted')) + '</th><th>?</th></tr></thead><tbody>' +
        Object.keys(byRound).sort().map(function (k) { var o = byRound[k]; return '<tr><td>' + esc(k) + '</td><td>' + o.independent + '</td><td>' + o.hint + '</td><td>' + o['after-correction'] + '</td><td>' + o.assisted + '</td><td>' + o.other + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="small muted">' + esc(T('repeatNote')) + '</p></section>';
      h += (r1.length ? '<section class="panel" data-testid="log-round"><h2>' + esc(T('historicalRound1')) + '</h2>' + D.barChart(r1.map(function (a) { return { label: a.questionId.slice(1), value: a.assessment.score, display: String(a.assessment.score), color: a.assessment.score >= 8 ? 'var(--ok)' : a.assessment.score >= 6 ? 'var(--warn)' : 'var(--bad)' }; }), { max: 10, label: T('historicalRound1') }) + '</section>' : '') + '</div>';
      // weaknesses & reviews
      var wst = {}; st.list('weaknesses').forEach(function (w) { wst[w.status] = (wst[w.status] || 0) + 1; });
      var revs = st.list('reviews'), done = revs.filter(function (r) { return r.status !== 'Pending'; }).length, overdue = revs.filter(function (r) { return r.status === 'Pending' && r.due < today; }).length, upcoming = revs.filter(function (r) { return r.status === 'Pending' && r.due >= today; }).length;
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('weaknessTrend')) + '</h2>' + D.barChart(['Open', 'Needs Practice', 'Improving', 'Pending Reassessment', 'Mastered'].map(function (s) { return { label: UI.statusLabel(s), value: wst[s] || 0, display: String(wst[s] || 0) }; }), { label: T('weaknessTrend') }) +
        '<p class="small muted">' + esc(T('createdOverTime')) + ': ' + esc(createdTrend()) + '</p></section>' +
        '<section class="panel"><h2>' + esc(T('reviewCompletion')) + '</h2>' + D.barChart([{ label: T('done'), value: done, display: String(done), color: 'var(--ok)' }, { label: T('overdue'), value: overdue, display: String(overdue), color: 'var(--bad)' }, { label: T('upcoming'), value: upcoming, display: String(upcoming) }], { label: T('reviewCompletion') }) + '</section></div>';
      // TC & bug quality
      var tcs = st.list('testCases'), bugs = st.list('bugs');
      var q = { req: tcs.filter(function (t) { return t.requirementId; }).length, draft: tcs.filter(function (t) { return t.learnerDraft; }).length, review: tcs.filter(function (t) { return t.coachReview || (t.aiReviews || []).length; }).length,
        exec: tcs.filter(function (t) { return (t.status === 'Pass' || t.status === 'Fail') && ((t.evidence || []).length || t.evidenceNote); }).length,
        self: tcs.length ? Math.round(100 * tcs.reduce(function (s, t) { return s + (t.selfReview || []).filter(Boolean).length / 6; }, 0) / tcs.length) : 0 };
      var bq = { complete: bugs.filter(function (b) { return b.kind === 'observed' && !R.validateBug(b).length; }).length, observed: bugs.filter(function (b) { return b.kind === 'observed'; }).length, hypo: bugs.filter(function (b) { return b.kind === 'hypothetical'; }).length, reviewed: bugs.filter(function (b) { return (b.aiReviews || []).length; }).length };
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('tcQuality')) + '</h2><dl class="kv"><dt>' + esc(T('total')) + '</dt><dd>' + tcs.length + '</dd><dt>' + esc(T('linkedReq')) + '</dt><dd>' + q.req + '</dd><dt>' + esc(T('draftFrozen')) + '</dt><dd>' + q.draft + '</dd><dt>' + esc(T('reviewedCoach')) + '</dt><dd>' + q.review + '</dd><dt>' + esc(T('executedEvidence')) + '</dt><dd>' + q.exec + '</dd><dt>' + esc(T('selfReviewAvg')) + '</dt><dd>' + q.self + '%</dd></dl></section>' +
        '<section class="panel"><h2>' + esc(T('bugQuality')) + '</h2><dl class="kv"><dt>' + esc(T('observed')) + '</dt><dd>' + bq.observed + ' (' + esc(T('completeWithEvidence', { n: bq.complete })) + ')</dd><dt>' + esc(T('hypothetical')) + '</dt><dd>' + bq.hypo + '</dd><dt>' + esc(T('aiReviewed')) + '</dt><dd>' + bq.reviewed + '</dd></dl></section></div>';
      var exAll = BI.metrics.examsDone();
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('examResults')) + '</h2>' + (exAll.length ? D.barChart(exAll.slice(-14).map(function (e) { return { label: e.finishedAt.slice(5, 10), value: e.scorePct, display: e.scorePct + '%' + (e.independent ? '' : '*'), color: e.independent ? 'var(--accent)' : 'var(--border-strong)' }; }), { max: 100, label: T('examResults') }) + '<p class="small muted">' + esc(T('examChartNote')) + '</p>' : UI.empty(T('noData'))) + '</section>';
      h += '<p class="small muted" style="margin-top:14px">' + esc(T('noPrediction')) + '</p>';
      return h;
    }
  };
  function createdTrend() {
    var m = {}; St().list('weaknesses').forEach(function (w) { var d = (w.history && w.history[0] && w.history[0].date) || 'imported'; var k = d === null ? 'imported' : String(d).slice(0, 7); m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).sort().map(function (k) { return k + ': ' + m[k]; }).join(' · ') || '—';
  }

  // ================================================================= SETTINGS & BACKUP
  // ================================================================= WEEKLY REVIEW (ASSESSMENT.md: separate parts, no single score)
  function weeklyData() {
    var st = St(), c = C(), kv = {}, subjectOf = {}, typeOf = {};
    st.list('kv').forEach(function (r) { kv[r.id] = r; });
    st.questions().forEach(function (q) { subjectOf[q.id] = q.subject; typeOf[q.id] = q.type; });
    var week = (UI.currentSession() || {}).week || 1;
    var planned = [];
    (c.days || []).forEach(function (d) { if (d.week === week) planned = planned.concat(d.blockIds || []); });
    return { attempts: st.list('attempts'), exams: st.list('exams'), testCases: st.list('testCases'), bugs: st.list('bugs'), sqlRuns: st.list('sqlRuns'),
      apiLogs: st.list('apiLogs'), reviews: st.list('reviews'), weaknesses: st.list('weaknesses'), studySessions: st.list('studySessions'),
      blockStatus: st.list('blockStatus'), kv: kv, subjectOf: subjectOf, typeOf: typeOf, blocksPlanned: planned };
  }
  var weeklyEnd = null;
  views.weekly = {
    title: 'weekly',
    render: function () {
      var today = St().today(), end = weeklyEnd && weeklyEnd <= today ? weeklyEnd : today;
      var s = BI.weekly.summarize(weeklyData(), BI.weekly.range(end));
      var md = BI.weekly.markdown(s, T);
      function item(k, v, href) { return '<li data-wk="' + k + '"' + ' data-n="' + v + '">' + (href ? '<a href="' + href + '">' : '') + esc(T(k)) + (href ? '</a>' : '') + ': <strong>' + v + '</strong></li>'; }
      var h = '<div class="page-head"><div><h1>' + esc(T('weeklyTitle')) + '</h1><p>' + esc(T('weeklyIntro')) + '</p></div><div class="row">' +
        '<button class="btn-primary" data-act="wk-copy">' + esc(T('copyForClaude')) + '</button><button data-act="wk-md">' + esc(T('downloadMd')) + '</button></div></div>';
      h += '<form class="panel tight row" data-form="wk-range" style="margin-bottom:12px"><label for="wk-end">' + esc(T('weeklyEnding')) + '</label>' +
        '<input id="wk-end" type="date" name="end" value="' + esc(end) + '" max="' + esc(today) + '"><button type="submit">' + esc(T('show')) + '</button>' +
        '<span class="muted small" dir="ltr" data-testid="wk-range">' + esc(s.range.from + ' → ' + s.range.to) + '</span></form>';
      h += '<p class="callout info small">' + esc(T('weeklyNoScore')) + '</p>';
      h += '<div class="grid cols-3" data-testid="weekly">' +
        '<section class="panel"><h2>' + esc(T('wkTime')) + '</h2><ul class="list">' + item('wkMinutes', s.time.minutes, '#/planner') + item('wkDays', s.time.days) + '</ul></section>' +
        '<section class="panel"><h2>' + esc(T('wkTheory')) + '</h2><ul class="list">' + item('wkAnswered', s.theory.answered, '#/bank') + item('wkIndependent', s.theory.independent) +
          item('wkAssisted', s.theory.assisted) + item('wkPassedIndependent', s.theory.passedIndependent) + item('wkReviews', s.theory.reviewsPassed, '#/weaknesses/reviews') + '</ul>' +
          (s.theory.exams.length ? '<ul class="list small">' + s.theory.exams.map(function (e) { return '<li>' + esc(e.label) + ': ' + (e.scorePct == null ? '—' : e.scorePct + '%') +
            (e.independent ? '' : ' · ' + esc(T('wkAssisted'))) + (e.fresh ? '' : ' · ' + esc(T('wkRepeat'))) + (e.selfReported ? ' · ' + esc(T('wkSelfReported')) : '') + '</li>'; }).join('') + '</ul>' : '') + '</section>' +
        '<section class="panel"><h2>' + esc(T('wkPractice')) + '</h2><ul class="list">' + item('wkExecutions', s.practice.executions, '#/testcases') + item('wkBugs', s.practice.bugs, '#/bugs') +
          item('wkLabs', s.practice.labs, '#/labs') + item('wkExternal', s.practice.external, '#/labs/ext') + item('wkSql', s.practice.sqlRuns) + item('wkApi', s.practice.apiLogs) + '</ul></section>' +
        '<section class="panel"><h2>' + esc(T('wkCommunication')) + '</h2><ul class="list">' + item('wkWriting', s.communication.writingAnswered) + item('wkWithFeedback', s.communication.writingWithFeedback, '#/grade/week') +
          item('wkSpeaking', s.communication.speakingDrills, '#/speaking') + '</ul></section>' +
        '<section class="panel"><h2>' + esc(T('wkCoverage')) + '</h2><ul class="list">' + item('wkBlocks', s.coverage.blocksCompleted, '#/curriculum') +
          '<li data-wk="wkPlanned">' + esc(T('wkPlanned')) + ': <strong>' + s.coverage.plannedDone + '/' + s.coverage.plannedThisWeek + '</strong></li></ul></section>' +
        '<section class="panel"><h2>' + esc(T('wkBlockers')) + '</h2><ul class="list">' + item('wkOverdue', s.blockers.overdueReviews, '#/weaknesses/reviews') +
          item('wkHighWeak', s.blockers.highWeaknesses, '#/weaknesses') + item('wkBlockedTests', s.blockers.blockedTests, '#/testcases') + item('wkBlockedBlocks', s.blockers.blockedBlocks, '#/curriculum') +
          item('wkUngraded', s.blockers.ungraded, '#/grade/week') + item('wkReports', s.blockers.openQuestionReports, '#/issues') + '</ul></section></div>';
      h += '<details class="panel" style="margin-top:12px"><summary>' + esc(T('issuesPreview')) + '</summary><textarea id="weekly-md" class="ltr" readonly aria-label="' + esc(T('issuesPreview')) + '" style="width:100%;min-height:240px;margin-top:8px">' + esc(md) + '</textarea></details>';
      return h;
    },
    actions: {
      'wk-copy': function () { var el = document.getElementById('weekly-md'); UI.copyText(el ? el.value : ''); D.toast(T('copied'), 'ok'); },
      'wk-md': function () { var el = document.getElementById('weekly-md'); D.download('sw-trainer-weekly-review-' + St().today() + '.md', el ? el.value : '', 'text/markdown'); }
    },
    forms: {
      'wk-range': function (form) { var f = D.formData(form); weeklyEnd = /^\d{4}-\d{2}-\d{2}$/.test(f.end || '') ? f.end : null; BI.app.render(); }
    }
  };

  views.settings = {
    title: 'settings', onCoach: true,
    render: function () {
      var st = St(), s = st.settings(), cs = BI.coach.status(), storage = BI.app.state.storage, meta = C().meta;
      var h = '<div class="page-head"><div><h1>' + esc(T('settings')) + '</h1></div></div><div class="grid cols-2">';
      h += '<form class="panel" data-form="prefs"><h2>' + esc(T('preferences')) + '</h2><div class="form-grid">' +
        '<div class="field"><label>Language / اللغة</label><select name="lang"><option value="ar"' + (s.lang === 'ar' ? ' selected' : '') + '>العربية</option><option value="en"' + (s.lang === 'en' ? ' selected' : '') + '>English</option></select></div>' +
        '<div class="field"><label>' + esc(T('theme')) + '</label><select name="theme">' + ['auto', 'light', 'dark', 'black'].map(function (x) { return '<option value="' + x + '"' + (s.theme === x ? ' selected' : '') + '>' + esc(T(x)) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>' + esc(T('round')) + '</label><input type="number" name="round" min="1" max="9" value="' + s.round + '"><p class="hint">' + esc(T('roundHint')) + '</p></div>' +
        '<div class="field"><label for="pref-newcards">' + esc(T('newCardsPerDay')) + '</label><input id="pref-newcards" type="number" name="newCardsPerDay" min="1" max="50" value="' + (s.newCardsPerDay || 10) + '"></div>' +
        '<div class="field"><label>' + esc(T('shoplabUrl')) + '</label><input type="text" name="shoplabUrl" class="ltr" value="' + esc(s.shoplabUrl) + '"></div>' +
        '<fieldset class="field full" style="border:0;padding:0"><legend><label>' + esc(T('restDays')) + '</label></legend><div class="row">' + DAYS.map(function (d) { return '<label class="check"><input type="checkbox" name="restDays" data-multi="1" value="' + d[0] + '"' + (s.restDays.indexOf(+d[0]) >= 0 ? ' checked' : '') + '> ' + esc(d[1]) + '</label>'; }).join('') + '</div><div class="hint">' + esc(T('restDayHint')) + '</div></fieldset>' +
        '</div><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>';
      h += '<section class="panel"><h2>' + esc(T('aiStatus')) + '</h2><p>' + (cs.available ? '<span class="badge ok">' + esc(T('on')) + '</span> ' + esc(cs.model || '') : '<span class="badge">' + esc(T('off')) + '</span> ' + esc(/ANTHROPIC_API_KEY not set/.test(cs.reason || '') ? T('aiKeyMissing') : (cs.reason || ''))) + '</p>' +
        '<div class="callout ok" style="margin:8px 0"><strong>' + esc(T('chatGrade')) + ' — ' + esc(T('free')) + ':</strong> ' + esc(T('chatStep1')) + ' ' + esc(T('chatStep2')) + ' ' + esc(T('chatStep3')) + '</div>' +
        '<details><summary class="small">' + esc(T('coachOptional')) + '</summary><ol class="small"><li>' + esc(T('coachStep1a')) + ' <code>sw-trainer/.env</code> ' + esc(T('coachStep1b')) + ' <code>ANTHROPIC_API_KEY=…</code> ' + esc(T('coachStep1c')) + '</li><li>' + esc(T('coachStep2')) + ' <code>BI_AI_MODEL=claude-sonnet-5-5</code>.</li><li>' + esc(T('coachStep3a')) + ' <code>START_SW_TRAINER.bat</code>. ' + esc(T('coachStep3b')) + '</li></ol></details>' +
        '<hr class="divider"><h3>' + esc(T('storage')) + '</h3><p class="small">' + esc(storage.persistent ? T('persistentOk') : T('memoryOnly')) + '</p><p class="small muted" id="quota">…</p>' +
        (st.writeErrors().length ? '<div class="callout bad small">' + st.writeErrors().length + ' write error(s): ' + esc(String(st.writeErrors()[0])) + '</div>' : '') + '</section></div>';
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('export')) + '</h2><div class="stack">' +
        '<a class="btn" href="#/issues" data-testid="settings-issues">' + esc(T('issues')) + ' (' + UI.questionIssues().filter(function (r) { return r.status === 'open'; }).length + ')</a>' +
        '<button class="btn-primary" data-act="backup">' + esc(T('backupJSON')) + '</button>' +
        '<div class="row"><button data-act="x-log">' + esc(T('exportLog')) + '</button><button data-act="x-handoff">' + esc(T('exportHandoff')) + '</button></div>' +
        '<div class="row"><button data-act="x-progress">' + esc(T('exportProgress')) + '</button><button data-act="x-blocks">' + esc(T('exportBlocks')) + '</button><button data-act="x-reviews">' + esc(T('exportReviews')) + '</button><button data-act="x-attempts">' + esc(T('exportAttempts')) + '</button></div>' +
        '<div class="row"><a class="btn" href="#/testcases">' + esc(T('testcases')) + ' CSV</a><a class="btn" href="#/bugs">' + esc(T('bugs')) + ' CSV</a></div></div>' +
        '<p class="small muted">' + esc(T('exportNote')) + '</p></section>';
      h += '<section class="panel"><h2>' + esc(T('import')) + '</h2><div class="stack">' +
        '<div><label class="btn">' + esc(T('importLog')) + '<input type="file" class="sr-only" accept=".md,text/markdown,text/plain" data-change="imp-log"></label><div class="hint small muted">' + esc(T('importSafe')) + '</div></div>' +
        '<div><label class="btn">' + esc(T('restore')) + ' — ' + esc(T('restoreMerge')) + '<input type="file" class="sr-only" accept=".json,application/json,text/plain,application/octet-stream" data-change="imp-backup" data-mode="merge"></label></div>' +
        '<div><label class="btn btn-danger">' + esc(T('restore')) + ' — ' + esc(T('restoreReplace')) + '<input type="file" class="sr-only" accept=".json,application/json,text/plain,application/octet-stream" data-change="imp-backup" data-mode="replace"></label><div class="hint small muted">' + esc(T('backupFirst')) + '</div></div></div></section></div>';
      h += '<div class="grid cols-2" style="margin-top:14px"><section class="panel"><h2>' + esc(T('contentStatus')) + '</h2><dl class="kv">' + Object.keys(meta.counts).map(function (k) { return '<dt>' + esc(BI.i18n.has('cs_' + k) ? T('cs_' + k) : k) + '</dt><dd>' + esc(meta.counts[k]) + '</dd>'; }).join('') +
        '<dt>' + esc(T('cs_data')) + '</dt><dd>' + esc(/^public\b/.test(meta.dataMode || '') ? T('cs_public') : /^personal\b/.test(meta.dataMode || '') ? T('cs_personal') : (meta.dataMode || '')) + '</dd><dt>' + esc(T('cs_planned')) + '</dt><dd>' + esc(T('cs_schedule', { h: meta.schedule.plannedMinutes / 60, n: meta.schedule.sessions, min: meta.schedule.sessionMinutes, w: meta.schedule.weeks })) + '</dd><dt>' + esc(T('cs_log')) + '</dt><dd>' + esc(meta.log) + '</dd><dt>' + esc(T('cs_built')) + '</dt><dd>' + esc(meta.builtAt) + '</dd>' +
        '<dt>' + esc(T('cs_warnings')) + '</dt><dd>' + (meta.warnings.length ? esc(meta.warnings.join('; ')) : esc(T('cs_none'))) + '</dd><dt>' + esc(T('cs_split')) + '</dt><dd class="small">' + esc(UI.splitRuleText(meta.splitRule)) + '</dd></dl></section>' +
        '<section class="panel"><h2>' + esc(T('resetData')) + '</h2><p class="small">' + esc(T('resetBody')) + '</p><form class="row" data-form="reset"><input type="text" name="confirm" placeholder="DELETE" aria-label="' + esc(T('typeDelete')) + '" style="width:140px"><button class="btn-danger" type="submit">' + esc(T('resetData')) + '</button></form></section></div>';
      return h;
    },
    mount: function () {
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) {
        var el = document.getElementById('quota'); if (el) el.textContent = T('storageUsed', { used: (e.usage / 1048576).toFixed(1), quota: (e.quota / 1048576).toFixed(0) });
      }).catch(function () {});
    },
    actions: {
      backup: function () { D.download('sw-trainer-backup-' + St().today() + '.json', JSON.stringify(St().exportBackup()), 'application/json'); St().put('kv', { id: 'lastBackup', at: new Date().toISOString() }); },
      'x-log': function () {
        var st = St(), qmap = {}; st.questions().forEach(function (q) { qmap[q.id] = q; });
        var orig = st.originalLog(), logName = orig.name;
        var app = st.list('attempts').filter(function (a) { return a.source === 'SW Trainer'; }).sort(function (a, b) { return a.timestamp < b.timestamp ? -1 : 1; });
        var wu = st.list('weaknesses').map(function (w) { var nh = (w.history || []).filter(function (h) { return h.source !== logName; }); return nh.length ? Object.assign({}, w, { newHistory: nh }) : null; }).filter(Boolean);
        var cp = st.list('checkpoints').filter(function (c) { return c.type === 'session-end'; }).sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; })[0];
        var base = orig.text || '# Beyond ITI — Interview & Question Log (exported from SW Trainer)\n\nNo original log was imported on this device; only attempts recorded in SW Trainer are listed below.\n';
        D.download('Beyond_ITI_Interview_Log.md', EX.interviewLogMarkdown(base, app, qmap, wu, cp || null, st.today()), 'text/markdown;charset=utf-8');
      },
      'x-handoff': function () {
        var st = St(), s = UI.currentSession(), pos = st.position() || {};
        var lastCp = st.list('checkpoints').filter(function (c) { return c.type === 'session-end'; }).sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; })[0];
        var tcs = st.list('testCases');
        D.download('HANDOFF.md', EX.handoffMarkdown({ sessionLabel: UI.sessionLabel(s), actualWeek: s.actualWeek, blockId: s.segments[0].blockId, nextAction: lastCp ? lastCp.nextAction : pos.nextActionAr },
          { netMinutes: st.netMinutes(), appAttempts: st.list('attempts').filter(function (a) { return a.source === 'SW Trainer'; }).length, openWeaknesses: st.list('weaknesses').filter(function (w) { return w.status !== 'Mastered'; }).length,
            dueReviews: st.dueReviews().length, testCases: tcs.length, executed: tcs.filter(function (t) { return t.status === 'Pass' || t.status === 'Fail'; }).length }, st.today()), 'text/markdown;charset=utf-8');
      },
      'x-progress': function () {
        var st = St(), qmap = {}; st.questions().forEach(function (q) { qmap[q.id] = q; });
        var rows = EX.progressRows(st.list('attempts'), qmap);
        D.download('progress.csv', EX.toCSV(rows, ['Date', 'Track', 'Task_or_Question', 'Score', 'Max_Score', 'Status', 'Weakness', 'Next_Review', 'Evidence'].map(function (k) { return { key: k }; })), 'text/csv;charset=utf-8');
      },
      'x-blocks': function () {
        var bs = St().blockStatus(), mins = {};
        St().list('studySessions').forEach(function (r) { var s = R.sessionById(C(), r.sessionId); if (!s) return; var tot = s.segments.reduce(function (a, g) { return a + g.minutes; }, 0); s.segments.forEach(function (g) { mins[g.blockId] = (mins[g.blockId] || 0) + (r.netMs / 60000) * g.minutes / tot; }); });
        var rows = C().blocks.map(function (b) { var x = bs[b.id] || {}; return { Block_ID: b.id, Week: b.week, Day: b.day, Block: b.blockNo, Track: b.track, Planned_min: b.minutes, Status: x.status || 'Pending', Actual_min: mins[b.id] ? Math.round(mins[b.id]) : '', Score: '', Evidence: (x.evidence || []).map(function (e) { return e.name; }).join('; '), Notes: x.note || '' }; });
        D.download('BLOCK_TRACKER.csv', EX.toCSV(rows, ['Block_ID', 'Week', 'Day', 'Block', 'Track', 'Planned_min', 'Status', 'Actual_min', 'Score', 'Evidence', 'Notes'].map(function (k) { return { key: k }; })), 'text/csv;charset=utf-8');
      },
      'x-reviews': function () { D.download('REVIEW_QUEUE_export.csv', EX.toCSV(St().list('reviews').sort(function (a, b) { return a.due < b.due ? -1 : 1; }), EX.REVIEW_COLUMNS), 'text/csv;charset=utf-8'); },
      'x-attempts': function () { D.download('attempts.csv', EX.toCSV(St().list('attempts').sort(function (a, b) { return a.timestamp < b.timestamp ? -1 : 1; }), EX.ATTEMPT_COLUMNS), 'text/csv;charset=utf-8'); }
    },
    forms: {
      prefs: function (form) {
        var f = D.formData(form);
        var rest = (f.restDays || []).map(Number);
        if (rest.length > 3) return D.toast(T('maxRestDays'), 'bad');
        return St().setSettings({ lang: f.lang, theme: f.theme, round: clamp(f.round, 1, 9, 1), newCardsPerDay: clamp(f.newCardsPerDay, 1, 50, 10), shoplabUrl: /^https?:\/\//.test(f.shoplabUrl) ? f.shoplabUrl : 'http://127.0.0.1:8765', restDays: rest })
          .then(function () { BI.app.applyPrefs(); BI.app.rerenderShell(); D.toast(T('saved'), 'ok'); });
      },
      reset: function (form) {
        if (form.elements.confirm.value !== 'DELETE') return D.toast(T('typeDelete'), 'bad');
        D.download('sw-trainer-backup-before-reset-' + St().today() + '.json', JSON.stringify(St().exportBackup()), 'application/json');
        return new Promise(function (res) { setTimeout(res, 800); }).then(function () {
          try { indexedDB.deleteDatabase('swt-audio'); } catch (e) { /* recordings live in their own database */ }
          var req = indexedDB.deleteDatabase(BI.db.DB_NAME);
          req.onsuccess = req.onerror = req.onblocked = function () { try { localStorage.removeItem('bi.timer.v1'); } catch (e) { /* ignore */ } location.hash = '#/dashboard'; location.reload(); };
        });
      }
    },
    changes: {
      'imp-log': function (el) {
        var f = el.files[0]; if (!f) return;
        if (f.size > 5 * 1024 * 1024) return D.toast(T('invalidFile'), 'bad');
        return D.readText(f).then(function (txt) { return St().importInterviewLog(txt, f.name); }).then(function (res) {
          var r = res.report;
          D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('importReport')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><dl class="kv">' +
            ['attempts', 'weaknesses', 'reviews', 'questions', 'testCases'].map(function (k) { return '<dt>' + k + '</dt><dd>+' + (r.added[k] || 0) + ' added · ' + (r.updated[k] || 0) + ' updated · ' + (r.skipped[k] || 0) + ' already present</dd>'; }).join('') + '</dl>' +
            (res.checkpoint ? '<div class="callout info" style="margin-top:10px"><p class="small"><strong>' + esc(T('latestCheckpointFile')) + ':</strong> <span dir="auto">' + esc(res.checkpoint.source) + '</span> — ' + esc(res.checkpoint.sessionId || '') + ' ' + esc(res.checkpoint.blockId || '') + '</p>' +
              '<p class="small" dir="auto">' + esc(res.checkpoint.nextActionAr || '') + '</p><button class="btn-primary" data-act="adopt-cp">' + esc(T('useCheckpoint')) + '</button> <span class="small muted">' + esc(T('positionUnchanged')) + '</span></div>' : '') +
            (res.warnings.length ? '<div class="callout warn small">' + esc(res.warnings.join('; ')) + '</div>' : ''));
          lastImport = res;
          BI.app.render();
        }).catch(function (e) { D.toast(e.message === 'logNotRecognised' ? T('invalidFile') : e.message, 'bad'); });
      },
      'imp-backup': function (el) {
        var f = el.files[0], mode = el.dataset.mode; if (!f) return;
        return D.readText(f).then(function (txt) {
          var obj; try { obj = JSON.parse(txt); } catch (e) { throw new Error(T('invalidFile')); }
          var errs = EX.validateBackup(obj); if (errs.length) throw new Error(T('invalidFile') + ' (' + errs.slice(0, 3).join(', ') + ')');
          var onlySources = !!BI.ownsources && BI.ownsources.only(obj.data); if (onlySources) mode = 'merge';   // it is only ever added
          var go = mode === 'replace' ? D.confirm(T('restoreReplace'), '<p>' + esc(T('resetBody')) + '</p>', T('restoreReplace'), true) : Promise.resolve(true);
          return go.then(function (ok) {
            if (!ok) return;
            if (mode === 'replace') D.download('sw-trainer-backup-before-restore-' + St().today() + '.json', JSON.stringify(St().exportBackup()), 'application/json');
            // the message comes after the redraw, which would wipe it
            return St().restoreBackup(obj, mode).then(function (rep) {
              BI.app.rerenderShell();
              D.toast(onlySources ? T('sourcesAdded') : T('restoreDone', { a: rep.added, r: rep.replaced, k: rep.kept }), 'ok');
            });
          });
        }).catch(function (e) { D.toast(e.message, 'bad'); });
      }
    }
  };
})(typeof self !== 'undefined' ? self : this);
