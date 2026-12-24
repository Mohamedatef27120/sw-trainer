/* node --test tests/*.test.js — the lines that encourage: one for every kind of day and between every two stages, in both languages. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const X = require('../js/core/cheer.js');
const P = require('../js/core/plan.js');

const ROOT = path.join(__dirname, '..');
const sb = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/ui/i18n.js'), 'utf8'), sb);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/ui/art.js'), 'utf8'), sb);
const D = sb.self.BI.i18n.dict, ART = sb.self.BI.art;
const study = (o, day) => X.line(Object.assign({ kind: 'study', phase: 'ctfl', behind: [] }, day), Object.assign({ no: 5, parts: 3, ticked: 0, stage: '', away: 1 }, o)).key;

test('the right line for the day', () => {
  assert.equal(X.line({ kind: 'before' }).key, 'cheer_before'); assert.equal(X.line({ kind: 'done' }).key, 'cheer_end');
  assert.equal(study({ no: 0 }), 'cheer_first'); assert.equal(study({ no: 0, stage: 'ctfl1' }), 'cheer_first');
  assert.equal(study({}), 'cheer_d5'); assert.equal(study({ no: 12 }), 'cheer_d0', 'the twelve lines take turns');
  assert.deepEqual(X.line({ kind: 'study' }, { no: 5, parts: 3, ticked: 2 }), { key: 'cheer_half', vars: { n: 2, m: 3 } });
  assert.match(study({ ticked: 3 }), /^cheer_done[0-2]$/);
  assert.match(X.line({ kind: 'rest' }, { no: 3 }).key, /^cheer_rest[01]$/); assert.match(X.line({ kind: 'review' }, { no: 3, parts: 1 }).key, /^cheer_review[01]$/);
  assert.equal(study({ away: 4 }), 'cheer_back'); assert.equal(study({ away: 3 }), 'cheer_d5', 'a weekend is not an absence');
  assert.match(study({}, { phase: 'exam' }), /^cheer_x[0-2]$/);
  ['ctfl2', 'ctfl3', 'ctfl4', 'ctfl5', 'exam', 'iti', 'own'].forEach(s => assert.equal(study({ stage: s }), 'cheer_s_' + s));
  assert.equal(study({ stage: 'bridge' }), 'cheer_s_courses'); assert.equal(study({ stage: 'bridge', examDone: '2027-01-30' }), 'cheer_s_bridge');
  assert.deepEqual(X.line({ kind: 'study', behind: [] }, { no: 5, parts: 1, ticked: 0, ends: 'java' }), { key: 'cheer_topic', topic: 'java' });
});

test('nothing is called finished when the ticks say it is not', () => {
  assert.equal(study({ stage: 'ctfl4' }, { behind: [3] }), 'cheer_late', 'a new step with a chapter still open');
  assert.equal(study({ stage: 'own', open: true }), 'cheer_late'); assert.equal(study({ stage: 'iti', open: true }), 'cheer_s_iti', 'that line says nothing about what came before');
  assert.equal(X.line({ kind: 'done' }, { open: true }).key, 'cheer_endOpen');
  assert.equal(study({ no: 0, again: true }), 'cheer_d0', 'the first day of a plan that was arranged again is not the learner\'s first day');
});

test('a line stands between every two stages of the schedule', () => {
  P.MILESTONES.slice(0, -2).forEach(m => assert.ok(X.BETWEEN[m.id], m.id));   // the last two are ITI preparation and ITI itself
  Object.keys(X.BETWEEN).forEach(id => assert.ok(P.MILESTONES.some(m => m.id === id), id));
});

test('after an exam the line goes by the score', () => {
  assert.deepEqual([100, 75, 74, 65, 64, 0].map(p => X.result(p).key), ['cheer_r_high', 'cheer_r_high', 'cheer_r_mid', 'cheer_r_mid', 'cheer_r_low', 'cheer_r_low']);
  assert.equal(X.result(null), null); assert.equal(X.result(undefined), null);
});

test('every line has its words in Arabic and English, and no line is written twice', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/core/cheer.js'), 'utf8'), counted = Object.keys(X.COUNT).flatMap(k => Array.from({ length: X.COUNT[k] }, (_, i) => 'cheer_' + (k === 'own' ? 't_own' : k) + i));
  const fixed = [...src.matchAll(/'(cheer_[a-zA-Z0-9_]*[a-zA-Z0-9])'/g)].map(m => m[1]).filter(k => k !== 'cheer_s'), stages = ['ctfl2', 'ctfl3', 'ctfl4', 'ctfl5', 'exam', 'iti', 'own'].map(s => 'cheer_s_' + s);
  const need = [...new Set(counted.concat(fixed, stages))];
  assert.deepEqual(need.filter(k => !D[k]), []);
  assert.deepEqual(Object.keys(D).filter(k => /^cheer_/.test(k) && !need.includes(k)), [], 'no line that is never shown');
  [0, 1].forEach(i => { const all = need.map(k => D[k][i]); assert.equal(new Set(all).size, all.length); });
  need.forEach(k => { assert.ok(D[k][0].length <= 110 && D[k][1].length <= 110, k + ' is short enough for a phone'); assert.match(D[k][1], /^[\u0621-\u064A{]/, k + ' begins with an Arabic word'); });
});

test('the drawings: every one that a page asks for exists, is hidden from screen readers and takes its colours from the theme', () => {
  const ui = fs.readdirSync(path.join(ROOT, 'js/ui')).map(f => fs.readFileSync(path.join(ROOT, 'js/ui', f), 'utf8')).join('\n');
  const asked = [...ui.matchAll(/art\.scene\('([a-z]+)'/g)].map(m => m[1]).concat([...ui.matchAll(/art\.icon\('([a-z]+)'/g)].map(m => 'i:' + m[1]));
  const pages = [.../var PAGE_ART = \{([\s\S]*?)\};/.exec(ui)[1].matchAll(/: '([a-z]+)'/g)].map(m => m[1]);
  assert.ok(pages.length >= 15);
  asked.concat(pages, ['done', 'review', 'rest', 'study', 'exam']).forEach(n => assert.ok(/^i:/.test(n) ? ART.icons.includes(n.slice(2)) : ART.names.includes(n), n));
  require('../js/core/ownplan.js').TOPICS.forEach(t => assert.ok(ART.icons.includes(t), 'an icon for ' + t));
  ART.names.map(n => ART.scene(n)).concat(ART.icons.map(n => ART.icon(n))).forEach(svg => {
    assert.match(svg, /^<svg [^>]*aria-hidden="true"/); assert.doesNotMatch(svg, /#[0-9a-f]{3,6}|rgb\(|<script|href=|<image|url\(/i);
    ['g', 'svg'].forEach(t => assert.equal((svg.match(new RegExp('<' + t + '[ >]', 'g')) || []).length, (svg.match(new RegExp('</' + t + '>', 'g')) || []).length, 'closed tags'));
  });
  assert.equal(ART.scene('nope'), ''); assert.equal(ART.icon('nope'), '');
});
