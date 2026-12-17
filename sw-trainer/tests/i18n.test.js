/* node --test tests/ — every UI string exists in Arabic and English, so no raw key ever reaches the screen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const sb = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/ui/i18n.js'), 'utf8'), sb);
const D = sb.self.BI.i18n.dict;
const R = require('../js/core/readiness.js');

test('every dictionary entry has a non-empty English and Arabic string', () => {
  Object.entries(D).forEach(([k, v]) => {
    assert.ok(Array.isArray(v) && v.length === 2, k);
    assert.ok(v[0].trim() && v[1].trim(), k);
    assert.match(v[1], /[\u0600-\u06FF]|^[A-Za-z0-9 .·:/()&+-]+$/, k + ': Arabic side is Arabic (or a brand/term)');
  });
});

test('every static T(key) used by the UI exists', () => {
  const files = fs.readdirSync(path.join(ROOT, 'js/ui')).map(f => 'js/ui/' + f).concat(['js/main.js', 'js/ai/coach.js']);
  const missing = [];
  files.forEach(f => {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of s.matchAll(/\bT\('([A-Za-z0-9_]+)'\)/g)) if (!D[m[1]]) missing.push(f + ': ' + m[1]);
  });
  assert.deepEqual(missing, []);
});

test('dynamic readiness keys exist for every status, tier, evidence kind and note', () => {
  const statuses = ['both', 'answersOnly', 'practiceOnly', 'answersNoPracticeSource', 'none', 'unmeasured'];
  const tiers = [...new Set(R.SKILLS.map(s => s.tier))];
  const kinds = [...new Set(R.SKILLS.flatMap(s => (s.practice || []).map(p => p.kind)))];
  const infos = [...new Set(R.SKILLS.flatMap(s => s.info || []))].filter(k => k !== 'ctflGate');
  const need = statuses.map(s => 'rs_' + s).concat(tiers.map(t => 'tier_' + t), tiers.map(t => 'tierNote_' + t), kinds.map(k => 'pk_' + k), infos.map(k => 'info_' + k));
  assert.deepEqual(need.filter(k => !D[k]), []);
});
