/* Application store: cached collections, idempotent seeding, domain operations, backup/restore. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var U = BI.util, R = BI.rules, IM = BI.importer, LP = BI.logparser, EX = BI.exporters;
  var SEED_VERSION = 'seed-2026-12-18-v7';
  var DEFAULT_SETTINGS = { id: 'settings', lang: 'ar', theme: 'auto', restDays: [5], round: 1, dailyMinutes: 300, weeklyMinutes: 1560,
    pomodoroFocus: 50, pomodoroBreak: 10, pomodoroEnabled: false, shoplabUrl: 'http://127.0.0.1:8765', newCardsPerDay: 10 };

  var C = null;          // content
  var backend = null;
  var S = {};            // cache: store -> {id: obj}
  var listeners = [];
  var writeErrors = [];

  function list(store) { return Object.keys(S[store] || {}).map(function (k) { return S[store][k]; }); }
  function get(store, id) { return (S[store] || {})[id] || null; }
  function emit(what) { listeners.forEach(function (fn) { try { fn(what); } catch (e) { console.error(e); } }); }
  function onChange(fn) { listeners.push(fn); }

  function put(store, obj, opts) {
    if (!obj || obj.id == null) throw new Error('Record without id in ' + store);
    obj.updatedAt = new Date().toISOString();
    if (opts && opts.seeded) obj.seeded = true; else delete obj.seeded; // seeded defaults never win over restored data
    S[store][obj.id] = obj;
    var p = backend.put(store, obj).catch(function (e) { writeErrors.push(e); console.error('write failed', store, e); emit('error'); throw e; });
    emit(store);
    return p;
  }
  function putMany(store, arr) {
    arr.forEach(function (o) { S[store][o.id] = o; });
    return backend.putMany(store, arr).then(function () { emit(store); });
  }
  function del(store, id) { delete S[store][id]; emit(store); return backend.del(store, id); }

  function settings() { return Object.assign({}, DEFAULT_SETTINGS, get('kv', 'settings') || {}); }
  function setSettings(patch) { return put('kv', Object.assign(settings(), patch, { id: 'settings' })); }
  function today() { return U.isoDate(new Date()); }

  function log(type, text, ref) {
    var a = { id: U.uid('act'), ts: new Date().toISOString(), type: type, text: text, ref: ref || null };
    return put('activity', a);
  }

  // ---------------------------------------------------------------- seeding (idempotent)
  function seed() {
    var meta = get('kv', 'seed');
    var tasks = [];
    var imp = JSON.parse(JSON.stringify(C.logImport));
    var state = { attempts: list('attempts'), weaknesses: list('weaknesses'), reviews: list('reviews'), questions: [], testCases: list('testCases') };
    var res = IM.merge(state, imp);
    ['attempts', 'weaknesses', 'reviews', 'testCases'].forEach(function (k) {
      var changed = state[k].filter(function (x) { return !S[k][x.id] || res.report.updated[k]; });
      if (changed.length) tasks.push(putMany(k, changed));
    });
    var cards = (C.flashcards || []).filter(function (f) { return !S.flashcards[f.id]; }).map(function (f) {
      return Object.assign({}, f, { due: today(), ease: 2.5, interval: 0, reps: 0, history: [], seeded: true, updatedAt: new Date(0).toISOString() });
    });
    if (cards.length) tasks.push(putMany('flashcards', cards));
    // Corrected card text reaches cards from earlier content versions. Only content fields change; due date, ease, reps,
    // history and archived stay. A studied card has lost its 'seeded' flag (put() drops it), so the test is the id:
    // content cards keep their FC-NNN id; learner cards are FC-U-… with source 'learner' and are never touched.
    var FC_FIELDS = ['front', 'back', 'explainAr', 'example', 'topic', 'day'];
    var corrected = (C.flashcards || []).map(function (f) {
      var s = S.flashcards[f.id];
      if (!s || s.source === 'learner' || /^FC-U-/.test(s.id)) return null;
      if (!FC_FIELDS.some(function (k) { return (s[k] || '') !== (f[k] || ''); })) return null;
      var n = Object.assign({}, s, { contentUpdatedAt: new Date().toISOString() });
      FC_FIELDS.forEach(function (k) { n[k] = f[k] || ''; });
      return n;
    }).filter(Boolean);
    if (corrected.length) {
      tasks.push(putMany('flashcards', corrected));
      tasks.push(log('import', 'Flashcard text updated from the content correction (study history kept): ' + corrected.map(function (c) { return c.id; }).join(', ')));
    }
    if (!get('kv', 'position')) {
      var cp = C.checkpoint || {};
      tasks.push(put('kv', { id: 'position', sessionId: cp.studySessionId || 'S001', step: cp.lab ? 'practical' : 'questions',
        source: cp.source || 'default', nextActionAr: cp.nextActionAr || '', labStatus: cp.lab || null, importedCheckpointId: cp.raw ? cp.id : null }, { seeded: true }));
      if (cp.raw) tasks.push(put('checkpoints', { id: 'CP-IMPORTED', type: 'imported', date: cp.date, sessionId: cp.studySessionId, blockId: cp.blockId,
        text: cp.raw, source: cp.source, nextActionAr: cp.nextActionAr }));
    }
    if (!meta || meta.version !== SEED_VERSION) {
      tasks.push(put('kv', { id: 'seed', version: SEED_VERSION, at: new Date().toISOString(), report: res.report }));
      if (!meta) tasks.push(log('import', 'Curriculum loaded: ' + C.sessions.length + ' sessions, ' + C.questions.length + ' questions' +
        (C.logImport.attempts.length ? '; ' + C.logImport.attempts.length + ' log attempts, ' + C.logImport.weaknesses.length + ' weaknesses, ' + C.logImport.reviews.length + ' reviews from ' + C.meta.log
          : '')));
      else tasks.push(log('import', 'Content updated (' + SEED_VERSION + '): ' + C.questions.length + ' questions, ' + (C.flashcards || []).length + ' flashcards, ' +
        ((C.practice && C.practice.tasks) || []).length + ' external practice tasks'));
    }
    return Promise.all(tasks).then(function () { return res.report; });
  }

  /**
   * Written once per device: was the plan already being followed here before the app asked for a start day? 'old' keeps the
   * plan it showed and asks to confirm it; 'new' is asked «When will you start?» (js/core/plan.js startState). Fixed at the
   * first start, so a new learner who ticks a chapter before choosing a day is still asked.
   */
  function ensurePlanOrigin() {
    if (get('kv', 'plan:origin')) return Promise.resolve();
    // a full disk must not stop the app from opening: the answer is in memory for this visit
    return put('kv', { id: 'plan:origin', kind: BI.plan.originOf(S), at: new Date().toISOString() }).catch(function () {});
  }

  /**
   * Everybody trains in round 1 until they raise it in the settings. Up to v8.4.1 the app began in round 2, so on a device
   * from before: with nothing answered yet the round goes back to 1, and with answers it stays the one they carry.
   */
  function ensureRound() {
    var saved = (get('kv', 'settings') || {}).round, atts = list('attempts');
    if (!atts.length ? saved !== 2 : saved != null) return Promise.resolve();
    return setSettings({ round: atts.length ? lastRound(atts) : 1 }).catch(function () {});
  }
  /** The round that new answers belong to: the highest one, and at least the second after a scored first round from a log. */
  function lastRound(atts) { return atts.reduce(function (m, a) { return Math.max(m, a.historical ? 2 : a.round || 1); }, 1); }

  var mySources = null;
  /** The learner's own study sources (js/core/ownsources.js): the record in this browser, else the file of a private copy, else none. */
  function loadOwnSources() {
    if (!BI.ownsources) return;   // an index.html from before v8.3, still in the browser's cache just after a release
    mySources = BI.ownsources.clean(get('kv', 'own:sources')) || BI.ownsources.clean(BI.ownSourcesFile);
    if (mySources) BI.ownsources.apply(C, mySources);
    if (BI.i18n) BI.i18n.own(mySources ? mySources.text : null);
  }
  function ownSources() { return mySources; }

  function init(content) {
    C = content;
    return BI.db.open().then(function (b) {
      backend = b;
      if (b.persistent && root.navigator && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      return Promise.all(BI.db.STORES.map(function (s) {
        return b.all(s).then(function (rows) { S[s] = {}; rows.forEach(function (r) { S[s][r.id] = r; }); });
      }));
    }).then(seed).then(ensurePlanOrigin).then(ensureRound).then(loadOwnSources).then(function () { return { persistent: backend.persistent, reason: backend.reason || null }; });
  }

  // ---------------------------------------------------------------- questions
  function questions() {
    var map = {};
    C.questions.forEach(function (q) { map[q.id] = q; });
    list('questions').forEach(function (q) { map[q.id] = q; });
    return Object.keys(map).map(function (k) { return map[k]; });
  }
  function question(id) { return get('questions', id) || C.questions.filter(function (q) { return q.id === id; })[0] || null; }
  function saveCustomQuestion(q) {
    if (!q.id) q.id = 'CQ-' + U.hash(q.promptEn + q.promptAr + Date.now()).slice(0, 8).toUpperCase();
    q.source = q.source || 'Custom (learner)'; q.version = q.version || 'custom-1';
    return put('questions', q).then(function () { return q; });
  }

  // ---------------------------------------------------------------- attempts
  function attemptsFor(qid, round) {
    return list('attempts').filter(function (a) { return a.questionId === qid && (round == null || a.round === round); })
      .sort(function (a, b) { return a.attemptNo - b.attemptNo; });
  }
  /** Records the learner's original answer immutably. Feedback is attached separately via attachFeedback. */
  function recordAttempt(o) {
    var round = o.round || settings().round;
    var prior = attemptsFor(o.questionId, round);
    var seenModel = prior.some(function (a) { return a.modelShown; });
    var a = {
      id: 'ATT-APP-' + U.uid('a'), questionId: o.questionId, round: round, attemptNo: prior.length ? prior[prior.length - 1].attemptNo + 1 : 1,
      source: 'SW Trainer', historical: false, originalAnswer: o.answer, selectedOption: o.selectedOption || null,
      hintUsed: !!o.hintUsed, hints: o.hints || [],
      assistance: seenModel ? 'after-correction' : (o.hintUsed ? 'hint' : 'independent'),
      context: o.context || 'training', sessionId: o.sessionId || null, checkpoint: o.checkpointLabel || '',
      timestamp: new Date().toISOString(), assessment: { mode: 'pending', score: null, max: null }, feedback: '', weaknessIds: [], modelShown: false
    };
    var q = question(o.questionId);
    if (q && q.options && q.options.length && o.selectedOption) {
      a.assessment = { mode: 'auto-mcq', correct: o.selectedOption === q.correct, score: null, max: null, text: o.selectedOption === q.correct ? 'Correct option' : 'Incorrect option (' + o.selectedOption + ', correct ' + q.correct + ')' };
    }
    return put('attempts', a).then(function () { log('attempt', a.questionId + ' attempt ' + a.attemptNo + ' (' + a.assistance + ')', a.id); return a; });
  }
  /** Coach/self feedback lives beside, never inside, the original answer. */
  function attachFeedback(attemptId, fb) {
    var a = get('attempts', attemptId);
    if (!a) throw new Error('attempt not found');
    var q = question(a.questionId) || {};
    var n = Object.assign({}, a, {
      feedback: fb.text || a.feedback, feedbackDetail: fb.detail || a.feedbackDetail || null,
      assessment: Object.assign({}, a.assessment, fb.assessment || {}), modelShown: true,
      modelEn: q.modelEn || '', explainAr: q.explainAr || '', reviewNotes: fb.reviewNotes || a.reviewNotes || ''
    });
    n.originalAnswer = a.originalAnswer; // immutable
    return put('attempts', n).then(function () { return n; });
  }

  // ---------------------------------------------------------------- weaknesses & reviews
  function nextWeaknessId() {
    var max = 0; list('weaknesses').forEach(function (w) { var m = /^W-(\d+)$/.exec(w.id); if (m) max = Math.max(max, +m[1]); });
    return 'W-' + U.pad3(max + 1);
  }
  function createWeakness(o) {
    var w = { id: nextWeaknessId(), title: o.title, questionIds: o.questionIds || [], relatedQuestionIds: [], taskIds: o.taskIds || [],
      description: o.description || '', originalMistake: o.originalMistake || '', correctExplanation: o.correctExplanation || '',
      reassessmentPlan: o.reassessmentPlan || '', priority: o.priority || 'Medium', status: 'Open', source: 'SW Trainer',
      history: [{ id: U.uid('wh'), date: today(), type: 'created', note: o.note || 'Created in SW Trainer' }], reassessments: [] };
    return put('weaknesses', w).then(function () { log('weakness', 'Created ' + w.id + ' — ' + w.title, w.id); return w; });
  }
  function linkWeakness(wid, o) {
    var w = Object.assign({}, get('weaknesses', wid));
    if (o.questionId && w.questionIds.indexOf(o.questionId) < 0 && !o.asReassessment) w.questionIds = w.questionIds.concat([o.questionId]);
    if (o.taskId && w.taskIds.indexOf(o.taskId) < 0) w.taskIds = w.taskIds.concat([o.taskId]);
    w.history = w.history.concat([{ id: U.uid('wh'), date: today(), type: o.type || 'linked', note: o.note || '' }]);
    return put('weaknesses', w);
  }
  function addReassessment(wid, r) {
    var w = Object.assign({}, get('weaknesses', wid));
    var own = w.questionIds.concat(w.relatedQuestionIds || []);
    var rec = Object.assign({ id: U.uid('ra'), date: today(), source: 'app', newScenario: own.indexOf(r.questionId) < 0 }, r);
    w.reassessments = (w.reassessments || []).concat([rec]);
    w.history = w.history.concat([{ id: U.uid('wh'), date: today(), type: 'reassessment', note: (r.questionId || '') + ' — ' + (rec.passed ? 'passed' : 'not passed') + (rec.independent ? ', independent' : ', assisted') + (r.note ? ' — ' + r.note : '') }]);
    if (!rec.passed) w.status = 'Needs Practice';
    else if (rec.independent && rec.newScenario && w.status !== 'Mastered') w.status = 'Pending Reassessment';
    else if (w.status === 'Open') w.status = 'Improving';
    return put('weaknesses', w).then(function () { return w; });
  }
  function setWeaknessStatus(wid, status, note) {
    var w = Object.assign({}, get('weaknesses', wid));
    if (status === 'Mastered' && !R.canMarkMastered(w)) return Promise.reject(new Error('masteryEvidenceMissing'));
    w.status = status;
    w.history = w.history.concat([{ id: U.uid('wh'), date: today(), type: 'status', note: 'Status → ' + status + (note ? ': ' + note : '') }]);
    return put('weaknesses', w);
  }
  function scheduleReviews(o) {
    var dates = R.reviewDates(o.from || today(), settings().restDays);
    var recs = dates.map(function (d, i) {
      return { id: IM.reviewId(o.originRef, d), originRef: o.originRef, weaknessIds: o.weaknessIds || [], topic: o.topic || '', due: d,
        interval: ['1 day', '3 days', '7 days', '14 days'][i], status: 'Pending', evidence: '', source: 'SW Trainer', history: [] };
    }).filter(function (r) { return !S.reviews[r.id]; });
    return putMany('reviews', recs).then(function () { return recs; });
  }
  function completeReview(id, o) {
    var r = Object.assign({}, get('reviews', id));
    r.status = o.passed ? 'Done' : 'Done (needs practice)';
    r.evidence = o.evidence || ''; r.completedAt = today(); r.attemptId = o.attemptId || null;
    r.history = (r.history || []).concat([{ date: today(), passed: !!o.passed, note: o.evidence || '' }]);
    var tasks = [put('reviews', r)];
    if (!o.passed) (r.weaknessIds || []).forEach(function (wid) {
      if (S.weaknesses[wid]) tasks.push(setWeaknessStatus(wid, 'Needs Practice', 'Review ' + (r.legacyId || r.id) + ' not passed'));
    });
    if (!o.passed) tasks.push(scheduleReviews({ originRef: r.originRef + '-retry-' + today(), weaknessIds: r.weaknessIds, topic: r.topic }));
    return Promise.all(tasks);
  }
  function dueReviews(day) {
    day = day || today();
    return list('reviews').filter(function (r) { return r.status === 'Pending' && r.due <= day; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  }

  // ---------------------------------------------------------------- blocks / position / checkpoints
  function blockStatus() { var o = {}; list('blockStatus').forEach(function (b) { o[b.id] = b; }); return o; }
  function setBlockStatus(id, status, note, evidence) {
    if (status === 'Completed' && !String(note || '').trim() && !(evidence && evidence.length)) return Promise.reject(new Error('blockEvidenceRequired'));
    if (status === 'Blocked' && !String(note || '').trim()) return Promise.reject(new Error('blockReasonRequired'));
    var cur = get('blockStatus', id) || { id: id, history: [] };
    var n = Object.assign({}, cur, { status: status, note: note || '', evidence: evidence || cur.evidence || [], date: today() });
    n.history = (cur.history || []).concat([{ date: today(), status: status, note: note || '' }]);
    return put('blockStatus', n).then(function () { log('block', id + ' → ' + status, id); });
  }
  function position() { return get('kv', 'position'); }
  function setPosition(patch) { return put('kv', Object.assign({}, position(), patch, { id: 'position', at: new Date().toISOString() })); }
  function sessionPlan(sessionId) { return get('kv', 'plan:' + sessionId); }
  function setSessionPlan(sessionId, plan) { return put('kv', Object.assign({ id: 'plan:' + sessionId }, plan)); }
  function saveCheckpoint(cp) {
    cp.id = cp.id || 'CP-' + U.uid('c'); cp.date = cp.date || today(); cp.type = cp.type || 'session-end';
    return put('checkpoints', cp).then(function () { log('checkpoint', 'Checkpoint ' + (cp.sessionLabel || cp.sessionId), cp.id); return cp; });
  }

  // ---------------------------------------------------------------- study sessions
  function addStudySession(rec) {
    rec.id = rec.id || 'SS-' + U.uid('s');
    rec.date = rec.date || U.isoDate(new Date(rec.start || Date.now()));
    return put('studySessions', rec).then(function () { log('study', 'Study session ' + Math.round(rec.netMs / 60000) + ' min net', rec.id); });
  }
  function netMinutes(filter) {
    return list('studySessions').filter(filter || function () { return true; }).reduce(function (s, r) { return s + (r.netMs || 0); }, 0) / 60000;
  }

  // ---------------------------------------------------------------- files (evidence)
  function saveFile(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var rec = { id: 'F-' + U.uid('f'), name: file.name, type: file.type || 'application/octet-stream', size: file.size, dataUrl: fr.result, added: new Date().toISOString() };
        put('files', rec).then(function () { res({ id: rec.id, name: rec.name, type: rec.type, size: rec.size }); }, rej);
      };
      fr.onerror = function () { rej(fr.error); };
      fr.readAsDataURL(file);
    });
  }

  // ---------------------------------------------------------------- import / export
  function importInterviewLog(text, name) {
    var parsed = LP.parseLog(text);
    if (!parsed.round1.length && !parsed.round2.length && !parsed.weaknesses.length) return Promise.reject(new Error('logNotRecognised'));
    var imp = IM.canonicalize(parsed, { sourceName: name || 'imported log' });
    var state = { attempts: list('attempts'), weaknesses: list('weaknesses'), reviews: list('reviews'), questions: list('questions'), testCases: list('testCases') };
    var knownQ = {}; C.questions.forEach(function (q) { knownQ[q.id] = 1; });
    imp.questions = imp.questions.filter(function (q) { return !knownQ[q.id]; });
    var res = IM.merge(state, imp);
    var tasks = ['attempts', 'weaknesses', 'reviews', 'questions', 'testCases'].map(function (k) { return putMany(k, state[k]); });
    var prevLog = get('kv', 'log:original');
    if (!prevLog || text.length >= (prevLog.text || '').length) tasks.push(put('kv', { id: 'log:original', name: name || 'Beyond_ITI_Interview_Log.md', text: text, at: new Date().toISOString() }));
    var round = Math.max(settings().round || 1, lastRound(state.attempts));
    if (round !== settings().round) tasks.push(setSettings({ round: round }));
    return Promise.all(tasks).then(function () {
      log('import', 'Interview log imported: ' + JSON.stringify(res.report.added));
      return { report: res.report, checkpoint: imp.checkpoint, warnings: imp.warnings };
    });
  }

  /** Make a checkpoint from an imported log the current position (learner-confirmed). */
  function adoptCheckpoint(cp) {
    if (!cp || !cp.sessionId) return Promise.reject(new Error('noCheckpoint'));
    var num = parseInt(cp.sessionId.slice(0, 3), 10), sid = 'S' + U.pad3(num);
    var s = C.sessions.filter(function (x) { return x.id === sid; })[0];
    if (!s) return Promise.reject(new Error('sessionNotFound'));
    return Promise.all([
      put('kv', Object.assign({}, position(), { id: 'position', sessionId: sid, step: cp.lab ? 'practical' : (s.startsWithQuestions ? 'questions' : 'practical'),
        source: cp.source, nextActionAr: cp.nextActionAr || '', labStatus: cp.lab || null, importedCheckpointId: cp.id })),
      put('checkpoints', { id: 'CP-IMPORTED', type: 'imported', date: cp.date, sessionId: sid, blockId: cp.blockId, text: cp.raw || '', source: cp.source, nextActionAr: cp.nextActionAr || '' })
    ]).then(function () { log('position', 'Position restored from imported checkpoint: ' + sid + ' ' + (cp.blockId || '')); return sid; });
  }
  function originalLog() {
    var k = get('kv', 'log:original');
    if (k && k.text) return { name: k.name, text: k.text };
    return C.originalLogMarkdown ? { name: (C.meta.log || '').split('/').pop(), text: C.originalLogMarkdown } : { name: '', text: '' };
  }

  function exportBackup() {
    var data = {};
    BI.db.STORES.forEach(function (s) { data[s] = list(s); });
    return { app: 'sw-trainer', schema: 1, exportedAt: new Date().toISOString(), seed: SEED_VERSION, data: data };
  }
  /** mode 'merge' (default): add missing records, keep newer local ones. 'replace': clear stores first. */
  function restoreBackup(obj, mode) {
    var errs = EX.validateBackup(obj);
    if (errs.length) return Promise.reject(new Error('invalidBackup: ' + errs.join(', ')));
    var report = { added: 0, kept: 0, replaced: 0 };
    // A learner's sources are not progress: a file with nothing else never wipes anything, and a backup without them leaves them in place.
    var sources = get('kv', 'own:sources');
    if (BI.ownsources && BI.ownsources.only(obj.data)) mode = 'merge';
    // The start day tapped on a new device, with nothing ticked yet, gives way to the plan in the backup: the learner is moving in.
    // A backup from before the app asked holds ticks but no start day, so that first tap is removed and the plan is confirmed instead.
    var own = get('kv', 'plan:settings'), noStart = !(obj.data.kv || []).some(function (r) { return r.id === 'plan:settings'; });
    var startGivesWay = mode !== 'replace' && !!(own && own.firstRun) && !BI.plan.planWork(S) && (!noStart || BI.plan.planWork(obj.data));
    var theirs = BI.plan.originOf(obj.data);
    var origin = mode === 'replace' || startGivesWay || BI.plan.originOf(S) !== 'old' ? theirs : 'old';
    var tasks = Object.keys(obj.data).map(function (s) {
      var rows = obj.data[s];
      var p = mode === 'replace' ? backend.clear(s).then(function () { S[s] = {}; }) : Promise.resolve();
      return p.then(function () {
        var toPut = rows.filter(function (r) {
          var cur = S[s][r.id];
          if (!cur) { report.added++; return true; }
          if (mode === 'replace' || cur.seeded || (startGivesWay && s === 'kv' && r.id === 'plan:settings') || (r.updatedAt && cur.updatedAt && r.updatedAt > cur.updatedAt)) { report.replaced++; return true; }
          report.kept++; return false;
        });
        return putMany(s, toPut);
      });
    });
    return Promise.all(tasks).then(function () { return startGivesWay && noStart ? del('kv', 'plan:settings') : null; }).then(function () {
      return sources && !get('kv', 'own:sources') ? put('kv', sources) : null;
    }).then(function () {
      return put('kv', { id: 'plan:origin', kind: origin, at: new Date().toISOString() });
    }).then(loadOwnSources).then(function () { log('restore', 'Backup restored (' + (mode || 'merge') + '): ' + JSON.stringify(report)); return report; });
  }

  BI.store = { init: init, ownSources: ownSources, list: list, get: get, put: put, putMany: putMany, del: del, onChange: onChange, settings: settings, setSettings: setSettings,
    today: today, log: log, questions: questions, question: question, saveCustomQuestion: saveCustomQuestion, attemptsFor: attemptsFor,
    recordAttempt: recordAttempt, attachFeedback: attachFeedback, createWeakness: createWeakness, linkWeakness: linkWeakness,
    addReassessment: addReassessment, setWeaknessStatus: setWeaknessStatus, scheduleReviews: scheduleReviews, completeReview: completeReview,
    dueReviews: dueReviews, blockStatus: blockStatus, setBlockStatus: setBlockStatus, position: position, setPosition: setPosition,
    sessionPlan: sessionPlan, setSessionPlan: setSessionPlan, saveCheckpoint: saveCheckpoint, addStudySession: addStudySession,
    netMinutes: netMinutes, saveFile: saveFile, importInterviewLog: importInterviewLog, adoptCheckpoint: adoptCheckpoint, originalLog: originalLog, exportBackup: exportBackup, restoreBackup: restoreBackup,
    writeErrors: function () { return writeErrors; }, content: function () { return C; }, SEED_VERSION: SEED_VERSION };
})(typeof self !== 'undefined' ? self : this);
