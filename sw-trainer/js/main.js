/* Entry point (kept out of index.html so a strict Content-Security-Policy can forbid inline scripts). */
(function () {
  'use strict';
  if (!window.BI_CONTENT) {
    document.getElementById('root').innerHTML = '<div class="loading"><div class="callout bad">data/content.js is missing or invalid. Run: python tools/build_content.py</div></div>';
    return;
  }
  window.BI.app.start();
  // Offline support. A service worker is only allowed on https or on this computer (127.0.0.1 / localhost),
  // never on file://. If registration fails the app works exactly as before, online only.
  if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.info('Offline cache not available:', e && e.message); });
    });
  }
})();
