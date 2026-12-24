/* My plan: the CTFL v4 + ITI admission plan (js/core/plan.js) as a daily page — today's blocks with links and
   ticks, the CTFL chapters, the exams and the booking rule, the schedule and the rules (and, for a learner with a pack of their
   own study sources, a table of those sources).
   Progress lives on this device only (IndexedDB "kv": plan:settings, plan:ch, plan:milestones, plan:day:<date>).
   A new learner is asked «When will you start?» first (the start card, here and on Today); until a day is chosen no dates
   are shown. Who is asked: js/core/plan.js startState. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var views = BI.views = BI.views || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom;
  var P = function () { return BI.plan; };
  var St = function () { return BI.store; };
  var MONTHS = {
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };
  /** The study targets of the plan: 5 days x 300 minutes + the 60-minute review; the day off is the last day of the plan's week. */
  function targets() { return { dailyMinutes: 300, weeklyMinutes: 1560, restDays: [P().restWeekday(pset().start)] }; }

  // ---------------------------------------------------------------- saved state
  function kv(id) { return St().get('kv', id) || {}; }
  function pset() { return P().settings(kv('plan:settings')); }
  function chapters() { return kv('plan:ch').ch || {}; }
  function milestones() { return kv('plan:milestones').done || {}; }
  function dayDone(date) { return kv('plan:day:' + date).done || {}; }
  function examDone() { return milestones().exam || ''; }
  function planOpts() { return { settings: pset(), chapters: chapters(), examDone: examDone() }; }
  function saveKv(id, patch) { return St().put('kv', Object.assign({}, kv(id), patch, { id: id })); }
  function startState() { return P().startState(St().get('kv', 'plan:settings'), St().get('kv', 'plan:origin')); }
  /** The plan's start day, or '' while the learner has not chosen one. */
  function startDay() { return startState() === 'ask' ? '' : pset().start; }

  // ---------------------------------------------------------------- formatting
  function lang() { return BI.i18n.lang() === 'en' ? 'en' : 'ar'; }
  function dm(iso) { var p = iso.split('-'); return { d: +p[2], m: MONTHS[lang()][+p[1] - 1], y: p[0] }; }
  function fmtDate(iso) { var x = dm(iso); return x.d + ' ' + x.m; }
  function fmtRange(a, b) {
    var x = dm(a), y = dm(b);
    return x.m === y.m ? x.d + '–' + y.d + ' ' + y.m : x.d + ' ' + x.m + ' – ' + y.d + ' ' + y.m;
  }
  function chName(n) { var c = P().CHAPTERS[n - 1]; return c ? c.en : ''; }
  function link(href, label, ext) {
    return '<a class="btn btn-sm" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener" dir="auto"' : '') + '>' + esc(label) + (ext ? ' ↗' : '') + '</a>';
  }
  /** The learner's own study sources (js/core/ownsources.js). The published app has none: no table, and the days link to the plan's public courses. */
  function mine() { return St().ownSources(); }
  function word(x) { return x[lang() === 'ar' ? 1 : 0]; }
  /** Links to study from in one part of a day (its slot): the learner's own sources, else the plan's public courses. */
  function srcLinks(slot) {
    return (mine() || { plan: P().LINKS }).plan.filter(function (s) { return s.url && s.slots.indexOf(slot) >= 0; }).map(function (s) { return link(s.url, word(s.name), true); }).join('');
  }
  function bankBtn(label, subject, chapter) {
    return '<button class="btn-sm" data-act="plan-bank" data-subject="' + esc(subject) + '"' + (chapter ? ' data-ch="' + chapter + '"' : '') + '>' + esc(label) + '</button>';
  }
  function settingsMatch(cfg) {
    var t = targets();
    return cfg.dailyMinutes === t.dailyMinutes && cfg.weeklyMinutes === t.weeklyMinutes && String(cfg.restDays || []) === String(t.restDays);
  }
  /** Names of weekdays (0 = Sunday … 6 = Saturday) for a sentence. */
  function dayNames(list) { return (list || []).map(function (d) { return T('plan_d' + d); }).join(lang() === 'ar' ? '، ' : ', ') || T('planNoRest'); }
  /**
   * The day off in the study settings (the spaced reviews skip it) moves with the plan's day off when the start day changes.
   * A learner who set other days off keeps them.
   */
  function moveRestDay(was, start) {
    var off = St().settings().restDays || [], a = P().restWeekday(was), b = P().restWeekday(start);
    return a !== b && off.length === 1 && off[0] === a ? St().setSettings({ restDays: [b] }) : Promise.resolve();
  }

  // ---------------------------------------------------------------- the start day
  var changing = false;   // «Change it» was pressed on the confirm line: the card is open until a day is chosen
  function dayName(date) { return T('plan_d' + P().dow(date)); }
  /** «When will you start?»: one tap for today or the coming Saturday, or any other day; the chosen day is day 1 of the plan. kept = the start this device already follows. */
  function startCard(kept) {
    var today = St().today(), opts = P().startOptions(today), range = P().startRange(today);
    return '<section class="panel start-card" data-testid="start-card" aria-labelledby="start-title"><h2 id="start-title">' + esc(T('startTitle')) + '</h2>' +
      '<p>' + esc(T('startBody')) + '</p>' +
      '<div class="start-options">' + opts.map(function (o, i) {
        return '<button type="button" class="btn-lg' + (i ? '' : ' btn-primary') + '" data-act="start-pick" data-date="' + o.date + '" data-when="' + o.when + '"><strong>' + esc(T('start_' + o.when)) + '</strong>' +
          '<span>' + esc((o.when === 'saturday' ? '' : dayName(o.date) + ' ') + fmtDate(o.date)) + '</span></button>';
      }).join('') + '</div>' +
      '<p class="small muted" data-testid="start-week">' + esc(T('startWeek')) + '</p>' +
      '<form class="start-other" data-form="start-date"><label for="start-day">' + esc(T('startOther')) + '</label><div class="row">' +
      '<input id="start-day" type="date" name="start" min="' + range.min + '" max="' + range.max + '" value="' + (kept || opts[0].date) + '" required aria-describedby="start-hint">' +
      '<button type="submit">' + esc(T('startGo')) + '</button></div></form>' +
      '<p class="small muted" id="start-hint">' + esc(T('startHint')) + '</p>' +
      '<p class="small">' + (kept ? '<button type="button" class="btn-sm" data-act="start-pick" data-date="' + kept + '" data-keep="1">' + esc(T('startKeep', { day: dayName(kept), date: fmtDate(kept) })) + '</button>'
        : '<a href="#/settings" data-testid="start-backup">' + esc(T('startBackup')) + '</a>') + '</p></section>';
  }
  /** Above a plan that was followed here before the app asked: one line that confirms the start day it already has. */
  function startConfirm() {
    if (startState() !== 'confirm') return '';
    var s = pset().start;
    if (changing) return startCard(s);
    return '<div class="callout info start-confirm" data-testid="start-confirm" data-start="' + s + '"><span>' + esc(T('startConfirm', { day: dayName(s), date: fmtDate(s) })) + '</span>' +
      '<span class="row"><button class="btn-sm btn-primary" data-act="start-pick" data-date="' + s + '" data-keep="1">' + esc(T('startYes')) + '</button>' +
      '<button class="btn-sm" data-act="start-change">' + esc(T('startChange')) + '</button></span></div>';
  }
  /**
   * Save the start day and show the plan it gives. keep = confirming the plan this device already follows.
   * firstRun marks the first answer of a new learner: until something is ticked, a restored backup may replace it.
   */
  function chooseStart(date, keep) {
    if (!keep && !P().startOk(date, St().today())) return D.toast(T('startErr'), 'bad');
    var was = pset().start;
    return saveKv('plan:settings', { start: date, firstRun: startState() === 'ask' }).then(function () { return moveRestDay(was, date); }).then(function () {
      changing = false;
      St().log('plan', keep ? 'Plan start confirmed: ' + date : 'Plan start chosen: ' + date);
      D.toast(T(date < St().today() ? 'startSavedPast' : 'startSaved', { day: dayName(date), date: fmtDate(date) }), 'ok');
      BI.app.render();
      // the card is gone: put the keyboard and the screen reader on the plan that replaced it
      var h = document.querySelector('[data-testid=plan-today] h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' }); }
    });
  }

  // ---------------------------------------------------------------- today
  function blockBody(b, plan, date) {
    var h = '', ch = chapters();
    if (b.id === 'ctfl') {
      if (plan.behind.length) h += '<div class="callout warn small" data-testid="plan-behind">' + esc(T('plan_behind', { list: plan.behind.join('، ') })) +
        ' <button class="btn-sm" data-act="plan-shift">' + esc(T('plan_shift')) + '</button></div>';
      if (plan.tasks.length) h += '<ul class="list" data-testid="plan-tasks">' + plan.tasks.map(function (t) { return '<li data-task="' + t + '">' + taskLine(t) + '</li>'; }).join('') + '</ul>';
      var n = b.chapter;
      if (n && plan.phase === 'ctfl') {
        var steps = (ch[n] || {}).steps || {};
        h += '<p class="small"><strong>' + esc(T('plan_steps')) + ':</strong></p><ul class="list" data-testid="plan-steps" data-ch="' + n + '">' + P().STEPS.map(function (s) {
          return '<li><label class="check"><input type="checkbox" data-change="plan-step" data-ch="' + n + '" data-step="' + s + '"' + (steps[s] ? ' checked' : '') + '> ' + esc(T('plan_st_' + s)) + '</label></li>';
        }).join('') + '</ul>';
        if (n === 4) h += '<p class="small muted">' + esc(T('plan_ch4')) + '</p>';
        h += '<div class="row">' + srcLinks('ctfl') + bankBtn(T('plan_l_practice', { n: n }), 'ctfl', n) + '</div>';
      } else h += '<div class="row">' + link('#/exams', T('plan_l_exams')) + srcLinks('exams') + link('#/weaknesses/reviews', T('plan_l_reviews')) + '</div>';
    } else if (b.id === 'prog') {
      h += '<p class="small">' + esc(T(b.lang === 'cpp' ? 'plan_prog_cpp' : 'plan_prog_java')) + '</p><div class="row">' +
        (b.lang === 'cpp' ? srcLinks('cpp') + bankBtn(T('plan_l_bank'), 'cpp')
          : srcLinks('java') + bankBtn(T('plan_l_bank'), 'java')) + '</div>';
    } else if (b.id === 'lang') {
      h += '<p class="small">' + esc(T(b.topic === 'iq' ? 'plan_lang_iq' : 'plan_lang_english')) + '</p><div class="row">' +
        bankBtn(T('plan_l_bank'), b.topic === 'iq' ? 'aptitude' : 'english') + link('#/exams', T('plan_l_exams')) + '</div>';
    } else if (b.id === 'review') {
      h += '<ul class="list"><li><a href="#/flashcards">' + esc(T('plan_rv_cards')) + '</a></li><li><a href="#/weaknesses/reviews">' + esc(T('plan_rv_missed')) +
        '</a></li><li><a href="#/speaking">' + esc(T('plan_rv_explain')) + '</a></li></ul>';
    } else if (b.id === 'courses') {
      h += '<p class="small">' + esc(T('plan_cr_note')) + '</p><div class="row">' + srcLinks('courses') +
        link('#/testcases', T('testcases')) + link('#/bugs', T('bugs')) + '</div>';
    } else if (b.id === 'dsa') {
      h += '<p class="small">' + esc(T('plan_dsa_note')) + '</p><div class="row">' + srcLinks('dsa') + bankBtn(T('plan_l_bank'), 'dsa') + '</div>';
    } else if (b.id === 'cps') {
      h += '<p class="small">' + esc(T('plan_cps_note')) + '</p>' + (b.sql ? '<p class="small" data-testid="plan-sql">' + esc(T('plan_cps_sql')) + '</p>' : '') +
        '<div class="row">' + bankBtn(T('plan_l_ps'), 'ps') + bankBtn(T('plan_l_c'), 'cpp') + (b.sql ? bankBtn(T('plan_l_sql'), 'sql') + srcLinks('sql') : '') + '</div>';
    } else if (b.id === 'interview') {
      h += '<p class="small">' + esc(T('plan_iv_note')) + '</p><div class="row">' + srcLinks('interview') +
        bankBtn(T('plan_l_hr'), 'capstone') + link('#/speaking', T('plan_l_speaking')) + '</div>';
    }
    return h;
  }
  function blockTitle(b) {
    if (b.id === 'ctfl') return b.chapter && BI.plan ? T('plan_b_ctfl', { n: b.chapter, name: chName(b.chapter) }) : T('plan_b_ctflNoCh');
    if (b.id === 'prog') return T('plan_b_prog_' + b.lang);
    if (b.id === 'lang') return T('plan_b_lang_' + b.topic);
    if (b.id === 'cps') return T(b.sql ? 'plan_b_cpsSql' : 'plan_b_cps');
    return T('plan_b_' + b.id);
  }
  function taskLine(t) {
    if (t === 'examWindow') {
      var g = P().bookingGate(St().list('exams'));
      return esc(T(g.passed ? 'plan_t_book' : 'plan_t_notYet')) + ' ' + link('#/exams', T('plan_l_exams'));
    }
    var done = taskDone(t);
    return (done ? '✓ ' : '') + esc(T('plan_t_' + t)) + (/^(diag|mock2|official)/.test(t) ? ' ' + link('#/exams', T('plan_l_exams')) : '');
  }
  /** Tasks the saved records can confirm: the mocks from the start day on (before a day is chosen, every mock) and the official sample exams. */
  function taskDone(t) {
    var ex = St().list('exams'), mocks = P().appMocks(ex, startDay()), gate = P().bookingGate(ex);
    var rec = function (set) { return gate.sets.filter(function (x) { return x.set === set && x.recorded; }).length > 0; };
    if (t === 'diag') return mocks.length >= 1;
    if (t === 'mock2') return mocks.length >= 2;
    if (t === 'officialA') return rec('A');
    if (t === 'officialB') return rec('B');
    if (t === 'officialCD') return rec('C') && rec('D');
    return false;
  }
  /** «N days to the CTFL exam window · N days to ITI» (and to the start, before it), from the plan settings and the recorded exam. */
  function countdownLine(today) {
    var c = P().countdowns(today, pset(), examDone()), parts = [];
    if (c.startDays > 0) parts.push(T('plan_cd_start', { n: c.startDays, date: fmtDate(c.start) }));
    parts.push(c.examDone ? T('plan_cd_ctflDone', { date: fmtDate(c.examDone) }) : c.ctflDays > 0 ? T('plan_cd_ctfl', { n: c.ctflDays, date: fmtDate(c.ctflWindow) }) : T('plan_cd_ctflOpen'));
    if (c.iti) parts.push(c.itiDays > 0 ? T('plan_cd_iti', { n: c.itiDays, date: fmtDate(c.iti) }) : T('plan_cd_itiNow'));
    return '<p class="plan-countdown" data-testid="plan-countdown" data-ctfl="' + (c.ctflDays == null ? '' : c.ctflDays) + '" data-iti="' + (c.itiDays == null ? '' : c.itiDays) + '">' + parts.map(esc).join(' · ') + '</p>';
  }
  function todayPanel(date, opts) {
    if (startState() === 'ask') return startCard();
    var plan = P().dayPlan(date, planOpts()), done = dayDone(date);
    var h = startConfirm() + '<section class="panel" data-testid="plan-today" data-kind="' + plan.kind + '" data-phase="' + plan.phase + '"' + (opts && opts.compact ? ' data-compact="1"' : '') + '>';
    var isToday = date === St().today();
    h += '<div class="panel-head"><h2>' + esc(opts && opts.compact ? T('todayPlan') : (isToday ? T('planToday') : T('planDay'))) + ' · ' + esc(T('plan_d' + plan.dow)) + ' ' + esc(fmtDate(date)) + '</h2>' +
      (opts && opts.compact ? '<a class="btn btn-sm btn-primary" href="#/plan">' + esc(T('todayPlanOpen')) + '</a>'
        : '<div class="row" data-testid="plan-daynav"><a class="btn btn-sm" href="#/plan/day/' + P().addDays(date, -1) + '">' + esc(T('planPrevDay')) + '</a>' +
          (isToday ? '' : '<a class="btn btn-sm" href="#/plan">' + esc(T('planToday')) + '</a>') +
          '<a class="btn btn-sm" href="#/plan/day/' + P().addDays(date, 1) + '">' + esc(T('planNextDay')) + '</a></div>') + '</div>';
    if (plan.kind === 'before') return h + '<p>' + esc(T('planBefore', { day: T('plan_d' + P().dow(plan.start)), date: fmtDate(plan.start) })) + '</p></section>';
    if (plan.kind === 'rest') return h + '<p>' + esc(T('planRestDay', { day: T('plan_d' + plan.dow) })) + '</p></section>';
    if (plan.phase === 'itiMonth') h += '<p class="callout info small">' + esc(T('plan_itiMonthNote')) + '</p>';
    var total = plan.blocks.reduce(function (t, b) { return t + b.minutes; }, 0);
    h += '<ol class="plan-blocks">' + plan.blocks.map(function (b) {
      var id = 'pb-' + b.id;
      return '<li class="seg-block" data-block="' + b.id + '" data-done="' + (done[b.id] ? 'yes' : 'no') + '"><div class="row between"><label class="check" for="' + id + '"><input id="' + id + '" type="checkbox" data-change="plan-block" data-date="' + esc(date) + '" data-block="' + b.id + '"' + (done[b.id] ? ' checked' : '') + '> <strong>' + esc(blockTitle(b)) + '</strong></label>' +
        '<span class="badge">' + esc(T('planMinutes', { n: b.minutes })) + '</span></div>' + (opts && opts.compact ? '' : blockBody(b, plan, date)) + '</li>';
    }).join('') + '</ol>';
    var studied = Math.round(BI.app && BI.app.todayNetMs ? BI.app.todayNetMs() / 60000 : 0);
    h += '<p class="small muted" data-testid="plan-total" data-planned="' + total + '">' + esc(T('planTotal', { p: total, s: studied })) + '</p>';
    if (opts && opts.compact) h += countdownLine(St().today());
    return h + '</section>';
  }

  // ---------------------------------------------------------------- chapters, exams, schedule, sources, rules
  function chaptersPanel() {
    var ch = chapters(), pr = P().chapterPractice(St().questions(), St().list('attempts'));
    var h = '<section class="panel" data-testid="plan-chapters"><h2>' + esc(T('plan_chapters')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('chapter')) + '</th><th>' + esc(T('status')) +
      '</th><th>' + esc(T('plan_quizzes')) + '</th><th>' + esc(T('plan_practiceCol')) + '</th><th></th></tr></thead><tbody>';
    P().CHAPTERS.forEach(function (c) {
      var x = ch[c.n] || {}, st = x.status || 'todo', p = pr[c.n];
      h += '<tr data-ch="' + c.n + '" data-status="' + st + '"><td>' + esc(T('plan_chLabel', { n: c.n })) + ' <span dir="ltr">' + esc(c.en) + '</span></td>' +
        '<td><select data-change="plan-ch-status" data-ch="' + c.n + '" aria-label="' + esc(T('status')) + ' ' + c.n + '">' + P().STATUSES.map(function (s) { return '<option value="' + s + '"' + (s === st ? ' selected' : '') + '>' + esc(T('plan_status_' + s)) + '</option>'; }).join('') + '</select></td>' +
        '<td><div class="row"><input type="text" maxlength="12" style="width:84px" placeholder="Quiz A" aria-label="Quiz A ' + c.n + '" data-change="plan-ch-quiz" data-ch="' + c.n + '" data-q="quizA" value="' + esc(x.quizA || '') + '" dir="ltr">' +
        '<input type="text" maxlength="12" style="width:84px" placeholder="Quiz B" aria-label="Quiz B ' + c.n + '" data-change="plan-ch-quiz" data-ch="' + c.n + '" data-q="quizB" value="' + esc(x.quizB || '') + '" dir="ltr"></div></td>' +
        '<td data-testid="plan-ch-practice" data-right="' + p.right + '" data-answered="' + p.answered + '">' + esc(T('plan_practiceCell', { r: p.right, a: p.answered, t: p.total })) + '</td>' +
        '<td>' + bankBtn(T('plan_l_practiceShort'), 'ctfl', c.n) + '</td></tr>';
    });
    return h + '</tbody></table></div><p class="small muted">' + esc(T('plan_quizNote')) + '</p></section>';
  }
  function mockScore(e) {
    var qs = e.questionIds || [], right = qs.filter(function (id) { var q = St().question(id); return q && ((e.answers || {})[id] || {}).option === q.correct; }).length;
    return right + '/' + qs.length;
  }
  function examsPanel() {
    var ex = St().list('exams'), mocks = P().appMocks(ex, startDay()), g = P().bookingGate(ex);
    var rows = [0, 1].map(function (i) {
      var e = mocks[i];
      return '<tr data-row="mock' + (i + 1) + '"><td>' + esc(T('plan_exam_mock', { n: i + 1 })) + '</td><td>' + (e ? esc(fmtDate(e.finishedAt.slice(0, 10))) : '—') + '</td><td dir="ltr">' + (e ? esc(mockScore(e)) : '—') + '</td><td class="small muted">' + esc(T('plan_mockOnly')) + '</td></tr>';
    }).concat(g.sets.map(function (x) {
      return '<tr data-row="official' + x.set + '" data-counts="' + (x.counts ? 'yes' : 'no') + '"><td>' + esc(T('plan_exam_off', { set: x.set })) + '</td><td>' + (x.recorded ? esc(fmtDate(x.date)) : '—') + '</td><td dir="ltr">' + (x.recorded ? x.score + '/40' : '—') + '</td><td>' +
        (x.recorded ? (x.counts ? '<span class="badge ok">✓</span>' : '<span class="badge warn">✗</span> <span class="small">' + esc(T(x.why)) + '</span>') : '') + '</td></tr>';
    }));
    return '<section class="panel" data-testid="plan-exams"><h2>' + esc(T('plan_exams')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('plan_examName')) + '</th><th>' + esc(T('plan_examDay')) +
      '</th><th>' + esc(T('plan_examScore')) + '</th><th>' + esc(T('plan_examCounts')) + '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' +
      '<p data-testid="plan-booking" data-passed="' + (g.passed ? 'yes' : 'no') + '" data-counted="' + g.counted + '"><strong>' + esc(T('plan_booking', { n: g.counted, need: g.need })) + '</strong> — ' +
      esc(T(g.passed ? 'plan_bookYes' : 'plan_bookNo')) + '</p><div class="row">' + link('#/exams', T('plan_recordOfficial')) + srcLinks('exams') + '</div></section>';
  }
  function timelinePanel(today) {
    var s = pset(), ms = milestones(), b = P().bridgeWeek(s.start, ms.exam), w = P().weekIndex(s.start, today);
    var wr = function (n) { var r = P().weekRange(s.start, n); return fmtRange(r.from, r.studyTo); };
    var itiFrom = P().weekRange(s.start, b + 1).from, itiTo = s.itiDate ? P().addDays(s.itiDate, -1) : '';
    var noItiWeeks = itiTo && itiTo < itiFrom;   // the ITI date comes before the weeks that prepare for it
    var label = {
      diag: T('plan_ms_diag', { day: dayName(s.start), date: fmtDate(s.start) }), w1: T('plan_ms_w1', { r: wr(1) }), w2: T('plan_ms_w2', { r: wr(2) }), w3: T('plan_ms_w3', { r: wr(3) }),
      w4: T('plan_ms_w4', { r: wr(4) }), w5: T('plan_ms_w5', { r: wr(5) }), exam: T('plan_ms_exam', { r: fmtRange(P().weekRange(s.start, 6).from, P().weekRange(s.start, 7).studyTo) }),
      bridge: T('plan_ms_bridge', { r: wr(b) }), iti: T('plan_ms_iti', { r: itiTo ? fmtRange(itiFrom, itiTo) : fmtDate(itiFrom) }),
      itiMay: s.itiDate ? T('plan_ms_itiMay', { m: dm(s.itiDate).m }) : T('plan_ms_itiOpen')
    };
    var cur = { diag: w <= 1, w1: w === 1, w2: w === 2, w3: w === 3, w4: w === 4, w5: w === 5, exam: w >= 6 && w < b, bridge: w === b, iti: w > b && (!s.itiDate || today < s.itiDate), itiMay: !!s.itiDate && today >= s.itiDate };
    return '<section class="panel" data-testid="plan-timeline"><h2>' + esc(T('plan_timeline')) + '</h2><ul class="list">' + P().MILESTONES.filter(function (m) { return m.id !== 'iti' || !noItiWeeks; }).map(function (m) {
      var d = ms[m.id];
      return '<li data-ms="' + m.id + '" data-done="' + (d ? 'yes' : 'no') + '"' + (cur[m.id] && !d ? ' style="background:var(--accent-soft)"' : '') + '><label class="check"><input type="checkbox" data-change="plan-ms" data-id="' + m.id + '"' + (d ? ' checked' : '') + '> ' + esc(label[m.id]) + '</label>' +
        (d ? ' <span class="small muted">' + esc(T('plan_msDone', { date: fmtDate(d) })) + '</span>' : '') +
        (m.id === 'exam' && d ? ' <label class="small">' + esc(T('plan_msExamDate')) + ' <input type="date" value="' + esc(d) + '" max="' + esc(today) + '" data-change="plan-ms-date" data-id="exam" style="width:auto"></label>' : '') + '</li>';
    }).join('') + '</ul><p class="small muted">' + esc(T('plan_msNote')) + '</p></section>';
  }
  /** The sources table, for a learner who has a pack; '' in the published app. */
  function sourcesPanel() {
    var o = mine(); if (!o || !o.plan.length || !o.topics.length) return '';
    return '<div style="margin-top:14px"><section class="panel" data-testid="plan-sources"><h2>' + esc(T('plan_sources')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('plan_topic')) + '</th><th>' + esc(T('source')) + '</th><th>' + esc(T('notes')) + '</th></tr></thead><tbody>' +
      o.topics.map(function (tp) {
        return '<tr data-topic="' + esc(tp.id) + '"><td>' + esc(word(tp.name)) + '</td><td>' + o.plan.filter(function (s) { return s.topic === tp.id; }).map(function (s) {
          return s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" data-src="' + esc(s.id) + '">' + esc(word(s.name)) + ' ↗</a>' : '<span data-src="' + esc(s.id) + '">' + esc(word(s.name)) + '</span>';
        }).join('<br>') + '</td><td class="small">' + esc(word(tp.note)) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (o.footer ? '<p class="small muted">' + esc(word(o.footer)) + '</p>' : '') + '</section></div>';
  }
  function rulesPanel() {
    return '<section class="panel" data-testid="plan-rules"><h2>' + esc(T('plan_rules')) + '</h2><p><strong>' + esc(T('plan_rule_main')) + '</strong></p><ul>' +
      ['sample', 'first', 'real', 'price', 'late', 'itiDate', 'mahara'].map(function (k) { return '<li>' + esc(T('plan_rule_' + k)) + '</li>'; }).join('') + '</ul></section>';
  }
  function settingsPanel() {
    var s = pset();
    return '<form class="panel" data-form="plan-settings" data-testid="plan-settings"><h2>' + esc(T('plan_settings')) + '</h2><div class="form-grid">' +
      '<div class="field"><label for="plan-start">' + esc(T('plan_start')) + '</label><input id="plan-start" type="date" name="start" value="' + esc(s.start) + '" required></div>' +
      '<div class="field"><label for="plan-iti">' + esc(T('plan_itiDate')) + '</label><input id="plan-iti" type="date" name="itiDate" value="' + esc(s.itiDate) + '" aria-describedby="plan-iti-hint"><div class="hint" id="plan-iti-hint">' + esc(T('plan_itiHint')) + '</div></div></div>' +
      '<label class="check"><input type="checkbox" name="fallback"' + (s.fallback ? ' checked' : '') + '> ' + esc(T('plan_fallback')) + '</label>' +
      '<p class="small muted">' + esc(T('plan_settingsNote')) + '</p><button type="submit">' + esc(T('save')) + '</button></form>';
  }

  views.plan = {
    title: 'myPlan',
    render: function (params) {
      if (startState() === 'ask') return this.ask();
      var st = St(), today = st.today(), s = pset(), day = params && params[0] === 'day' && P().isIso(params[1]) ? params[1] : today, w = P().weekIndex(s.start, today), phase = P().phaseOf(today, s, examDone()), cfg = st.settings();
      var r = w ? P().weekRange(s.start, w) : null;
      var h = '<div class="page-head"><div><h1>' + esc(T('planTitle')) + '</h1><p data-testid="plan-head" data-week="' + w + '" data-phase="' + phase + '">' +
        (w ? esc(T('planSub', { w: w, from: fmtDate(r.from), to: fmtDate(r.to), phase: T('plan_ph_' + phase) })) : esc(T('plan_ph_before'))) + '</p>' + countdownLine(today) + '</div></div>';
      if (!settingsMatch(cfg)) h += '<div class="callout warn" data-testid="plan-apply" style="margin-bottom:12px"><strong>' + esc(T('planApplyTitle')) + '</strong><br>' +
        esc(T('planApplyBody', { off: dayNames(targets().restDays), d: cfg.dailyMinutes, w: cfg.weeklyMinutes, r: dayNames(cfg.restDays) })) + ' <button class="btn-sm btn-primary" data-act="plan-apply-settings">' + esc(T('planApply')) + '</button></div>';
      h += todayPanel(day);
      h += '<div style="margin-top:14px">' + chaptersPanel() + '</div>';
      h += '<div class="grid cols-2" style="margin-top:14px">' + examsPanel() + timelinePanel(today) + '</div>';
      h += sourcesPanel();
      h += '<div class="grid cols-2" style="margin-top:14px">' + rulesPanel() + settingsPanel() + '</div>';
      return h;
    },
    /** Before a start day is chosen: the question, then the parts of the plan that have no dates. */
    ask: function () {
      return '<div class="page-head"><div><h1>' + esc(T('planTitle')) + '</h1><p data-testid="plan-head" data-week="0" data-phase="ask">' + esc(T('planAsk')) + '</p></div></div>' + startCard() +
        '<div style="margin-top:14px">' + chaptersPanel() + '</div><div class="grid cols-2" style="margin-top:14px">' + examsPanel() + rulesPanel() + '</div>' + sourcesPanel();
    },
    actions: {
      'plan-apply-settings': function () { return St().setSettings(targets()).then(function () { St().log('plan', 'Study targets set to the CTFL + ITI plan (300 min a day, one day off)'); D.toast(T('saved'), 'ok'); BI.app.render(); }); },
      'plan-shift': function () {
        var s = pset();
        return saveKv('plan:settings', { start: P().addDays(s.start, 7), firstRun: false }).then(function () { St().log('plan', 'Plan moved one week later'); BI.app.render(); });
      }
    },
    changes: {
      'plan-block': function (el) {
        var date = el.dataset.date, cur = dayDone(date), next = Object.assign({}, cur);
        if (el.checked) next[el.dataset.block] = true; else delete next[el.dataset.block];
        return St().put('kv', { id: 'plan:day:' + date, date: date, done: next }).then(function () { BI.app.render(); });
      },
      'plan-step': function (el) {
        var ch = Object.assign({}, chapters()), n = el.dataset.ch, x = Object.assign({ status: 'todo' }, ch[n]), steps = Object.assign({}, x.steps);
        steps[el.dataset.step] = el.checked;
        x.steps = steps;
        if (el.checked && x.status === 'todo') x.status = 'doing';
        ch[n] = x;
        return saveKv('plan:ch', { ch: ch }).then(function () { BI.app.render(); });
      },
      'plan-ch-status': function (el) {
        var ch = Object.assign({}, chapters()), n = el.dataset.ch, v = P().STATUSES.indexOf(el.value) >= 0 ? el.value : 'todo';
        ch[n] = Object.assign({}, ch[n], { status: v, updated: St().today() });
        return saveKv('plan:ch', { ch: ch }).then(function () { St().log('plan', 'CTFL chapter ' + n + ': ' + v); BI.app.render(); });
      },
      'plan-ch-quiz': function (el) {
        var ch = Object.assign({}, chapters()), n = el.dataset.ch, k = el.dataset.q === 'quizB' ? 'quizB' : 'quizA';
        ch[n] = Object.assign({}, ch[n]); ch[n][k] = String(el.value || '').trim().slice(0, 12);
        return saveKv('plan:ch', { ch: ch }).then(function () { D.toast(T('saved'), 'ok'); });
      },
      'plan-ms': function (el) {
        var done = Object.assign({}, milestones());
        if (el.checked) done[el.dataset.id] = St().today(); else delete done[el.dataset.id];
        return saveKv('plan:milestones', { done: done }).then(function () { BI.app.render(); });
      },
      'plan-ms-date': function (el) {
        var v = el.value, today = St().today();
        if (!P().isIso(v) || v > today) return D.toast(T('offErrDate'), 'bad');
        var done = Object.assign({}, milestones()); done[el.dataset.id] = v;
        return saveKv('plan:milestones', { done: done }).then(function () { BI.app.render(); });
      }
    },
    forms: {
      'plan-settings': function (form) {
        var f = D.formData(form), was = pset().start;
        if (!P().isIso(f.start) || (f.start !== was && (f.start < '2020-01-01' || f.start > '2100-12-31'))) return D.toast(T('required'), 'bad');
        if (f.itiDate && (!P().isIso(f.itiDate) || f.itiDate <= f.start)) return D.toast(T('plan_itiErr'), 'bad');
        // an ITI date left as the plan suggested it stays a suggestion, so it follows a new start day; an emptied one means «no ITI date»
        var iti = f.itiDate === P().defaultIti(was) ? undefined : f.itiDate, s = P().settings({ start: f.start, itiDate: iti, fallback: f.fallback === true });
        return saveKv('plan:settings', { start: s.start, itiDate: iti, fallback: s.fallback, firstRun: false }).then(function () { return moveRestDay(was, s.start); }).then(function () { St().log('plan', 'Plan settings: start ' + s.start + ', ITI ' + (s.itiDate || '—') + (s.fallback ? ', 4-hour days' : '')); D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    }
  };

  // Shared: open the question bank on a subject (and a CTFL chapter). Used here and on Today.
  BI.comp = BI.comp || { actions: {}, forms: {}, changes: {}, inputs: {} };
  BI.comp.actions['plan-bank'] = function (el) {
    var f = { id: 'ui:bankFilter', subject: el.dataset.subject || '' };
    if (el.dataset.ch) f.chapter = el.dataset.ch;
    return St().put('kv', f).then(function () { location.hash = '#/bank'; });
  };
  BI.comp.actions['start-pick'] = function (el) { return chooseStart(el.dataset.date, el.dataset.keep === '1'); };
  BI.comp.actions['start-change'] = function () {
    changing = true; BI.app.render();
    var b = document.querySelector('[data-testid=start-card] [data-act=start-pick]'); if (b) b.focus();
  };
  BI.comp.forms['start-date'] = function (form) { return chooseStart(D.formData(form).start, false); };
  BI.planUI = { todayPanel: todayPanel, startDay: startDay, fmtDate: fmtDate };
})(typeof self !== 'undefined' ? self : this);
