'use strict';
// Offline support: the web app manifest, its icons and the service worker (sw.js), run here with fake browser objects.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.webmanifest'), 'utf8'));
const SW_SRC = fs.readFileSync(path.join(APP, 'sw.js'), 'utf8');
const INDEX = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');

function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 1, 4), 'PNG', file + ' is not a PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

/** Load sw.js with a fake service-worker global. Returns the registered handlers and the fake cache. */
function loadWorker(scopeUrl, opts) {
  const handlers = {}; const cache = new Map(); const added = [];
  const cacheObj = {
    addAll: async (list) => { list.forEach((r) => { assert.equal(r.opts.cache, 'no-cache', 'install checks every file with the server'); added.push(r.url); cache.set(new URL(r.url, scopeUrl).href, 'cached:' + r.url); }); },
    put: async (req, res) => { cache.set(req.url, res); }
  };
  const self = {
    location: new URL('sw.js', scopeUrl),
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: async () => {}, clients: { claim: async () => {} }
  };
  const sandbox = {
    self, URL, Promise, console,
    caches: {
      open: async () => cacheObj, keys: async () => ['swt-cache-old', 'other-app'], delete: async (k) => { sandbox.deleted.push(k); return true; },
      match: async (req) => cache.get(new URL(typeof req === 'string' ? req : req.url, scopeUrl).href.split('?')[0])
    },
    deleted: [],
    fetch: opts.fetch,
    Response: { error: () => 'network-error' },
    Request: function (url, opts) { this.url = url; this.opts = opts || {}; }
  };
  vm.runInNewContext(SW_SRC, sandbox, { filename: 'sw.js' });
  return { handlers, cache, added, sandbox };
}
const okRes = (body) => ({ ok: true, type: 'basic', text: async () => body, clone() { return this; } });
function fetchEvent(url, method, mode) {
  const ev = { request: { url, method: method || 'GET', mode: mode || 'no-cors' }, responded: null };
  ev.respondWith = (p) => { ev.responded = p; };
  return ev;
}

test('the version number people see is the version of the files', () => {
  const app = fs.readFileSync(path.join(APP, 'js/ui/app.js'), 'utf8');
  const shown = /var APP_VERSION = '(\d+(?:\.\d+)+)';/.exec(app)[1], cache = /var VERSION = 'swt-cache-v([\d-]+)';/.exec(SW_SRC)[1];
  assert.equal(shown, cache.replace(/-/g, '.'));
});

test('the manifest describes an installable app with real icon files of the stated sizes', () => {
  for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color']) assert.ok(manifest[k], k);
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './'); // relative, so it also works when the app sits in a sub-folder
  const pngs = manifest.icons.filter((i) => i.type === 'image/png');
  assert.ok(pngs.some((i) => i.sizes === '192x192') && pngs.some((i) => i.sizes === '512x512'), 'needs 192 and 512 icons');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
  for (const i of pngs) {
    const [w, h] = pngSize(path.join(APP, i.src));
    assert.equal(`${w}x${h}`, i.sizes, i.src);
  }
  assert.match(INDEX, /<link rel="manifest" href="manifest\.webmanifest">/);
});

test('install caches the shell and every script and stylesheet that index.html loads', async () => {
  const w = loadWorker('http://127.0.0.1:8770/', { fetch: async () => okRes(INDEX) });
  let done; w.handlers.install({ waitUntil: (p) => { done = p; } }); await done;
  const scripts = [...INDEX.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(scripts.length > 20);
  for (const f of scripts.concat(['css/app.css', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png'])) assert.ok(w.added.includes(f), f);
  for (const f of w.added) assert.ok(f === './' || fs.existsSync(path.join(APP, f)), 'cached file must exist: ' + f);
  assert.ok(!w.added.some((f) => /^(api|sources)\//.test(f)));
});

test('activate deletes only older copies of this app cache', async () => {
  const w = loadWorker('http://127.0.0.1:8770/', { fetch: async () => okRes('') });
  let done; w.handlers.activate({ waitUntil: (p) => { done = p; } }); await done;
  assert.deepEqual(w.sandbox.deleted, ['swt-cache-old']);
});

test('the AI coach, local PDFs, other sites and non-GET requests are never answered from the cache', () => {
  for (const scope of ['http://127.0.0.1:8770/', 'https://example.github.io/sw-trainer/sw-trainer/']) {
    const w = loadWorker(scope, { fetch: async () => okRes('') });
    for (const [url, method] of [[scope + 'api/health'], [scope + 'api/coach', 'POST'], [scope + 'sources/book.pdf'], ['https://other.example/x.js'], [scope + 'index.html', 'POST']]) {
      const ev = fetchEvent(url, method); w.handlers.fetch(ev);
      assert.equal(ev.responded, null, url + ' ' + (method || 'GET'));
    }
    const ev = fetchEvent(scope + 'js/ui/app.js'); w.handlers.fetch(ev);
    assert.ok(ev.responded, 'app files go through the worker');
  }
});

test('network first: a fresh copy is used and stored; without network the stored copy (or the app shell) is used', async () => {
  let online = true;
  const w = loadWorker('http://127.0.0.1:8770/', { fetch: async () => { if (!online) throw new Error('offline'); return okRes('fresh'); } });
  let ev = fetchEvent('http://127.0.0.1:8770/js/core/rules.js'); w.handlers.fetch(ev);
  assert.equal(await (await ev.responded).text(), 'fresh');
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(w.cache.has('http://127.0.0.1:8770/js/core/rules.js'), 'the fresh copy is stored');
  online = false;
  ev = fetchEvent('http://127.0.0.1:8770/js/core/rules.js'); w.handlers.fetch(ev);
  assert.equal(await (await ev.responded).text(), 'fresh');
  w.cache.set('http://127.0.0.1:8770/index.html', 'cached:index.html');
  ev = fetchEvent('http://127.0.0.1:8770/some/deep/link', 'GET', 'navigate'); w.handlers.fetch(ev);
  assert.equal(await ev.responded, 'cached:index.html');
  ev = fetchEvent('http://127.0.0.1:8770/missing.png'); w.handlers.fetch(ev);
  assert.equal(await ev.responded, 'network-error');
});

test('every app file is checked with the server, so a release never mixes with files a browser kept for 10 minutes', async () => {
  const asked = [];
  const w = loadWorker('https://example.github.io/sw-trainer/', { fetch: async (what, opts) => { asked.push([typeof what === 'string' ? what : what.url, typeof what, (opts || {}).cache]); return okRes('fresh'); } });
  const script = fetchEvent('https://example.github.io/sw-trainer/js/core/plan.js'); w.handlers.fetch(script); await script.responded;
  const page = fetchEvent('https://example.github.io/sw-trainer/', 'GET', 'navigate'); w.handlers.fetch(page); await page.responded;
  assert.deepEqual(asked, [['https://example.github.io/sw-trainer/js/core/plan.js', 'object', 'no-cache'], ['https://example.github.io/sw-trainer/', 'string', 'no-cache']],
    'a page load is asked for by its address: a browser refuses to re-send a navigation request with options');
});

test('the page registers the worker only where browsers allow it (never from file://)', () => {
  const main = fs.readFileSync(path.join(APP, 'js', 'main.js'), 'utf8');
  assert.match(main, /'serviceWorker' in navigator && window\.isSecureContext && \/\^https\?:\$\/\.test\(location\.protocol\)/);
  assert.match(main, /register\('sw\.js'\)/);
});
