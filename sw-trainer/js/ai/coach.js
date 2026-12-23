/* AI coach client. Talks only to the local server (/api/coach); the API key never reaches the browser. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var status = { checked: false, available: false, model: null, reason: 'not checked' };

  function health() {
    if (location.protocol === 'file:') {
      status = { checked: true, available: false, model: null, reason: 'Opened as a file — start the app with START_SW_TRAINER.bat to enable the server and AI coach.' };
      return Promise.resolve(status);
    }
    return fetch('/api/health', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)); })
      .then(function (j) { status = { checked: true, available: !!j.ai, model: j.model || null, reason: j.ai ? 'ok' : (j.reason || 'No API key configured on the server'), sources: !!j.sources }; return status; })
      .catch(function (e) { status = { checked: true, available: false, model: null, reason: 'Server not reachable (' + e.message + ')' }; return status; });
  }

  /** task: evaluate | hint | explain | review-testcase | review-bug | review-sql | review-java | generate-question | interview */
  function ask(task, payload, opts) {
    if (!status.available) return Promise.reject(new Error('AI coach offline: ' + status.reason));
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, (opts && opts.timeoutMs) || 90000);
    return fetch('/api/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ task: task, payload: payload, lang: (opts && opts.lang) || 'ar' }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || ('HTTP ' + r.status)); return j; }); })
      .finally(function () { clearTimeout(timer); });
  }

  BI.coach = { health: health, ask: ask, status: function () { return status; } };
})(typeof self !== 'undefined' ? self : this);
