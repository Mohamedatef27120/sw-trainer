/* App shell: routing, navigation, header timer, event delegation. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, St, R = BI.rules, U = BI.util;
  var views = BI.views = BI.views || {};
  /** The version people see; the same number as VERSION in sw.js (tests/pwa.test.js compares them). */
  var APP_VERSION = '8.4.3';
  var state = { view: null, params: [], storage: null, timerTick: null, targetNotifiedFor: null };

  var NAV = [
    ['navLearn', [['myPlan', '#/plan'], ['today', '#/today'], ['dashboard', '#/dashboard'], ['continueTraining', '#/training'], ['curriculum', '#/curriculum'], ['library', '#/library']]],
    ['navPractice', [['bank', '#/bank'], ['flashcards', '#/flashcards'], ['labs', '#/labs'], ['testcases', '#/testcases'], ['bugs', '#/bugs'], ['speaking', '#/speaking']]],
    ['navAssess', [['exams', '#/exams'], ['grade', '#/grade'], ['weaknesses', '#/weaknesses'], ['gates', '#/gates'], ['readiness', '#/readiness']]],
    ['navPlan', [['planner', '#/planner'], ['weekly', '#/weekly'], ['analytics', '#/analytics'], ['settings', '#/settings']]]
  ];
  var ROUTES = { plan: 'plan', today: 'today', dashboard: 'dashboard', training: 'training', curriculum: 'curriculum', library: 'library', bank: 'bank', flashcards: 'flashcards',
    labs: 'labs', testcases: 'testcases', bugs: 'bugs', exams: 'exams', weaknesses: 'weaknesses', planner: 'planner', analytics: 'analytics', settings: 'settings', readiness: 'readiness', grade: 'grade', speaking: 'speaking', issues: 'issues', gates: 'gates', weekly: 'weekly' };

  // ---------------------------------------------------------------- timer (persisted in localStorage for reload safety)
  var TKEY = 'bi.timer.v1';
  function loadTimer() { try { var t = JSON.parse(localStorage.getItem(TKEY)); return t && t.status ? t : R.newTimer(); } catch (e) { return R.newTimer(); } }
  function saveTimer(t) { try { localStorage.setItem(TKEY, JSON.stringify(t)); } catch (e) { /* storage unavailable: timer is kept in memory */ } state.timer = t; St.put('kv', Object.assign({ id: 'timer' }, t)).catch(function () {}); }
  function timer() { return state.timer || (state.timer = loadTimer()); }
  function fmt(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + U.pad(m) : U.pad(m)) + ':' + U.pad(x); }
  function todayNetMs() {
    var day = St.today();
    var saved = St.list('studySessions').filter(function (r) { return r.date === day; }).reduce(function (s, r) { return s + (r.netMs || 0); }, 0);
    return saved + R.elapsedFocusMs(timer(), Date.now());
  }
  function timerAction(kind) {
    var t = timer(), now = Date.now(), pos = St.position();
    if (kind === 'start') t = R.timerStart(t, now, pos && pos.sessionId), t.phaseFocusStart = 0, t.phaseBreakStart = 0;
    else if (kind === 'pause') t = R.timerPause(t, now);
    else if (kind === 'resume') t = R.timerResume(t, now);
    else if (kind === 'break') { t = R.timerSwitch(t, 'break', now); t.phaseBreakStart = R.elapsedBreakMs(t, now); }
    else if (kind === 'focus') { t = R.timerSwitch(t, 'focus', now); t.phaseFocusStart = R.elapsedFocusMs(t, now); }
    else if (kind === 'end') {
      var res = R.timerEnd(t, now);
      if (res.record.netMs > 0 || res.record.breakMs > 0) {
        St.addStudySession(Object.assign(res.record, { sessionId: res.record.sessionId || (pos && pos.sessionId) })).then(function () { BI.dom.toast(T('timerEnded') + ' — ' + Math.round(res.record.netMs / 60000) + ' ' + T('minUnit'), 'ok'); render(); });
      }
      t = res.timer;
    }
    saveTimer(t); paintTimer();
  }
  function paintTimer() {
    var el = document.getElementById('timer'); if (!el) return;
    var t = timer(), now = Date.now();
    var run = R.elapsedFocusMs(t, now);
    el.className = 'timer' + (t.status === 'running' ? ' running' : '') + (t.mode === 'break' && t.status !== 'idle' ? ' break' : '');
    var btns;
    if (t.status === 'idle') btns = '<button data-timer="start" class="btn-primary">' + esc(T('start')) + '</button>';
    else btns = (t.status === 'running' ? '<button data-timer="pause">' + esc(T('pause')) + '</button>' : '<button data-timer="resume">' + esc(T('resume')) + '</button>') +
      (t.mode === 'focus' ? '<button data-timer="break" class="hide-sm">' + esc(T('break')) + '</button>' : '<button data-timer="focus" class="hide-sm">' + esc(T('focus')) + '</button>') +
      '<button data-timer="end" title="' + esc(T('endSession')) + '">■</button>';
    var label = t.mode === 'break' && t.status !== 'idle' ? T('break') + ' ' + fmt(R.elapsedBreakMs(t, now) - (t.phaseBreakStart || 0)) : T('focus');
    el.innerHTML = '<span class="mode hide-sm">' + esc(label) + '</span><span class="t" aria-live="off" title="' + esc(T('timerToday')) + ': ' + fmt(todayNetMs()) + '">' + fmt(run) + '</span>' + btns;
    // Pomodoro phase switching
    var s = St.settings();
    if (s.pomodoroEnabled && t.status === 'running') {
      if (t.mode === 'focus' && run - (t.phaseFocusStart || 0) >= s.pomodoroFocus * 60000) { BI.dom.toast(T('pomodoroFocusDone')); notify(T('pomodoroFocusDone')); timerAction('break'); }
      else if (t.mode === 'break' && R.elapsedBreakMs(t, now) - (t.phaseBreakStart || 0) >= s.pomodoroBreak * 60000) { BI.dom.toast(T('pomodoroBreakDone')); notify(T('pomodoroBreakDone')); timerAction('focus'); }
    }
    // daily cap
    var day = St.today();
    if (t.status === 'running' && todayNetMs() >= s.dailyMinutes * 60000 && state.targetNotifiedFor !== day && !sessionStorage.getItem('bi.cap.' + day)) {
      state.targetNotifiedFor = day; sessionStorage.setItem('bi.cap.' + day, '1');
      timerAction('pause');
      BI.dom.confirm(T('targetReached'), '<p>' + esc(T('targetReachedBody')) + '</p>', T('endAndSave')).then(function (ok) { if (ok) location.hash = '#/training/end'; });
    }
  }
  function notify(msg) { try { if (root.Notification && Notification.permission === 'granted') new Notification('SW Trainer', { body: msg }); } catch (e) { /* optional */ } }

  // ---------------------------------------------------------------- layout
  function applyPrefs() {
    var s = St.settings();
    BI.i18n.setLang(s.lang);
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === 'ar' ? 'rtl' : 'ltr';
    var theme = s.theme === 'auto' ? (root.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : s.theme;
    if (!THEME_BAR[theme]) theme = 'light';
    document.documentElement.setAttribute('data-theme', theme);
    // the phone's status bar follows the theme, so the black theme is black edge to edge
    var bar = document.querySelector('meta[name="theme-color"]'); if (bar) bar.setAttribute('content', THEME_BAR[theme]);
  }
  /** The three themes in the order the top-bar button steps through them, with the status-bar colour of each. */
  var THEMES = ['light', 'dark', 'black'], THEME_BAR = { light: '#0f6e6e', dark: '#0f1419', black: '#000000' };
  function shell() {
    var due = St.dueReviews().length;
    var nav = NAV.map(function (g) {
      return '<h2>' + esc(T(g[0])) + '</h2>' + g[1].map(function (it) {
        var badge = it[0] === 'weaknesses' && due ? '<span class="badge warn">' + due + '</span>' : '';
        return '<a href="' + it[1] + '" data-nav="' + it[1].slice(2) + '">' + esc(T(it[0])) + badge + '</a>';
      }).join('');
    }).join('');
    var banner = '';
    if (!state.storage.persistent) banner = '<div class="banner" role="alert">' + esc(T('memoryOnly')) + ' (' + esc(state.storage.reason || '') + ')</div>';
    return '<a class="skip" href="#main" data-act="skip">' + esc(T('skip')) + '</a>' +
      '<div class="app">' +
      '<header class="topbar"><button class="menu-btn btn-ghost" data-act="menu" aria-label="' + esc(T('menu')) + '" aria-expanded="false" aria-controls="nav">☰</button>' +
      histButtons() +
      '<div class="brand"><img class="brand-mark" src="icons/icon.svg" width="30" height="30" alt=""><span class="hide-xs">SW Trainer <small>· Beyond ITI · <span dir="ltr">v' + APP_VERSION + '</span></small></span><span class="sr-only">SW Trainer</span></div>' +
      '<div class="top-actions"><a class="btn btn-primary btn-sm" href="#/training">' + esc(T('continueTraining')) + '</a>' +
      '<a class="btn btn-sm hide-sm" href="#/weaknesses/reviews">' + esc(T('reviewsDue')) + ' <span class="badge ' + (due ? 'warn' : '') + '">' + due + '</span></a>' +
      '<a class="btn btn-sm hide-sm" href="#/labs">' + esc(T('lab')) + '</a>' +
      '<div id="timer" class="timer" role="group" aria-label="' + esc(T('studyTimer')) + '"></div>' +
      '<button class="btn-sm btn-ghost hide-xs" data-act="lang" aria-label="' + esc(T('switchLang')) + '">' + esc(T('language')) + '</button>' +
      '<button class="btn-sm btn-ghost hide-xs" data-act="theme" aria-label="' + esc(T('theme')) + '" title="' + esc(T('theme')) + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button></div></header>' +
      banner +
      '<nav id="nav" class="nav" aria-label="' + esc(T('mainNav')) + '">' + nav + '<div class="nav-tools show-xs"><button class="btn-sm" data-act="lang">' + esc(T('language')) + '</button><button class="btn-sm" data-act="theme">' + esc(T('theme')) + '</button></div><p class="nav-version" data-testid="app-version">' + esc(T('appVersion', { v: APP_VERSION })) + '</p></nav>' +
      '<main id="main" class="main" tabindex="-1"></main>' + tabBar() + '</div><div id="toasts" class="toasts" aria-live="polite"></div>';
  }

  /** Back and Forward through the pages opened in this tab (js/core/nav.js). Each button is off when it has nowhere to go. */
  function histButtons() {
    var rtl = St.settings().lang === 'ar';
    return '<div class="nav-hist" role="group" aria-label="' + esc(T('pagerNav')) + '">' +
      '<button class="btn-sm btn-ghost" data-act="hist-back" data-testid="nav-back" aria-label="' + esc(T('navBack')) + '" title="' + esc(T('navBack')) + '" disabled>' + (rtl ? '→' : '←') + '</button>' +
      '<button class="btn-sm btn-ghost" data-act="hist-forward" data-testid="nav-forward" aria-label="' + esc(T('navForward')) + '" title="' + esc(T('navForward')) + '" disabled>' + (rtl ? '←' : '→') + '</button></div>';
  }
  /** The main pages as a bar at the bottom of a phone screen; «More» opens the full menu. */
  var TABS = [
    ['myPlan', 'plan', '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'],
    ['today', 'today', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'],
    ['tabBank', 'bank', '<path d="M5 4h11l3 3v13H5z"/><path d="M9.5 10a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 17h.01"/>'],
    ['tabCards', 'flashcards', '<rect x="3" y="7" width="14" height="12" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>']
  ];
  function tabBar() {
    var icon = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    return '<nav class="tabbar" aria-label="' + esc(T('tabBar')) + '" data-testid="tabbar">' + TABS.map(function (t) {
      return '<a href="#/' + t[1] + '" data-nav="' + t[1] + '">' + icon(t[2]) + '<span>' + esc(T(t[0])) + '</span></a>';
    }).join('') + '<button type="button" data-act="menu" aria-controls="nav" aria-expanded="false">' + icon('<path d="M4 7h16M4 12h16M4 17h16"/>') + '<span>' + esc(T('tabMore')) + '</span></button></nav>';
  }
  var NKEY = 'bi.nav.v1', navMove = null;
  function loadNav() { try { return JSON.parse(sessionStorage.getItem(NKEY)); } catch (e) { return null; } }
  function saveNav(h) { try { sessionStorage.setItem(NKEY, JSON.stringify(h)); } catch (e) { /* private mode: kept in memory */ } }
  /** Record the page just shown and switch Back/Forward on or off. */
  function trackNav() {
    var N = BI.nav, route = N.routeOf(location.hash);
    state.nav = N.visit(state.nav || loadNav(), route, navMove); navMove = null; saveNav(state.nav);
    var b = document.querySelector('[data-act=hist-back]'), f = document.querySelector('[data-act=hist-forward]');
    if (b) b.disabled = !N.backTarget(state.nav, route);
    if (f) f.disabled = !N.forwardTarget(state.nav);
  }
  function goNav(t) {
    if (!t || t.route === BI.nav.routeOf(location.hash)) return;
    navMove = t;
    if (t.replace) location.replace('#/' + t.route); else location.hash = '#/' + t.route;
  }

  function parseHash() {
    var h = (location.hash || '#/today').replace(/^#\/?/, '');
    var parts = h.split('/').map(decodeURIComponent);
    var name = ROUTES[parts[0]] || 'today';
    return { name: name, params: parts.slice(1) };
  }

  /** One small drawing beside the title of a main page (js/ui/art.js). My plan and Today have theirs inside the page. */
  var PAGE_ART = { dashboard: 'chart', training: 'study', curriculum: 'start', library: 'read', bank: 'exam', flashcards: 'review', labs: 'study', testcases: 'list', bugs: 'report', speaking: 'speak',
    exams: 'exam', grade: 'list', weaknesses: 'review', gates: 'start', readiness: 'chart', planner: 'build', weekly: 'list', analytics: 'chart' };
  function decorate(main, r) {
    var head = main.querySelector('.page-head');
    if (head && PAGE_ART[r.name] && !r.params.length) head.insertAdjacentHTML('beforeend', BI.art.scene(PAGE_ART[r.name], 'page-art'));
  }

  function render() {
    var r = parseHash();
    var v = views[r.name];
    state.view = v; state.params = r.params;
    var main = document.getElementById('main');
    if (!main) return;
    try {
      main.innerHTML = v ? v.render(r.params) : '<div class="empty">' + esc(T('notFound')) + '</div>';
      decorate(main, r);
      if (v && v.mount) v.mount(main, r.params);
    } catch (e) {
      console.error(e);
      main.innerHTML = '<div class="callout bad"><strong>' + esc(T('renderError')) + '</strong><br><code>' + esc(e.message) + '</code></div>';
    }
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var target = a.getAttribute('data-nav');
      if (target === r.name || (target === 'training' && r.name === 'training')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var title = v && v.title ? T(v.title) : '';
    document.title = (title ? title + ' · ' : '') + 'SW Trainer';
    trackNav();
    paintTimer();
  }
  function rerenderShell() { document.getElementById('root').innerHTML = shell(); render(); }

  // ---------------------------------------------------------------- delegation
  function handler(kind) {
    return function (e) {
      var el = e.target.closest('[data-' + kind + ']');
      if (!el) return;
      var name = el.getAttribute('data-' + kind);
      var v = state.view, map = v && v[kind === 'act' ? 'actions' : kind === 'form' ? 'forms' : kind === 'change' ? 'changes' : 'inputs'];
      if (kind === 'form') e.preventDefault();
      var cmap = BI.comp && BI.comp[kind === 'act' ? 'actions' : kind === 'form' ? 'forms' : kind === 'change' ? 'changes' : 'inputs'];
      var fn = (map && map[name]) || (cmap && cmap[name]) || (kind === 'act' && GLOBAL[name]);
      if (fn) {
        try {
          var p = fn(el, e, state.params);
          if (p && p.catch) p.catch(function (err) { console.error(err); BI.dom.toast(err.message || String(err), 'bad'); });
        } catch (err) { console.error(err); BI.dom.toast(err.message || String(err), 'bad'); }
      }
    };
  }
  var GLOBAL = {
    menu: function () { var open = document.getElementById('nav').classList.toggle('open'); document.querySelectorAll('[data-act=menu]').forEach(function (m) { m.setAttribute('aria-expanded', open); }); },
    lang: function () { var s = St.settings(); return St.setSettings({ lang: s.lang === 'ar' ? 'en' : 'ar' }).then(function () { applyPrefs(); rerenderShell(); }); },
    theme: function () {
      var cur = document.documentElement.getAttribute('data-theme'), next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      return St.setSettings({ theme: next }).then(function () { applyPrefs(); BI.dom.toast(T('theme') + ': ' + T(next), ''); });
    },
    'hist-back': function () { goNav(BI.nav.backTarget(state.nav, BI.nav.routeOf(location.hash))); },
    'hist-forward': function () { goNav(BI.nav.forwardTarget(state.nav)); },
    skip: function (el, e) { e.preventDefault(); document.getElementById('main').focus(); },
    'close-modal': function () { BI.dom.closeModal(); }
  };

  function closeMenu() {
    var n = document.getElementById('nav'); if (n) n.classList.remove('open');
    document.querySelectorAll('[data-act=menu]').forEach(function (m) { m.setAttribute('aria-expanded', 'false'); });
  }
  function start() {
    St = BI.store;
    var rootEl = document.getElementById('root');
    St.init(root.BI_CONTENT).then(function (storage) {
      state.storage = storage;
      applyPrefs();
      rootEl.innerHTML = shell();
      BI.dom.watchLabels();
      ['click', 'submit', 'change', 'input'].forEach(function (evt) {
        var kind = { click: 'act', submit: 'form', change: 'change', input: 'input' }[evt];
        document.addEventListener(evt, handler(kind));
      });
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-timer]'); if (b) timerAction(b.getAttribute('data-timer'));
        if (e.target.closest('.nav a')) closeMenu();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { BI.dom.closeModal(); closeMenu(); }
        else if (e.key === 'Enter' && BI.ui.qaKey) BI.ui.qaKey(e);
      });
      root.addEventListener('hashchange', function () { BI.dom.closeModal(); closeMenu(); render(); var m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); root.scrollTo(0, 0); });
      St.onChange(function (what) { if (what === 'error') BI.dom.toast(T('errSaving'), 'bad'); });
      render();
      state.timerTick = setInterval(paintTimer, 1000);
      BI.coach.health().then(function () { if (state.view && state.view.onCoach) render(); });
    }).catch(function (e) {
      console.error(e);
      rootEl.innerHTML = '<div class="loading"><div class="callout bad"><strong>Startup failed. · التطبيق مقدرش يبدأ.</strong><br><code>' + esc(e.message) + '</code></div></div>';
    });
  }

  BI.app = { version: APP_VERSION, start: start, render: render, rerenderShell: rerenderShell, timerAction: timerAction, timer: timer, todayNetMs: todayNetMs, fmt: fmt, applyPrefs: applyPrefs, state: state };
})(typeof self !== 'undefined' ? self : this);
