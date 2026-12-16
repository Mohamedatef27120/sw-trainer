/* Entry point (kept out of index.html so a strict Content-Security-Policy can forbid inline scripts). */
(function () {
  'use strict';
  if (!window.BI_CONTENT) {
    document.getElementById('root').innerHTML = '<div class="loading"><div class="callout bad">data/content.js is missing or invalid. Run: python tools/build_content.py</div></div>';
    return;
  }
  window.BI.app.start();
})();
