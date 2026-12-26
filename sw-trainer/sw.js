/*
 * SW Trainer offline support (service worker).
 *
 * - Network first: when the server answers, its file is used and the copy in the cache is refreshed,
 *   so a new version of the app is picked up on the next load. The cache is only the fallback when there is no network.
 * - Every file is checked with the server (cache: 'no-cache', usually a short "not modified" answer). GitHub Pages lets a browser
 *   reuse a file for 10 minutes; without the check, a page opened just after a release could mix old and new files.
 * - Only this app's own files are cached. /api/ (the optional AI coach) and /sources/ (the local PDFs) always go to the
 *   network and are never stored.
 * - Learner data lives in IndexedDB, never in this cache. Clearing the cache does not touch it.
 * - Change VERSION when the list of cached files changes; old caches are deleted on activation.
 */
'use strict';
var VERSION = 'swt-cache-v8-4-4';
var BASE = new URL('./', self.location).pathname;   // works at / (local server) and under a sub-folder (static hosting)
var CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/main.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg', 'icons/apple-touch-icon.png'];

function neverCached(url) {
  var rel = url.pathname.indexOf(BASE) === 0 ? url.pathname.slice(BASE.length) : url.pathname;
  return /^(api|sources)\//.test(rel);
}

self.addEventListener('install', function (event) {
  // Cache the shell plus every script and stylesheet index.html loads, so the first offline start already works.
  event.waitUntil(caches.open(VERSION).then(function (cache) {
    return fetch('index.html', { cache: 'no-store' }).then(function (res) { return res.text(); }).then(function (html) {
      var files = CORE.slice();
      html.replace(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"#?:]+)"/g, function (_, f) { if (files.indexOf(f) < 0) files.push(f); return _; });
      return cache.addAll(files.map(function (f) { return new Request(f, { cache: 'no-cache' }); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('swt-cache-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || neverCached(url)) return;
  // a page load cannot be re-sent with options, so it is asked for by its address
  event.respondWith(fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }).then(function (res) {
    if (res.ok && res.type === 'basic') {
      var copy = res.clone();
      caches.open(VERSION).then(function (cache) { return cache.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('index.html');
      return Response.error();
    });
  }));
});
