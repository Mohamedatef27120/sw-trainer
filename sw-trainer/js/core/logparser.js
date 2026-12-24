/* Beyond ITI — Interview log parser (shared by build tool and in-app import).
 * Pure functions, no DOM. Parses Beyond_ITI_Interview_Log.md into structured records
 * while keeping every original section verbatim in `raw`.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./util.js'));
  else { root.BI = root.BI || {}; root.BI.logparser = factory(root.BI.util); }
})(typeof self !== 'undefined' ? self : this, function (util) {
  'use strict';

  var MONTHS = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7,
    'أغسطس': 8, 'اغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };
  var MONTH_RE = Object.keys(MONTHS).join('|');
  var AR_RE = /[؀-ۿ]/;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /** Extract dates such as "28 فبراير، 2 و6 و13 مارس 2025" -> ISO strings (chained numbers only). */
  function extractDates(text, defaultYear) {
    var year = defaultYear || 2026;
    var ym = /(20\d\d)/.exec(text || '');
    if (ym) year = parseInt(ym[1], 10);
    var out = [];
    var re = new RegExp('((?:\\d{1,2}\\s*(?:،|,|و)?\\s*)+)(' + MONTH_RE + ')', 'g');
    var m;
    while ((m = re.exec(text || ''))) {
      var nums = m[1].match(/\d{1,2}/g) || [];
      var mon = MONTHS[m[2]];
      nums.forEach(function (n) {
        var d = parseInt(n, 10);
        if (d >= 1 && d <= 31) out.push(year + '-' + pad(mon) + '-' + pad(d));
      });
    }
    return out;
  }

  function sectionize(text, levelRe) {
    // returns [{head, start, end, body}] for headings matched by levelRe (must use ^ and m flag)
    var heads = [], m;
    var re = new RegExp(levelRe.source, 'gm');
    while ((m = re.exec(text))) heads.push({ head: m, start: m.index, bodyStart: m.index + m[0].length });
    return heads;
  }

  function untilNextHeading(text, from, levels) {
    // next heading of given levels (e.g. ['## ','### ']) or a horizontal rule
    var re = new RegExp('^(' + levels.map(function (l) { return l.replace(/#/g, '\\#'); }).join('|') + '|---\\s*$)', 'gm');
    re.lastIndex = from;
    var m = re.exec(text);
    return m ? m.index : text.length;
  }

  var FIELD_RULES = [
    ['modelEn', function (h) { var l = h.toLowerCase(); return l.indexOf('english') >= 0 && (l.indexOf('model') >= 0 || h.indexOf('النموذجية') >= 0); }],
    ['modelAr', function (h) { return h.indexOf('النموذجية') >= 0 && (h.indexOf('العربي') >= 0 || h.indexOf('بالعربي') >= 0); }],
    ['original', function (h) { return h.indexOf('الأصلية') >= 0 && h.indexOf('النموذجية') < 0; }],
    ['questionEn', function (h) { var l = h.trim().toLowerCase(); return l === 'english question' || l === 'question'; }],
    ['questionAr', function (h) { return h.trim() === 'السؤال بالعربي'; }],
    ['questionMixed', function (h) { return h.trim() === 'السؤال'; }],
    ['score', function (h) { return h.indexOf('التقييم') === 0; }],
    ['strengths', function (h) { return h.indexOf('نقاط القوة') === 0; }],
    ['improve', function (h) { return h.indexOf('نقاط التحسين') === 0; }],
    ['example', function (h) { return h.indexOf('مثال عملي') === 0; }],
    ['phrases', function (h) { return h.toLowerCase().indexOf('key english') === 0; }],
    ['notes', function (h) { return h.indexOf('ملاحظات') === 0; }],
    ['review', function (h) { return h.indexOf('RN-') >= 0; }]
  ];

  function classifyAssistance(text) {
    var t = text || '';
    if (/طلب مساعدة|طلب مساعده/.test(t)) return 'assisted';
    if (/بعد تلميح|تم استخدام تلميح|مع تلميح/.test(t)) return 'hint';
    if (/مباشرة بعد التصحيح/.test(t)) return 'after-correction';
    if (/دون تلميح|بدون تلميح|دون طلب تلميح|مستقلة|دون تلميحات|دون طلب مساعدة/.test(t)) return 'independent';
    return 'unknown';
  }

  function parseOptions(qText) {
    var opts = [];
    (qText || '').split('\n').forEach(function (ln) {
      var m = /^\s*([A-D])\.\s+(.+)$/.exec(ln);
      if (m) opts.push({ id: m[1], text: m[2].trim() });
    });
    return opts;
  }

  function parseRound1Question(id, title, body, raw) {
    var f = {};
    var meta = /\*\*(Week[^*]+)\*\*/.exec(body) || /^(Week \d+ — .+)$/m.exec(body);
    var subs = sectionize(body, /^### (.+)$/);
    subs.forEach(function (s, i) {
      var head = s.head[1].trim();
      var end = i + 1 < subs.length ? subs[i + 1].start : body.length;
      var content = body.slice(s.bodyStart, end).replace(/\n---\s*$/m, '').trim();
      for (var r = 0; r < FIELD_RULES.length; r++) {
        if (FIELD_RULES[r][1](head)) {
          var key = FIELD_RULES[r][0];
          if (key === 'score' || key === 'review') content = head + '\n' + content;
          f[key] = (f[key] ? f[key] + '\n\n' : '') + content;
          break;
        }
      }
    });
    if (f.questionMixed) {
      var paras = f.questionMixed.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
      if (!f.questionEn) f.questionEn = paras.filter(function (p) { return !AR_RE.test(p); }).join('\n');
      if (!f.questionAr) f.questionAr = paras.filter(function (p) { return AR_RE.test(p); }).join('\n');
      delete f.questionMixed;
    }
    var sc = /(\d+(?:\.\d+)?)\s*\/\s*10/.exec(f.score || '');
    var options = parseOptions(f.questionEn);
    var correct = null;
    if (options.length) {
      var cm = /correct answer is ([^.\n]+)/i.exec(f.modelEn || '');
      if (cm) options.forEach(function (o) { if (cm[1].toLowerCase().indexOf(o.text.toLowerCase()) >= 0 || o.text.toLowerCase().indexOf(cm[1].trim().toLowerCase()) >= 0) correct = o.id; });
    }
    var dateMatch = extractDates(meta ? meta[1] : '');
    return {
      questionId: id, title: title, meta: meta ? meta[1].trim() : '', date: dateMatch[0] || null,
      score: sc ? parseFloat(sc[1]) : null, assistance: classifyAssistance(f.score || ''),
      options: options, correct: correct, fields: f, raw: raw
    };
  }

  function boldFields(body) {
    // **Label:** value (value may span lines until next **Label:** at line start)
    var out = [], re = /^\*\*([^*\n]+?):\*\*[ \t]*/gm, m, marks = [];
    while ((m = re.exec(body))) marks.push({ label: m[1].trim(), start: m.index, vstart: m.index + m[0].length });
    marks.forEach(function (mk, i) {
      var end = i + 1 < marks.length ? marks[i + 1].start : body.length;
      out.push({ label: mk.label, value: body.slice(mk.vstart, end).trim() });
    });
    return out;
  }

  function parseWeakness(id, title, body, raw) {
    var fields = boldFields(body);
    var get = function (pred) { return fields.filter(function (x) { return pred(x.label); }).map(function (x) { return x.value; }); };
    var source = get(function (l) { return l === 'المصدر'; })[0] || '';
    var primarySource = source.split('دليل')[0];
    var qids = uniq(primarySource.match(/Q\d{3}/g) || []);
    var rns = uniq(primarySource.match(/RN-\d{3}/g) || []);
    var relatedQ = uniq(source.match(/Q\d{3}/g) || []);
    var priorityText = get(function (l) { return l === 'الأولوية'; })[0] || '';
    var statusText = get(function (l) { return l === 'الحالة'; })[0] || '';
    var attempts = get(function (l) { return l.indexOf('محاولة') === 0 || l.indexOf('سجل المحاولات') === 0; });
    return {
      id: id, title: title, source: source, questionIds: qids, relatedQuestionIds: relatedQ, reviewNoteIds: rns,
      priority: mapPriority(priorityText), priorityText: priorityText,
      description: get(function (l) { return l.indexOf('نقطة الضعف') === 0 || l.indexOf('نقاط الضعف') === 0 || l.indexOf('نقاط التحسين') === 0; }).join('\n\n'),
      correction: get(function (l) { return l.indexOf('التصحيح') === 0; }).join('\n\n'),
      reassessmentPlan: get(function (l) { return l.indexOf('إعادة التقييم') === 0; }).join('\n\n'),
      status: mapStatus(statusText), statusText: statusText, attemptNotes: attempts, raw: raw
    };
  }

  function mapPriority(t) {
    if (/مرتفعة جدًا|مرتفعة جدا/.test(t)) return 'Very High';
    if (/مرتفعة/.test(t)) return 'High';
    if (/متوسطة/.test(t)) return 'Medium';
    if (/منخفضة/.test(t)) return 'Low';
    return 'Medium';
  }

  function mapStatus(t) {
    if (/تم الإتقان|متقن/.test(t) && !/غير|لا يوجد|لم/.test(t)) return 'Mastered';
    if (/قيد التحسن/.test(t)) return 'Improving';
    if (/إعادة تقييم مستقلة|بانتظار/.test(t)) return 'Pending Reassessment';
    if (/مفتوحة للمراجعة|تحتاج/.test(t)) return 'Needs Practice';
    return 'Open';
  }

  function uniq(a) { var s = {}; return a.filter(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }

  function parseRound2Attempt(id, attemptNo, dateText, body, raw) {
    var fields = boldFields(body);
    var by = function (pred) { var x = fields.filter(function (f) { return pred(f.label); }); return x.length ? x[0].value : ''; };
    var weaknessNotes = fields.filter(function (f) { return /W-\d{3}/.test(f.label); }).map(function (f) {
      return { weaknessId: /W-\d{3}/.exec(f.label)[0], label: f.label, text: f.value, dates: extractDates(f.value) };
    });
    var assess = by(function (l) { return l.indexOf('التقييم') === 0; });
    return {
      questionId: id, attemptNo: attemptNo, date: extractDates(dateText)[0] || null,
      question: by(function (l) { return l === 'السؤال'; }),
      originalAnswer: by(function (l) { return l.indexOf('الإجابة الأصلية') === 0; }),
      assessment: assess, comment: by(function (l) { return l.indexOf('التعليق') === 0; }),
      modelAr: by(function (l) { return l.indexOf('الإجابة النموذجية') === 0; }),
      modelEn: by(function (l) { return l.toLowerCase().indexOf('english model answer') === 0; }),
      assistance: classifyAssistance(assess), weaknessNotes: weaknessNotes, raw: raw,
      appAttemptId: by(function (l) { return l === 'App-Attempt-ID'; }) || null,
      session: by(function (l) { return l === 'Session'; }).split(' | ')[0].replace(/^—$/, ''),
      roundLabel: (/\(Round (\d+)\)/.exec(dateText) || [])[1] || null
    };
  }

  function parseLabAttempt(labId, tcId, attemptNo, dateText, body, raw) {
    var fields = boldFields(body);
    var by = function (pred) { var x = fields.filter(function (f) { return pred(f.label); }); return x.length ? x[0].value : ''; };
    var weaknessNotes = fields.filter(function (f) { return /W-\d{3}/.test(f.label); }).map(function (f) {
      return { weaknessId: /W-\d{3}/.exec(f.label)[0], label: f.label, text: f.value, dates: extractDates(f.value) };
    });
    var reqs = uniq(body.match(/REQ-[A-Z]\d{2}/g) || []);
    return {
      labId: labId, testCaseId: tcId, attemptNo: attemptNo, date: extractDates(dateText)[0] || null,
      task: by(function (l) { return l === 'المهمة'; }),
      learnerDraft: by(function (l) { return l.indexOf('إجابة المتدرب الأصلية') === 0; }),
      qualitative: by(function (l) { return l.indexOf('التقييم النوعي') === 0; }),
      coachReviewEn: by(function (l) { return l.indexOf('English') === 0; }),
      coachReviewAr: by(function (l) { return l.indexOf('العربية') === 0; }),
      requirementIds: reqs, weaknessNotes: weaknessNotes, raw: raw
    };
  }

  function parseCheckpoint(title, body) {
    var session = /الجلسة\s+(\d{3})\s*([AB])/.exec(body);
    var block = /(D\d{3}-B\d{2})/.exec(body);
    var lines = body.split('\n').map(function (l) { return l.replace(/^\s*-\s*/, '').trim(); }).filter(Boolean);
    var next = lines.filter(function (l) { return /^التالي/.test(l); })[0] || '';
    var week = /الأسبوع الفعلي\s+(\d+)/.exec(body);
    return {
      title: title.trim(), date: extractDates(title)[0] || null, sessionId: session ? session[1] + session[2] : null,
      blockId: block ? block[1] : null, actualWeek: week ? parseInt(week[1], 10) : null,
      nextAction: next, lines: lines, raw: body.trim()
    };
  }

  /** Main entry. */
  function parseLog(text) {
    text = String(text || '').replace(/\r\n/g, '\n');
    var result = { title: '', round1: [], weaknesses: [], round2: [], labAttempts: [], checkpoints: [],
      progress: null, round2Start: -1, reviewNotes: [], warnings: [] };
    var t = /^# (.+)$/m.exec(text);
    result.title = t ? t[1].trim() : '';
    var r2 = /^## الجولة الثانية.*$/m.exec(text);
    result.round2Start = r2 ? r2.index : text.length;

    // Round-1 question sections (## Qxxx — title) before round-2 marker
    var qre = /^## (Q\d{3}) — (.+)$/gm, m;
    while ((m = qre.exec(text))) {
      if (m.index >= result.round2Start) break;
      var bodyStart = m.index + m[0].length;
      var end = text.slice(bodyStart).search(/^## /m);
      end = end < 0 ? text.length : bodyStart + end;
      var body = text.slice(bodyStart, end);
      var raw = text.slice(m.index, end).replace(/\n-{3}\s*\n*$/, '\n').trim() + '\n';
      var q = parseRound1Question(m[1], m[2].trim(), body, raw);
      result.round1.push(q);
      if (q.fields.review) {
        var rn = /RN-\d{3}/.exec(q.fields.review);
        result.reviewNotes.push({ id: rn ? rn[0] : 'RN-' + q.questionId.slice(1), questionId: q.questionId,
          text: q.fields.review, explicitWeaknesses: uniq(q.fields.review.match(/W-\d{3}/g) || []),
          dates: extractDates(q.fields.review) });
      }
    }

    // Weakness sections (### W-xxx — title)
    var wre = /^### (W-\d{3}) — (.+)$/gm;
    while ((m = wre.exec(text))) {
      var ws = m.index + m[0].length;
      var we = untilNextHeading(text, ws, ['## ', '### ']);
      result.weaknesses.push(parseWeakness(m[1], m[2].trim(), text.slice(ws, we), text.slice(m.index, we).trim() + '\n'));
    }

    // Round-1 progress block
    var pm = /^## حالة التقدم\s*\n([\s\S]*?)(?=^## |^---\s*$|(?![\s\S]))/m.exec(text);
    if (pm && pm.index < result.round2Start) {
      var nextQ = /السؤال التالي:\s*(Q\d{3})\s*—\s*([^.\n]+)/.exec(pm[1]);
      var detail = new RegExp('- ' + (nextQ ? nextQ[1] : 'Q\\d{3}') + ':\\s*([^\\n]+)\\n\\s*\\n?\\s*([^\\n]+)').exec(pm[1]);
      result.progress = { raw: pm[1].trim(), nextQuestionId: nextQ ? nextQ[1] : null, nextQuestionTitle: nextQ ? nextQ[2].trim() : '',
        nextQuestionEn: detail ? detail[1].trim() : '', nextQuestionAr: detail && AR_RE.test(detail[2]) ? detail[2].trim() : '' };
    }

    // Round-2 attempts
    var are = /^### ([A-Z]{1,4}-?\d{3,4}) — Attempt (\d+) — (.+)$/gm;
    while ((m = are.exec(text))) {
      var as = m.index + m[0].length;
      var ae = untilNextHeading(text, as, ['## ', '### ']);
      result.round2.push(parseRound2Attempt(m[1], parseInt(m[2], 10), m[3], text.slice(as, ae), text.slice(m.index, ae).trim() + '\n'));
    }
    var lre = /^### (LAB-\d{3}) — (TC-\d{3}) — Attempt (\d+) — (.+)$/gm;
    while ((m = lre.exec(text))) {
      var ls = m.index + m[0].length;
      var le = untilNextHeading(text, ls, ['## ', '### ']);
      result.labAttempts.push(parseLabAttempt(m[1], m[2], parseInt(m[3], 10), m[4], text.slice(ls, le), text.slice(m.index, le).trim() + '\n'));
    }
    // Checkpoints
    var cre = /^## ((?:أحدث )?نقطة (?:ال)?استكمال.*)$/gm;
    while ((m = cre.exec(text))) {
      var cs = m.index + m[0].length;
      var ce = untilNextHeading(text, cs, ['## ', '### ']);
      result.checkpoints.push(parseCheckpoint(m[1], text.slice(cs, ce)));
    }
    result.latestCheckpoint = result.checkpoints.length ? result.checkpoints[result.checkpoints.length - 1] : null;
    if (!result.round1.length && !result.round2.length) result.warnings.push('No question sections found (expected "## Q001 — …").');
    return result;
  }

  return { parseLog: parseLog, extractDates: extractDates, classifyAssistance: classifyAssistance,
    mapStatus: mapStatus, mapPriority: mapPriority, boldFields: boldFields };
});
