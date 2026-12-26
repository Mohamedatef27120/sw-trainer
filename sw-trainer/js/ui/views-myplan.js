/* My plan: the CTFL v4 + ITI admission plan (js/core/plan.js) as a daily page — today's blocks with links and
   ticks, the CTFL chapters, the exams and the booking rule, the schedule and the rules (and, for a learner with a pack of their
   own study sources, a table of those sources).
   Progress lives on this device only (IndexedDB "kv": plan:settings, plan:ch, plan:milestones, plan:day:<date>).
   A new learner is asked «When will you start?» first (the start card, here and on Today); until a day is chosen no dates
   are shown. Who is asked: js/core/plan.js startState. The card also opens the form of a plan of one's own (the hours, the
   subjects, the days; js/core/ownplan.js), which says at once when that plan would be over.
   The lines that encourage: js/core/cheer.js. The drawings: js/ui/art.js. */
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
  var OWN = function () { return BI.ownplan; };
  function targets() { return P().targets(pset()); }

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
  /** The first day of studying by a plan here. It stays when the plan is moved or arranged again, so the mock exams taken since then still count. */
  function firstEver(from) { var k = kv('plan:settings').since; return [P().isIso(k) ? k : pset().start, from].sort()[0]; }
  function mocksFrom() { return startState() === 'ask' ? '' : firstEver(pset().start); }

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
  function srcLinks(slot, but) {
    return (mine() || { plan: P().LINKS }).plan.filter(function (s) { return s.url && s.id !== but && s.slots.indexOf(slot) >= 0; }).map(function (s) { return link(s.url, word(s.name), true); }).join('');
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

  /** «3 أيام», «أسبوعين», «ساعة ونص»: a number with its word, as each language says it. */
  function count(kind, n) {
    if (kind === 'hour' && n < 1) return T('cnt_half');
    var whole = Math.floor(n), half = n > whole, ar = lang() === 'ar';
    if (!ar && half) return T('cnt_hourMany', { n: n });
    var few = ar && whole % 100 >= 3 && whole % 100 <= 10;
    return T('cnt_' + kind + (whole === 1 ? '1' : whole === 2 ? '2' : few ? 'Few' : 'Many'), { n: whole }) + (half ? T('cnt_andHalf') : '');
  }
  /** Minutes in words, by the half hour. */
  function hoursOf(minutes) { return count('hour', Math.max(1, Math.floor(minutes / 30)) / 2); }
  function topicName(t) { return T('topic_' + t); }
  /** Its name before the colon: «Hands-on: test cases and bug reports» is «Hands-on» where there is little room. */
  function topicShort(t) { return topicName(t).split(':')[0]; }
  function fmtLong(iso) { return dayName(iso) + ' ' + fmtDate(iso) + ' ' + iso.slice(0, 4); }

  // ---------------------------------------------------------------- the start day
  var changing = false;   // «Change it» was pressed on the confirm line: the card is open until a day is chosen
  var returning = false;  // from a plan of one's own back to the ready one: the card asks for its first day
  function dayName(date) { return T('plan_d' + P().dow(date)); }
  /** «When will you start?»: one tap for today, tomorrow or the coming Saturday, or any other day; the chosen day is day 1 of the plan. kept = the start this device already follows. */
  function startCard(kept) {
    if (building) return builder();
    var today = St().today(), opts = P().startOptions(today), range = P().startRange(today);
    return '<section class="panel start-card" data-testid="start-card" aria-labelledby="start-title">' + BI.art.scene('start', 'art-side') + '<h2 id="start-title">' + esc(T('startTitle')) + '</h2>' +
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
      (returning ? '<p><button type="button" data-act="plan-build-close">' + esc(T('pbBack')) + '</button></p></section>' : '<div class="start-own">' + BI.art.scene('build') + '<div><p>' + esc(T('pbTeaser')) + '</p><button type="button" class="btn-lg" data-act="plan-build">' + esc(T('pbTitle')) + '</button></div></div>' +
      '<p class="small">' + (kept ? '<button type="button" class="btn-sm" data-act="start-pick" data-date="' + kept + '" data-keep="1">' + esc(T('startKeep', { day: dayName(kept), date: fmtDate(kept) })) + '</button>'
        : '<a href="#/settings" data-testid="start-backup">' + esc(T('startBackup')) + '</a>') + '</p></section>');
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
   * Save the start day of the ready plan and show it. keep = confirming the plan this device already follows.
   * firstRun marks the first answer of a new learner: until something is ticked, a restored backup may replace it.
   */
  function chooseStart(date, keep) {
    if (!keep && !P().startOk(date, St().today())) return D.toast(T('startErr'), 'bad');
    var was = pset(), back = !!was.own && !keep, next = { start: date, since: back ? firstEver(date) : '', firstRun: startState() === 'ask' };
    if (back) next.own = null;
    return saveKv('plan:settings', next).then(function () { return back ? St().setSettings(targets()) : moveRestDay(was.start, date); }).then(function () {
      changing = false; returning = false; building = false; draft = null;
      St().log('plan', keep ? 'Plan start confirmed: ' + date : 'Plan start chosen: ' + date);
      D.toast(T(date < St().today() ? 'startSavedPast' : 'startSaved', { day: dayName(date), date: fmtDate(date) }), 'ok');
      BI.app.render();
      toToday();
    });
  }

  // ---------------------------------------------------------------- a plan of one's own
  var building = false;   // its form is open
  var draft = null;       // what was changed in it and not saved yet: the page may be drawn again (another language, another theme, a tick)
  /** What the save button says: the day it all begins. */
  function saveLabel(start) {
    var today = St().today();
    return start === today ? T('pbSaveToday') : start === P().addDays(today, 1) ? T('pbSaveTomorrow') : P().isIso(start) && start > today ? T('pbSaveOn', { day: dayName(start), date: fmtDate(start) }) : T('pbSave');
  }
  /** «When will you start?» in the form: today, tomorrow, or another day with a date. */
  function whenField(start, range) {
    var today = St().today(), days = [['today', today], ['tomorrow', P().addDays(today, 1)]], other = days.every(function (d) { return d[1] !== start; });
    return '<fieldset class="field"><legend>' + esc(T('startTitle')) + '</legend><div class="chips when">' + days.map(function (d) {
      return '<label class="chip"><input type="radio" name="when" value="' + d[1] + '" data-change="own"' + (d[1] === start ? ' checked' : '') + '><span><strong>' + esc(T('start_' + d[0])) + '</strong> <small>' + esc(dayName(d[1]) + ' ' + fmtDate(d[1])) + '</small></span></label>';
    }).join('') + '<label class="chip"><input type="radio" name="when" value="other" data-change="own"' + (other ? ' checked' : '') + '><span><strong>' + esc(T('pbOther')) + '</strong></span></label></div>' +
      '<div class="own-date"' + (other ? '' : ' hidden') + '><label for="own-start">' + esc(T('pbStart')) + '</label><input id="own-start" type="date" name="start" value="' + esc(start) + '" min="' + range.min + '" max="' + range.max + '" data-change="own"></div></fieldset>';
  }
  /** The form as a record: { start, minutes, days, review, topics, hours: every subject's hours, auto }. auto = the days still follow the first day. */
  function formOf(own, start, auto) {
    var hours = {}; OWN().TOPICS.forEach(function (t) { hours[t] = own.hours[t] || OWN().HOURS[t]; });
    return { start: start, minutes: own.minutes, days: own.days, review: own.review, topics: Object.keys(own.hours), hours: hours, auto: auto };
  }
  function readForm(form) {
    var f = D.formData(form), hours = {};
    OWN().TOPICS.forEach(function (t) { hours[t] = f['h_' + t]; });
    return { start: f.when === 'other' ? f.start : f.when, minutes: +f.minutes, days: f.days.map(Number), review: f.review === '' ? null : +f.review, topics: f.topics, hours: hours, auto: form.dataset.auto === '1' };
  }
  /** The plan a filled form makes, or null while it does not make one. What was ticked before its first day is counted. */
  function ownOf(f) {
    var hours = {}; f.topics.forEach(function (t) { hours[t] = f.hours[t]; });
    return OWN().clean({ minutes: f.minutes, days: f.days, review: f.review, hours: hours, done: studiedBefore(f.start) });
  }
  function studiedBefore(date) { return startState() === 'ask' || !P().isIso(date) || date < pset().start ? {} : P().ticked(St().list('kv'), pset(), examDone(), date); }
  /** The form opens on the plan as it is, from today when that plan already runs: the hours ticked so far stay counted. */
  function builder() {
    var today = St().today(), range = P().startRange(today), s = pset(), start = startState() === 'ask' || s.start < today ? today : s.start;
    var f = draft || formOf(s.own || OWN().suggestion(start), start, !s.own), mins = [];
    for (var m = OWN().MIN_DAY; m <= OWN().MAX_DAY; m += OWN().STEP) if (m <= 240 || m % 60 === 0 || m === f.minutes) mins.push(m);
    var week = [6, 0, 1, 2, 3, 4, 5], option = function (v, label, on, off) { return '<option value="' + v + '"' + (on ? ' selected' : '') + (off ? ' disabled' : '') + '>' + esc(label) + '</option>'; };
    return '<section class="panel plan-builder" data-testid="plan-builder" aria-labelledby="own-title">' + BI.art.scene('build', 'art-side') + '<h2 id="own-title" tabindex="-1">' + esc(T(s.own ? 'pbEdit' : 'pbTitle')) + '</h2>' +
      '<p>' + esc(T('pbIntro')) + '</p><form data-form="plan-own" data-auto="' + (f.auto ? '1' : '') + '" novalidate>' +
      whenField(f.start, range) +
      '<div class="field"><label for="own-minutes">' + esc(T('pbHours')) + '</label><select id="own-minutes" name="minutes" data-change="own">' + mins.map(function (m) { return option(m, hoursOf(m), m === f.minutes); }).join('') + '</select></div>' +
      '<fieldset class="field"><legend>' + esc(T('pbTopics')) + '</legend><p class="hint">' + esc(T('pbTopicsHint')) + '</p><div class="topic-grid">' + OWN().TOPICS.map(function (t) {
        return '<div class="topic-row"><label class="topic"><input type="checkbox" name="topics" data-multi="1" value="' + t + '" data-change="own"' + (f.topics.indexOf(t) >= 0 ? ' checked' : '') + '>' + BI.art.icon(t) + '<span>' + esc(topicName(t)) + '</span></label>' +
          '<span class="topic-hours"><input type="number" inputmode="numeric" name="h_' + t + '" min="1" max="' + OWN().MAX_HOURS + '" value="' + esc(f.hours[t]) + '" aria-label="' + esc(T('pbHoursOf', { t: topicShort(t) })) + '" data-input="own"><span class="small muted">' + esc(T('cnt_hourWord')) + '</span></span></div>';
      }).join('') + '</div></fieldset>' +
      '<fieldset class="field"><legend>' + esc(T('pbDays')) + '</legend><div class="chips">' + week.map(function (d) {
        return '<label class="chip"><input type="checkbox" name="days" data-multi="1" value="' + d + '" data-change="own"' + (f.days.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + esc(T('plan_d' + d)) + '</span></label>';
      }).join('') + '</div><p class="hint">' + esc(T('pbDaysHint')) + '</p></fieldset>' +
      '<div class="field"><label for="own-review">' + esc(T('pbReview')) + '</label><select id="own-review" name="review" data-change="own">' + option('', T('pbNoReview'), f.review === null) + week.map(function (d) { return option(d, T('plan_d' + d), f.review === d, f.days.indexOf(d) >= 0); }).join('') + '</select></div>' +
      '<div class="plan-sum" data-testid="plan-sum" aria-live="polite">' + ownSummary(f) + '</div>' +
      '<div class="row"><button type="submit" class="btn-primary btn-lg">' + esc(saveLabel(f.start)) + '</button><button type="button" data-act="plan-build-close">' + esc(T('pbBack')) + '</button>' +
      (s.own ? '<button type="button" data-act="plan-ready">' + esc(T('pbReady')) + '</button>' : '') + '</div></form></section>';
  }
  /** «If you keep to it you finish in …», the subjects with the day each one ends, and the first week. */
  function ownSummary(f) {
    var own = ownOf(f);
    if (!own || !P().isIso(f.start)) return '<p class="muted">' + esc(T('pbNothing')) + '</p>';
    var p = OWN().plan(own, f.start, examDone()), t = OWN().targets(own), first = p.start, topics = Object.keys(own.hours), done = own.done || {};
    if (topics.every(function (x) { return p.finish[x] && p.finish[x] < first; })) return '<p class="muted">' + esc(T('pbAllDone')) + '</p>';
    var before = topics.reduce(function (n, x) { return n + Math.min(done[x] || 0, own.hours[x] * 60); }, 0), iti = own.hours.iti ? P().settings({ start: first, own: own, itiDate: kv('plan:settings').itiDate }).itiDate : '';
    var h = finishBox(p, true) + '<p>' + weekLine(own, t) + '</p>';
    if (before) h += '<p class="small" data-testid="plan-counted">' + esc(T('pbCounted', { h: hoursOf(before) })) + '</p>';
    if (own.days.indexOf(P().dow(first)) < 0) h += '<p class="callout info small" data-testid="plan-first">' + esc(T('pbFirst', { day: dayName(first) })) + '</p>';
    if (iti && p.finish.iti > iti) h += '<p class="callout warn small" data-testid="plan-iti-late">' + esc(T('pbItiLate', { date: fmtDate(iti) })) + '</p>';
    if (p.end && p.weeks > 40) h += '<p class="callout warn small">' + esc(T('pbLong')) + '</p>';
    h += '<ul class="finish-list">' + finishRows(own, p) + '</ul><details open><summary>' + esc(T('pbFirstWeek')) + '</summary><ul class="week-list">';
    return h + [0, 1, 2, 3, 4, 5, 6].map(function (k) {
      var d = P().addDays(first, k), x = p.days[d] || { kind: 'rest', blocks: [] };
      return '<li data-kind="' + x.kind + '"><strong>' + esc(dayName(d)) + '</strong><span>' + (x.blocks.length ? dayParts(x) : esc(T('pbRest'))) + '</span></li>';
    }).join('') + '</ul></details>';
  }
  /** The answer to «when will I finish?»: the weeks (and the months, when they are many) and the date. */
  function finishBox(p, asks) {
    var months = Math.round((P().daysBetween(p.start, p.end || p.start) + 1) / 30.4), long = p.weeks > 8 ? ' <span class="part">' + esc(T('pbMonths', { m: count('month', months) })) + '</span>' : '';
    return '<div class="finish" data-testid="plan-finish" data-end="' + p.end + '" data-weeks="' + p.weeks + '">' + BI.art.icon('end') + '<p>' + (!p.end ? esc(T('pbNever'))
      : asks ? esc(T('pbFinish')) + ' <strong class="part">' + esc(count('week', p.weeks)) + '</strong>' + long + '<br>' + esc(T('pbFinishDay', { date: fmtLong(p.end) }))
        : esc(T('planEndDay')) + '<br><strong>' + esc(fmtLong(p.end)) + '</strong>') + '</p></div>';
  }
  function weekLine(own, t) {
    return esc(T(own.review === null ? 'pbWeek' : 'pbWeekReview', { d: count('day', own.days.length), h: hoursOf(t.weeklyMinutes), r: T('plan_d' + own.review) })) + ' ' +
      esc(t.restDays.length ? T('pbOff', { n: count('day', t.restDays.length), d: dayNames(t.restDays) }) : T('pbNoOff'));
  }
  /** The parts of a day in one line, each subject once. */
  function dayParts(x) {
    var names = [], sum = {};
    x.blocks.forEach(function (b) { var n = b.id === 'review' ? T('pbReviewShort') : topicShort(P().topicOf(b)); if (!sum[n]) names.push(n); sum[n] = (sum[n] || 0) + b.minutes; });
    return names.map(function (n) { return '<span class="part"><bdi>' + esc(n) + '</bdi> <span class="muted">' + esc(T('planMinutes', { n: sum[n] })) + '</span></span>'; }).join(' · ');
  }
  /** One row a subject, in the order they end: its hours, that day and, once the plan runs, how much of it is ticked (got: minutes by subject). */
  function finishRows(own, p, got) {
    var list = Object.keys(own.hours).sort(function (a, b) { return (p.finish[a] || '9') < (p.finish[b] || '9') ? -1 : 1; }), quiet = !got || own.hours.ctfl;      // with CTFL the schedule below has the lines between its stages
    var rows = list.map(function (t, i) {
      var h = own.hours[t], n = got ? Math.min(h, Math.round((got[t] || 0) / 6) / 10) : 0, end = p.finish[t];
      return '<li data-topic="' + t + '">' + BI.art.icon(t) + '<div><strong>' + esc(topicName(t)) + '</strong><span class="small muted">' + esc(got ? T('planGot', { n: n, m: h }) : count('hour', h)) +
        (end ? ' · ' + esc(end < p.start ? T('plan_status_done') : T('pbEnds', { date: fmtDate(end) + (end.slice(0, 4) !== p.start.slice(0, 4) ? ' ' + end.slice(0, 4) : '') })) : '') + '</span>' + (got ? D.bar(100 * n / h) : '') + '</div></li>' +
        (quiet || i === list.length - 1 ? '' : '<li class="between" data-testid="between">' + BI.art.scene('face') + '<span>' + esc(T('cheer_t_own' + i % BI.cheer.COUNT.own)) + '</span></li>');
    });
    if (p.examFrom && p.examFrom <= p.examTo) rows.push('<li data-topic="exam">' + BI.art.icon('exam') + '<div><strong>' + esc(T('pbExam')) + '</strong><span class="small muted">' + esc(T('pbExamDays', { r: fmtRange(p.examFrom, p.examTo) })) + '</span></div></li>');
    return rows.join('');
  }
  /** The learner's own plan in one panel: the day it ends, every subject, and the way to change it. */
  function ownPanel(today) {
    var s = pset(), p = P().ownPlan(s, examDone());
    return '<section class="panel" data-testid="plan-own"><div class="panel-head"><h2>' + esc(T('planMine')) + '</h2></div>' + finishBox(p) + '<p class="small">' + weekLine(s.own, targets()) + '</p>' +
      '<ul class="finish-list">' + finishRows(s.own, p, P().ticked(St().list('kv'), s, examDone())) + '</ul>' + (s.start < today ? '<p class="small muted">' + esc(T('planLate')) + ' ' + againBtn() + '</p>' : '') + '</section>';
  }
  function againBtn() { return '<button class="btn-sm" data-act="plan-again">' + esc(T('planAgain')) + '</button>'; }
  /** Save the learner's own plan and give the study settings its hours and days off. first = a new learner's first answer (see chooseStart). */
  function saveOwn(start, own, first) {
    return saveKv('plan:settings', { start: start, own: own, fallback: false, since: first ? '' : firstEver(start), firstRun: first }).then(function () { return St().setSettings(targets()); }).then(function () {
      building = false; changing = false; draft = null;
      St().log('plan', 'Own plan saved: from ' + pset().start + ', ' + own.minutes + ' min a day, days ' + own.days.join(',') + ', ' + Object.keys(own.hours).join(', '));
      var p = P().ownPlan(pset(), examDone());
      D.toast(p.end ? T('pbSaved', { date: fmtLong(p.end) }) : T('saved'), 'ok');
      BI.app.render(); toToday();
    });
  }
  /** The form is gone: put the keyboard, the screen reader and the eye on the plan that replaced it. */
  function toToday() {
    var h = document.querySelector('[data-testid=plan-today] h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); root.scrollTo(0, 0); }
  }

  // ---------------------------------------------------------------- the road, and a line that encourages
  /** The stages of the plan, in order: { id, label, icon, from, to, begins, done }. begins = its first day; from '' = finished before this plan was arranged. */
  function stages() {
    var s = pset(), ms = milestones(), p = P().ownPlan(s, examDone()), out = [], add = function (id, label, icon, from, to) { out.push({ id: id, label: label, icon: icon, from: from, to: to, begins: from, done: !!ms[id] }); };
    if (!p) {
      var b = P().bridgeWeek(s.start, examDone()), wk = function (n) { return P().weekRange(s.start, n); }, iti = wk(b + 1).from;
      [1, 2, 3, 4, 5].forEach(function (n) { if (n < b) add('w' + n, T('jr_week', { n: n }), '', wk(n).from, wk(n).to); });
      if (b > 6) add('exam', T('jr_exam'), 'exam', wk(6).from, wk(b - 1).to);
      add('bridge', T('jr_courses'), 'practice', wk(b).from, wk(b).to);
      if (!s.itiDate || s.itiDate > iti) add('iti', T('jr_iti'), 'iti', iti, s.itiDate ? P().addDays(s.itiDate, -1) : '9999');
      if (s.itiDate) add('itiMay', T('jr_itiMonth'), 'end', s.itiDate, '9999');
      return out;
    }
    var first = Object.keys(p.steps)[0] || 6, last = function () { return out.length ? out[out.length - 1] : { from: p.start, to: P().addDays(p.start, -1) }; };
    if (s.own.hours.ctfl) [1, 2, 3, 4, 5].forEach(function (n) { var r = p.steps[n]; if (r || n < first) add('w' + n, T('jr_step', { n: n }), '', r ? r.from : '', r ? r.to : ''); });
    if (p.examFrom && p.examFrom <= p.examTo) add('exam', T('jr_exam'), 'exam', p.examFrom, p.examTo);
    // then every other subject that goes on after them, in the order they end
    var after = p.examTo || (s.own.hours.ctfl && p.finish.ctfl) || '';
    Object.keys(p.finish).filter(function (t) { return t !== 'ctfl' && p.finish[t] >= p.start && p.finish[t] > after; }).sort(function (a, b) { return p.finish[a] < p.finish[b] ? -1 : 1; }).forEach(function (t) {
      var x = last(), same = x.to === p.finish[t];
      add('t-' + t, topicShort(t), t, same ? x.from : x.to ? P().addDays(x.to, 1) : p.start, p.finish[t]);
    });
    for (var i = 1; i < out.length; i++) if (out[i - 1].to && out[i].from > out[i - 1].to) out[i].from = P().addDays(out[i - 1].to, 1);   // the days off between two stages belong to the next one
    return out;
  }
  /** The road: every stage is a stop, the ladybug stands on the one of today, and the line under it says what comes next. */
  function journey(today) {
    var list = stages(), at = -1, next = null;
    if (!list.length) return '';
    list.forEach(function (x, i) { if (x.from && today >= x.from && today <= x.to) at = i; });
    if (at < 0) at = list.filter(function (x) { return x.to < today; }).length - (list.some(function (x) { return x.from > today; }) ? 0.5 : 0);     // before the start, or after the end
    list.forEach(function (x, i) { if (!next && i > at && x.begins > today) next = x; });
    return '<section class="road" data-testid="plan-road" aria-label="' + esc(T('jr_title')) + '"><ol class="journey">' + list.map(function (x, i) {
      var st = i === at ? 'now' : x.done ? 'done' : i < at ? 'past' : 'next';
      return '<li data-stage="' + x.id + '" data-state="' + st + '"' + (st === 'now' ? ' aria-current="step"' : '') + '><span class="stop">' + (st === 'now' ? BI.art.scene('face') : st === 'done' ? '✓' : x.icon ? BI.art.icon(x.icon) : x.id.slice(1)) + '</span>' +
        '<span class="jr-label">' + esc(x.label) + '</span><span class="jr-date">' + esc(x.begins ? fmtDate(x.begins) : '') + '</span></li>';
    }).join('') + '</ol>' + (next ? '<p class="small muted" data-testid="plan-next">' + esc(T('jr_next', { s: next.label, n: count('day', P().daysBetween(today, next.begins)) })) + '</p>' : '') + '</section>';
  }
  /** Minutes of the learner's own plan that are not ticked yet, for some subjects or for all; none for CTFL once its real exam is recorded. */
  function untickedMinutes(topics) {
    var s = pset(), got = P().ticked(St().list('kv'), s, examDone());
    return (topics || Object.keys(s.own.hours)).reduce(function (n, t) { return n + (!s.own.hours[t] || (t === 'ctfl' && examDone()) ? 0 : Math.max(0, s.own.hours[t] * 60 - (got[t] || 0))); }, 0);
  }
  /** The ticks agree that these subjects are (nearly) done: a fifth may be missing, since nobody ticks everything. */
  function nearlyDone(topics, today) {
    var own = pset().own, all = (topics || Object.keys(own.hours)).reduce(function (n, t) { return n + (own.hours[t] || 0) * 60; }, 0);
    return untickedMinutes(topics) - (today || 0) <= all / 5;
  }
  /** The ladybug and what it says about a day (js/core/cheer.js). */
  function cheerRow(plan, date, done) {
    var s = pset(), exam = examDone(), parts = plan.blocks.length, ticks = plan.blocks.filter(function (b) { return done[b.id]; }).length, p = P().ownPlan(s, exam);
    var last = St().list('kv').filter(function (r) { return /^plan:day:/.test(r.id) && r.date < date && Object.keys(r.done || {}).length; }).map(function (r) { return r.date; }).sort().pop();
    // the last day of a subject (CTFL has the lines of its own stages)
    var ends = p && plan.kind === 'study' ? plan.blocks.filter(function (b) { var t = P().topicOf(b); return t !== 'ctfl' && p.finish[t] === date && nearlyDone([t], b.minutes); }).map(P().topicOf)[0] : '';
    var open = !!p && !nearlyDone(plan.kind === 'done' ? null : ['ctfl', 'iti']);
    var c = BI.cheer.line(plan, { no: Math.max(0, P().daysBetween(s.start, date)), again: !!(s.own && s.own.done), parts: parts, ticked: ticks, stage: P().stageStart(date, planOpts()), away: last ? P().daysBetween(last, date) : 0, ends: ends, open: open, examDone: exam });
    var art = plan.kind === 'before' ? 'start' : plan.kind === 'done' ? (open ? 'start' : 'done') : parts && ticks >= parts ? 'done' : plan.kind !== 'study' ? plan.kind : plan.phase === 'exam' ? 'exam' : 'study';
    return BI.ui.cheer(art, c.key, c.topic ? { t: topicShort(c.topic) } : c.vars, 'plan-cheer');
  }

  // ---------------------------------------------------------------- today
  function blockBody(b, plan, date) {
    var h = '', ch = chapters();
    if (b.id === 'ctfl') {
      if (plan.behind.length) h += '<div class="callout warn small" data-testid="plan-behind">' + esc(T('plan_behind', { list: plan.behind.join('، ') })) +
        ' ' + (!pset().own ? '<button class="btn-sm" data-act="plan-shift">' + esc(T('plan_shift')) + '</button>' : pset().start < St().today() ? againBtn() : '') + '</div>';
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
    } else if (b.id === 'prog' || b.id === 'java' || b.id === 'cpp') {
      var cpp = b.lang === 'cpp' || b.id === 'cpp';
      h += '<p class="small">' + esc(T(cpp ? 'plan_prog_cpp' : 'plan_prog_java')) + '</p><div class="row">' +
        (cpp ? srcLinks('cpp') + bankBtn(T('plan_l_bank'), 'cpp')
          : srcLinks('java') + bankBtn(T('plan_l_bank'), 'java')) + '</div>';
    } else if (b.id === 'lang' || b.id === 'english' || b.id === 'iq') {
      var iq = b.topic === 'iq' || b.id === 'iq';
      h += '<p class="small">' + esc(T(iq ? 'plan_lang_iq' : 'plan_lang_english')) + '</p><div class="row">' +
        bankBtn(T('plan_l_bank'), iq ? 'aptitude' : 'english') + link('#/exams', T('plan_l_exams')) + '</div>';
    } else if (b.id === 'sql' || b.id === 'api' || b.id === 'auto') {
      h += '<p class="small">' + esc(T('own_' + b.id)) + '</p><div class="row">' + bankBtn(T('plan_l_bank'), b.id === 'auto' ? 'automation' : b.id) + link('#/library/subject/' + (b.id === 'auto' ? 'automation' : b.id), T('own_lessons')) + (b.id === 'auto' ? link('#/labs/ext', T('extPractice')) : link('#/labs/' + b.id, T(b.id === 'sql' ? 'sqlNotebook' : 'apiLog'))) + srcLinks(b.id) + '</div>';
    } else if (b.id === 'practice') {
      h += '<p class="small">' + esc(T('own_practice')) + '</p><div class="row">' + link('#/labs/ext', T('extPractice')) + link('#/testcases', T('testcases')) + link('#/bugs', T('bugs')) +
        srcLinks('courses', 'itiValues') + '</div>';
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
    if (OWN().TOPICS.indexOf(b.id) >= 0) return topicName(b.id);
    if (b.id === 'review' && b.minutes < 60) return T('plan_b_reviewShort');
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
    var ex = St().list('exams'), mocks = P().appMocks(ex, mocksFrom()), gate = P().bookingGate(ex);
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
    var c = P().countdowns(today, pset(), examDone()), parts = [], left = function (key, n, date) { parts.push({ n: n, text: T(key, { n: count('day', n), date: fmtDate(date) }) }); };
    if (c.startDays > 0) left('plan_cd_start', c.startDays, c.start);
    if (c.examDone) parts.push({ n: 0, text: T('plan_cd_ctflDone', { date: fmtDate(c.examDone) }) });
    else if (c.ctflWindow) { if (c.ctflDays > 0) left('plan_cd_ctfl', c.ctflDays, c.ctflWindow); else parts.push({ n: 0, text: T('plan_cd_ctflOpen') }); }
    if (c.iti) { if (c.itiDays > 0) left('plan_cd_iti', c.itiDays, c.iti); else parts.push({ n: 0, text: T('plan_cd_itiNow') }); }
    if (c.endDays > 0 && c.endDays + 1 !== c.ctflDays) left('plan_cd_end', c.endDays, c.end);
    parts.sort(function (x, y) { return x.n - y.n; });
    return '<p class="plan-countdown" data-testid="plan-countdown" data-ctfl="' + (c.ctflDays == null ? '' : c.ctflDays) + '" data-iti="' + (c.itiDays == null ? '' : c.itiDays) + '">' + parts.map(function (x) { return esc(x.text); }).join(' · ') + '</p>';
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
    if (isToday) h += cheerRow(plan, date, done);
    if (plan.kind === 'before') return h + '<p>' + esc(T('planBefore', { day: T('plan_d' + P().dow(plan.start)), date: fmtDate(plan.start) })) + '</p>' +
      (isToday && !Object.keys(done).length ? '<button class="btn-primary" data-act="start-now">' + esc(T('startNow')) + '</button>' : '') + '</section>';
    if (plan.kind === 'rest') return h + '<p>' + esc(T('planRestDay', { day: T('plan_d' + plan.dow) })) + '</p></section>';
    if (plan.kind === 'done' && !nearlyDone()) return h + '<p>' + esc(T('planDoneLeft', { h: hoursOf(untickedMinutes()) })) + '</p><div class="row">' + againBtn() + '<button class="btn-sm" data-act="plan-build">' + esc(T('pbEdit')) + '</button></div></section>';
    if (plan.kind === 'done') return h + '<p>' + esc(T('planDone')) + '</p><button class="btn-primary" data-act="plan-build">' + esc(T('pbTitle')) + '</button></section>';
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
    var ex = St().list('exams'), mocks = P().appMocks(ex, mocksFrom()), g = P().bookingGate(ex);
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
    var s = pset(), ms = milestones(), label = {}, cur = {}, mine = P().ownPlan(s, ms.exam || '');
    var ord = function (n) { return T((mine ? 'plan_step' : 'plan_week') + n); };
    var day1 = mine ? mocksFrom() : s.start;
    label.diag = T('plan_ms_diag', { day: dayName(day1), date: fmtDate(day1) });
    if (mine) {
      if (!s.own.hours.ctfl) return '';
      [1, 2, 3, 4, 5].forEach(function (n) {
        var r = mine.steps[n];
        label['w' + n] = T('plan_ms_w' + n, { p: ord(n), r: r ? fmtRange(r.from, r.to) : T('plan_status_done') }); cur['w' + n] = !!r && today >= r.from && today <= r.to;
      });
      label.exam = T('plan_ms_examOwn', { r: ms.exam ? fmtDate(ms.exam) : mine.examFrom ? fmtRange(mine.examFrom, mine.examTo) : '—' }); cur.exam = P().phaseOf(today, s, ms.exam) === 'exam';
      if (s.own.hours.iti && s.itiDate) { label.itiMay = T('plan_ms_itiMay', { m: dm(s.itiDate).m }); cur.itiMay = today >= s.itiDate; }
      cur.diag = today === s.start;
    } else {
      var b = P().bridgeWeek(s.start, ms.exam), w = P().weekIndex(s.start, today), wr = function (n) { var r = P().weekRange(s.start, n); return fmtRange(r.from, r.studyTo); };
      var itiFrom = P().weekRange(s.start, b + 1).from, itiTo = s.itiDate ? P().addDays(s.itiDate, -1) : '';
      [1, 2, 3, 4, 5].forEach(function (n) { label['w' + n] = T('plan_ms_w' + n, { p: ord(n), r: wr(n) }); cur['w' + n] = w === n; });
      label.exam = T('plan_ms_exam', { r: fmtRange(P().weekRange(s.start, 6).from, P().weekRange(s.start, 7).studyTo) });
      label.bridge = T('plan_ms_bridge', { r: wr(b) });
      if (!itiTo || itiTo >= itiFrom) label.iti = T('plan_ms_iti', { r: itiTo ? fmtRange(itiFrom, itiTo) : fmtDate(itiFrom) });   // not when the ITI date comes before the weeks that prepare for it
      label.itiMay = s.itiDate ? T('plan_ms_itiMay', { m: dm(s.itiDate).m }) : T('plan_ms_itiOpen');
      cur.diag = w <= 1; cur.exam = w >= 6 && w < b; cur.bridge = w === b; cur.iti = w > b && (!s.itiDate || today < s.itiDate); cur.itiMay = !!s.itiDate && today >= s.itiDate;
    }
    var shown = P().MILESTONES.filter(function (m) { return label[m.id]; });
    return '<section class="panel" data-testid="plan-timeline"><h2>' + esc(T('plan_timeline')) + '</h2><ul class="list">' + shown.map(function (m, i) {
      var d = ms[m.id], line = i < shown.length - 1 && BI.cheer.BETWEEN[m.id];
      return '<li data-ms="' + m.id + '" data-done="' + (d ? 'yes' : 'no') + '"' + (cur[m.id] && !d ? ' style="background:var(--accent-soft)"' : '') + '><label class="check"><input type="checkbox" data-change="plan-ms" data-id="' + m.id + '"' + (d ? ' checked' : '') + '> ' + esc(label[m.id]) + '</label>' +
        (d ? ' <span class="small muted">' + esc(T('plan_msDone', { date: fmtDate(d) })) + '</span>' : '') +
        (m.id === 'exam' && d ? ' <label class="small">' + esc(T('plan_msExamDate')) + ' <input type="date" value="' + esc(d) + '" max="' + esc(today) + '" data-change="plan-ms-date" data-id="exam" style="width:auto"></label>' : '') +
        (line ? '<p class="between" data-testid="between">' + BI.art.scene('face') + '<span>' + esc(T(line)) + '</span></p>' : '') + '</li>';
    }).join('') + '</ul><p class="small muted">' + esc(T(mine ? 'plan_msNoteOwn' : 'plan_msNote')) + '</p></section>';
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
      ['sample', 'first', 'real', 'price', 'late', 'itiDate', 'mahara'].filter(function (k) { var own = pset().own; return k !== 'itiDate' || !own || own.hours.iti; }).map(function (k) { return '<li>' + esc(T('plan_rule_' + k)) + '</li>'; }).join('') + '</ul></section>';
  }
  function settingsPanel() {
    var s = pset();
    if (s.own) {
      return '<section class="panel" data-testid="plan-settings"><h2>' + esc(T('plan_settings')) + '</h2><p>' + esc(T('planMineNote')) + '</p><div class="row"><button data-act="plan-build">' + esc(T('pbEdit')) + '</button><button data-act="plan-ready">' + esc(T('pbReady')) + '</button></div>' +
        (s.own.hours.iti ? '<form data-form="plan-iti" style="margin-top:12px"><div class="field"><label for="plan-iti">' + esc(T('plan_itiDate')) + '</label><input id="plan-iti" type="date" name="itiDate" value="' + esc(s.itiDate) + '" aria-describedby="plan-iti-hint"><div class="hint" id="plan-iti-hint">' + esc(T('plan_itiHint')) + '</div></div><button type="submit">' + esc(T('save')) + '</button></form>' : '') +
        '<p class="small muted">' + esc(T('plan_settingsNote')) + '</p></section>';
    }
    return '<form class="panel" data-form="plan-settings" data-testid="plan-settings"><h2>' + esc(T('plan_settings')) + '</h2><div class="form-grid">' +
      '<div class="field"><label for="plan-start">' + esc(T('plan_start')) + '</label><input id="plan-start" type="date" name="start" value="' + esc(s.start) + '" required></div>' +
      '<div class="field"><label for="plan-iti">' + esc(T('plan_itiDate')) + '</label><input id="plan-iti" type="date" name="itiDate" value="' + esc(s.itiDate) + '" aria-describedby="plan-iti-hint"><div class="hint" id="plan-iti-hint">' + esc(T('plan_itiHint')) + '</div></div></div>' +
      '<label class="check"><input type="checkbox" name="fallback"' + (s.fallback ? ' checked' : '') + '> ' + esc(T('plan_fallback')) + '</label>' +
      '<p class="small muted">' + esc(T('plan_settingsNote')) + '</p><div class="row"><button type="submit">' + esc(T('save')) + '</button><button type="button" data-act="plan-build">' + esc(T('pbTitle')) + '</button></div></form>';
  }

  views.plan = {
    title: 'myPlan',
    render: function (params) {
      if (startState() === 'ask') return this.ask();
      var st = St(), today = st.today(), s = pset(), day = params && params[0] === 'day' && P().isIso(params[1]) ? params[1] : today, phase = P().phaseOf(today, s, examDone()), cfg = st.settings();
      // a plan that was arranged again goes on counting its weeks from the learner's first day
      var own = s.own, ctfl = !own || own.hours.ctfl, day1 = own && s.start <= today ? mocksFrom() : s.start, w = P().weekIndex(day1, today), r = w ? P().weekRange(day1, w) : null;
      var h = '<div class="page-head"><div><h1>' + esc(T(own ? 'planTitleOwn' : 'planTitle')) + '</h1><p data-testid="plan-head" data-week="' + w + '" data-phase="' + phase + '">' +
        (w ? esc(T('planSub', { w: w, from: fmtDate(r.from), to: fmtDate(r.to), phase: T('plan_ph_' + phase) })) : esc(T('plan_ph_before'))) + '</p>' + countdownLine(today) + '</div>' +
        (building || returning ? '' : '<button data-act="plan-build" data-testid="plan-build">' + esc(T(own ? 'pbEdit' : 'pbTitle')) + '</button>') + '</div>';
      if (returning) return h + startCard();
      if (building) return h + builder();
      h += journey(today);
      if (!settingsMatch(cfg)) h += '<div class="callout warn" data-testid="plan-apply" style="margin-bottom:12px"><strong>' + esc(T('planApplyTitle')) + '</strong><br>' +
        esc(own ? T('planApplyOwn', { d: cfg.dailyMinutes, w: cfg.weeklyMinutes, r: dayNames(cfg.restDays) }) : T('planApplyBody', { off: dayNames(targets().restDays), d: cfg.dailyMinutes, w: cfg.weeklyMinutes, r: dayNames(cfg.restDays) })) + ' <button class="btn-sm btn-primary" data-act="plan-apply-settings">' + esc(T('planApply')) + '</button></div>';
      h += todayPanel(day);
      if (own) h += '<div style="margin-top:14px">' + ownPanel(today) + '</div>';
      if (ctfl) h += '<div style="margin-top:14px">' + chaptersPanel() + '</div><div class="grid cols-2" style="margin-top:14px">' + examsPanel() + timelinePanel(today) + '</div>';
      h += sourcesPanel();
      h += '<div class="grid cols-2" style="margin-top:14px">' + (ctfl ? rulesPanel() : '') + settingsPanel() + '</div>';
      return h;
    },
    /** Before a start day is chosen: the question, then the parts of the plan that have no dates. */
    ask: function () {
      var h = '<div class="page-head"><div><h1>' + esc(T(building ? 'planTitleOwn' : 'planTitle')) + '</h1><p data-testid="plan-head" data-week="0" data-phase="ask">' + esc(T('planAsk')) + '</p></div></div>' + startCard();
      return building ? h : h + '<div style="margin-top:14px">' + chaptersPanel() + '</div><div class="grid cols-2" style="margin-top:14px">' + examsPanel() + rulesPanel() + '</div>' + sourcesPanel();
    },
    /** The road is wider than a phone: bring the stop of today into view. */
    mount: function (main) {
      var road = main.querySelector('.journey'), now = road && road.querySelector('[data-state=now]'); if (!now) return;
      var a = now.getBoundingClientRect(), b = road.getBoundingClientRect(); road.scrollLeft += (a.left + a.right - b.left - b.right) / 2;
    },
    actions: {
      'plan-apply-settings': function () { return St().setSettings(targets()).then(function () { St().log('plan', 'Study targets set to the plan (' + targets().dailyMinutes + ' min a day)'); D.toast(T('saved'), 'ok'); BI.app.render(); }); },
      'plan-shift': function () {
        var s = pset();
        return saveKv('plan:settings', { start: P().addDays(s.start, 7), since: firstEver(s.start), firstRun: false }).then(function () { St().log('plan', 'Plan moved one week later'); BI.app.render(); });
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
        return saveKv('plan:settings', { start: s.start, itiDate: iti, fallback: s.fallback, since: s.start === was ? kv('plan:settings').since : '', firstRun: false }).then(function () { return moveRestDay(was, s.start); }).then(function () { St().log('plan', 'Plan settings: start ' + s.start + ', ITI ' + (s.itiDate || '—') + (s.fallback ? ', 4-hour days' : '')); D.toast(T('saved'), 'ok'); BI.app.render(); });
      },
      'plan-iti': function (form) {
        var v = D.formData(form).itiDate;
        if (v && (!P().isIso(v) || v <= pset().start)) return D.toast(T('plan_itiErr'), 'bad');
        return saveKv('plan:settings', { itiDate: v, firstRun: false }).then(function () { D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    }
  };

  // Shared: open the question bank on a subject (and a CTFL chapter). Used here and on Today.
  BI.comp = BI.comp || { actions: {}, forms: {}, changes: {}, inputs: {} };
  BI.comp.changes['plan-block'] = views.plan.changes['plan-block'];   // a part of the day is ticked on Today as well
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
  /** The plan begins on a later day, and the learner would rather begin today. Offered only while nothing is ticked today. */
  BI.comp.actions['start-now'] = function () {
    var was = pset().start, today = St().today();
    return saveKv('plan:settings', { start: today }).then(function () { return pset().own ? null : moveRestDay(was, today); }).then(function () {
      St().log('plan', 'Plan start moved to today: ' + today);
      D.toast(T('startSaved', { day: dayName(today), date: fmtDate(today) }), 'ok'); BI.app.render(); toToday();
    });
  };

  // Shared: the form of a plan of one's own (from the start card on Today and My plan, and from My plan later)
  function openBuilder(open) {
    building = open; returning = false; draft = null; BI.app.render();
    var t = document.querySelector(open ? '#own-title' : '[data-act=plan-build]'); if (t) { t.focus({ preventScroll: true }); t.scrollIntoView({ block: open ? 'start' : 'nearest' }); }
    if (open) root.scrollTo(0, 0);
  }
  BI.comp.actions['plan-build'] = function () {
    if (startState() === 'ask' || /^#\/plan$/.test(location.hash)) return openBuilder(true);
    building = true; returning = false; draft = null; location.hash = '#/plan';      // from any other page: the form is at the top of My plan
  };
  BI.comp.actions['plan-build-close'] = function () { openBuilder(false); };
  /** Something in the form changed: keep the choices that belong together in step, and say what the plan comes to. The form is not drawn again, so nothing typed is lost. */
  function formChanged(el) {
    var form = el.form, days = Array.prototype.slice.call(form.querySelectorAll('input[name=days]')), review = form.elements.review;
    if (el.name === 'days' || el.name === 'review') form.dataset.auto = '';
    if (el.name === 'when') { form.querySelector('.own-date').hidden = el.value !== 'other'; if (el.value !== 'other') form.elements.start.value = el.value; else form.elements.start.focus(); }
    if ((el.name === 'start' || el.name === 'when') && form.dataset.auto && P().isIso(form.elements.start.value)) {      // the suggested days follow the first day until the learner chooses their own
      var five = OWN().suggestion(form.elements.start.value).days; days.forEach(function (d) { d.checked = five.indexOf(+d.value) >= 0; });
    }
    if (/^h_/.test(el.name) && +el.value > 0) form.querySelector('input[name=topics][value=' + el.name.slice(2) + ']').checked = true;      // hours for a subject: it is wanted
    days.forEach(function (d) { review.querySelector('option[value="' + d.value + '"]').disabled = d.checked; if (d.checked && review.value === d.value) review.value = ''; });
    draft = readForm(form);
    form.querySelector('.plan-sum').innerHTML = ownSummary(draft); form.querySelector('[type=submit]').textContent = saveLabel(draft.start);
  }
  BI.comp.changes.own = formChanged; BI.comp.inputs.own = formChanged;
  BI.comp.forms['plan-own'] = function (form) {
    var f = readForm(form), own = ownOf(f);
    if (!P().isIso(f.start) || (f.start !== pset().start && !P().startOk(f.start, St().today()))) return D.toast(T('startErr'), 'bad');
    if (!f.topics.length) return D.toast(T('pbErrTopics'), 'bad');
    if (!f.days.length) return D.toast(T('pbErrDays'), 'bad');
    if (!own || !f.topics.every(function (t) { return own.hours[t]; })) return D.toast(T('pbErrHours'), 'bad');
    return saveOwn(f.start, own, startState() === 'ask');
  };
  /** Days were missed: the same plan from today (or from the next study day, when today is off), with what was ticked so far taken off it. */
  BI.comp.actions['plan-again'] = function () {
    var own = pset().own, from = OWN().nextStudyDay(St().today(), own);
    return saveOwn(from, OWN().clean(Object.assign({}, own, { done: studiedBefore(from) })), false);
  };
  /** Back to the ready plan: its card asks for the first day (chooseStart saves it). The ticks stay. */
  BI.comp.actions['plan-ready'] = function () {
    building = false; draft = null; returning = true; BI.app.render(); root.scrollTo(0, 0);
    var t = document.querySelector('[data-testid=start-card] [data-act=start-pick]'); if (t) t.focus({ preventScroll: true });
  };
  BI.planUI = { todayPanel: todayPanel, startDay: startDay, fmtDate: fmtDate };
})(typeof self !== 'undefined' ? self : this);
