/* One learner's own study sources: the courses, videos and files they study from. They are private: the published app has none,
   so «My plan» there names no course and links to none. A learner's pack is either the file js/data/own_sources.js in a private copy
   of the app, or the record own:sources in this browser, which comes in with a restored file (Settings → Restore → Merge).
   Shape: { plan: [{id, topic, url, name:[en,ar], slots:[…]}], topics: [{id, name:[en,ar], note:[en,ar]}], footer: [en,ar], text: {uiKey: [en,ar]},
            questions: [{ids:[…], source?, chapter?, set?: {promptEn, promptAr, modelEn, explainAr, keyPoints}, base?}],
            lessons: {lessonId: [reference…] or {references?, conceptEn?, conceptAr?, terms?, base?}}, docs: [{id, path, title, group, markdown, base?}] }
   slots = the parts of the plan that link to a source: ctfl, exams, java, cpp, courses, dsa, sql, interview.
   base  = mark() of the published text that a private one stands in for (for questions and lessons: {field: mark}). When a later version
           of the app changes that text, the mark no longer fits and the new text is shown, so a pack never hides a correction. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.ownsources = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function str(x) { return typeof x === 'string' && !!x.trim(); }
  function list(x) { return Array.isArray(x) ? x : []; }
  function pair(x) { return Array.isArray(x) && x.length === 2 && str(x[0]) && str(x[1]) ? [x[0], x[1]] : null; }

  /** A short fingerprint of a text, a list or key points (FNV-1a): enough to see that a published text is no longer the same one. */
  function mark(x) {
    var s = typeof x === 'string' ? x : JSON.stringify(x === undefined ? null : x), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(16);
  }
  function marks(x) { var o = {}; Object.keys(x && typeof x === 'object' ? x : {}).forEach(function (k) { if (str(x[k])) o[k] = x[k]; }); return o; }
  function setAll(target, values, base) {
    Object.keys(values).forEach(function (k) { if (!base[k] || base[k] === mark(target[k])) target[k] = Array.isArray(values[k]) ? values[k].slice() : values[k]; });
  }

  /** A question worded for one learner (their own background in an interview answer): only its texts and key points can be set. */
  function wording(x) {
    var o = {};
    ['promptEn', 'promptAr', 'modelEn', 'explainAr'].forEach(function (k) { if (x && str(x[k])) o[k] = x[k]; });
    var kp = list(x && x.keyPoints).filter(function (k) { return k && str(k.en) && str(k.ar); }).map(function (k) { return { en: k.en, ar: k.ar, kw: list(k.kw).filter(str) }; });
    if (kp.length) o.keyPoints = kp;
    return Object.keys(o).length ? o : null;
  }

  /** A lesson: its list of references, or an object that can also hold its explanation and key terms. */
  function lesson(x) {
    var o = {}, refs = list(Array.isArray(x) ? x : x && x.references).filter(str), terms = list(x && x.terms).filter(str);
    if (refs.length) o.references = refs;
    if (terms.length) o.terms = terms;
    ['conceptEn', 'conceptAr'].forEach(function (k) { if (x && str(x[k])) o[k] = x[k]; });
    return Object.keys(o).length ? o : null;
  }

  /** The usable parts of a pack, or null when there are none. It comes from a file, so nothing in it is trusted: links must be http(s). */
  function clean(rec) {
    if (!rec || typeof rec !== 'object') return null;
    var p = { plan: [], topics: [], footer: pair(rec.footer), text: {}, questions: [], lessons: {}, docs: [] };
    list(rec.plan).forEach(function (s) {
      var name = s && pair(s.name), url = s && str(s.url) ? s.url : '';
      if (name && str(s.id) && str(s.topic) && (!url || /^https?:\/\/[^\s]+$/i.test(url))) p.plan.push({ id: s.id, topic: s.topic, url: url, name: name, slots: list(s.slots).filter(str) });
    });
    list(rec.topics).forEach(function (t) { if (t && str(t.id) && pair(t.name)) p.topics.push({ id: t.id, name: pair(t.name), note: pair(t.note) || ['', ''] }); });
    Object.keys(rec.text && typeof rec.text === 'object' ? rec.text : {}).forEach(function (k) { var v = pair(rec.text[k]); if (v && !/</.test(v.join(''))) p.text[k] = v; });
    list(rec.questions).forEach(function (q) {
      var ids = q ? list(q.ids).filter(str) : [];
      var set = q ? wording(q.set) : null;
      if (ids.length && (str(q.source) || str(q.chapter) || set)) p.questions.push({ ids: ids, source: str(q.source) ? q.source : '', chapter: str(q.chapter) ? q.chapter : '', set: set, base: marks(q.base) });
    });
    Object.keys(rec.lessons && typeof rec.lessons === 'object' ? rec.lessons : {}).forEach(function (k) { var o = lesson(rec.lessons[k]); if (o) p.lessons[k] = { set: o, base: marks(rec.lessons[k].base) }; });
    list(rec.docs).forEach(function (d) { if (d && str(d.id) && str(d.path) && str(d.title) && str(d.markdown)) p.docs.push({ id: d.id, path: d.path, title: d.title, group: str(d.group) ? d.group : 'guide', markdown: d.markdown, base: str(d.base) ? d.base : '' }); });
    return p.plan.length || p.questions.length || p.docs.length || Object.keys(p.text).length || Object.keys(p.lessons).length ? p : null;
  }

  /** Is this backup data nothing but a sources file? Such a file is only ever added, whichever restore button it was given to. */
  function only(data) {
    var n = 0;
    return Object.keys(data || {}).every(function (s) { return list(data[s]).every(function (r) { n++; return s === 'kv' && !!r && r.id === 'own:sources'; }); }) && n > 0;
  }

  /** Put the pack's notes, references and documents into the loaded content, in place. Doing it twice changes nothing more. */
  function apply(content, pack) {
    var q = {}, l = {};
    (content.questions || []).forEach(function (x) { q[x.id] = x; });
    (content.lessons || []).forEach(function (x) { l[x.id] = x; });
    pack.questions.forEach(function (n) { n.ids.forEach(function (id) { if (!q[id]) return; if (n.source) q[id].source = n.source; if (n.chapter) q[id].chapter = n.chapter;
      setAll(q[id], n.set || {}, n.base); }); });
    Object.keys(pack.lessons).forEach(function (id) { if (l[id]) setAll(l[id], pack.lessons[id].set, pack.lessons[id].base); });
    pack.docs.forEach(function (d) {
      var i = content.documents.map(function (x) { return x.id; }).indexOf(d.id), doc = { id: d.id, path: d.path, title: d.title, group: d.group, markdown: d.markdown };
      if (i < 0) content.documents.push(doc); else if (!d.base || d.base === mark(content.documents[i].markdown)) content.documents[i] = doc;
    });
    return content;
  }
  return { clean: clean, apply: apply, only: only, mark: mark };
});
