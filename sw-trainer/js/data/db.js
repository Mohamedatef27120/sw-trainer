/* IndexedDB wrapper with an explicit in-memory fallback (flagged as non-persistent). */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};
  var DB_NAME = 'sw-trainer';
  var VERSION = 1;
  var STORES = ['kv', 'attempts', 'weaknesses', 'reviews', 'questions', 'testCases', 'bugs', 'flashcards', 'notes', 'bookmarks',
    'terms', 'docs', 'exams', 'studySessions', 'activity', 'files', 'blockStatus', 'sqlRuns', 'apiLogs', 'checkpoints', 'evidence'];

  function req2p(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }

  function MemoryBackend() { this.data = {}; var self = this; STORES.forEach(function (s) { self.data[s] = {}; }); this.persistent = false; }
  MemoryBackend.prototype.all = function (s) { var d = this.data[s]; return Promise.resolve(Object.keys(d).map(function (k) { return JSON.parse(JSON.stringify(d[k])); })); };
  MemoryBackend.prototype.put = function (s, o) { this.data[s][o.id] = JSON.parse(JSON.stringify(o)); return Promise.resolve(o); };
  MemoryBackend.prototype.putMany = function (s, arr) { var self = this; arr.forEach(function (o) { self.data[s][o.id] = JSON.parse(JSON.stringify(o)); }); return Promise.resolve(); };
  MemoryBackend.prototype.del = function (s, id) { delete this.data[s][id]; return Promise.resolve(); };
  MemoryBackend.prototype.clear = function (s) { this.data[s] = {}; return Promise.resolve(); };

  function IdbBackend(db) { this.db = db; this.persistent = true; }
  IdbBackend.prototype.tx = function (s, mode) { return this.db.transaction(s, mode).objectStore(s); };
  IdbBackend.prototype.all = function (s) { return req2p(this.tx(s, 'readonly').getAll()); };
  IdbBackend.prototype.put = function (s, o) { var self = this; return new Promise(function (res, rej) {
    var t = self.db.transaction(s, 'readwrite'); t.objectStore(s).put(o); t.oncomplete = function () { res(o); }; t.onerror = function () { rej(t.error); }; t.onabort = function () { rej(t.error || new Error('aborted')); };
  }); };
  IdbBackend.prototype.putMany = function (s, arr) { var self = this; return new Promise(function (res, rej) {
    var t = self.db.transaction(s, 'readwrite'), st = t.objectStore(s); arr.forEach(function (o) { st.put(o); });
    t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); }; t.onabort = function () { rej(t.error || new Error('aborted')); };
  }); };
  IdbBackend.prototype.del = function (s, id) { var self = this; return new Promise(function (res, rej) {
    var t = self.db.transaction(s, 'readwrite'); t.objectStore(s).delete(id); t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); };
  }); };
  IdbBackend.prototype.clear = function (s) { var self = this; return new Promise(function (res, rej) {
    var t = self.db.transaction(s, 'readwrite'); t.objectStore(s).clear(); t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); };
  }); };

  function open() {
    return new Promise(function (resolve) {
      var fallback = function (why) { var m = new MemoryBackend(); m.reason = String(why || 'IndexedDB unavailable'); resolve(m); };
      try {
        if (!root.indexedDB) return fallback('IndexedDB not supported');
        var r = root.indexedDB.open(DB_NAME, VERSION);
        r.onupgradeneeded = function () { var db = r.result; STORES.forEach(function (s) { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); }); };
        r.onsuccess = function () {
          var db = r.result;
          db.onversionchange = function () { db.close(); };
          resolve(new IdbBackend(db));
        };
        r.onerror = function () { fallback(r.error); };
        r.onblocked = function () { fallback('Database blocked by another tab'); };
      } catch (e) { fallback(e); }
    });
  }

  BI.db = { open: open, STORES: STORES, DB_NAME: DB_NAME, MemoryBackend: MemoryBackend };
})(typeof self !== 'undefined' ? self : this);
