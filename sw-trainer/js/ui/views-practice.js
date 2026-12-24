/* Question Bank, Flashcards, Practical Labs (+SQL/API notebooks), Test Cases, Bug Reports. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var views = BI.views = BI.views || {};
  var T = function (k, v) { return BI.i18n.t(k, v); };
  var esc = BI.util.esc, D = BI.dom, R = BI.rules, U = BI.util, UI = BI.ui, EX = BI.exporters;
  var St = function () { return BI.store; };
  var C = function () { return St().content(); };
  var TYPES = ['written', 'mcq', 'truefalse', 'scenario', 'interview', 'practical', 'code', 'debug', 'sql', 'api'];
  var DIFFS = ['Beginner', 'Intermediate', 'Advanced', 'Real Interview Level'];

  // A filter select has no visible label: its first option reads "Subject: All", so the part before ':' names the control.
  function sel(name, opts, cur, allLabel, id) {
    return '<select name="' + name + '"' + (id ? ' id="' + id + '"' : '') + (allLabel && !id ? ' aria-label="' + esc(String(allLabel).split(':')[0]) + '"' : '') + '>' + (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
      opts.map(function (o) { var v = typeof o === 'string' ? o : o[0], l = typeof o === 'string' ? o : o[1]; return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
  }
  function subjOpts() { return C().subjects.map(function (s) { return [s.id, UI.subjectName(s.id)]; }); }
  function makeFlashcard(front, back, explain, topic, source) {
    return St().put('flashcards', { id: 'FC-U-' + U.uid('f'), front: front, back: back, explainAr: explain || '', example: '', topic: topic || '', source: source || 'learner',
      due: St().today(), ease: 2.5, interval: 0, reps: 0, history: [] }).then(function () { D.toast(T('saved'), 'ok'); });
  }
  BI.makeFlashcard = makeFlashcard;

  // ================================================================= QUESTION BANK
  /** The bank's questions under the saved filter, in the order the list shows them. */
  function bankList() {
    var st = St(), f = st.get('kv', 'ui:bankFilter') || {};
    var count = {}; st.list('attempts').forEach(function (a) { count[a.questionId] = (count[a.questionId] || 0) + 1; });
    var list = st.questions().filter(function (q) {
      if (f.subject && q.subject !== f.subject) return false;
      if (f.chapter && (q.subject !== 'ctfl' || BI.ctfl.chapterOf(q) !== +f.chapter)) return false;
      if (f.type && q.type !== f.type) return false;
      if (f.difficulty && q.difficulty !== f.difficulty) return false;
      if (f.status === 'new' && count[q.id]) return false;
      if (f.status === 'seen' && !count[q.id]) return false;
      if (f.q) { var n = R.normalizeForMatch(f.q); if (R.normalizeForMatch(q.id + ' ' + q.topic + ' ' + q.promptEn + ' ' + (q.promptAr || '')).indexOf(n) < 0) return false; }
      return true;
    }).sort(function (a, b) { return (a.contentDay || 0) - (b.contentDay || 0) || (a.id < b.id ? -1 : 1); });
    return { list: list, count: count };
  }
  /** Practising from the bank: after an answer is saved, the next question in the filtered list opens; after the last one, the list. */
  function bankPractice(id) {
    var ids = bankList().list.map(function (q) { return q.id; }), i = ids.indexOf(id), nx = i >= 0 ? ids[i + 1] || null : null;
    UI.qaStart('bank', id, { context: 'bank', label: 'Question bank practice', nextLabel: nx ? T('nextQuestion') : T('backToBank'), onNext: function () {
      if (nx) { bankPractice(nx); location.hash = '#/bank/' + nx; } else { UI.qaStart('bank', null, {}); location.hash = '#/bank'; }
    } });
  }
  /** Previous / next question: in the bank's filtered list, or in the whole bank when the filter hides this question. */
  function bankSeq(id) {
    var ids = bankList().list.map(function (q) { return q.id; });
    if (ids.indexOf(id) < 0) ids = St().questions().slice().sort(function (a, b) { return (a.contentDay || 0) - (b.contentDay || 0) || (a.id < b.id ? -1 : 1); }).map(function (q) { return q.id; });
    return UI.seqNav(ids, id, function (x) { return '#/bank/' + x; }, function (x) { return x; });
  }
  views.bank = {
    title: 'bank', onCoach: true,
    render: function (params) {
      if (params[0] === 'new') return this.editor(null);
      if (params[0] === 'edit') return this.editor(params[1]);
      if (params[0]) return this.detail(params[0]);
      var st = St(), f = st.get('kv', 'ui:bankFilter') || {}, qs = st.questions();
      var bl = bankList(), list = bl.list, count = bl.count;
      var openIssues = UI.questionIssues().filter(function (r) { return r.status === 'open'; }).length;
      var h = '<div class="page-head"><div><h1>' + esc(T('bank')) + '</h1><p>' + esc(T('bankCount', { n: qs.length })) +
        (openIssues ? ' · <a href="#/issues" data-testid="issues-link">' + esc(T('reportedOpen', { n: openIssues })) + '</a>' : '') + '</p></div><div class="row"><a class="btn btn-primary" href="#/bank/new">' + esc(T('newQuestion')) + '</a><button data-act="gen-chat">' + esc(T('genChat')) + '</button>' +
        (BI.coach.status().available ? '<button data-act="gen-q">' + esc(T('generateAI')) + '</button>' : '') + '</div></div>';
      h += '<form class="panel tight row" data-form="bank-filter" style="margin-bottom:12px"><input type="search" name="q" value="' + esc(f.q || '') + '" placeholder="' + esc(T('search')) + '…" aria-label="' + esc(T('search')) + '" style="width:220px">' +
        sel('subject', subjOpts(), f.subject, T('subject') + ': ' + T('all')) + sel('chapter', [1, 2, 3, 4, 5, 6].map(function (n) { return [String(n), T('plan_chLabel', { n: n })]; }), f.chapter, T('plan_ctflChapter') + ': ' + T('all')) + sel('type', TYPES, f.type, T('type') + ': ' + T('all')) + sel('difficulty', DIFFS.map(function (d) { return [d, UI.diffLabel(d)]; }), f.difficulty, T('difficulty') + ': ' + T('all')) +
        sel('status', [['new', T('notAttempted')], ['seen', T('attempted')]], f.status, T('status') + ': ' + T('all')) + '<button type="submit">' + esc(T('filter')) + '</button></form>';
      h += '<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>' + esc(T('topic')) + '</th><th>' + esc(T('subject')) + '</th><th>' + esc(T('type')) + '</th><th>' + esc(T('difficulty')) + '</th><th>' + esc(T('day')) + '</th><th>' + esc(T('attempts')) + '</th></tr></thead><tbody>' +
        list.map(function (q) {
          return '<tr class="clickable" data-act="goto" data-href="#/bank/' + esc(q.id) + '"><td><a href="#/bank/' + esc(q.id) + '">' + esc(q.id) + '</a></td><td dir="auto">' + esc(q.topic) + '</td><td>' + esc(UI.subjectName(q.subject)) + '</td><td>' + esc(q.type) + '</td><td>' + esc(UI.diffLabel(q.difficulty)) + '</td><td>' + esc(q.contentDay || '') + '</td><td>' + (count[q.id] || 0) + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (list.length ? '' : UI.empty(T('noResults')));
      return h;
    },
    detail: function (id) {
      var st = St(), q = st.question(id);
      if (!q) return UI.empty(T('notFound'));
      var atts = st.attemptsFor(id).sort(function (a, b) { return a.round - b.round || a.attemptNo - b.attemptNo; });
      var custom = !!st.get('questions', id) && !C().questions.some(function (x) { return x.id === id; });
      var h = '<div class="page-head"><div><a href="#/bank">' + UI.backArrow() + ' ' + esc(T('bank')) + '</a><h1>' + esc(q.id) + ' · <span dir="auto">' + esc(q.topic) + '</span></h1>' +
        '<p>' + esc(UI.subjectName(q.subject)) + ' · ' + esc(q.type) + ' · ' + esc(UI.diffLabel(q.difficulty)) + (q.chapter ? ' · ' + esc(q.chapter) : '') + '</p></div><div class="row">' +
        '<button class="btn-primary" data-act="practice" data-id="' + esc(id) + '">' + esc(T('practiceNow')) + '</button><button data-act="q-flash" data-id="' + esc(id) + '">' + esc(T('makeFlashcard')) + '</button>' +
        (custom ? '<a class="btn" href="#/bank/edit/' + esc(id) + '">' + esc(T('edit')) + '</a><button class="btn-danger" data-act="q-del" data-id="' + esc(id) + '">' + esc(T('delete')) + '</button>' : '') +
        UI.reportButton(id) + '</div></div>';
      h += bankSeq(id);
      var inst = UI.qaState('bank');
      if (inst && inst.qid === id) h += '<div style="margin-bottom:14px">' + UI.qaRender('bank') + '</div>';
      else h += '<section class="panel">' + UI.bi(q.promptEn, q.promptAr) + (q.options && q.options.length ? '<ul class="ltr">' + q.options.map(function (o) { return '<li>' + esc(o.id + '. ' + o.text) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
      h += '<section class="panel" style="margin-top:14px"><dl class="kv"><dt>' + esc(T(st.ownSources() || custom ? 'source' : 'aboutQuestion')) + '</dt><dd dir="auto">' + esc(q.source || '') + '</dd><dt>' + esc(T('version')) + '</dt><dd>' + esc(q.version || '') + '</dd><dt>' + esc(T('day')) + '</dt><dd>' + esc(q.contentDay || '') + '</dd>' +
        '<dt>' + esc(T('keyPoints')) + '</dt><dd>' + ((q.keyPoints || []).length || '—') + '</dd></dl></section>';
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('attempts')) + ' (' + atts.length + ')</h2>' + (atts.length ? atts.map(function (a) {
        var sc = a.assessment && a.assessment.score != null ? a.assessment.score + '/' + a.assessment.max : (a.assessment && a.assessment.mode === 'auto-mcq' ? (a.assessment.correct ? T('correct') : T('incorrect')) : (a.assessment ? a.assessment.mode : ''));
        return '<details class="seg-block"><summary><strong>' + esc(UI.roundLabel(a.round)) + '#' + a.attemptNo + '</strong> · ' + esc((a.timestamp || '').slice(0, 10)) + ' · ' + esc(a.assistance || '') + ' · ' + esc(sc) + (a.historical ? ' <span class="badge">historical</span>' : '') + '</summary>' +
          '<h3>' + esc(T('originalAnswer')) + '</h3><div class="answer-frozen" dir="auto">' + esc(a.originalAnswer || '—') + '</div>' +
          (a.feedback ? '<h3>' + esc(T('coachSays')) + '</h3><div class="prose" dir="auto">' + D.md(a.feedback) + '</div>' : '') +
          (a.assessment && a.assessment.missingPoints && a.assessment.missingPoints.length ? '<p class="small"><strong>' + esc(T('missing')) + ':</strong> ' + esc(a.assessment.missingPoints.join('; ')) + '</p>' : '') +
          ((a.weaknessIds || []).length ? '<p class="small">' + a.weaknessIds.map(function (w) { return '<a href="#/weaknesses/' + esc(w) + '">' + esc(w) + '</a>'; }).join(', ') + '</p>' : '') +
          (a.source === 'SW Trainer' && !a.feedbackDetail ? UI.attemptBridge(a) : '') +
          (a.feedbackDetail && a.assessment && a.assessment.mode === 'chat-coaching' ? '<p class="small muted">' + esc(T('chatGrading')) + '</p>' : '') +
          (a.raw ? '<details><summary class="small">' + esc(T('originalLogSection')) + '</summary><div class="prose small">' + D.md(a.raw) + '</div></details>' : '') + '<p class="small muted">' + esc(a.source || '') + '</p></details>';
      }).join('') : UI.empty(T('empty'))) + '</section>';
      return h;
    },
    editor: function (id) {
      var q = id ? St().question(id) : { subject: 'ctfl', type: 'written', difficulty: 'Beginner', contentDay: UI.currentSession().day };
      var kp = (q.keyPoints || []).map(function (k) { return k.en + ' | ' + (k.ar || '') + ' | ' + (k.kw || []).join(', '); }).join('\n');
      var opts = (q.options || []).map(function (o) { return o.text; }).join('\n');
      return '<div class="page-head"><div><a href="#/bank">' + UI.backArrow() + ' ' + esc(T('bank')) + '</a><h1>' + esc(id ? T('edit') + ' ' + id : T('newQuestion')) + '</h1></div></div>' +
        '<form class="panel" data-form="q-save" data-id="' + esc(id || '') + '"><div class="form-grid">' +
        '<div class="field"><label>' + esc(T('subject')) + '</label>' + sel('subject', subjOpts(), q.subject) + '</div>' +
        '<div class="field"><label>' + esc(T('topic')) + '</label><input type="text" name="topic" required dir="auto" value="' + esc(q.topic || '') + '"></div>' +
        '<div class="field"><label>' + esc(T('type')) + '</label>' + sel('type', TYPES, q.type) + '</div>' +
        '<div class="field"><label>' + esc(T('difficulty')) + '</label>' + sel('difficulty', DIFFS.map(function (d) { return [d, UI.diffLabel(d)]; }), q.difficulty) + '</div>' +
        '<div class="field full"><label>' + esc(T('promptEn')) + '</label><textarea name="promptEn" required class="ltr">' + esc(q.promptEn || '') + '</textarea></div>' +
        '<div class="field full"><label>' + esc(T('promptAr')) + '</label><textarea name="promptAr" class="rtl">' + esc(q.promptAr || '') + '</textarea></div>' +
        '<div class="field"><label>' + esc(T('options')) + '</label><textarea name="options" class="ltr">' + esc(opts) + '</textarea><div class="hint">' + esc(T('mcqTfOnly')) + '</div></div>' +
        '<div class="field"><label>' + esc(T('correctOption')) + '</label>' + sel('correct', ['', 'A', 'B', 'C', 'D'], q.correct || '') + '</div>' +
        '<div class="field full"><label>' + esc(T('keyPoints')) + '</label><textarea name="keyPoints" dir="auto" placeholder="English point | النقطة بالعربي | keyword1, كلمة2">' + esc(kp) + '</textarea></div>' +
        '<div class="field full"><label>' + esc(T('modelEn')) + '</label><textarea name="modelEn" class="ltr">' + esc(q.modelEn || '') + '</textarea></div>' +
        '<div class="field full"><label>' + esc(T('explainAr')) + '</label><textarea name="explainAr" class="rtl">' + esc(q.explainAr || '') + '</textarea></div>' +
        '<div class="field"><label>' + esc(T('hint')) + '</label><input type="text" name="hint" dir="auto" value="' + esc(q.hint || '') + '"></div>' +
        '<div class="field"><label>' + esc(T('day')) + '</label><input type="number" name="contentDay" min="1" max="100" value="' + esc(q.contentDay || 1) + '"></div>' +
        '<div class="field full"><label>' + esc(T('source')) + '</label><input type="text" name="source" dir="auto" value="' + esc(q.source || 'Custom (learner)') + '"></div>' +
        '</div><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>';
    },
    actions: {
      goto: function (el, e) { if (e.target.tagName !== 'A') location.hash = el.dataset.href; },
      'gen-chat': function () { var s = UI.currentSession(), b = R.blockById(C(), s.segments[0].blockId); UI.openQuestionGen({ subject: b.subject, topic: b.text, day: s.day }); },
      practice: function (el) {
        bankPractice(el.dataset.id);
        BI.app.render(); window.scrollTo(0, 0);
      },
      'q-flash': function (el) { var q = St().question(el.dataset.id); return makeFlashcard(q.promptEn + (q.promptAr ? '\n' + q.promptAr : ''), q.modelEn, q.explainAr, q.topic, q.id); },
      'q-del': function (el) { return D.confirm(T('delete'), '<p>' + esc(el.dataset.id) + '</p>', T('delete'), true).then(function (ok) { if (ok) return St().del('questions', el.dataset.id).then(function () { location.hash = '#/bank'; }); }); },
      'gen-q': function () {
        D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('generateAI')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><form data-form="gen-q"><div class="form-grid">' +
          '<div class="field"><label>' + esc(T('subject')) + '</label>' + sel('subject', subjOpts(), UI.currentSession() ? R.blockById(C(), UI.currentSession().segments[0].blockId).subject : 'ctfl') + '</div>' +
          '<div class="field"><label>' + esc(T('difficulty')) + '</label>' + sel('difficulty', DIFFS, 'Intermediate') + '</div>' +
          '<div class="field full"><label>' + esc(T('topic')) + '</label><input type="text" name="topic" required dir="auto"></div></div>' +
          '<p class="small muted">' + esc(T('aiOutputNote')) + '</p><button class="btn-primary" type="submit">' + esc(T('generateAI')) + '</button><div id="gen-out"></div></form>', { wide: true });
      }
    },
    forms: {
      'bank-filter': function (form) { return St().put('kv', Object.assign({ id: 'ui:bankFilter' }, D.formData(form))).then(function () { BI.app.render(); }); },
      'q-save': function (form) {
        var f = D.formData(form), id = form.dataset.id || null;
        var options = f.options.split('\n').map(function (s) { return s.replace(/^\s*[A-D][.)]\s*/, '').trim(); }).filter(Boolean).slice(0, 4).map(function (t, i) { return { id: 'ABCD'[i], text: t }; });
        if (options.length && !f.correct) return D.toast(T('required') + ': ' + T('correctOption'), 'bad');
        if (f.correct && !options.some(function (o) { return o.id === f.correct; })) return D.toast(T('correctOption') + ' ≠ options', 'bad');
        var q = { id: id, subject: f.subject, topic: f.topic.trim(), type: options.length ? (f.type === 'truefalse' ? 'truefalse' : 'mcq') : f.type, difficulty: f.difficulty,
          promptEn: f.promptEn.trim(), promptAr: f.promptAr.trim(), options: options, correct: options.length ? f.correct : null, modelEn: f.modelEn.trim(), explainAr: f.explainAr.trim(),
          hint: f.hint.trim(), contentDay: Math.max(1, Math.min(100, parseInt(f.contentDay, 10) || 1)), source: f.source || 'Custom (learner)', version: 'custom-1',
          keyPoints: f.keyPoints.split('\n').map(function (l) { var p = l.split('|'); return p[0].trim() ? { en: p[0].trim(), ar: (p[1] || '').trim(), kw: (p[2] || p[0]).split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean) } : null; }).filter(Boolean) };
        if (!q.promptEn || !q.topic) return D.toast(T('required'), 'bad');
        return St().saveCustomQuestion(q).then(function (saved) { D.toast(T('saved'), 'ok'); location.hash = '#/bank/' + saved.id; });
      },
      'gen-q': function (form) {
        var f = D.formData(form), out = document.getElementById('gen-out');
        var existing = St().questions().filter(function (q) { return q.subject === f.subject; }).map(function (q) { return q.promptEn.slice(0, 120); }).slice(0, 40);
        out.innerHTML = '<div class="loading" style="min-height:80px"><div class="spinner"></div></div>';
        return BI.coach.ask('generate-question', { subject: UI.subjectName(f.subject), topic: f.topic, difficulty: f.difficulty, existingQuestions: existing }).then(function (r) {
          var j = r.json; if (!j || !j.promptEn) { out.innerHTML = '<div class="callout bad">' + esc(T('aiParseFail')) + '</div><pre>' + esc(r.text) + '</pre>'; return; }
          return St().saveCustomQuestion({ subject: f.subject, topic: f.topic, type: 'written', difficulty: f.difficulty, promptEn: j.promptEn, promptAr: j.promptAr || '', keyPoints: j.keyPoints || [],
            modelEn: j.modelEn || '', explainAr: j.explainAr || '', hint: j.hint || '', contentDay: UI.currentSession().day, source: 'AI-generated (unverified) · ' + (r.model || ''), version: 'ai-1', options: [] })
            .then(function (q) { D.closeModal(); location.hash = '#/bank/' + q.id; });
        }).catch(function (e) { out.innerHTML = '<div class="callout bad">' + esc(e.message) + '</div>'; });
      }
    }
  };

  // ================================================================= FLASHCARDS
  // ================================================================= SPEAKING DRILLS (timer + self-checklist; nothing is recorded)
  var SPK = { id: null, phase: 'idle', endsAt: 0 }, spkTick = null;
  function drills() { return C().speaking || []; }
  function drillById(id) { return drills().filter(function (d) { return d.id === id; })[0]; }
  function drillLog(id) {
    return St().list('kv').filter(function (r) { return /^speak:/.test(r.id) && (!id || r.drillId === id); }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  function mmss(ms) { var sec = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  // Optional recording of the speak phase: kept only in this browser (js/data/audio.js), never uploaded or backed up.
  function recordWanted() { return !!(St().get('kv', 'ui:spkRecord') || {}).on && BI.audio && BI.audio.supported(); }
  function startRecording(d) {
    if (!recordWanted() || BI.audio.recording()) return;
    BI.audio.start(d.id, function () { spkClips(d.id); }).then(function () { spkRecLine(); }).catch(function () { D.toast(T('micBlocked'), 'bad'); spkRecLine(); });
  }
  function spkRecLine() {
    var el = document.getElementById('spk-rec-line'); if (!el) return;
    var on = BI.audio && BI.audio.recording();
    el.setAttribute('data-recording', on ? 'yes' : 'no');
    el.innerHTML = on ? '<span class="badge bad">● ' + esc(T('recordingNow')) + '</span> <button class="btn-sm" data-act="spk-rec-stop">' + esc(T('stopRecording')) + '</button>' : '';
  }
  var clipUrls = [];
  function spkClips(drillId) {
    var box = document.getElementById('spk-clips'); if (!box || !BI.audio || !BI.audio.supported()) return;
    BI.audio.list(drillId).then(function (rows) {
      box = document.getElementById('spk-clips'); if (!box) return;
      clipUrls.forEach(function (u) { URL.revokeObjectURL(u); }); clipUrls = [];
      box.setAttribute('data-n', rows.length);
      box.innerHTML = rows.length ? '<ul class="list">' + rows.map(function (r) {
        var u = URL.createObjectURL(r.blob); clipUrls.push(u);
        return '<li data-clip="' + esc(r.id) + '"><div class="row between"><span class="small">' + esc(r.date) + ' · ' + r.durationSec + ' s</span>' +
          '<button class="btn-sm btn-ghost" data-act="spk-clip-del" data-id="' + esc(r.id) + '" data-drill="' + esc(drillId) + '">' + esc(T('delete')) + '</button></div>' +
          '<audio controls preload="none" src="' + u + '" style="width:100%"></audio></li>';
      }).join('') + '</ul>' : '<p class="small muted">' + esc(T('noRecordings')) + '</p>';
    });
  }
  function spkPaint() {
    var el = document.getElementById('spk-clock'), ph = document.getElementById('spk-phase');
    if (!el || !ph) { if (spkTick) { clearInterval(spkTick); spkTick = null; } if (BI.audio && BI.audio.recording()) BI.audio.stop(); return; }
    var d = drillById(SPK.id), left = SPK.endsAt - Date.now();
    if ((SPK.phase === 'prep' || SPK.phase === 'speak') && left <= 0) {
      if (SPK.phase === 'prep') { SPK.phase = 'speak'; SPK.endsAt = Date.now() + d.speakSec * 1000; left = d.speakSec * 1000; startRecording(d); }
      else { SPK.phase = 'done'; D.toast(T('timeUpSpeak'), 'ok'); if (BI.audio && BI.audio.recording()) { BI.audio.stop(); setTimeout(spkRecLine, 300); } }
    }
    ph.textContent = T('spk_' + SPK.phase);
    ph.parentNode.setAttribute('data-phase', SPK.phase);
    el.textContent = SPK.phase === 'prep' || SPK.phase === 'speak' ? mmss(left) : SPK.phase === 'done' ? '0:00' : mmss((SPK.phase === 'idle' ? d.prepSec : 0) * 1000);
  }
  views.speaking = {
    title: 'speaking',
    render: function (params) {
      if (spkTick) { clearInterval(spkTick); spkTick = null; }
      // leaving a drill while it records (to the list or another drill): stop the microphone and keep the clip
      if (BI.audio && BI.audio.recording() && BI.audio.recording() !== params[0]) BI.audio.stop();
      var ar = BI.i18n.lang() === 'ar';
      if (params[0] && drillById(params[0])) return this.drill(drillById(params[0]), ar);
      var h = '<div class="page-head"><div><h1>' + esc(T('speaking')) + '</h1><p>' + esc(T('speakingIntro')) + '</p></div></div>';
      h += '<div class="grid cols-3">' + drills().slice().sort(function (a, b) { return (a.day - b.day) || (a.id < b.id ? -1 : 1); }).map(function (d) {
        var log = drillLog(d.id), last = log[0];
        return '<a class="panel" style="text-decoration:none;color:inherit" href="#/speaking/' + esc(d.id) + '" data-testid="drill-card" data-id="' + esc(d.id) + '"><h3 dir="' + D.blockDir(ar ? d.titleAr : d.titleEn) + '">' + esc(ar ? d.titleAr : d.titleEn) + '</h3>' +
          '<p class="small muted">' + esc(T('drillTimes', { p: d.prepSec, s: d.speakSec })) + ' · ' + esc(T('day')) + ' ' + U.pad3(d.day) + '</p>' +
          '<p class="small">' + (last ? esc(T('drillLast', { n: last.checked.length, m: last.total, date: last.date })) : esc(T('drillNever'))) + '</p></a>';
      }).join('') + '</div>';
      return h;
    },
    drill: function (d, ar) {
      if (SPK.id !== d.id) SPK = { id: d.id, phase: 'idle', endsAt: 0 };
      var h = '<div class="page-head"><div><a href="#/speaking">' + UI.backArrow() + ' ' + esc(T('speaking')) + '</a><h1 dir="' + D.blockDir(ar ? d.titleAr : d.titleEn) + '">' + esc(ar ? d.titleAr : d.titleEn) + '</h1><p>' + esc(T('drillTimes', { p: d.prepSec, s: d.speakSec })) + '</p></div></div>';
      var order = drills().slice().sort(function (a, b) { return (a.day - b.day) || (a.id < b.id ? -1 : 1); });
      h += UI.seqNav(order.map(function (x) { return x.id; }), d.id, function (x) { return '#/speaking/' + x; }, function (x) { var y = drillById(x); return y ? (ar ? y.titleAr : y.titleEn) : x; });
      var canRec = BI.audio && BI.audio.supported();
      h += '<section class="panel">' + UI.bi(d.promptEn, d.promptAr) +
        (canRec ? '<label class="check"><input type="checkbox" data-act="spk-rec-toggle" id="spk-rec"' + ((St().get('kv', 'ui:spkRecord') || {}).on ? ' checked' : '') + '> ' + esc(T('recordOption')) + '</label>' +
          '<p class="small muted">' + esc(T('recordPrivacy')) + '</p>' : '<p class="small muted">' + esc(T('speakNoRecord')) + '</p>') + '</section>';
      h += '<section class="panel" style="margin-top:12px" data-testid="drill-timer" data-phase="' + SPK.phase + '"><div class="row between"><strong id="spk-phase">' + esc(T('spk_' + SPK.phase)) + '</strong>' +
        '<strong id="spk-clock" class="big-timer" style="font-size:28px" aria-live="polite">' + mmss(d.prepSec * 1000) + '</strong></div>' +
        '<div class="row" style="margin-top:8px"><button class="btn-primary" data-act="spk-start" data-id="' + esc(d.id) + '">' + esc(T('startDrill')) + '</button>' +
        '<button data-act="spk-skip" data-id="' + esc(d.id) + '">' + esc(T('skipPrep')) + '</button><button data-act="spk-reset" data-id="' + esc(d.id) + '">' + esc(T('resetDrill')) + '</button></div>' +
        '<div id="spk-rec-line" data-testid="spk-rec-line" data-recording="no" style="margin-top:8px"></div></section>' +
        (canRec ? '<section class="panel" style="margin-top:12px"><h2>' + esc(T('myRecordings')) + '</h2><p class="small muted">' + esc(T('recordKeep', { n: BI.audio.KEEP })) + '</p><div id="spk-clips" data-testid="spk-clips" data-n="0"></div></section>' : '');
      h += '<form class="panel" style="margin-top:12px" data-form="spk-check" data-id="' + esc(d.id) + '"><h2>' + esc(T('selfCheck')) + '</h2><p class="small muted">' + esc(T('selfCheckNote')) + '</p>' +
        d.checklist.map(function (c, i) { return '<label class="check"><input type="checkbox" name="c' + i + '"> <span dir="' + D.blockDir(ar ? c.ar : c.en) + '">' + esc(ar ? c.ar : c.en) + '</span></label>'; }).join('') +
        '<div class="field full"><label for="spk-note">' + esc(T('notes')) + '</label><textarea id="spk-note" name="note" dir="auto" style="min-height:60px"></textarea></div>' +
        '<button class="btn-primary" type="submit">' + esc(T('saveSelfCheck')) + '</button></form>';
      var log = drillLog(d.id);
      h += '<section class="panel" style="margin-top:12px"><h2>' + esc(T('drillHistory')) + '</h2>' + (log.length ? '<ul class="list" data-testid="drill-history">' + log.slice(0, 10).map(function (r) {
        return '<li><strong>' + r.checked.length + '/' + r.total + '</strong> · ' + esc(r.date) + (r.note ? '<div class="small muted" dir="auto">' + esc(r.note) + '</div>' : '') + '</li>';
      }).join('') + '</ul>' : UI.empty(T('drillNever'))) + '</section>';
      return h;
    },
    mount: function (rootEl, params) {
      if (!params[0] || !drillById(params[0])) return;
      spkPaint(); spkRecLine(); spkClips(params[0]);
      if (SPK.phase === 'prep' || SPK.phase === 'speak') spkTick = setInterval(spkPaint, 250);
    },
    actions: {
      'spk-start': function (el) {
        var d = drillById(el.dataset.id);
        SPK = { id: d.id, phase: 'prep', endsAt: Date.now() + d.prepSec * 1000, startedAt: Date.now() };
        BI.app.render();
      },
      'spk-skip': function (el) {
        var d = drillById(el.dataset.id);
        SPK = { id: d.id, phase: 'speak', endsAt: Date.now() + d.speakSec * 1000, startedAt: Date.now() };
        BI.app.render(); startRecording(d);
      },
      'spk-reset': function (el) { if (BI.audio && BI.audio.recording()) BI.audio.stop(true); SPK = { id: el.dataset.id, phase: 'idle', endsAt: 0 }; BI.app.render(); },
      'spk-rec-toggle': function (el) { return St().put('kv', { id: 'ui:spkRecord', on: !!el.checked }); },
      'spk-rec-stop': function () { BI.audio.stop(); setTimeout(spkRecLine, 300); },
      'spk-clip-del': function (el) {
        return D.confirm(T('delete'), '<p>' + esc(T('deleteRecording')) + '</p>', T('delete'), true).then(function (ok) {
          if (ok) return BI.audio.del(el.dataset.id).then(function () { spkClips(el.dataset.drill); });
        });
      }
    },
    forms: {
      'spk-check': function (form) {
        var d = drillById(form.dataset.id), f = D.formData(form), checked = [];
        d.checklist.forEach(function (c, i) { if (f['c' + i] === true) checked.push(i); });
        var rec = { id: 'speak:' + U.uid('s'), drillId: d.id, date: St().today(), at: new Date().toISOString(), checked: checked, total: d.checklist.length,
          note: String(f.note || '').trim().slice(0, 500), phase: SPK.id === d.id ? SPK.phase : 'idle' };
        return St().put('kv', rec).then(function () { St().log('speaking', 'Speaking drill ' + d.id + ' self-check ' + checked.length + '/' + d.checklist.length, rec.id); D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    }
  };

  // ================================================================= REPORTED QUESTION PROBLEMS
  views.issues = {
    title: 'issues',
    render: function () {
      var all = UI.questionIssues(), open = all.filter(function (r) { return r.status === 'open'; });
      var h = '<div class="page-head"><div><h1>' + esc(T('issues')) + '</h1><p>' + esc(T('issuesIntro')) + '</p></div><div class="row">' +
        (open.length ? '<button class="btn-primary" data-act="issues-copy" data-testid="issues-copy">' + esc(T('copyForClaude')) + '</button><button data-act="issues-md">' + esc(T('downloadMd')) + '</button>' : '') + '</div></div>';
      if (!all.length) return h + UI.empty(T('issuesNone'));
      h += '<div class="table-wrap"><table class="data" data-testid="issues-table"><thead><tr><th>ID</th><th>' + esc(T('reportKind')) + '</th><th>' + esc(T('reportNote')) + '</th><th>' + esc(T('date')) + '</th><th>' + esc(T('status')) + '</th><th></th></tr></thead><tbody>' +
        all.map(function (r) {
          return '<tr data-issue="' + esc(r.id) + '" data-status="' + esc(r.status) + '"><td><a href="#/bank/' + esc(r.questionId) + '">' + esc(r.questionId) + '</a></td><td>' + esc(T('rk_' + r.kind)) + '</td>' +
            '<td dir="auto">' + esc(r.note) + '</td><td>' + esc(r.date) + '</td><td>' + esc(r.status === 'open' ? T('issueOpen') : T('issueResolved')) + '</td><td class="row">' +
            '<button data-act="issue-toggle" data-id="' + esc(r.id) + '">' + esc(r.status === 'open' ? T('markResolved') : T('reopen')) + '</button>' +
            '<button class="btn-ghost" data-act="issue-del" data-id="' + esc(r.id) + '" aria-label="' + esc(T('delete') + ' ' + r.questionId) + '">' + esc(T('delete')) + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      if (open.length) h += '<details class="panel" style="margin-top:12px"><summary>' + esc(T('issuesPreview')) + '</summary>' +
        '<textarea id="issues-text" class="ltr" readonly aria-label="' + esc(T('issuesPreview')) + '" style="width:100%;min-height:220px;margin-top:8px">' + esc(UI.issuesMarkdown(open)) + '</textarea></details>';
      return h;
    },
    actions: {
      'issues-copy': function () {
        var open = UI.questionIssues().filter(function (r) { return r.status === 'open'; });
        UI.copyText(UI.issuesMarkdown(open)); D.toast(T('copied'), 'ok');
      },
      'issues-md': function () {
        var open = UI.questionIssues().filter(function (r) { return r.status === 'open'; });
        D.download('sw-trainer-question-problems-' + St().today() + '.md', UI.issuesMarkdown(open), 'text/markdown');
      },
      'issue-toggle': function (el) {
        var r = Object.assign({}, St().get('kv', el.dataset.id)); r.status = r.status === 'open' ? 'resolved' : 'open';
        if (r.status === 'resolved') r.resolvedAt = new Date().toISOString();
        return St().put('kv', r).then(function () { BI.app.render(); });
      },
      'issue-del': function (el) {
        return D.confirm(T('delete'), '<p>' + esc(T('issueDeleteBody')) + '</p>', T('delete'), true).then(function (ok) {
          if (ok) return St().del('kv', el.dataset.id).then(function () { BI.app.render(); });
        });
      }
    }
  };

  var flashState = { showing: false, currentId: null };
  views.flashcards = {
    title: 'flashcards',
    render: function () {
      var st = St(), today = st.today();
      var cards = st.list('flashcards').filter(function (c) { return !c.archived; });
      var cq = UI.cardQueue(), due = cq.queue;
      var cur = due.filter(function (c) { return c.id === flashState.currentId; })[0] || due[0];
      flashState.currentId = cur ? cur.id : null;
      var h = '<div class="page-head"><div><h1>' + esc(T('flashcards')) + '</h1><p data-testid="card-queue" data-due="' + cq.due.length + '" data-new="' + cq.newToday.length + '" data-locked="' + cq.locked + '">' +
        esc(T('cardsToday', { due: cq.due.length, fresh: cq.newToday.length, locked: cq.locked, total: cards.length })) + '</p></div><button data-act="fc-new">' + esc(T('add')) + '</button></div>';
      if (cur) {
        h += '<section class="panel"><p class="small muted">' + esc(cur.topic ? UI.subjectName(cur.topic) : '') + ' · ' + esc(cur.source === 'seed' ? T('srcSeed') : cur.source === 'learner' ? T('srcLearner') : (cur.source || '')) + '</p><div class="flash-card"><div class="prose" dir="auto"><strong>' + D.md(cur.front) + '</strong></div>';
        if (flashState.showing) h += '<hr class="divider"><div class="prose" dir="auto">' + D.md(cur.back) + '</div>' + (cur.explainAr ? '<div class="rtl prose muted">' + D.md(cur.explainAr) + '</div>' : '') + (cur.example ? '<div class="prose small">' + D.md(cur.example) + '</div>' : '');
        h += '</div><div class="row" style="justify-content:center;margin-top:12px">' + (flashState.showing ?
          ['again', 'hard', 'good', 'easy'].map(function (g) { return '<button data-act="fc-grade" data-g="' + g + '"' + (g === 'good' ? ' class="btn-primary"' : '') + '>' + esc(T(g)) + '</button>'; }).join('') :
          '<button class="btn-primary btn-lg" data-act="fc-show">' + esc(T('showAnswer')) + '</button>') + '</div><p class="small muted" style="text-align:center">' + esc(T('selfRatingNote')) + '</p></section>';
      } else h += UI.empty(T('noDue'), '', 'done');
      h += '<section class="panel" style="margin-top:14px"><h2>' + esc(T('allCards')) + '</h2><div class="table-wrap"><table class="data"><thead><tr><th>' + esc(T('front')) + '</th><th>' + esc(T('topic')) + '</th><th>' + esc(T('day')) + '</th><th>' + esc(T('nextReview')) + '</th><th>' + esc(T('reps')) + '</th><th></th></tr></thead><tbody>' +
        cards.sort(function (a, b) { return (a.due || '') < (b.due || '') ? -1 : 1; }).map(function (c) {
          return '<tr><td dir="auto">' + esc(c.front.split('\n')[0].slice(0, 90)) + '</td><td>' + esc(c.topic || '') + '</td><td>' + esc(c.day ? String(c.day) : '—') + '</td><td>' + esc((c.reps || (c.history || []).length) ? (c.due || '') : T('notStudied')) + '</td><td>' + (c.reps || 0) + '</td><td><button class="btn-sm btn-ghost" data-act="fc-archive" data-id="' + esc(c.id) + '">' + esc(T('delete')) + '</button></td></tr>';
        }).join('') + '</tbody></table></div></section>';
      return h;
    },
    actions: {
      'fc-show': function () { flashState.showing = true; BI.app.render(); },
      'fc-grade': function (el) {
        var c = St().get('flashcards', flashState.currentId); if (!c) return;
        var n = R.scheduleCard(c, el.dataset.g, St().today());
        flashState.showing = false; flashState.currentId = null;
        return St().put('flashcards', n).then(function () { BI.app.render(); });
      },
      'fc-archive': function (el) {
        var c = St().get('flashcards', el.dataset.id);
        return D.confirm(T('delete'), '<p dir="auto">' + esc(c.front.slice(0, 120)) + '</p>', T('delete'), true).then(function (ok) { if (ok) return St().put('flashcards', Object.assign({}, c, { archived: true })).then(function () { BI.app.render(); }); });
      },
      'fc-new': function () {
        D.modal('<div class="modal-head"><h2 id="modal-title">' + esc(T('add')) + '</h2><button data-act="close-modal">' + esc(T('close')) + '</button></div><form data-form="fc-save">' +
          '<div class="field"><label>' + esc(T('front')) + '</label><textarea name="front" required dir="auto"></textarea></div><div class="field"><label>' + esc(T('backSide')) + '</label><textarea name="back" required dir="auto"></textarea></div>' +
          '<div class="field"><label>' + esc(T('explainAr')) + '</label><textarea name="explainAr" class="rtl"></textarea></div><div class="field"><label>' + esc(T('topic')) + '</label><input type="text" name="topic" dir="auto"></div>' +
          '<button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>');
      }
    },
    forms: { 'fc-save': function (form) { var f = D.formData(form); if (!f.front.trim() || !f.back.trim()) return D.toast(T('required'), 'bad'); return makeFlashcard(f.front, f.back, f.explainAr, f.topic, 'learner').then(function () { D.closeModal(); BI.app.render(); }); } }
  };

  // ================================================================= LABS
  function labStatusRec(id) { return St().get('kv', 'lab:' + id) || { status: 'Not Started' }; }
  // external practice (public practice sites) — status lives in kv as ext:<task id>, so backups include it
  var EXT_FILTER = { site: '', subject: '', status: '' };
  function extRec(id) { return St().get('kv', 'ext:' + id) || { status: 'Not Started' }; }
  function extUrl(t, sites) {
    var s = sites[t.site];
    if (!s) return '#';
    var base = t.site === 'shoplab' ? (St().settings().shoplabUrl || s.url) : s.url; // ShopLab lives wherever Settings says
    return base.replace(/\/$/, '') + (t.path === '/' ? '/' : t.path);
  }
  function extItem(t, sites, open) {
    var ar = BI.i18n.lang() === 'ar', rec = extRec(t.id), site = sites[t.site] || { name: t.site };
    var qs = St().questions().reduce(function (o, q) { o[q.id] = 1; return o; }, {});
    return '<details' + (open ? ' open' : '') + ' id="' + esc(t.id) + '" data-testid="ext-item"><summary class="row between" style="gap:8px"><span><strong>' + esc(t.id) + '</strong> · <span dir="' + D.blockDir(ar ? t.titleAr : t.titleEn) + '">' + esc(ar ? t.titleAr : t.titleEn) + '</span> ' +
      '<span class="small muted">' + '<bdi>' + esc(site.name) + '</bdi> · ' + esc(T('day')) + ' ' + U.pad3(t.day) + ' · <bdi>' + esc(t.kind) + '</bdi> · ' + t.minutes + ' ' + esc(T('minutesShort')) + '</span>' + (t.supplementary ? ' <span class="badge info" data-testid="ext-supplementary">' + esc(T('supplementary')) + '</span>' : '') + '</span>' + UI.badge(rec.status) + '</summary>' +
      '<div class="stack" style="margin-top:8px">' + UI.bi(t.taskEn, t.taskAr) +
      '<p class="small"><strong>' + esc(T('deliverable')) + ':</strong> <span dir="' + D.blockDir(ar ? t.deliverableAr : t.deliverableEn) + '">' + esc(ar ? t.deliverableAr : t.deliverableEn) + '</span></p>' +
      '<p class="row wrap" style="gap:6px"><a class="btn btn-sm" href="' + esc(extUrl(t, sites)) + '" target="_blank" rel="noopener noreferrer">' + esc(T('openSite')) + ' ↗</a>' +
      t.relatedQuestions.filter(function (id) { return qs[id]; }).map(function (id) { return '<a class="badge" href="#/bank/' + esc(id) + '">' + esc(id) + '</a>'; }).join('') + '</p>' +
      '<form class="panel tight" data-form="ext-status" data-id="' + esc(t.id) + '"><div class="form-grid"><div class="field"><label>' + esc(T('status')) + '</label><select name="status">' +
      ['Not Started', 'In Progress', 'Completed', 'Blocked'].map(function (s) { return '<option value="' + s + '"' + (rec.status === s ? ' selected' : '') + '>' + esc(UI.statusLabel(s)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(T('date')) + '</label><input type="date" name="date" value="' + esc(rec.date || St().today()) + '"></div>' +
      '<div class="field full"><label>' + esc(T('extNote')) + '</label><textarea name="note" dir="auto" placeholder="' + esc(T('extNoteHint')) + '">' + esc(rec.note || '') + '</textarea></div></div>' +
      '<button type="submit" class="btn-sm btn-primary">' + esc(T('save')) + '</button> <span class="small muted">' + esc(T('blockNoteRequired')) + '</span></form></div></details>';
  }
  views.labs = {
    title: 'labs',
    render: function (params) {
      var tab = params[0] || 'list';
      var head = '<div class="page-head"><div><h1>' + esc(T('labs')) + '</h1><p>' + esc(T('labsPageSub')) + '</p></div><a class="btn" href="' + esc(UI.shopUrl()) + '" target="_blank" rel="noopener">' + esc(T('openShopLab')) + ' ↗</a></div>' +
        '<div class="tabs" role="tablist">' + [['list', T('labs')], ['ext', T('extPractice')], ['sql', T('sqlNotebook')], ['api', T('apiLog')], ['run', T('shoplabHow')]].map(function (t) {
          return '<a role="tab" href="#/labs/' + t[0] + '" aria-selected="' + (tab === t[0] || (t[0] === 'list' && /^LAB-/.test(tab))) + '">' + esc(t[1]) + '</a>';
        }).join('') + '</div>';
      if (/^LAB-\d{3}$/.test(tab)) return head + UI.seqNav(C().labTasks.map(function (l) { return l.id; }), tab, function (x) { return '#/labs/' + x; }, function (x) { return x; }) + this.lab(tab);
      if (tab === 'ext') return head + this.ext(params[1]);
      if (tab === 'sql') return head + this.sql(params[1]);
      if (tab === 'api') return head + this.api();
      if (tab === 'run') return head + this.run();
      var cur = UI.currentSession();
      var weeks = {}; C().labTasks.forEach(function (l) { (weeks[l.week] = weeks[l.week] || []).push(l); });
      return head + Object.keys(weeks).map(function (w) {
        return '<section class="panel tight" style="margin-bottom:10px"><h3>' + esc(T('contentWeek')) + ' ' + w + ' — ' + esc(C().weeks[w - 1].theme) + '</h3><ul class="list">' + weeks[w].map(function (l) {
          return '<li class="row between"><span><a href="#/labs/' + esc(l.id) + '"><strong>' + esc(l.id) + '</strong></a>' + (l.day === cur.day ? ' <span class="badge accent">' + esc(T('current')) + '</span>' : '') + ' <span class="small" dir="auto">' + esc(l.task.slice(0, 150)) + '</span></span>' + UI.badge(labStatusRec(l.id).status) + '</li>';
        }).join('') + '</ul></section>';
      }).join('');
    },
    lab: function (id) {
      var st = St(), l = C().labTasks.filter(function (x) { return x.id === id; })[0]; if (!l) return UI.empty(T('notFound'));
      var rec = labStatusRec(id), day = R.dayOf(C(), l.day);
      var tcs = st.list('testCases').filter(function (t) { return t.labId === id; });
      var bugs = st.list('bugs').filter(function (b) { return b.labId === id; });
      var ev = st.list('evidence').filter(function (e) { return e.labId === id; });
      return '<div class="two-col"><div class="stack"><section class="panel"><div class="panel-head"><h2>' + esc(id) + ' · ' + esc(l.blockId) + '</h2>' + UI.badge(rec.status) + '</div><div class="prose" dir="auto">' + D.md(l.task) + '</div>' +
        '<details><summary class="small">' + esc(T('day')) + ' ' + U.pad3(l.day) + '</summary><div class="prose small" dir="auto">' + D.md(day.intro) + '</div></details></section>' +
        '<section class="panel"><div class="panel-head"><h2>' + esc(T('testcases')) + '</h2><button class="btn-sm btn-primary" data-act="new-tc" data-lab="' + esc(id) + '">' + esc(T('newTestCase')) + '</button></div>' +
        (tcs.length ? '<ul class="list">' + tcs.map(function (t) { return '<li class="row between"><a href="#/testcases/' + esc(t.id) + '">' + esc(t.id) + ' <span dir="auto">' + esc(t.title) + '</span></a>' + UI.badge(t.status) + '</li>'; }).join('') + '</ul>' : UI.empty(T('empty'))) + '</section>' +
        '<section class="panel"><div class="panel-head"><h2>' + esc(T('bugs')) + '</h2><a class="btn btn-sm" href="#/bugs/new/' + esc(id) + '">' + esc(T('newBug')) + '</a></div>' +
        (bugs.length ? '<ul class="list">' + bugs.map(function (b) { return '<li class="row between"><a href="#/bugs/' + esc(b.id) + '">' + esc(b.id) + ' <span dir="auto">' + esc(b.summary) + '</span></a><span class="badge ' + (b.kind === 'observed' ? 'bad' : '') + '">' + esc(b.kind) + '</span></li>'; }).join('') + '</ul>' : UI.empty(T('empty'))) + '</section></div>' +
        '<aside class="stack"><form class="panel tight" data-form="lab-status" data-id="' + esc(id) + '"><h3>' + esc(T('labStatus')) + '</h3><select name="status" aria-label="' + esc(T('labStatus')) + '">' + ['Not Started', 'In Progress', 'Completed', 'Blocked'].map(function (s) { return '<option value="' + s + '"' + (rec.status === s ? ' selected' : '') + '>' + esc(UI.statusLabel(s)) + '</option>'; }).join('') + '</select>' +
        '<div class="field" style="margin-top:8px"><label>' + esc(T('evidenceNote')) + '</label><textarea name="note" dir="auto">' + esc(rec.note || '') + '</textarea></div><button type="submit">' + esc(T('save')) + '</button>' +
        '<p class="small muted">' + esc(T('blockNoteRequired')) + '</p></form>' +
        '<section class="panel tight"><h3>' + esc(T('evidence')) + '</h3>' + UI.evidenceList(ev.map(function (e) { return e.file; })) +
        '<label class="btn btn-sm" style="margin-top:6px">' + esc(T('attachEvidence')) + '<input type="file" class="sr-only" multiple data-change="lab-ev" data-lab="' + esc(id) + '"></label></section></aside></div>';
    },
    ext: function (focusId) {
      var P = C().practice || { rules: [], sites: [], tasks: [] }, ar = BI.i18n.lang() === 'ar';
      if (!P.tasks.length) return UI.empty(T('extPractice'), ' — ' + T('empty'));
      var sites = {}; P.sites.forEach(function (x) { sites[x.id] = x; });
      var f = EXT_FILTER, cur = UI.currentSession(), curWeek = Math.ceil(cur.day / 5);
      var done = P.tasks.filter(function (t) { return extRec(t.id).status === 'Completed'; }).length;
      var list = P.tasks.filter(function (t) {
        return (!f.site || t.site === f.site) && (!f.subject || t.subject === f.subject) && (!f.status || extRec(t.id).status === f.status);
      });
      var filtered = !!(f.site || f.subject || f.status);
      var h = '<section class="callout info" style="margin-bottom:12px"><strong>' + esc(T('extIntroTitle')) + '</strong> ' + esc(T('extIntro')) +
        ' <a href="#/library/doc/DOC-SW-TRAINER-DOCS-PRACTICE-SITES-MD">' + esc(T('extGuide')) + '</a>' + ((St().ownSources() || { docs: [] }).docs.filter(function (d) { return d.group === 'review'; }).slice(0, 1).map(function (d) {
          return ' · <a href="#/library/doc/' + esc(d.id) + '">' + esc(T('sourceReview')) + '</a>'; }).join('')) +
        '<details style="margin-top:8px"' + (done ? '' : ' open') + '><summary><strong>' + esc(T('extRules')) + '</strong></summary><ol class="small" dir="auto">' +
        P.rules.map(function (r) { return '<li>' + esc(ar ? r.ar : r.en) + '</li>'; }).join('') + '</ol></details></section>';
      h += '<form class="panel tight row" data-form="ext-filter" style="margin-bottom:12px" aria-label="' + esc(T('filter')) + '">' +
        sel('site', P.sites.map(function (x) { return [x.id, x.name]; }), f.site, T('extSite') + ': ' + T('all')) +
        sel('subject', subjOpts(), f.subject, T('subject') + ': ' + T('all')) +
        sel('status', ['Not Started', 'In Progress', 'Completed', 'Blocked'].map(function (x) { return [x, UI.statusLabel(x)]; }), f.status, T('status') + ': ' + T('all')) +
        '<button type="submit" class="btn-sm">' + esc(T('filter')) + '</button>' +
        '<span class="badge ok" data-testid="ext-progress">' + done + ' / ' + P.tasks.length + ' ' + esc(T('extDone')) + '</span></form>';
      var focus = focusId && P.tasks.filter(function (t) { return t.id === focusId; })[0];
      if (focus) h += '<section class="panel" style="margin-bottom:12px;border-inline-start:4px solid var(--accent)">' + extItem(focus, sites, true) + '</section>';
      var weeks = {}; list.forEach(function (t) { var w = Math.ceil(t.day / 5); (weeks[w] = weeks[w] || []).push(t); });
      var keys = Object.keys(weeks).map(Number).sort(function (a, b) { return a - b; });
      if (!keys.length) return h + UI.empty(T('empty'));
      return h + keys.map(function (w) {
        var items = weeks[w], wd = items.filter(function (t) { return extRec(t.id).status === 'Completed'; }).length;
        var wk = C().weeks[w - 1] || { theme: '' };
        return '<details class="panel tight" style="margin-bottom:10px"' + (filtered || w === curWeek ? ' open' : '') + '><summary><strong>' + esc(T('contentWeek')) + ' ' + w + '</strong> — <span dir="auto">' + esc(wk.theme) + '</span> ' +
          (w === curWeek ? '<span class="badge accent">' + esc(T('current')) + '</span> ' : '') + '<span class="badge">' + wd + '/' + items.length + '</span></summary><ul class="list">' +
          items.map(function (t) { return '<li>' + extItem(t, sites, false) + '</li>'; }).join('') + '</ul></details>';
      }).join('');
    },
    sql: function (qid) {
      var st = St(), ex = st.questions().filter(function (q) { return q.type === 'sql'; });
      var runs = st.list('sqlRuns').sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; });
      var cur = qid ? st.question(qid) : null;
      var h = '<div class="callout info" style="margin-bottom:12px">' + esc(T('sqlNote1')) + ' <code>lab/START_SQL.bat</code> ' + esc(T('sqlNote2')) + '</div>';
      h += '<div class="two-col"><div>';
      if (cur) {
        var mine = runs.filter(function (r) { return r.questionId === cur.id; });
        h += '<section class="panel"><h2>' + esc(cur.id) + ' · ' + esc(cur.topic) + '</h2>' + UI.bi(cur.promptEn, cur.promptAr) +
          '<form data-form="sql-run" data-q="' + esc(cur.id) + '"><div class="field"><label>' + esc(T('query')) + '</label><textarea name="query" class="ltr" required style="font-family:var(--mono)"></textarea></div>' +
          '<div class="form-grid"><div class="field"><label>' + esc(T('environment')) + '</label>' + sel('env', ['SQLite (START_SQL.bat)', 'SQL Server', 'Not run (design only)'], 'SQLite (START_SQL.bat)') + '</div><div class="field"><label>' + esc(T('date')) + '</label><input type="date" name="date" value="' + st.today() + '"></div></div>' +
          '<div class="field"><label>' + esc(T('actualResult')) + '</label><textarea name="actual" class="ltr" style="font-family:var(--mono)"></textarea></div><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>';
        if (mine.length) h += '<hr class="divider"><h3>' + esc(T('attempts')) + '</h3>' + mine.map(function (r) { return '<div class="seg-block"><div class="small muted">' + esc(r.date + ' · ' + r.env) + '</div><pre>' + esc(r.query) + '</pre>' + (r.actual ? '<pre>' + esc(r.actual) + '</pre>' : '<p class="small muted">' + esc(T('noOutput')) + '</p>') + '</div>'; }).join('') +
          '<details><summary>' + esc(T('revealExpected')) + '</summary>' + UI.resultTable(cur.expectedResult) + (cur.solution ? '<pre>' + esc(cur.solution) + '</pre>' : '') + '<div class="prose small" dir="auto">' + D.md(cur.explainAr) + '</div></details>';
        h += '</section>';
      } else h += UI.empty(T('sqlNotebook'), ' — pick an exercise');
      h += '</div><aside class="panel tight"><h3>Exercises</h3><ul class="list">' + ex.map(function (q) {
        var n = runs.filter(function (r) { return r.questionId === q.id; }).length;
        return '<li><a href="#/labs/sql/' + esc(q.id) + '">' + esc(q.id) + '</a> <span class="small">' + esc(q.topic) + '</span> ' + (n ? '<span class="badge ok">' + n + '</span>' : '') + '</li>';
      }).join('') + '</ul></aside></div>';
      return h;
    },
    api: function () {
      var logs = St().list('apiLogs').sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; });
      return '<div class="callout info" style="margin-bottom:12px">' + esc(T('apiNote')) + '</div>' +
        '<form class="panel" data-form="api-log"><div class="form-grid"><div class="field"><label>' + esc(T('requestLine')) + '</label><input type="text" name="request" class="ltr" placeholder="POST /api/login" required></div>' +
        '<div class="field"><label>' + esc(T('responseStatus')) + '</label><input type="text" name="status" class="ltr" placeholder="200"></div>' +
        '<div class="field"><label>' + esc(T('requestBody')) + '</label><textarea name="body" class="ltr"></textarea></div><div class="field"><label>' + esc(T('responseBody')) + '</label><textarea name="response" class="ltr"></textarea></div>' +
        '<div class="field full"><label>' + esc(T('assertions')) + '</label><textarea name="assertions" dir="auto"></textarea></div>' +
        '<div class="field"><label>' + esc(T('status')) + '</label>' + sel('result', ['Not Run', 'Pass', 'Fail', 'Blocked'], 'Not Run') + '</div><div class="field"><label>' + esc(T('lab')) + '</label><input type="text" name="labId" value="LAB-' + U.pad3(UI.currentSession().day) + '"></div></div>' +
        '<p class="small muted">' + esc(T('tcRuleNote')) + '</p><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></form>' +
        '<section class="panel" style="margin-top:12px"><h2>' + esc(T('apiLog')) + ' (' + logs.length + ')</h2>' + (logs.length ? logs.map(function (l) {
          return '<details class="seg-block"><summary><strong class="ltr">' + esc(l.request) + '</strong> → ' + esc(l.status || '—') + ' ' + UI.badge(l.result) + ' <span class="small muted">' + esc(l.date) + ' · ' + esc(l.labId || '') + '</span></summary>' +
            (l.body ? '<pre>' + esc(l.body) + '</pre>' : '') + (l.response ? '<pre>' + esc(l.response) + '</pre>' : '') + (l.assertions ? '<div class="prose" dir="auto">' + D.md(l.assertions) + '</div>' : '') + '</details>';
        }).join('') : UI.empty(T('empty'))) + '</section>';
    },
    run: function () {
      var zip = 'https://github.com/Mohamedatef27120/sw-trainer/archive/refs/heads/main.zip';
      return '<section class="panel prose"><h2>' + esc(T('slWeb')) + '</h2><p>' + esc(T('slWebNote')) + '</p>' +
        '<p><a class="btn btn-primary" data-testid="shop-web" href="js/shoplab/index.html" target="_blank" rel="noopener">' + esc(T('openShopLab')) + ' ↗</a></p>' +
        '<p>' + esc(T('slLogin')) + ' <code dir="ltr">tester@example.test</code> ' + esc(T('slPass')) + ' <code dir="ltr">Test1234!</code> · ' + esc(T('slSpec')) + ' <a href="#/library/doc/DOC-LAB-REQUIREMENTS-MD">' + esc(T('requirements')) + '</a></p></section>' +
        '<section class="panel prose" style="margin-top:12px"><h2>' + esc(T('slFull')) + '</h2><ol><li>' + esc(T('slGet')) + ' <a href="' + esc(zip) + '" target="_blank" rel="noopener" dir="ltr">sw-trainer-main.zip</a>. ' + esc(T('slGetNote')) + '</li>' +
        '<li>' + esc(T('slStep1')) + ' <code>lab/START_LAB.bat</code> ' + esc(T('slNeedsPy')) + '</li><li>' + esc(T('slStep2')) + ' <code>py -3 server.py</code> / <code>python3 server.py</code>.</li>' +
        '<li>' + esc(T('slOpen')) + ' <a href="http://127.0.0.1:8765" target="_blank" rel="noopener" dir="ltr">http://127.0.0.1:8765</a>. ' + esc(T('slStop')) + '</li>' +
        '<li>' + esc(T('slSql')) + ' <code>lab/START_SQL.bat</code> ' + esc(T('slSqlLine')) + '</li></ol><p>' + esc(T('slSeparate')) + '</p></section>';
    },
    actions: { 'new-tc': function (el) { UI.openTcEditor(null, { labId: el.dataset.lab }); } },
    forms: {
      'lab-status': function (form) {
        var f = D.formData(form), id = form.dataset.id;
        var ev = St().list('evidence').filter(function (e) { return e.labId === id; }).length;
        if (f.status === 'Completed' && !f.note.trim() && !ev) return D.toast(T('blockNoteRequired'), 'bad');
        if (f.status === 'Blocked' && !f.note.trim()) return D.toast(T('blockNoteRequired'), 'bad');
        return St().put('kv', { id: 'lab:' + id, status: f.status, note: f.note, date: St().today() }).then(function () { St().log('lab', id + ' → ' + f.status, id); D.toast(T('saved'), 'ok'); BI.app.render(); });
      },
      'ext-status': function (form) {
        var f = D.formData(form), id = form.dataset.id;
        if ((f.status === 'Completed' || f.status === 'Blocked') && !f.note.trim()) return D.toast(T('blockNoteRequired'), 'bad');
        return St().put('kv', { id: 'ext:' + id, taskId: id, status: f.status, note: f.note, date: f.date || St().today() }).then(function () {
          St().log('lab', id + ' → ' + f.status, id); D.toast(T('saved'), 'ok'); BI.app.render();
        });
      },
      'ext-filter': function (form) {
        var f = D.formData(form); EXT_FILTER.site = f.site || ''; EXT_FILTER.subject = f.subject || ''; EXT_FILTER.status = f.status || ''; BI.app.render();
      },
      'sql-run': function (form) {
        var f = D.formData(form);
        return St().put('sqlRuns', { id: U.uid('sql'), questionId: form.dataset.q, query: f.query, env: f.env, actual: f.env.indexOf('Not run') === 0 ? '' : f.actual, date: f.date }).then(function () { St().log('sql', 'SQL attempt ' + form.dataset.q); BI.app.render(); });
      },
      'api-log': function (form) {
        var f = D.formData(form);
        if ((f.result === 'Pass' || f.result === 'Fail') && (!f.status.trim() || !f.response.trim())) return D.toast(T('tcRuleNote'), 'bad');
        return St().put('apiLogs', Object.assign({ id: U.uid('api'), date: St().today() }, f)).then(function () { BI.app.render(); });
      }
    },
    changes: {
      'lab-ev': function (el) {
        var files = Array.prototype.slice.call(el.files || []);
        return Promise.all(files.map(function (f) {
          if (f.size > 15 * 1024 * 1024) { D.toast(f.name + ': > 15 MB', 'bad'); return null; }
          return St().saveFile(f).then(function (ref) { return St().put('evidence', { id: U.uid('ev'), labId: el.dataset.lab, sessionId: UI.currentSession().id, file: ref, date: St().today() }); });
        })).then(function () { BI.app.render(); });
      }
    }
  };

  // ================================================================= TEST CASES
  views.testcases = {
    title: 'testcases', onCoach: true,
    render: function (params) {
      if (params[0]) return this.detail(params[0]);
      var st = St(), f = st.get('kv', 'ui:tcFilter') || {};
      var all = st.list('testCases').sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      var list = all.filter(function (t) {
        if (f.status && t.status !== f.status) return false;
        if (f.lab && t.labId !== f.lab) return false;
        if (f.req && (t.requirementId || '').indexOf(f.req) < 0) return false;
        if (f.q && R.normalizeForMatch(t.id + ' ' + t.title + ' ' + t.steps + ' ' + t.module).indexOf(R.normalizeForMatch(f.q)) < 0) return false;
        return true;
      });
      var labs = Object.keys(all.reduce(function (o, t) { if (t.labId) o[t.labId] = 1; return o; }, {}));
      return '<div class="page-head"><div><h1>' + esc(T('testcases')) + '</h1><p>' + all.length + ' · ' + esc(T('tcRuleNote')) + '</p></div><div class="row"><button class="btn-primary" data-act="new-tc">' + esc(T('newTestCase')) + '</button>' +
        '<button data-act="tc-export">' + esc(T('exportCSV')) + '</button><label class="btn">' + esc(T('importCSV')) + '<input type="file" class="sr-only" accept=".csv,text/csv" data-change="tc-import"></label></div></div>' +
        '<form class="panel tight row" data-form="tc-filter" style="margin-bottom:12px"><input type="search" name="q" value="' + esc(f.q || '') + '" placeholder="' + esc(T('search')) + '…" aria-label="' + esc(T('search')) + '" style="width:200px">' +
        sel('status', ['Not Run', 'Pass', 'Fail', 'Blocked'], f.status, T('status') + ': ' + T('all')) + sel('lab', labs, f.lab, T('lab') + ': ' + T('all')) +
        '<input type="text" name="req" value="' + esc(f.req || '') + '" placeholder="REQ-…" aria-label="' + esc(T('requirementId')) + '" style="width:120px"><button type="submit">' + esc(T('filter')) + '</button></form>' +
        (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>REQ</th><th>' + esc(T('module')) + '</th><th>' + esc(T('title')) + '</th><th>' + esc(T('priority')) + '</th><th>' + esc(T('status')) + '</th><th>' + esc(T('executionDate')) + '</th><th>' + esc(T('evidence')) + '</th><th>' + esc(T('defectId')) + '</th></tr></thead><tbody>' +
          list.map(function (t) {
            return '<tr class="clickable" data-act="goto" data-href="#/testcases/' + esc(t.id) + '"><td><a href="#/testcases/' + esc(t.id) + '">' + esc(t.id) + '</a></td><td>' + esc(t.requirementId) + '</td><td>' + esc(t.module || '') + '</td><td dir="auto">' + esc(t.title) + '</td><td>' + esc(t.priority || '') + '</td><td>' + UI.badge(t.status) + '</td><td>' + esc(t.executionDate || '') + '</td><td>' + ((t.evidence || []).length + (t.evidenceNote ? 1 : 0)) + '</td><td>' + esc(t.defectId || '') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : UI.empty(T('empty')));
    },
    detail: function (id) {
      var t = St().get('testCases', id); if (!t) return UI.empty(T('notFound'));
      var fld = function (k, l) { return '<dt>' + esc(T(l)) + '</dt><dd dir="auto" style="white-space:pre-wrap">' + esc(t[k] || '—') + '</dd>'; };
      var cs = BI.coach.status();
      var h = '<div class="page-head"><div><a href="#/testcases">' + UI.backArrow() + ' ' + esc(T('testcases')) + '</a><h1>' + esc(t.id) + ' · <span dir="auto">' + esc(t.title) + '</span></h1><p>' + esc(t.requirementId || '') + ' · ' + esc(t.labId || '') + ' · ' + esc(T('fieldsOrigin')) + ': ' + esc(t.fieldsOrigin || 'learner') + '</p></div>' +
        '<div class="row">' + UI.badge(t.status) + '<button data-act="tc-edit" data-id="' + esc(id) + '">' + esc(T('edit')) + '</button>' + (!t.learnerDraft ? '<button data-act="tc-freeze" data-id="' + esc(id) + '">' + esc(T('submitDraft')) + '</button>' : '') +
        (cs.available ? '<button data-act="tc-ai" data-id="' + esc(id) + '">' + esc(T('aiReview')) + '</button>' : '') + '</div></div>';
      h += '<div class="two-col"><div class="stack"><section class="panel"><dl class="kv">' + fld('module', 'module') + fld('priority', 'priority') + fld('technique', 'technique') + fld('preconditions', 'preconditions') + fld('testData', 'testData') + fld('steps', 'steps') + fld('expected', 'expected') + fld('actual', 'actual') + fld('executionDate', 'executionDate') + fld('defectId', 'defectId') + fld('reviewComments', 'reviewComments') + '</dl></section>';
      if (t.learnerDraft || t.coachReview || t.aiReviews) {
        h += '<div class="grid cols-2"><section class="panel tight"><h3>' + esc(T('learnerDraft')) + '</h3>' + (t.learnerDraft ? '<div class="answer-frozen" dir="auto">' + esc(t.learnerDraft.text) + '</div><p class="small muted">' + esc((t.learnerDraft.date || '') + ' · ' + (t.learnerDraft.source || '')) + '</p>' : UI.empty(T('none'))) + '</section>' +
          '<section class="panel tight"><h3>' + esc(T('coachReview')) + '</h3>' + (t.coachReview ? (t.coachReview.qualitative ? '<p dir="auto">' + esc(t.coachReview.qualitative) + '</p>' : '') + (t.coachReview.en ? '<div class="ltr prose small">' + D.md(t.coachReview.en) + '</div>' : '') + (t.coachReview.ar ? '<div class="rtl prose small">' + D.md(t.coachReview.ar) + '</div>' : '') + '<p class="small muted">' + esc((t.coachReview.date || '') + ' · ' + (t.coachReview.source || '')) + '</p>' : '') +
          (t.aiReviews || []).map(function (r) { return '<div class="seg-block"><div class="prose small">' + D.md(r.text) + '</div><p class="small muted">AI · ' + esc(r.model + ' · ' + r.date) + '</p></div>'; }).join('') + '</section></div>';
      }
      h += '<form class="panel" data-form="tc-exec" data-id="' + esc(id) + '"><h2>' + esc(T('recordExecution')) + '</h2><p class="small muted">' + esc(T('tcRuleNote')) + '</p><div class="form-grid">' +
        '<div class="field full"><label>' + esc(T('actual')) + '</label><textarea name="actual" dir="auto">' + esc(t.actual || '') + '</textarea></div>' +
        '<div class="field"><label>' + esc(T('executionDate')) + '</label><input type="date" name="executionDate" value="' + esc(t.executionDate || St().today()) + '"></div>' +
        '<div class="field"><label>' + esc(T('status')) + '</label>' + sel('status', ['Not Run', 'Pass', 'Fail', 'Blocked'], t.status) + '</div>' +
        '<div class="field"><label>' + esc(T('evidenceNote')) + '</label><input type="text" name="evidenceNote" dir="auto" value="' + esc(t.evidenceNote || '') + '"></div>' +
        '<div class="field"><label>' + esc(T('defectId')) + '</label><input type="text" name="defectId" value="' + esc(t.defectId || '') + '" placeholder="BUG-001"></div>' +
        '<div class="field full"><label>' + esc(T('blocked')) + ' / Fail note</label><input type="text" name="blockedReason" dir="auto" value="' + esc(t.blockedReason || t.failureNote || '') + '"></div></div>' +
        '<div class="row"><button class="btn-primary" type="submit">' + esc(T('save')) + '</button>' + (t.status === 'Fail' && !t.defectId ? '<a class="btn" href="#/bugs/new/' + esc(t.labId || '') + '/' + esc(t.id) + '">' + esc(T('newBug')) + '</a>' : '') + '</div></form></div>';
      h += '<aside class="stack"><section class="panel tight"><h3>' + esc(T('evidence')) + '</h3>' + UI.evidenceList(t.evidence || [], true, 'tc:' + id) +
        '<label class="btn btn-sm" style="margin-top:6px">' + esc(T('attachEvidence')) + '<input type="file" class="sr-only" multiple data-change="tc-ev" data-id="' + esc(id) + '"></label></section>' +
        '<section class="panel tight"><h3>' + esc(T('selfReview')) + '</h3>' + ['Linked to a requirement ID', 'Preconditions are a state, not a requirement restatement', 'Concrete test data', 'Numbered, reproducible steps', 'Expected result taken from the contract and verifiable', 'Priority justified by risk'].map(function (c, i) {
          var on = (t.selfReview || [])[i];
          return '<label class="check"><input type="checkbox" data-change="tc-self" data-id="' + esc(id) + '" data-i="' + i + '"' + (on ? ' checked' : '') + '> <span class="ltr small">' + esc(c) + '</span></label>';
        }).join('') + '</section>' +
        '<section class="panel tight"><h3>' + esc(T('history')) + '</h3><ul class="list small">' + (t.history || []).map(function (x) { return '<li>' + esc((x.date || '') + ' · ' + x.type + ' — ' + (x.note || '')) + '</li>'; }).join('') + '</ul></section></aside></div>';
      return h;
    },
    actions: {
      goto: function (el, e) { if (e.target.tagName !== 'A') location.hash = el.dataset.href; },
      'new-tc': function () { UI.openTcEditor(null, { labId: 'LAB-' + U.pad3(UI.currentSession().day) }); },
      'tc-edit': function (el) { UI.openTcEditor(el.dataset.id); },
      'tc-freeze': function (el) {
        var t = Object.assign({}, St().get('testCases', el.dataset.id));
        t.learnerDraft = { text: ['Title: ' + t.title, 'Requirement: ' + t.requirementId, 'Preconditions: ' + t.preconditions, 'Test Data: ' + t.testData, 'Steps: ' + t.steps, 'Expected: ' + t.expected, 'Priority: ' + t.priority].join('\n'), date: St().today(), source: 'SW Trainer (frozen by learner)' };
        t.history = (t.history || []).concat([{ id: U.uid('th'), date: St().today(), type: 'draft-frozen', note: 'Learner draft frozen for review' }]);
        return St().put('testCases', t).then(function () { BI.app.render(); });
      },
      'tc-ai': function (el) {
        var t = St().get('testCases', el.dataset.id); el.disabled = true; el.textContent = '…';
        var req = C().documents.filter(function (d) { return d.path === 'lab/REQUIREMENTS.md'; })[0];
        return BI.coach.ask('review-testcase', { testCase: { id: t.id, requirementId: t.requirementId, title: t.title, preconditions: t.preconditions, testData: t.testData, steps: t.steps, expected: t.expected, priority: t.priority }, contract: req ? req.markdown : '' })
          .then(function (r) { var n = Object.assign({}, St().get('testCases', t.id)); n.aiReviews = (n.aiReviews || []).concat([{ text: r.text, model: r.model, date: St().today() }]); return St().put('testCases', n); })
          .then(function () { BI.app.render(); }).catch(function (e) { el.disabled = false; el.textContent = T('aiReview'); throw e; });
      },
      'tc-export': function () { D.download('test_cases_' + St().today() + '.csv', EX.toCSV(St().list('testCases').sort(function (a, b) { return a.id < b.id ? -1 : 1; }), EX.TEST_CASE_COLUMNS), 'text/csv;charset=utf-8'); },
      'ev-remove': function (el) {
        var tid = el.dataset.owner.replace(/^tc:/, ''), t = Object.assign({}, St().get('testCases', tid));
        t.evidence = (t.evidence || []).filter(function (e) { return e.id !== el.dataset.id; });
        return St().put('testCases', t).then(function () { BI.app.render(); });
      }
    },
    forms: {
      'tc-filter': function (form) { return St().put('kv', Object.assign({ id: 'ui:tcFilter' }, D.formData(form))).then(function () { BI.app.render(); }); },
      'tc-exec': function (form) {
        var f = D.formData(form), t = Object.assign({}, St().get('testCases', form.dataset.id));
        var cand = Object.assign({}, t, { actual: f.actual, executionDate: f.executionDate, evidenceNote: f.evidenceNote, defectId: f.defectId.trim(), blockedReason: f.status === 'Blocked' ? f.blockedReason : '', failureNote: f.status === 'Fail' ? f.blockedReason : '' });
        if (f.status === 'Not Run') { cand.executionDate = t.executionDate || ''; }
        var errs = R.validateTestCaseStatus(cand, f.status);
        if (errs.length) return D.toast(errs.join(', '), 'bad');
        cand.status = f.status;
        cand.history = (t.history || []).concat([{ id: U.uid('th'), date: St().today(), type: 'execution', note: f.status + (f.actual ? ' — ' + f.actual.slice(0, 80) : '') }]);
        return St().put('testCases', cand).then(function () { St().log('execution', cand.id + ' ' + cand.status, cand.id); D.toast(T('saved'), 'ok'); BI.app.render(); });
      }
    },
    changes: {
      'tc-ev': function (el) {
        var id = el.dataset.id, files = Array.prototype.slice.call(el.files || []);
        return Promise.all(files.map(function (f) { return f.size > 15 * 1024 * 1024 ? null : St().saveFile(f); })).then(function (refs) {
          var t = Object.assign({}, St().get('testCases', id)); t.evidence = (t.evidence || []).concat(refs.filter(Boolean));
          return St().put('testCases', t);
        }).then(function () { BI.app.render(); });
      },
      'tc-self': function (el) {
        var t = Object.assign({}, St().get('testCases', el.dataset.id)); var arr = (t.selfReview || []).slice(); arr[+el.dataset.i] = el.checked; t.selfReview = arr;
        return St().put('testCases', t);
      },
      'tc-import': function (el) {
        var f = el.files[0]; if (!f) return;
        return D.readText(f).then(function (txt) {
          var rows = EX.parseCSV(txt);
          if (!rows.length || !('Test_Case_ID' in rows[0])) throw new Error(T('invalidFile') + ' (Test_Case_ID column)');
          var added = 0, skipped = 0;
          var recs = rows.filter(function (r) { return /^TC-[A-Za-z0-9-]+$/.test(r.Test_Case_ID); }).map(function (r) {
            if (St().get('testCases', r.Test_Case_ID)) { skipped++; return null; }
            added++;
            return { id: r.Test_Case_ID, requirementId: r.Requirement_ID || '', module: r.Module || '', title: r.Title || '', priority: r.Priority || 'Medium', technique: r.Technique || '',
              preconditions: r.Preconditions || '', testData: r.Test_Data || '', steps: r.Steps || '', expected: r.Expected_Result || '', actual: r.Actual_Result || '',
              status: 'Not Run', importedStatus: r.Status || '', executionDate: '', evidence: [], defectId: r.Defect_ID || '', fieldsOrigin: 'imported CSV: ' + f.name,
              history: [{ id: U.uid('th'), date: St().today(), type: 'imported', note: 'Imported from ' + f.name + (r.Status && r.Status !== 'Not Run' ? ' (file status "' + r.Status + '" not trusted — re-record execution with evidence)' : '') }] };
          }).filter(Boolean);
          return St().putMany('testCases', recs).then(function () { D.toast(T('importReport') + ': +' + added + ', skipped ' + skipped, 'ok'); BI.app.render(); });
        });
      }
    }
  };

  // ================================================================= BUGS
  function nextBugId() { var max = 0; St().list('bugs').forEach(function (b) { var m = /^BUG-(\d+)$/.exec(b.id); if (m) max = Math.max(max, +m[1]); }); return 'BUG-' + U.pad3(max + 1); }
  views.bugs = {
    title: 'bugs', onCoach: true,
    render: function (params) {
      if (params[0] === 'new') return this.editor(null, params[1], params[2]);
      if (params[0]) return this.editor(params[0]);
      var list = St().list('bugs').sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      return '<div class="page-head"><div><h1>' + esc(T('bugs')) + '</h1><p>' + esc(T('observed')) + ' ≠ ' + esc(T('hypothetical')) + '</p></div><div class="row"><a class="btn btn-primary" href="#/bugs/new">' + esc(T('newBug')) + '</a><button data-act="bug-export">' + esc(T('exportCSV')) + '</button></div></div>' +
        (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>' + esc(T('bugKind')) + '</th><th>' + esc(T('summaryField')) + '</th><th>' + esc(T('severity')) + '</th><th>' + esc(T('priority')) + '</th><th>REQ</th><th>TC</th><th>' + esc(T('status')) + '</th></tr></thead><tbody>' +
          list.map(function (b) { return '<tr class="clickable" data-act="goto" data-href="#/bugs/' + esc(b.id) + '"><td><a href="#/bugs/' + esc(b.id) + '">' + esc(b.id) + '</a></td><td><span class="badge ' + (b.kind === 'observed' ? 'bad' : '') + '">' + esc(b.kind === 'observed' ? T('observed') : T('hypothetical')) + '</span></td><td dir="auto">' + esc(b.summary) + '</td><td>' + esc(b.severity || '') + '</td><td>' + esc(b.priority || '') + '</td><td>' + esc(b.requirementId || '') + '</td><td>' + esc(b.testCaseId || '') + '</td><td>' + esc(b.status || '') + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : UI.empty(T('empty'), ' ' + (BI.i18n.lang() === 'ar' ? 'عدم وجود عيوب نتيجة سليمة.' : 'No defects found is a valid result.')));
    },
    editor: function (id, lab, tc) {
      var b = id ? St().get('bugs', id) : { id: nextBugId(), kind: 'observed', status: 'New', labId: lab || '', testCaseId: tc || '', environment: 'ShopLab local (127.0.0.1:8765), browser: ', reproducibility: 'Always (x/x)', evidence: [] };
      if (!b) return UI.empty(T('notFound'));
      if (tc && !id) { var t = St().get('testCases', tc); if (t) Object.assign(b, { requirementId: t.requirementId, preconditions: t.preconditions, steps: t.steps, expected: t.expected, actual: t.actual }); }
      var area = function (k, l, cls) { return '<div class="field full"><label for="b-' + k + '">' + esc(T(l)) + '</label><textarea id="b-' + k + '" name="' + k + '" ' + (cls ? 'class="' + cls + '"' : 'dir="auto"') + '>' + esc(b[k] || '') + '</textarea></div>'; };
      var inp = function (k, l) { return '<div class="field"><label for="b-' + k + '">' + esc(T(l)) + '</label><input type="text" id="b-' + k + '" name="' + k + '" dir="auto" value="' + esc(b[k] || '') + '"></div>'; };
      return '<div class="page-head"><div><a href="#/bugs">' + UI.backArrow() + ' ' + esc(T('bugs')) + '</a><h1>' + esc(b.id) + '</h1></div>' + (id && BI.coach.status().available ? '<button data-act="bug-ai" data-id="' + esc(id) + '">' + esc(T('aiReview')) + '</button>' : '') + '</div>' +
        '<form class="panel" data-form="bug-save" data-id="' + esc(id || '') + '"><input type="hidden" name="id" value="' + esc(b.id) + '"><fieldset style="border:0;padding:0;margin:0 0 12px"><legend><strong>' + esc(T('bugKind')) + '</strong></legend>' +
        '<label class="check"><input type="radio" name="kind" value="observed"' + (b.kind === 'observed' ? ' checked' : '') + '> ' + esc(T('observed')) + '</label><label class="check"><input type="radio" name="kind" value="hypothetical"' + (b.kind === 'hypothetical' ? ' checked' : '') + '> ' + esc(T('hypothetical')) + '</label></fieldset>' +
        '<div class="form-grid">' + inp('summary', 'summaryField') + inp('environment', 'environment') + area('description', 'description') + area('preconditions', 'preconditions') + area('steps', 'stepsToReproduce') + area('expected', 'expected') + area('actual', 'actual') +
        '<div class="field"><label for="b-sev">' + esc(T('severity')) + '</label>' + sel('severity', ['Critical', 'High', 'Medium', 'Low'], b.severity || 'Medium', null, 'b-sev') + '</div>' +
        '<div class="field"><label for="b-pri">' + esc(T('priority')) + '</label>' + sel('priority', ['High', 'Medium', 'Low'], b.priority || 'Medium', null, 'b-pri') + '</div>' +
        inp('reproducibility', 'reproducibility') + inp('requirementId', 'requirementId') + inp('testCaseId', 'relatedTC') + inp('labId', 'lab') + inp('evidenceNote', 'evidenceNote') +
        '<div class="field"><label for="b-st">' + esc(T('status')) + '</label>' + sel('status', ['New', 'Open', 'Fixed (claimed)', 'Retest passed', 'Closed', 'Rejected'], b.status, null, 'b-st') + '</div></div>' +
        '<div class="row"><button class="btn-primary" type="submit">' + esc(T('save')) + '</button></div></form>' +
        (id ? '<section class="panel" style="margin-top:12px"><h3>' + esc(T('evidence')) + '</h3>' + UI.evidenceList(b.evidence || []) + '<label class="btn btn-sm" style="margin-top:6px">' + esc(T('attachEvidence')) + '<input type="file" class="sr-only" multiple data-change="bug-ev" data-id="' + esc(id) + '"></label>' +
          (b.aiReviews || []).map(function (r) { return '<div class="seg-block" style="margin-top:10px"><div class="prose small">' + D.md(r.text) + '</div><p class="small muted">AI · ' + esc(r.model + ' · ' + r.date) + '</p></div>'; }).join('') + '</section>' : '');
    },
    actions: {
      goto: function (el, e) { if (e.target.tagName !== 'A') location.hash = el.dataset.href; },
      'bug-export': function () { D.download('bug_reports_' + St().today() + '.csv', EX.toCSV(St().list('bugs'), EX.BUG_COLUMNS), 'text/csv;charset=utf-8'); },
      'bug-ai': function (el) {
        var b = St().get('bugs', el.dataset.id); el.disabled = true;
        return BI.coach.ask('review-bug', { bug: b }).then(function (r) { var n = Object.assign({}, b); n.aiReviews = (n.aiReviews || []).concat([{ text: r.text, model: r.model, date: St().today() }]); return St().put('bugs', n); }).then(function () { BI.app.render(); });
      }
    },
    forms: {
      'bug-save': function (form) {
        var f = D.formData(form), isNew = !form.dataset.id;
        var cur = isNew ? { evidence: [], history: [] } : St().get('bugs', form.dataset.id);
        if (isNew && St().get('bugs', f.id)) f.id = nextBugId();
        var b = Object.assign({}, cur, f);
        var errs = R.validateBug(b);
        if (errs.length) return D.toast(errs.join(', ') + (b.kind === 'observed' ? ' — observed reports need steps, expected, actual, environment and evidence' : ''), 'bad');
        b.history = (cur.history || []).concat([{ date: St().today(), note: isNew ? 'Created' : 'Edited' }]);
        var tasks = [St().put('bugs', b)];
        if (b.testCaseId && St().get('testCases', b.testCaseId) && !St().get('testCases', b.testCaseId).defectId) tasks.push(St().put('testCases', Object.assign({}, St().get('testCases', b.testCaseId), { defectId: b.id })));
        return Promise.all(tasks).then(function () { St().log('bug', (isNew ? 'Created ' : 'Edited ') + b.id + ' (' + b.kind + ')', b.id); D.toast(T('saved'), 'ok'); location.hash = '#/bugs/' + b.id; });
      }
    },
    changes: {
      'bug-ev': function (el) {
        var id = el.dataset.id, files = Array.prototype.slice.call(el.files || []);
        return Promise.all(files.map(function (f) { return f.size > 15 * 1024 * 1024 ? null : St().saveFile(f); })).then(function (refs) {
          var b = Object.assign({}, St().get('bugs', id)); b.evidence = (b.evidence || []).concat(refs.filter(Boolean)); return St().put('bugs', b);
        }).then(function () { BI.app.render(); });
      }
    }
  };
})(typeof self !== 'undefined' ? self : this);
