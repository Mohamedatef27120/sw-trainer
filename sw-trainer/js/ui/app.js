/* App shell: routing, navigation, header timer, event delegation. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, St, R = BI.rules, U = BI.util;
  var views = BI.views = BI.views || {};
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
      '<div class="brand"><span class="brand-mark" aria-hidden="true">SW</span><span class="hide-xs">SW Trainer <small>· Beyond ITI</small></span><span class="sr-only">SW Trainer</span></div>' +
      '<div class="top-actions"><a class="btn btn-primary btn-sm" href="#/training">' + esc(T('continueTraining')) + '</a>' +
      '<a class="btn btn-sm hide-sm" href="#/weaknesses/reviews">' + esc(T('reviewsDue')) + ' <span class="badge ' + (due ? 'warn' : '') + '">' + due + '</span></a>' +
      '<a class="btn btn-sm hide-sm" href="#/labs">' + esc(T('lab')) + '</a>' +
      '<div id="timer" class="timer" role="group" aria-label="' + esc(T('studyTimer')) + '"></div>' +
      '<button class="btn-sm btn-ghost hide-xs" data-act="lang" aria-label="' + esc(T('switchLang')) + '">' + esc(T('language')) + '</button>' +
      '<button class="btn-sm btn-ghost hide-xs" data-act="theme" aria-label="' + esc(T('theme')) + '" title="' + esc(T('theme')) + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button></div></header>' +
      banner +
      '<nav id="nav" class="nav" aria-label="' + esc(T('mainNav')) + '">' + nav + '<div class="nav-tools show-xs"><button class="btn-sm" data-act="lang">' + esc(T('language')) + '</button><button class="btn-sm" data-act="theme">' + esc(T('theme')) + '</button></div></nav>' +
      '<main id="main" class="main" tabindex="-1"></main></div><div id="toasts" class="toasts" aria-live="polite"></div>';
  }

  /** Back and forward through the pages you opened (the installed app on a phone has no browser buttons). */
  function histButtons() {
    var rtl = St.settings().lang === 'ar';
    return '<div class="nav-hist" role="group" aria-label="' + esc(T('pagerNav')) + '">' +
      '<button class="btn-sm btn-ghost" data-act="hist-back" aria-label="' + esc(T('navBack')) + '" title="' + esc(T('navBack')) + '">' + (rtl ? '→' : '←') + '</button>' +
      '<button class="btn-sm btn-ghost" data-act="hist-forward" aria-label="' + esc(T('navForward')) + '" title="' + esc(T('navForward')) + '">' + (rtl ? '←' : '→') + '</button></div>';
  }
  /** Previous / next page in the order of the side menu, under every page that is in the menu. */
  function pager(name) {
    var flat = []; NAV.forEach(function (g) { g[1].forEach(function (it) { flat.push(it); }); });
    var i = -1; flat.forEach(function (it, k) { if (it[1].slice(2) === name) i = k; });
    if (i < 0) return '';
    var rtl = St.settings().lang === 'ar', prev = flat[i - 1], next = flat[i + 1];
    var link = function (it, key, cls, arrowFirst, arrow) {
      var txt = esc(T(key, { p: T(it[0]) }));
      return '<a class="btn btn-sm ' + cls + '" href="' + it[1] + '">' + (arrowFirst ? arrow + ' ' + txt : txt + ' ' + arrow) + '</a>';
    };
    return '<nav class="pager" aria-label="' + esc(T('pagerNav')) + '">' +
      (prev ? link(prev, 'pagerPrev', 'pager-prev', true, rtl ? '→' : '←') : '<span></span>') +
      (next ? link(next, 'pagerNext', 'pager-next', false, rtl ? '←' : '→') : '<span></span>') + '</nav>';
  }

  function parseHash() {
    var h = (location.hash || '#/today').replace(/^#\/?/, '');
    var parts = h.split('/').map(decodeURIComponent);
    var name = ROUTES[parts[0]] || 'today';
    return { name: name, params: parts.slice(1) };
  }

  function render() {
    var r = parseHash();
    var v = views[r.name];
    state.view = v; state.params = r.params;
    var main = document.getElementById('main');
    if (!main) return;
    try {
      main.innerHTML = v ? v.render(r.params) : '<div class="empty">' + esc(T('notFound')) + '</div>';
      if (v && v.mount) v.mount(main, r.params);
      if (v) main.insertAdjacentHTML('beforeend', pager(r.name));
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
    menu: function (el) { var n = document.getElementById('nav'); var open = n.classList.toggle('open'); el.setAttribute('aria-expanded', open); },
    lang: function () { var s = St.settings(); return St.setSettings({ lang: s.lang === 'ar' ? 'en' : 'ar' }).then(function () { applyPrefs(); rerenderShell(); }); },
    theme: function () {
      var cur = document.documentElement.getAttribute('data-theme'), next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      return St.setSettings({ theme: next }).then(function () { applyPrefs(); BI.dom.toast(T('theme') + ': ' + T(next), ''); });
    },
    'hist-back': function () { root.history.back(); },
    'hist-forward': function () { root.history.forward(); },
    skip: function (el, e) { e.preventDefault(); document.getElementById('main').focus(); },
    'close-modal': function () { BI.dom.closeModal(); }
  };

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
        if (e.target.closest('.nav a')) document.getElementById('nav').classList.remove('open');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { BI.dom.closeModal(); document.getElementById('nav').classList.remove('open'); }
        else if (e.key === 'Enter' && BI.ui.qaKey) BI.ui.qaKey(e);
      });
      root.addEventListener('hashchange', function () { BI.dom.closeModal(); render(); var m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); root.scrollTo(0, 0); });
      St.onChange(function (what) { if (what === 'error') BI.dom.toast(T('errSaving'), 'bad'); });
      render();
      state.timerTick = setInterval(paintTimer, 1000);
      BI.coach.health().then(function () { if (state.view && state.view.onCoach) render(); });
    }).catch(function (e) {
      console.error(e);
      rootEl.innerHTML = '<div class="loading"><div class="callout bad"><strong>Startup failed. · التطبيق مقدرش يبدأ.</strong><br><code>' + esc(e.message) + '</code></div></div>';
    });
  }

  BI.app = { start: start, render: render, rerenderShell: rerenderShell, timerAction: timerAction, timer: timer, todayNetMs: todayNetMs, fmt: fmt, applyPrefs: applyPrefs, state: state };
})(typeof self !== 'undefined' ? self : this);
