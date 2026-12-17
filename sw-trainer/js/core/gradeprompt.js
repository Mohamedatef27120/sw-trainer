/* Free grading bridge: build a self-contained prompt for a Claude chat and parse the pasted reply. Pure functions. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.gradeprompt = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MARK = 'BI-GRADE v1';
  var RUBRIC = { accuracy: 4, completeness: 3, example: 2, terminology: 1 };

  function bullet(arr) { return (arr || []).map(function (x) { return '- ' + x; }).join('\n'); }

  /**
   * items: [{ref, question:{id, topic, promptEn, promptAr, options, correct, keyPoints, modelEn, explainAr}, answer, selectedOption, hintUsed}]
   * mode: 'coaching' (daily, qualitative) | 'scored' (exam/assessment, rubric /10)
   */
  function buildPrompt(items, mode) {
    var scored = mode === 'scored';
    var head = [
      'You are my SW Trainer coach (ISTQB CTFL v4.0 instructor, senior tester, technical interviewer, Java instructor).',
      'Grade my ORIGINAL answer(s) below. Rules:',
      '- Base the grading on the question, the key points and the reference answer given here. If the reference looks wrong or outdated, say so in "comment" instead of inventing facts.',
      '- Write explanationAr in simple Egyptian Arabic with English technical terms. Keep English text and Arabic text in separate fields.',
      '- Do not rewrite my whole answer for me; point out what is correct, what is missing and any misconception.',
      scored
        ? '- This is a SCORED assessment: give a rubric score per item — accuracy 0-4, completeness 0-3, example/reasoning 0-2, terminology/clarity 0-1, total 0-10 (half points allowed). Be strict and consistent.'
        : '- This is DAILY COACHING: give qualitative feedback only. Do NOT give a numeric score (leave "rubric" out).',
      '- Reply with ONLY one code block that starts with the line ' + MARK + ' followed by JSON exactly in this shape:',
      '```',
      MARK,
      '{"items":[{"ref":"<ref from below>","correct":["..."],"missing":["..."],"misconceptions":["..."],"explanationAr":"...","followUpEn":"one new follow-up question","followUpAr":"نفس السؤال بالعربي"' +
        (scored ? ',"rubric":{"accuracy":0,"completeness":0,"example":0,"terminology":0,"total":0}' : '') + ',"comment":""}]}',
      '```',
      ''
    ].join('\n');
    var body = items.map(function (it, i) {
      var q = it.question || {};
      var lines = ['=== ITEM ' + (i + 1) + ' — ref: ' + it.ref + ' ===', 'Question ID: ' + q.id + (q.topic ? ' (' + q.topic + ')' : ''), 'Question (EN): ' + (q.promptEn || '')];
      if (q.promptAr) lines.push('Question (AR): ' + q.promptAr);
      if (q.options && q.options.length) {
        lines.push('Options:\n' + q.options.map(function (o) { return o.id + '. ' + o.text; }).join('\n'));
        lines.push('Correct option: ' + (q.correct || '?') + ' | My choice: ' + (it.selectedOption || '—'));
      }
      if (q.keyPoints && q.keyPoints.length) lines.push('Key points expected:\n' + bullet(q.keyPoints.map(function (k) { return k.en; })));
      if (q.rubricNote) lines.push('Extra grading notes: ' + q.rubricNote);
      if (q.modelEn) lines.push('Reference answer (EN): ' + q.modelEn);
      if (q.explainAr) lines.push('Reference explanation (AR): ' + q.explainAr);
      lines.push('Hint used before answering: ' + (it.hintUsed ? 'yes' : 'no'));
      lines.push('MY ORIGINAL ANSWER (verbatim):\n<<<\n' + (it.answer || '(no written answer)') + '\n>>>');
      return lines.join('\n');
    }).join('\n\n');
    return head + body + '\n';
  }

  /** Extract the first balanced JSON object from text (string-aware). */
  function extractJson(text) {
    var s = String(text || ''), start = s.indexOf('{');
    while (start >= 0) {
      var depth = 0, inStr = false, esc = false;
      for (var i = start; i < s.length; i++) {
        var c = s[i];
        if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
        if (c === '"') inStr = true;
        else if (c === '{') depth++;
        else if (c === '}') { depth--; if (depth === 0) { try { return JSON.parse(s.slice(start, i + 1)); } catch (e) { break; } } }
      }
      start = s.indexOf('{', start + 1);
    }
    return null;
  }

  function arr(v) { return Array.isArray(v) ? v.map(String).filter(function (x) { return x.trim(); }) : (v ? [String(v)] : []); }

  /** Returns {ok, items, warnings, errors}. expectedRefs (optional) restricts accepted refs. */
  function parseReply(text, expectedRefs, mode) {
    var out = { ok: false, items: [], warnings: [], errors: [] };
    var raw = String(text || '');
    if (!raw.trim()) { out.errors.push('empty'); return out; }
    if (raw.indexOf(MARK) < 0) out.warnings.push('marker-missing');
    var j = extractJson(raw.slice(Math.max(0, raw.indexOf(MARK))));
    if (!j) j = extractJson(raw);
    if (!j) { out.errors.push('no-json'); return out; }
    var items = Array.isArray(j.items) ? j.items : (j.ref || j.correct || j.missing ? [j] : null);
    if (!items || !items.length) { out.errors.push('no-items'); return out; }
    items.forEach(function (it, idx) {
      if (!it || typeof it !== 'object') { out.errors.push('item-' + idx + '-invalid'); return; }
      var ref = it.ref ? String(it.ref) : (expectedRefs && expectedRefs.length === 1 ? expectedRefs[0] : null);
      if (!ref) { out.errors.push('item-' + idx + '-no-ref'); return; }
      if (expectedRefs && expectedRefs.indexOf(ref) < 0) { out.errors.push('unknown-ref:' + ref); return; }
      var rec = { ref: ref, correct: arr(it.correct), missing: arr(it.missing), misconceptions: arr(it.misconceptions),
        explanationAr: String(it.explanationAr || ''), followUpEn: String(it.followUpEn || ''), followUpAr: String(it.followUpAr || ''), comment: String(it.comment || '') };
      if (it.rubric && typeof it.rubric === 'object') {
        var r = {}, sum = 0, bad = false;
        Object.keys(RUBRIC).forEach(function (k) {
          var v = Number(it.rubric[k]);
          if (!isFinite(v) || v < 0 || v > RUBRIC[k]) { bad = true; v = Math.max(0, Math.min(RUBRIC[k], isFinite(v) ? v : 0)); }
          v = Math.round(v * 2) / 2; r[k] = v; sum += v;
        });
        if (bad) out.warnings.push('rubric-clamped:' + ref);
        if (it.rubric.total != null && Math.abs(Number(it.rubric.total) - sum) > 0.01) out.warnings.push('total-recomputed:' + ref);
        r.total = sum; r.max = 10;
        if (mode === 'coaching') out.warnings.push('score-ignored-in-coaching:' + ref);
        else rec.rubric = r;
      } else if (mode === 'scored') out.warnings.push('rubric-missing:' + ref);
      out.items.push(rec);
    });
    if (expectedRefs) expectedRefs.forEach(function (r) { if (!out.items.some(function (x) { return x.ref === r; })) out.warnings.push('not-graded:' + r); });
    out.ok = out.items.length > 0;
    return out;
  }

  // ---------------------------------------------------------------- question generation through a Claude chat (free)
  var QMARK = 'BI-QUESTION v1';
  /** o: {subject, topic, difficulty, type ('written'|'mcq'|'scenario'), day, existing:[promptEn…]} */
  function buildQuestionPrompt(o) {
    var mcq = o.type === 'mcq';
    return [
      'You are my SW Trainer coach (ISTQB CTFL v4.0 instructor, senior tester, Java instructor, technical interviewer).',
      'Create ONE new ' + (mcq ? 'multiple-choice (4 options, exactly one defensible best answer, plausible distractors)' : (o.type === 'scenario' ? 'scenario-based written' : 'written interview')) + ' question for my daily training.',
      'Subject: ' + (o.subject || ''), 'Topic / curriculum block: ' + (o.topic || ''), 'Difficulty: ' + (o.difficulty || 'Intermediate') + (o.day ? ' · curriculum day ' + o.day : ''),
      'Rules:',
      '- Ground it in widely accepted material (ISTQB CTFL v4.0 terminology; for ShopLab use only the requirements below if given). Avoid facts you are unsure about or that change over time.',
      '- Do NOT repeat or lightly reword any of these existing questions:',
      (o.existing || []).slice(0, 30).map(function (x) { return '  * ' + String(x).replace(/\s+/g, ' ').slice(0, 140); }).join('\n') || '  (none)',
      '- promptAr and explainAr in simple Egyptian Arabic with English technical terms; keep English and Arabic in separate fields.',
      '- keyPoints: 3 to 6 items; each has "en", "ar" and "kw" (short English and Arabic keywords that would appear in a good answer).',
      '- hint: one Arabic hint that nudges without revealing the answer.',
      o.contract ? 'ShopLab requirements (oracle):\n' + String(o.contract).slice(0, 6000) : '',
      'Reply with ONLY one code block that starts with the line ' + QMARK + ' followed by JSON in this shape:',
      '```', QMARK,
      '{"promptEn":"...","promptAr":"...","keyPoints":[{"en":"...","ar":"...","kw":["..."]}],"modelEn":"...","explainAr":"...","hint":"..."' +
        (mcq ? ',"options":[{"id":"A","text":"..."},{"id":"B","text":"..."},{"id":"C","text":"..."},{"id":"D","text":"..."}],"correct":"B","rationale":"why each distractor is wrong"' : '') + '}',
      '```'
    ].filter(Boolean).join('\n') + '\n';
  }
  function parseQuestionReply(text, type) {
    var out = { ok: false, question: null, errors: [] };
    var raw = String(text || '');
    var j = extractJson(raw.slice(Math.max(0, raw.indexOf(QMARK)))) || extractJson(raw);
    if (!j) { out.errors.push('no-json'); return out; }
    var q = { promptEn: String(j.promptEn || '').trim(), promptAr: String(j.promptAr || '').trim(), modelEn: String(j.modelEn || '').trim(),
      explainAr: String(j.explainAr || '').trim(), hint: String(j.hint || '').trim(), rationale: String(j.rationale || '').trim(), options: [], correct: null, keyPoints: [] };
    if (!q.promptEn) out.errors.push('promptEn-missing');
    if (!q.modelEn) out.errors.push('modelEn-missing');
    (Array.isArray(j.keyPoints) ? j.keyPoints : []).slice(0, 8).forEach(function (k) {
      if (!k) return;
      var en = String(k.en || k || '').trim(); if (!en) return;
      q.keyPoints.push({ en: en, ar: String(k.ar || '').trim(), kw: (Array.isArray(k.kw) ? k.kw : [en]).map(function (w) { return String(w).trim().toLowerCase(); }).filter(Boolean).slice(0, 8) });
    });
    if (Array.isArray(j.options) && j.options.length) {
      q.options = j.options.slice(0, 4).map(function (o, i) { return { id: 'ABCD'[i], text: String((o && (o.text || o)) || '').trim() }; });
      var c = String(j.correct || '').trim().toUpperCase().slice(0, 1);
      if (q.options.length < 2 || q.options.some(function (o) { return !o.text; })) out.errors.push('options-invalid');
      else if (!q.options.some(function (o) { return o.id === c; })) out.errors.push('correct-missing');
      else q.correct = c;
    } else if (type === 'mcq') out.errors.push('options-missing');
    out.question = q; out.ok = !out.errors.length;
    return out;
  }

  return { buildPrompt: buildPrompt, parseReply: parseReply, extractJson: extractJson, MARK: MARK, RUBRIC: RUBRIC, buildQuestionPrompt: buildQuestionPrompt, parseQuestionReply: parseQuestionReply, QMARK: QMARK };
});
