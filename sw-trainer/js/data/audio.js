/* Speaking-drill recordings, kept only in this browser on this device (a separate IndexedDB database).
   They are never uploaded, never part of a backup, and only the last few per drill are kept. */
(function (root) {
  'use strict';
  var DB = 'swt-audio', STORE = 'clips', KEEP = 3, dbp = null;

  function supported() {
    return !!(root.indexedDB && root.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && root.MediaRecorder);
  }
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      var rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = function () { var s = rq.result.createObjectStore(STORE, { keyPath: 'id' }); s.createIndex('drillId', 'drillId'); };
      rq.onsuccess = function () { resolve(rq.result); };
      rq.onerror = function () { dbp = null; reject(rq.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, mode), out = fn(t.objectStore(STORE));
        t.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }
  function list(drillId) {
    return tx('readonly', function (s) { return drillId ? s.index('drillId').getAll(drillId) : s.getAll(); })
      .then(function (rows) { return (rows || []).sort(function (a, b) { return a.at < b.at ? 1 : -1; }); });
  }
  function del(id) { return tx('readwrite', function (s) { s.delete(id); }); }
  /** Save a clip and keep only the newest KEEP clips of that drill. */
  function save(clip) {
    return tx('readwrite', function (s) { s.put(clip); }).then(function () { return list(clip.drillId); }).then(function (rows) {
      return Promise.all(rows.slice(KEEP).map(function (r) { return del(r.id); }));
    });
  }
  function clearAll() { return tx('readwrite', function (s) { s.clear(); }); }

  // ---------------------------------------------------------------- recorder (one at a time)
  var rec = null;
  /** Start recording; resolves when the microphone is live. onSaved(clip) runs after stop(). */
  function start(drillId, onSaved) {
    if (rec) return Promise.resolve(false);
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
      var mr = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream), chunks = [], t0 = Date.now();
      rec = { mr: mr, stream: stream, drillId: drillId, discard: false };
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        var r = rec; rec = null;
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (r && r.discard) return;
        var blob = new Blob(chunks, { type: mr.mimeType || type || 'audio/webm' });
        var now = new Date();
        var clip = { id: 'clip-' + now.getTime() + '-' + Math.random().toString(36).slice(2, 7), drillId: drillId, at: now.toISOString(),
          date: now.toISOString().slice(0, 10), durationSec: Math.round((Date.now() - t0) / 1000), mime: blob.type, size: blob.size, blob: blob };
        save(clip).then(function () { if (onSaved) onSaved(clip); });
      };
      mr.start(250);
      return true;
    });
  }
  function stop(discard) { if (rec) { rec.discard = !!discard; try { rec.mr.stop(); } catch (e) { rec = null; } } }
  function recording() { return rec ? rec.drillId : null; }

  root.BI = root.BI || {};
  root.BI.audio = { supported: supported, list: list, del: del, save: save, clearAll: clearAll, start: start, stop: stop, recording: recording, KEEP: KEEP };
})(typeof self !== 'undefined' ? self : this);
