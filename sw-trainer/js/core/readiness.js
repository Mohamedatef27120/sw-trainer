/* Job readiness: evidence per market skill, computed from saved records only. Pure & testable.
   It never creates, edits or scores records, and it never merges evidence into one readiness percentage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ctfl.js'), require('./gates.js'));
  else { root.BI = root.BI || {}; root.BI.readiness = factory(root.BI.ctfl, root.BI.gates); }
})(typeof self !== 'undefined' ? self : this, function (CTFL, GATES) {
  'use strict';

  /** Same pass line as rules.masteryEvidence: a scored attempt counts when score / max >= 0.8. */
  var PASS_RATIO = 0.8;
  /** Market counts come from a dated sample: reports/egypt_qa_listings_2026-12.csv, listings L01–L25. */
  var SAMPLE = { listings: 25, date: '2026-12-17', report: 'reports/JOB_MARKET_EGYPT.md' };

  // tier: essential | frequent | competitive | applying. listings: how many of the 25 sampled listings name the skill.
  // answers: which questions count (subjects, explicit ids, or an id pattern). practice: which saved records count.
  var SKILLS = [
    { id: 'testcases', tier: 'essential', listings: 9, en: 'Test case design and execution', ar: 'تصميم وتنفيذ الـtest cases',
      answers: { pattern: '^(MN-\\d+|CT-[6-9]\\d\\d)$' },
      practice: [{ kind: 'tcExecuted' }, { kind: 'tcDesigned' }, { kind: 'labs', weeks: [1, 2, 3, 4] }, { kind: 'extSubject', subject: 'manual' }],
      info: ['tcImported'], href: '#/testcases' },
    { id: 'defects', tier: 'essential', listings: 13, en: 'Defect reporting', ar: 'كتابة الـbug reports',
      answers: { pattern: '^(CT-14\\d\\d|MN-2\\d\\d|MN-14\\d\\d)$' },
      practice: [{ kind: 'bugsObserved' }, { kind: 'ext', ids: ['EXT-39'] }], info: ['bugsHypothetical'], href: '#/bugs' },
    { id: 'process', tier: 'essential', listings: 7, en: 'SDLC/STLC, requirements and acceptance criteria', ar: 'الـSDLC/STLC والمتطلبات والـacceptance criteria',
      answers: { subjects: ['ctfl'], pattern: '^EN-31\\d\\d$' }, practice: [{ kind: 'examsCtfl' }], info: ['ctflGate'], href: '#/exams' },
    { id: 'english', tier: 'essential', listings: 6, en: 'English communication', ar: 'التواصل بالإنجليزي', unmeasured: true, info: ['writingTasks', 'speakingDrills'], href: '#/speaking' },
    { id: 'selenium', tier: 'frequent', listings: 12, en: 'Selenium with Java', ar: 'Selenium بـJava',
      answers: { subjects: ['java', 'automation'] }, practice: [{ kind: 'labs', weeks: [11, 12, 13, 14, 15] }, { kind: 'extSubject', subject: 'automation' }], href: '#/labs' },
    { id: 'mobile', tier: 'frequent', listings: 7, en: 'Mobile testing', ar: 'اختبار الموبايل',
      answers: { ids: ['NF-8402', 'NF-8403'] }, practice: [{ kind: 'labs', ids: ['LAB-084'] }, { kind: 'ext', ids: ['EXT-40', 'EXT-41'] }], href: '#/labs/ext/EXT-40' },
    { id: 'tracker', tier: 'frequent', listings: 5, en: 'Jira or another defect tracker', ar: 'Jira أو أداة تتبع عيوب',
      answers: { ids: ['MN-1402', 'CT-1402'] }, practice: [{ kind: 'ext', ids: ['EXT-39', 'EXT-43'] }], href: '#/labs/ext/EXT-39' },
    { id: 'api', tier: 'frequent', listings: 5, en: 'API testing (Postman)', ar: 'اختبار الـAPI بـPostman',
      answers: { subjects: ['api'] }, practice: [{ kind: 'apiLogs' }, { kind: 'extSubject', subject: 'api' }], href: '#/labs/api' },
    { id: 'sql', tier: 'frequent', listings: 4, en: 'SQL and database checks', ar: 'SQL وفحص قواعد البيانات',
      answers: { subjects: ['sql'] }, practice: [{ kind: 'sqlRuns' }], href: '#/labs/sql' },
    { id: 'git', tier: 'frequent', listings: 4, en: 'Git', ar: 'Git',
      answers: { ids: ['EN-3201', 'EN-3103', 'EN-3301'] }, practice: [{ kind: 'labs', weeks: [7] }], href: '#/curriculum' },
    { id: 'agile', tier: 'frequent', listings: 3, en: 'Agile and Scrum', ar: 'Agile وScrum',
      answers: { ids: ['EN-3101', 'EN-3102', 'EN-3202', 'EN-3203', 'CT-202', 'CT-305', 'CT-1001'] }, practice: [{ kind: 'ext', ids: ['EXT-43'] }], href: '#/labs/ext/EXT-43' },
    { id: 'ci', tier: 'competitive', listings: 3, en: 'CI/CD (Jenkins, GitHub Actions)', ar: 'الـCI/CD (Jenkins وGitHub Actions)',
      answers: { ids: ['AU-7301', 'AU-7302'] }, practice: [{ kind: 'labs', weeks: [15] }], href: '#/labs' },
    { id: 'performance', tier: 'competitive', listings: 4, en: 'Performance basics (on ShopLab only)', ar: 'أساسيات الأداء (على ShopLab بس)',
      answers: { pattern: '^NF-8[13]\\d\\d$' }, practice: [{ kind: 'labs', ids: ['LAB-081', 'LAB-082', 'LAB-083'] }], href: '#/labs' },
    { id: 'ai', tier: 'competitive', listings: 4, en: 'AI-assisted testing (CT-GenAI)', ar: 'الاختبار بمساعدة الـAI (CT-GenAI)',
      answers: { subjects: ['genai'] }, practice: [{ kind: 'labs', weeks: [16] }], href: '#/labs' },
    { id: 'compat', tier: 'competitive', listings: 2, en: 'Cross-browser and compatibility', ar: 'التوافق بين المتصفحات',
      answers: { ids: ['NF-8401', 'NF-8404'] }, practice: [{ kind: 'ext', ids: ['EXT-42'] }], href: '#/labs/ext/EXT-42' },
    { id: 'cv', tier: 'applying', listings: null, en: 'CV, LinkedIn and GitHub portfolio', ar: 'الـCV وLinkedIn والـportfolio على GitHub',
      answers: { ids: ['HR-9601', 'HR-9802', 'HR-9803'] }, practice: [{ kind: 'ext', ids: ['EXT-44'] }], href: '#/labs/ext/EXT-44' },
    { id: 'interview', tier: 'applying', listings: null, en: 'HR and behavioural interview answers', ar: 'أسئلة الـHR والمقابلة الشخصية',
      answers: { subjects: ['capstone'] }, practice: [], href: '#/exams' }
  ];

  function isImported(tc) { return /imported/i.test(tc.fieldsOrigin || ''); }
  function hasEvidence(tc) { return (tc.evidence || []).length > 0 || !!(tc.evidenceNote || '').trim(); }

  /** An attempt is current, independent evidence only when it was not imported as history, had no hint or prior model answer, and passed. */
  function passedIndependently(a) {
    if (!a || a.historical || a.assistance !== 'independent') return false;
    var s = a.assessment || {};
    if (s.mode === 'auto-mcq') return s.correct === true;
    return s.score != null && !!s.max && s.score / s.max >= PASS_RATIO;
  }

  function matcher(spec, subjectOf) {
    if (!spec) return function () { return false; };
    var re = spec.pattern ? new RegExp(spec.pattern) : null;
    return function (qid) {
      return (spec.ids || []).indexOf(qid) >= 0 || (re ? re.test(qid) : false) || (spec.subjects || []).indexOf(subjectOf[qid]) >= 0;
    };
  }

  /** The CTFL gate from js/core/gates.js — the same rule the dashboard uses: the plan's booking rule (ASSESSMENT.md, since
      2026-12-18): two different official sample sets, first attempts, closed book, within time, 30/40 or more. */
  function ctflGatePassed(d) {
    return GATES.evaluate(Array.isArray(d) ? { exams: d } : d)[0].passed;
  }

  function practiceCount(p, d, opts) {
    var done = function (rec) { return !!rec && rec.status === 'Completed'; };
    switch (p.kind) {
      case 'tcDesigned': return d.testCases.filter(function (t) { return !isImported(t); }).length;
      case 'tcExecuted': return d.testCases.filter(function (t) { return !isImported(t) && (t.status === 'Pass' || t.status === 'Fail') && hasEvidence(t); }).length;
      case 'bugsObserved': return d.bugs.filter(function (b) { return b.kind === 'observed' && (!opts.validateBug || !opts.validateBug(b).length); }).length;
      case 'sqlRuns': return d.sqlRuns.filter(function (r) { return (r.actual || '').trim() && !/^Not run/i.test(r.env || ''); }).length;
      case 'apiLogs': return d.apiLogs.filter(function (r) { return r.result === 'Pass' || r.result === 'Fail'; }).length;
      case 'examsCtfl': return d.exams.filter(function (e) { return e.finalized && (e.mode === 'ctfl' || e.mode === 'ctfl-official') && e.independent; }).length;
      case 'labs': return d.labTasks.filter(function (l) {
        return ((p.weeks || []).indexOf(l.week) >= 0 || (p.ids || []).indexOf(l.id) >= 0) && done(d.kv['lab:' + l.id]);
      }).length;
      case 'ext': return (p.ids || []).filter(function (id) { return done(d.kv['ext:' + id]); }).length;
      case 'extSubject': return d.practiceTasks.filter(function (t) { return t.subject === p.subject && done(d.kv['ext:' + t.id]); }).length;
      default: return 0;
    }
  }

  function infoValue(key, d) {
    switch (key) {
      case 'bugsHypothetical': return d.bugs.filter(function (b) { return b.kind === 'hypothetical'; }).length;
      case 'tcImported': return d.testCases.filter(isImported).length;
      case 'ctflGate': return ctflGatePassed(d);
      case 'speakingDrills': return Object.keys(d.kv).filter(function (k) { return /^speak:/.test(k); }).length;
      case 'writingTasks': {
        var w = {}; d.questions.forEach(function (q) { if (q.subject === 'english' && q.type === 'written') w[q.id] = 1; });
        return d.attempts.filter(function (a) { return !a.historical && w[a.questionId] && a.feedbackDetail; }).length;
      }
      default: return null;
    }
  }

  /**
   * data: { questions:[{id,subject}], attempts, exams, testCases, bugs, sqlRuns, apiLogs, labTasks:[{id,week}], practiceTasks:[{id,subject}], kv:{id:record} }
   * opts: { validateBug: fn(bug) -> [problems] }
   */
  function compute(data, opts) {
    opts = opts || {};
    var d = {};
    ['questions', 'attempts', 'exams', 'testCases', 'bugs', 'sqlRuns', 'apiLogs', 'labTasks', 'practiceTasks', 'weaknesses', 'reviews'].forEach(function (k) { d[k] = (data && data[k]) || []; });
    d.kv = (data && data.kv) || {};
    d.correctOf = (data && data.correctOf) || {};
    var subjectOf = {};
    d.questions.forEach(function (q) { subjectOf[q.id] = q.subject; });
    var passedIds = {};
    d.attempts.forEach(function (a) { if (passedIndependently(a)) passedIds[a.questionId] = 1; });
    var historical = d.attempts.filter(function (a) { return a.historical; }).length;
    var assisted = d.attempts.filter(function (a) { return !a.historical && a.assistance !== 'independent'; }).length;

    var rows = SKILLS.map(function (s) {
      var m = matcher(s.answers, subjectOf);
      var pool = d.questions.filter(function (q) { return m(q.id); }).map(function (q) { return q.id; });
      var answered = pool.filter(function (id) { return passedIds[id]; });
      var practice = (s.practice || []).map(function (p) { return { kind: p.kind, count: practiceCount(p, d, opts) }; });
      var practiceTotal = practice.reduce(function (t, p) { return t + p.count; }, 0);
      var info = {};
      (s.info || []).forEach(function (k) { info[k] = infoValue(k, d); });
      var status;
      if (s.unmeasured) status = 'unmeasured';
      else if (!(s.practice || []).length) status = answered.length ? 'answersNoPracticeSource' : 'none';
      else if (answered.length && practiceTotal) status = 'both';
      else if (answered.length) status = 'answersOnly';
      else if (practiceTotal) status = 'practiceOnly';
      else status = 'none';
      return { id: s.id, tier: s.tier, listings: s.listings, en: s.en, ar: s.ar, href: s.href, status: status,
        answers: { passed: answered.length, pool: pool.length, ids: answered }, practice: practice, practiceTotal: practiceTotal, info: info };
    });
    return { rows: rows, historicalAttempts: historical, assistedAttempts: assisted, sample: SAMPLE, passRatio: PASS_RATIO };
  }

  return { SKILLS: SKILLS, SAMPLE: SAMPLE, PASS_RATIO: PASS_RATIO, compute: compute, passedIndependently: passedIndependently, ctflGatePassed: ctflGatePassed };
});
