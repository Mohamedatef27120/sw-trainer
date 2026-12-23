/* CSV / Markdown / JSON export helpers and backup validation. Pure functions. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./util.js'));
  else { root.BI = root.BI || {}; root.BI.exporters = factory(root.BI.util); }
})(typeof self !== 'undefined' ? self : this, function (util) {
  'use strict';

  function csvCell(v) {
    if (v == null) return '';
    if (Array.isArray(v)) v = v.join('; ');
    else if (typeof v === 'object') v = JSON.stringify(v);
    var s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // spreadsheet formula injection guard
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSV(rows, columns) {
    var head = columns.map(function (c) { return csvCell(c.label || c.key); }).join(',');
    var body = rows.map(function (r) {
      return columns.map(function (c) { return csvCell(typeof c.get === 'function' ? c.get(r) : r[c.key]); }).join(',');
    });
    return '﻿' + [head].concat(body).join('\r\n') + '\r\n';
  }
  function parseCSV(text) {
    text = String(text || '').replace(/^﻿/, '');
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ''; }); });
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim(); });
    return rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, j) { o[h] = (r[j] || '').trim(); }); return o; });
  }

  var TEST_CASE_COLUMNS = [
    { key: 'id', label: 'Test_Case_ID' }, { key: 'requirementId', label: 'Requirement_ID' }, { key: 'module', label: 'Module' },
    { key: 'title', label: 'Title' }, { key: 'priority', label: 'Priority' }, { key: 'technique', label: 'Technique' },
    { key: 'preconditions', label: 'Preconditions' }, { key: 'testData', label: 'Test_Data' }, { key: 'steps', label: 'Steps' },
    { key: 'expected', label: 'Expected_Result' }, { key: 'actual', label: 'Actual_Result' }, { key: 'status', label: 'Status' },
    { key: 'executionDate', label: 'Execution_Date' },
    { label: 'Evidence', get: function (r) { return (r.evidence || []).map(function (e) { return e.name || e; }).concat(r.evidenceNote ? [r.evidenceNote] : []); } },
    { key: 'defectId', label: 'Defect_ID' }, { key: 'reviewComments', label: 'Review_Comments' },
    { label: 'Learner_Draft', get: function (r) { return r.learnerDraft ? r.learnerDraft.text : ''; } },
    { label: 'Fields_Origin', get: function (r) { return r.fieldsOrigin || 'learner'; } }
  ];
  var BUG_COLUMNS = ['id', 'kind', 'summary', 'description', 'environment', 'preconditions', 'steps', 'expected', 'actual', 'severity', 'priority',
    'reproducibility', 'evidenceNote', 'requirementId', 'testCaseId', 'status'].map(function (k) { return { key: k }; });
  var ATTEMPT_COLUMNS = [
    { key: 'questionId' }, { key: 'round' }, { key: 'attemptNo' }, { key: 'timestamp' }, { key: 'assistance' },
    { label: 'hintUsed', get: function (r) { return r.hintUsed ? 'yes' : 'no'; } },
    { label: 'assessmentMode', get: function (r) { return r.assessment && r.assessment.mode; } },
    { label: 'score', get: function (r) { return r.assessment && r.assessment.score != null ? r.assessment.score + '/' + r.assessment.max : ''; } },
    { key: 'weaknessIds' }, { key: 'originalAnswer' }, { key: 'source' }];
  var REVIEW_COLUMNS = [{ key: 'id' }, { key: 'legacyId' }, { key: 'originRef' }, { key: 'weaknessIds' }, { key: 'topic' }, { key: 'due' },
    { key: 'interval' }, { key: 'status' }, { key: 'evidence' }, { key: 'source' }];

  /** templates/progress.csv format */
  function progressRows(attempts, questionsById) {
    return attempts.slice().sort(function (a, b) { return a.timestamp < b.timestamp ? -1 : 1; }).map(function (a) {
      var q = questionsById[a.questionId] || {};
      return { Date: (a.timestamp || '').slice(0, 10), Track: q.subject || '', Task_or_Question: a.questionId + ' ' + (q.topic || ''),
        Score: a.assessment && a.assessment.score != null ? a.assessment.score : '', Max_Score: a.assessment && a.assessment.max || '',
        Status: 'Answered (round ' + a.round + ')', Weakness: (a.weaknessIds || []).join('; '), Next_Review: a.nextReview || '', Evidence: a.source || 'SW Trainer' };
    });
  }

  /** Updated Beyond_ITI_Interview_Log.md: original text untouched, app records appended in a separate section. */
  function interviewLogMarkdown(original, appAttempts, questionsById, weaknessUpdates, checkpoint, todayIso) {
    var out = [String(original || '').replace(/\s+$/, ''), '', '---', '## سجل تطبيق SW Trainer — إضافات بعد الاستيراد',
      '', 'القسم ده مولّد من التطبيق. النص الأصلي اللي فوقه متعدّلش. آخر تصدير: ' + todayIso + '.', ''];
    appAttempts.forEach(function (a) {
      var q = questionsById[a.questionId] || {};
      out.push('### ' + a.questionId + ' — Attempt ' + util.pad(a.attemptNo) + ' — ' + (a.timestamp || '').slice(0, 10) + ' (Round ' + a.round + ')');
      out.push('**App-Attempt-ID:** ' + a.id);
      out.push('**Session:** ' + (a.checkpoint || '—') + (q.topic ? ' | ' + q.topic : ''));
      out.push('');
      if (q.promptEn) out.push('**السؤال:** ' + q.promptEn, '');
      if (q.promptAr) out.push(q.promptAr, '');
      out.push('**الإجابة الأصلية:**', '', a.originalAnswer || '(empty)', '');
      out.push('**المساعدة:** ' + (a.hintUsed ? 'تلميح' : 'بدون تلميح') + ' — ' + (a.assistance || ''));
      var mode = a.assessment && a.assessment.mode;
      out.push('**التقييم:** ' + (mode === 'scored' ? a.assessment.score + '/' + a.assessment.max : 'تدريب نوعي دون درجة رقمية') + (a.assessment && a.assessment.text ? ' — ' + a.assessment.text : ''), '');
      if (a.feedback) out.push('**التعليق:**', '', a.feedback, '');
      if (a.modelEn) out.push('**English model answer:** ' + a.modelEn, '');
      if (a.explainAr) out.push('**الإجابة النموذجية بالعربي:** ' + a.explainAr, '');
      if ((a.weaknessIds || []).length) out.push('**نقاط الضعف المرتبطة:** ' + a.weaknessIds.join('، ') + (a.nextReview ? ' — أول مراجعة ' + a.nextReview : ''), '');
      out.push('');
    });
    if (weaknessUpdates && weaknessUpdates.length) {
      out.push('### تحديثات نقاط الضعف من التطبيق', '');
      weaknessUpdates.forEach(function (w) {
        out.push('- **' + w.id + '** (' + w.status + ', ' + w.priority + '): ' + w.title);
        (w.newHistory || []).forEach(function (h) { out.push('  - ' + (h.date || '') + ' — ' + h.note); });
      });
      out.push('');
    }
    if (checkpoint) {
      out.push('## أحدث نقطة استكمال — ' + todayIso + ' — SW Trainer', '');
      (checkpoint.lines || []).forEach(function (l) { out.push('- ' + l); });
      out.push('');
    }
    return out.join('\n');
  }

  function handoffMarkdown(cp, stats, todayIso) {
    return ['# Current training handoff — exported from SW Trainer (' + todayIso + ')', '',
      '- Session: ' + cp.sessionLabel + ' · Week ' + cp.actualWeek + ' · ' + cp.blockId,
      '- Next action: ' + (cp.nextAction || '—'),
      '- Actual net study time recorded in app: ' + util.minutesLabel(stats.netMinutes, 'en'),
      '- Attempts (app): ' + stats.appAttempts + ' · open weaknesses: ' + stats.openWeaknesses + ' · due reviews: ' + stats.dueReviews,
      '- Test cases: ' + stats.testCases + ' (executed with evidence: ' + stats.executed + ')',
      '', 'Historical scores stay separate from coaching attempts. No result is recorded without execution evidence.', ''].join('\n');
  }

  var BACKUP_STORES = ['kv', 'attempts', 'weaknesses', 'reviews', 'questions', 'testCases', 'bugs', 'flashcards', 'notes', 'bookmarks',
    'terms', 'docs', 'exams', 'studySessions', 'activity', 'files', 'blockStatus', 'sqlRuns', 'apiLogs', 'checkpoints', 'evidence'];

  function validateBackup(obj) {
    var errs = [];
    if (!obj || typeof obj !== 'object') return ['notObject'];
    if (obj.app !== 'sw-trainer') errs.push('wrongApp');
    if (typeof obj.schema !== 'number' || obj.schema > 1) errs.push('unsupportedSchema');
    if (!obj.data || typeof obj.data !== 'object') errs.push('noData');
    else Object.keys(obj.data).forEach(function (k) {
      if (BACKUP_STORES.indexOf(k) < 0) errs.push('unknownStore:' + k);
      else if (!Array.isArray(obj.data[k])) errs.push('storeNotArray:' + k);
      else obj.data[k].forEach(function (r, i) { if (!r || (r.id == null && r.key == null)) errs.push('missingId:' + k + '#' + i); });
    });
    return errs.slice(0, 20);
  }

  return { toCSV: toCSV, parseCSV: parseCSV, csvCell: csvCell, TEST_CASE_COLUMNS: TEST_CASE_COLUMNS, BUG_COLUMNS: BUG_COLUMNS,
    ATTEMPT_COLUMNS: ATTEMPT_COLUMNS, REVIEW_COLUMNS: REVIEW_COLUMNS, progressRows: progressRows,
    interviewLogMarkdown: interviewLogMarkdown, handoffMarkdown: handoffMarkdown, validateBackup: validateBackup, BACKUP_STORES: BACKUP_STORES };
});
