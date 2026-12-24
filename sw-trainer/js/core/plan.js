/* The learner's CTFL v4 + ITI admission plan (agreed 2026-12-18), as data and pure rules. Pure & testable; it never
   edits records. The plan document is the source: 5 study days a week (5 net hours each), then a 1-hour review day, then
   a day off; CTFL first (5 weeks), the real CTFL exam at the end of January or early February, then ITI preparation
   until the ITI admission (most likely May 2027). Dates move with the start date; nothing here is an ITI or ISTQB rule
   except the official exam facts taken from js/core/ctfl.js. The start may be any day, and it is day 1 of the plan's
   week whatever weekday it is: days 1-5 study, day 6 review, day 7 off. (A Saturday start gives a Friday off.)
   A new learner is asked for the start day (startState below); START is only the plan's own start, kept for a device
   that already followed it before the app asked. This is the ready plan; a learner who chooses their own hours, days and
   subjects (settings.own) gets the plan that js/core/ownplan.js works out from them, in the same shape as here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ctfl.js'), require('./ownplan.js'));
  else { root.BI = root.BI || {}; root.BI.plan = factory(root.BI.ctfl, root.BI.ownplan); }
})(typeof self !== 'undefined' ? self : this, function (CTFL, OWN) {
  'use strict';

  var START = '2026-12-19';          // the plan document's start (a Saturday); any day can be chosen in the plan settings
  var ITI_DATE = '2027-05-01';       // "May, most likely": the month the ITI admission is expected
  var CTFL_PART_DAYS = 56;           // weeks 1-8: five CTFL weeks, the two exam-window weeks and the short-course week
  /** Booking rule (the same object as js/core/ctfl.js): two different official sample sets, first attempts, closed book,
      within time, 30/40 or more. */
  var BOOK = { score: CTFL.BOOK.score, of: CTFL.OFFICIAL.questions, sets: CTFL.BOOK.sets };

  var CHAPTERS = [
    { n: 1, en: 'Fundamentals of Testing' },
    { n: 2, en: 'Testing Throughout the SDLC' },
    { n: 3, en: 'Static Testing' },
    { n: 4, en: 'Test Analysis and Design' },
    { n: 5, en: 'Managing the Test Activities' },
    { n: 6, en: 'Test Tools' }
  ];
  /** CTFL weeks 1-5: chapters studied that week, and chapters that should be finished by its end. */
  var CTFL_WEEKS = {
    1: { chapters: [1, 2], finish: [1], tasks: ['diag'] },
    2: { chapters: [2, 3, 4], finish: [2, 3], tasks: [] },
    3: { chapters: [4, 5], finish: [4, 5], tasks: [] },
    4: { chapters: [6], finish: [6], tasks: ['reviewHard', 'mock2', 'officialA'] },
    5: { chapters: [], finish: [], tasks: ['officialB', 'officialCD'] }
  };
  /** The study days of a plan week, counted from the start day (never by weekday): the programming hour and the English-or-IQ hour. */
  var WEEK = {
    1: { prog: 'java', lang: 'english' },
    2: { prog: 'java', lang: 'iq' },
    3: { prog: 'java', lang: 'english' },
    4: { prog: 'java', lang: 'iq' },
    5: { prog: 'cpp', lang: 'english' }
  };
  var STUDY_DAYS = 5, REVIEW_DAY = 6, REST_DAY = 7;
  /** ITI preparation: SQL goes into the C/problem-solving hour on days 2 and 4 of the plan week. */
  var SQL_DAYS = [2, 4];
  /**
   * The public courses, tutorials and official pages that a plan day links to (slots: the parts of a day that show them).
   * A learner with a list of their own (js/core/ownsources.js) sees theirs instead.
   */
  var MAHARA = 'https://maharatech.gov.eg/course/view.php?id=';
  var LINKS = [
    { id: 'ctflCourse', slots: ['ctfl'], url: MAHARA + '2372', name: ['ISTQB Foundation Level V4.0 course (MaharaTech)', 'كورس ISTQB Foundation Level V4.0 على MaharaTech'] },
    { id: 'syllabus', slots: ['ctfl'], url: 'https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf', name: ['CTFL syllabus v4.0.1', 'الـsyllabus v4.0.1'] },
    { id: 'samples', slots: ['exams'], url: 'https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0', name: ['CTFL v4.0 page on istqb.org (sample exams A–D)', 'صفحة CTFL v4.0 على موقع ISTQB (امتحانات A وB وC وD)'] },
    { id: 'javaPlaylist', slots: ['java'], url: 'https://youtube.com/playlist?list=PLfk2WzKnj2GQ6P4_4o4R2G-eSwXikXIT8', name: ['The Complete Java Course SE+EE in Arabic (playlist)', 'بلاي ليست The Complete Java Course SE+EE in Arabic'] },
    { id: 'cCourse', slots: ['cpp'], url: MAHARA + '2247', name: ['C Programming From Basics to Mastery (MaharaTech)', 'كورس C Programming From Basics to Mastery'] },
    { id: 'cppCourse', slots: ['cpp'], url: MAHARA + '2206', name: ['Mastering OOP using C++ (MaharaTech)', 'كورس Mastering OOP using C++\u200e'] },
    { id: 'w3c', slots: ['cpp'], url: 'https://www.w3schools.com/c/', name: ['W3Schools C tutorial', 'شرح C على W3Schools'] },
    { id: 'w3cpp', slots: ['cpp'], url: 'https://www.w3schools.com/cpp/', name: ['W3Schools C++ tutorial', 'شرح C++\u200e على W3Schools'] },
    { id: 'introCourse', slots: ['courses'], url: MAHARA + '2', name: ['Introduction to Software Testing Concepts & Techniques (MaharaTech)', 'كورس Introduction to Software Testing Concepts & Techniques'] },
    { id: 'tcCourse', slots: ['courses'], url: MAHARA + '4', name: ['Effective Test Case and Bug Report Writing Techniques (MaharaTech)', 'كورس Effective Test Case and Bug Report Writing Techniques'] },
    { id: 'itiValues', slots: ['courses'], url: 'https://iti.gov.eg/about-us', name: ['ITI Values & Mission (iti.gov.eg)', 'صفحة ITI Values & Mission'] }
  ];
  /** Steps for every CTFL chapter, in order. */
  var STEPS = ['watch', 'quizA', 'finish', 'quizB', 'read', 'practice', 'explain'];
  var STATUSES = ['todo', 'doing', 'done'];
  /** The checklist in the plan document, in order. */
  var MILESTONES = [
    { id: 'diag', week: 1 }, { id: 'w1', week: 1 }, { id: 'w2', week: 2 }, { id: 'w3', week: 3 }, { id: 'w4', week: 4 },
    { id: 'w5', week: 5 }, { id: 'exam', week: 6 }, { id: 'bridge', week: 8 }, { id: 'iti', week: 9 }, { id: 'itiMay', week: null }
  ];
  // ---------------------------------------------------------------- dates (UTC, so the weekday never depends on the time zone)
  function isIso(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
    var d = new Date(s + 'T00:00:00Z');
    return !isNaN(d) && d.toISOString().slice(0, 10) === s;
  }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dow(iso) { return new Date(iso + 'T00:00:00Z').getUTCDay(); }
  function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
  /** The place of a date in its plan week: 1 = the start day (and every seventh day after it) … 7; 0 before the start. */
  function planDay(start, date) { return date < start ? 0 : daysBetween(start, date) % 7 + 1; }
  /** The weekday (0 = Sunday … 6 = Saturday) that is off in a plan with this start. */
  function restWeekday(start) { return dow(addDays(start, REST_DAY - 1)); }
  /** The first day of the study week that holds a date, for weekly totals: weeks begin on the start day's weekday, or on a Saturday while no start is chosen. */
  function weekStart(date, start) { return addDays(date, -((dow(date) - (isIso(start) ? dow(start) : 6) + 7) % 7)); }

  /**
   * The ITI date the plan expects for a start day. When ITI_DATE falls before weeks 1-8 are over, that admission cannot
   * be reached and the next one is not known, so there is no date ('') rather than a made-up one.
   */
  function defaultIti(start) { return ITI_DATE > addDays(start, CTFL_PART_DAYS) ? ITI_DATE : ''; }
  /**
   * Plan settings with defaults; the start can be any day of the week. itiDate '' = no ITI date (cleared by the learner, not
   * known, or ITI is not in their own plan). own = the learner's own plan (js/core/ownplan.js), or null for the ready one.
   */
  function settings(s) {
    s = s || {};
    var start = isIso(s.start) ? s.start : START, own = OWN.clean(s.own);
    if (own) start = OWN.firstDay(start, own);
    var iti = own ? (own.hours.iti && ITI_DATE > start ? ITI_DATE : '') : defaultIti(start);
    if (s.itiDate === '' || (own && !own.hours.iti)) iti = ''; else if (isIso(s.itiDate) && s.itiDate > start) iti = s.itiDate;
    return { start: start, itiDate: iti, fallback: !own && !!s.fallback, own: own };
  }
  /** The learner's own plan, worked out day by day (null for the ready plan). */
  function ownPlan(s, examDone) { s = settings(s); return s.own ? OWN.plan(s.own, s.start, isIso(examDone) ? examDone : '') : null; }
  /** The subject a part of a day belongs to: the programming and language hours by what they are that day, the three ITI parts together; '' for the review. */
  function topicOf(b) {
    var id = { prog: b.lang, lang: b.topic, courses: 'practice', dsa: 'iti', cps: 'iti', interview: 'iti' }[b.id] || b.id;
    return OWN.TOPICS.indexOf(id) >= 0 ? id : '';
  }
  /**
   * Minutes studied so far for each subject, by the ticks of the plan's days: those before `until` (all of them without it), and what
   * the learner's own plan brought with it from an earlier one (own.done). The exam weeks add nothing to CTFL: its hours are for studying it.
   */
  function ticked(kv, s, examDone, until) {
    s = settings(s);
    var got = Object.assign({}, s.own && s.own.done), o = { settings: s, examDone: examDone };
    rows(kv).forEach(function (r) {
      if (!/^plan:day:/.test(r.id) || !isIso(r.date) || r.date < s.start || (until && r.date >= until)) return;
      var day = dayPlan(r.date, o);
      day.blocks.forEach(function (b) {
        var t = (r.done || {})[b.id] ? topicOf(b) : '';
        if (t && !(t === 'ctfl' && day.phase !== 'ctfl')) got[t] = (got[t] || 0) + b.minutes;
      });
    });
    return got;
  }
  /** The study targets that go with a plan: minutes a day and a week, and the weekdays off (the spaced reviews skip them). */
  function targets(s) { s = settings(s); return s.own ? OWN.targets(s.own) : { dailyMinutes: 300, weeklyMinutes: 1560, restDays: [restWeekday(s.start)] }; }

  // ---------------------------------------------------------------- the start day: who is asked, and what is offered
  var PLAN_WORK = /^plan:(ch$|milestones$|day:)/;
  function rows(x) { return Array.isArray(x) ? x : Object.keys(x || {}).map(function (k) { return x[k]; }); }
  /** The learner ticked or wrote something in the plan (looking at it does not count). data: { kv: rows }, the store or a backup. */
  function planWork(data) { return rows((data || {}).kv).some(function (r) { return PLAN_WORK.test(r.id); }); }
  /**
   * saved = the plan:settings record; origin = plan:origin, written once per device (js/data/store.js).
   * 'set': the learner chose a start day. 'confirm': the plan was already followed here before the app asked ('old'), so it
   * stays as it was and one line asks whether that start is right. 'ask': everybody else; no dates are shown until a day is chosen.
   */
  function startState(saved, origin) {
    if (saved && isIso(saved.start)) return 'set';
    return origin && origin.kind === 'old' ? 'confirm' : 'ask';
  }
  /** plan:origin for this device's records, or for a backup: 'old' when the plan was ticked before a start day was ever saved. */
  function originOf(data) {
    var kv = rows((data || {}).kv), own = kv.filter(function (r) { return r.id === 'plan:origin'; })[0];
    if (own && own.kind) return own.kind;
    return planWork(data) && !kv.some(function (r) { return r.id === 'plan:settings' && isIso(r.start); }) ? 'old' : 'new';
  }
  /** The days offered as one-tap answers: today, whatever weekday it is, and the coming Saturday (the start that keeps Friday off). */
  function startOptions(today) {
    return [today, addDays(today, (6 - dow(today) + 7) % 7 || 7)].map(function (d) {
      return { date: d, when: d === today ? 'today' : d === addDays(today, 1) ? 'tomorrow' : 'saturday' };
    });
  }
  /** The range for a typed start day: a year each way, which is wide enough for "I already started" and catches a mistyped year. */
  function startRange(today) { return { min: addDays(today, -366), max: addDays(today, 366) }; }
  function startOk(date, today) { var r = startRange(today); return isIso(date) && addDays(date, 0) === date && date >= r.min && date <= r.max; }
  /**
   * First date of the 40-week schedule (the planner): the learner's own choice there, else their first study session, else
   * the plan's start day, else today. Never a date that belongs to somebody else.
   */
  function curriculumStart(o) { return o.planStart || o.firstSession || o.start || o.today; }
  /** Week number (1 = the week that starts on the start date), 0 before the start. */
  function weekIndex(start, date) { return date < start ? 0 : Math.floor(daysBetween(start, date) / 7) + 1; }
  /** A plan week: its 7 days from..to, and studyTo = its last study day (the review day and the day off come after it). */
  function weekRange(start, w) {
    var a = addDays(start, 7 * (w - 1));
    return { from: a, to: addDays(a, 6), studyTo: addDays(a, STUDY_DAYS - 1) };
  }

  /** The week after the recorded real CTFL exam (else week 8) is the bridge week of short courses. */
  function bridgeWeek(start, examDone) { return isIso(examDone) && examDone >= start ? Math.max(2, weekIndex(start, examDone) + 1) : 8; }

  /**
   * Phase of a date: before | ctfl (weeks 1-5) | exam (until the real CTFL exam) | bridge (the week after it) |
   * iti (preparation until the ITI date, or with no end when there is no date) | itiMonth (from the ITI date).
   * In a plan of the learner's own: before | ctfl | exam | iti | own (only the other subjects are left) | done.
   */
  function phaseOf(date, s, examDone) {
    s = settings(s);
    if (date < s.start) return 'before';
    if (s.own) return (ownPlan(s, examDone).days[date] || { phase: 'done' }).phase;
    if (s.itiDate && date >= s.itiDate) return 'itiMonth';
    var w = weekIndex(s.start, date), b = bridgeWeek(s.start, examDone);
    if (w < Math.min(6, b)) return 'ctfl';
    if (w < b) return 'exam';
    if (w === b) return 'bridge';
    return 'iti';
  }

  /** First chapter that is not marked done (1-6), or 0 when all six are done. */
  function currentChapter(ch) {
    ch = ch || {};
    for (var i = 1; i <= 6; i++) if ((ch[i] || {}).status !== 'done') return i;
    return 0;
  }
  /** Chapters that should already be finished at the start of week w but are not. */
  function behindChapters(ch, w) {
    ch = ch || {};
    var due = [];
    for (var k = 1; k < Math.min(w, 6); k++) due = due.concat((CTFL_WEEKS[k] || {}).finish || []);
    return due.filter(function (n) { return (ch[n] || {}).status !== 'done'; });
  }

  /**
   * Today's plan. o: { settings, chapters: {n: {status}}, examDone: 'YYYY-MM-DD' | '' }.
   * Returns { date, dow, week, day: 1-7 in the plan week, phase, step: the step (1-5) of the CTFL part, kind: before|study|review|rest|done,
   *           blocks: [{id, minutes, ...}], tasks, chapter, behind }.
   */
  function dayPlan(date, o) {
    o = o || {};
    var s = settings(o.settings), d = planDay(s.start, date), w = weekIndex(s.start, date), phase = phaseOf(date, s, o.examDone);
    var out = { date: date, dow: dow(date), week: w, day: d, phase: phase, kind: 'study', step: 0, blocks: [], tasks: [], chapter: 0, behind: [], start: s.start };
    if (phase === 'before') { out.kind = 'before'; return out; }
    if (s.own) return ownDay(out, s, o);
    if (phase === 'ctfl') out.step = w;
    if (d === REST_DAY) { out.kind = 'rest'; return out; }
    if (d === REVIEW_DAY) { out.kind = 'review'; out.blocks.push({ id: 'review', minutes: 60 }); return out; }
    var day = WEEK[d], short = s.fallback && (phase === 'ctfl' || phase === 'exam');
    if (phase === 'ctfl' || phase === 'exam') {
      var cw = CTFL_WEEKS[w] || null;
      out.chapter = currentChapter(o.chapters);
      out.behind = phase === 'ctfl' ? behindChapters(o.chapters, w) : [];
      out.tasks = phase === 'exam' ? ['examWindow'] : (cw ? cw.tasks.filter(function (t) { return t !== 'diag' || date === s.start; }) : []);
      out.blocks.push({ id: 'ctfl', minutes: short ? 150 : 180, chapters: cw ? cw.chapters : [], chapter: out.chapter });
    } else if (phase === 'bridge') {
      out.blocks.push({ id: 'courses', minutes: 180 });
    } else {
      out.blocks.push({ id: 'dsa', minutes: 60 });
      out.blocks.push({ id: 'cps', minutes: 60, sql: SQL_DAYS.indexOf(d) >= 0 });
      out.blocks.push({ id: 'interview', minutes: 60 });
    }
    out.blocks.push({ id: 'prog', minutes: 60, lang: day.prog });
    out.blocks.push({ id: 'lang', minutes: short ? 30 : 60, topic: day.lang });
    return out;
  }

  /** A day of the learner's own plan, in the shape dayPlan returns. */
  function ownDay(out, s, o) {
    var x = ownPlan(s, o.examDone).days[out.date];
    if (!x) { out.kind = 'done'; return out; }
    out.kind = x.kind; out.step = x.step;
    out.blocks = x.blocks.map(function (b) { return b.id === 'cps' ? { id: 'cps', minutes: b.minutes, sql: !s.own.hours.sql && x.n % 2 === 0 } : { id: b.id, minutes: b.minutes }; });
    var ctfl = out.blocks.filter(function (b) { return b.id === 'ctfl'; })[0], cw = CTFL_WEEKS[x.step] || null;
    if (!ctfl) return out;
    ctfl.chapters = cw ? cw.chapters : []; ctfl.chapter = out.chapter = currentChapter(o.chapters);
    out.behind = cw ? behindChapters(o.chapters, x.step) : [];
    out.tasks = cw ? cw.tasks.filter(function (t) { return t !== 'diag' || x.n === 1; }) : ['examWindow'];
    return out;
  }

  /** The stage that begins on a study day ('ctfl1' … 'ctfl5', 'exam', 'bridge', 'iti', 'own'), or '' on a day that begins none. */
  function stageStart(date, o) {
    var key = function (d) { return d.phase === 'ctfl' ? 'ctfl' + d.step : d.phase; }, now = dayPlan(date, o);
    if (now.kind !== 'study') return '';
    for (var k = 1; k <= 14; k++) {
      var was = dayPlan(addDays(date, -k), o);
      if (was.kind === 'before') break;
      if (was.kind === 'study') return key(was) === key(now) ? '' : key(now);
    }
    return key(now);
  }

  /**
   * Countdowns for a date: days until the plan starts, until the real CTFL exam window opens (week 6, the plan's
   * "end of January or early February") and until the ITI date (null when there is no date). Once the real exam is
   * recorded, its date replaces the CTFL countdown. Days never go below 0. In a plan of the learner's own the window opens when the
   * CTFL hours are done ('' without CTFL), and end = the last study day of the whole plan ('' in the ready plan).
   */
  function countdowns(date, s, examDone) {
    s = settings(s);
    var mine = ownPlan(s, examDone), win = mine ? mine.examFrom : weekRange(s.start, 6).from, left = function (to) { return Math.max(0, daysBetween(date, to)); };
    var c = { start: s.start, startDays: left(s.start), ctflWindow: win, ctflDays: isIso(examDone) || !win ? null : left(win),
      examDone: isIso(examDone) ? examDone : '', iti: s.itiDate, itiDays: s.itiDate ? left(s.itiDate) : null };
    if (mine) { c.end = mine.end; c.endDays = mine.end ? left(mine.end) : null; }
    return c;
  }

  /** Planned net minutes for a date (0 on the day off and before the start). */
  function plannedMinutes(date, o) { return dayPlan(date, o).blocks.reduce(function (t, b) { return t + b.minutes; }, 0); }

  // ---------------------------------------------------------------- exams
  /**
   * The booking rule from the plan: count each official sample set once (its first recorded attempt), and only when it
   * was closed book, within the time limit and scored 30/40 or more. passed = two such sets.
   */
  function bookingGate(exams) {
    exams = exams || [];
    var first = CTFL.firstOfficialIds(exams);
    var sets = CTFL.SAMPLE_SETS.map(function (set) {
      var e = exams.filter(function (x) { return x.id === first[set]; })[0];
      if (!e) return { set: set, recorded: false, counts: false };
      var why = CTFL.gateReason(e, first);
      return { set: set, recorded: true, id: e.id, date: String(e.finishedAt || '').slice(0, 10), score: e.score, counts: !why, why: why };
    });
    var counted = sets.filter(function (x) { return x.counts; }).length;
    return { sets: sets, counted: counted, need: BOOK.sets, passed: counted >= BOOK.sets, score: BOOK.score, of: BOOK.of };
  }

  /** The SW Trainer CTFL mocks taken on or after the plan start (finalized), oldest first: the plan's mock 1 and mock 2. */
  function appMocks(exams, start) {
    return (exams || []).filter(function (e) { return e.mode === 'ctfl' && e.finalized && String(e.finishedAt || '').slice(0, 10) >= start; })
      .sort(function (a, b) { return a.finishedAt < b.finishedAt ? -1 : 1; });
  }

  // ---------------------------------------------------------------- practice per chapter
  /**
   * "Questions in SW Trainer: how many right out of how many" per CTFL chapter. A question counts once, by its latest
   * attempt that is graded; it is right when the MCQ was correct or the written score reached 80%.
   */
  function chapterPractice(questions, attempts) {
    var chOf = {}, out = {};
    CHAPTERS.forEach(function (c) { out[c.n] = { total: 0, answered: 0, right: 0 }; });
    (questions || []).forEach(function (q) {
      if (q.subject !== 'ctfl') return;
      var c = CTFL.chapterOf(q); if (!out[c]) return;
      chOf[q.id] = c; out[c].total++;
    });
    var latest = {};
    (attempts || []).forEach(function (a) {
      if (a.historical || !chOf[a.questionId]) return;
      var s = a.assessment || {};
      if (s.mode !== 'auto-mcq' && !(s.score != null && s.max)) return;
      var cur = latest[a.questionId];
      if (!cur || String(a.timestamp || '') >= String(cur.timestamp || '')) latest[a.questionId] = a;
    });
    Object.keys(latest).forEach(function (qid) {
      var a = latest[qid], s = a.assessment, r = out[chOf[qid]];
      r.answered++;
      if (s.mode === 'auto-mcq' ? s.correct === true : s.score / s.max >= 0.8) r.right++;
    });
    return out;
  }

  return {
    START: START, ITI_DATE: ITI_DATE, BOOK: BOOK, CHAPTERS: CHAPTERS, CTFL_WEEKS: CTFL_WEEKS, WEEK: WEEK, SQL_DAYS: SQL_DAYS,
    STUDY_DAYS: STUDY_DAYS, REVIEW_DAY: REVIEW_DAY, REST_DAY: REST_DAY, LINKS: LINKS, STEPS: STEPS, STATUSES: STATUSES, MILESTONES: MILESTONES,
    defaultIti: defaultIti, ownPlan: ownPlan, targets: targets, topicOf: topicOf, ticked: ticked, planWork: planWork, startState: startState, originOf: originOf,
    startOptions: startOptions, startRange: startRange, startOk: startOk, curriculumStart: curriculumStart,
    isIso: isIso, addDays: addDays, dow: dow, planDay: planDay, restWeekday: restWeekday, weekStart: weekStart, settings: settings, weekIndex: weekIndex, weekRange: weekRange,
    bridgeWeek: bridgeWeek, phaseOf: phaseOf, currentChapter: currentChapter, behindChapters: behindChapters, dayPlan: dayPlan, stageStart: stageStart, daysBetween: daysBetween,
    plannedMinutes: plannedMinutes, countdowns: countdowns, bookingGate: bookingGate, appMocks: appMocks, chapterPractice: chapterPractice
  };
});
