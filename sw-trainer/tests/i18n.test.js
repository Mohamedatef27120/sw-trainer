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
    for (const m of s.matchAll(/\bT\('([A-Za-z0-9_]+)'[,)]/g)) if (!D[m[1]]) missing.push(f + ': ' + m[1]);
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

test('dynamic CTFL keys exist for every gate reason and every official-record error', () => {
  const C = require('../js/core/ctfl.js');
  const reasons = ['gateWhyUnfinished', 'gateWhyMock', 'gateWhyMode', 'gateWhyAssisted', 'gateWhyUntimed', 'gateWhyRepeatSet', 'gateWhyScore'];
  const src = fs.readFileSync(path.join(ROOT, 'js/core/ctfl.js'), 'utf8');
  const used = [...src.matchAll(/'(gateWhy[A-Za-z]+|offErr[A-Za-z]+)'/g)].map(m => m[1]);
  assert.deepEqual([...new Set(used)].sort(), [...new Set(reasons.concat(['offErrSet', 'offErrDate', 'offErrScore', 'offErrMinutes']))].sort());
  assert.deepEqual(used.filter(k => !D[k]), []);
  assert.deepEqual(C.officialRecord({}, '2026-12-17').errors.filter(k => !D[k]), []);
});

test('dynamic keys built in the UI exist: report kinds, speaking phases', () => {
  const comp = fs.readFileSync(path.join(ROOT, 'js/ui/components.js'), 'utf8');
  const kinds = JSON.parse(/ISSUE_KINDS = (\[[^\]]*\])/.exec(comp)[1].replace(/'/g, '"'));
  assert.ok(kinds.length >= 5);
  assert.deepEqual(kinds.map(k => 'rk_' + k).filter(k => !D[k]), []);
  assert.deepEqual(['idle', 'prep', 'speak', 'done'].map(k => 'spk_' + k).filter(k => !D[k]), []);
});

test('placeholders are filled everywhere they appear', () => {
  const I = sb.self.BI.i18n;
  I.setLang('en');
  const out = I.t('ctflOfficialInfo', { q: 40, min: 60, nn: 75, pass: 26, pct: 65, book: '30/40' });
  assert.match(out, /^Official exam: 40 questions .* pass mark 26\/40 \(65%\)\. Booking rule: 30\/40 /);
  assert.doesNotMatch(out, /\{[a-z]+\}/);
  I.setLang('ar');
  assert.doesNotMatch(I.t('ctflOfficialInfo', { q: 40, min: 60, nn: 75, pass: 26, pct: 65, book: '30/40' }), /\{[a-z]+\}/);
});

test('the dictionary has no duplicate keys (a later copy would silently replace an earlier one)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'i18n.js'), 'utf8');
  const keys = [...src.matchAll(/(?:^|[\s,{])([A-Za-z_][A-Za-z0-9_]*):\s*\[/gm)].map(m => m[1]);
  const seen = new Set(); const dup = [];
  keys.forEach(k => { if (seen.has(k)) dup.push(k); seen.add(k); });
  assert.deepStrictEqual(dup, []);
});

test('dynamic plan keys exist: subjects, parts of a day, phases, steps, and a word for every count', () => {
  const O = require('../js/core/ownplan.js'), P = require('../js/core/plan.js');
  const kinds = ['hour', 'day', 'week', 'month'], one = (p, l) => l.map(x => p + x);
  const need = one('topic_', O.TOPICS).concat(one('plan_ph_', ['before', 'ctfl', 'exam', 'bridge', 'iti', 'itiMonth', 'own', 'done']), one('plan_b_', ['ctfl', 'ctflNoCh', 'prog_java', 'prog_cpp', 'lang_english', 'lang_iq', 'cps', 'cpsSql', 'dsa', 'interview', 'courses', 'review', 'reviewShort']),
    one('own_', ['sql', 'api', 'auto', 'practice', 'lessons']), one('plan_week', [1, 2, 3, 4, 5]), one('plan_step', [1, 2, 3, 4, 5]), one('plan_d', [0, 1, 2, 3, 4, 5, 6]), one('plan_st_', P.STEPS), one('plan_status_', P.STATUSES),
    kinds.flatMap(k => one('cnt_' + k, ['1', '2', 'Few', 'Many'])), ['cnt_half', 'cnt_andHalf', 'cnt_hourWord']);
  assert.deepEqual(need.filter(k => !D[k]), []);
  O.TOPICS.forEach(t => D['topic_' + t].forEach(v => assert.ok(v.split(':')[0].trim().length <= 16, t + ': the part before the colon fits under a stop of the road')));
  kinds.forEach(k => ['Few', 'Many'].forEach(n => D['cnt_' + k + n].forEach(v => assert.match(v, /\{n\}/))));
});
