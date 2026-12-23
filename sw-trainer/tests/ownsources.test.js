/* node --test tests/*.test.js — js/core/ownsources.js: a learner's private study sources, read from a file nobody has checked. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const O = require('../js/core/ownsources.js');
const REC = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/own_sources_sample.json'), 'utf8')).data.kv[0];

test('nothing usable gives no pack', () => {
  [null, undefined, 'x', 1, [], {}, { plan: 'x', docs: 5, text: [], questions: {} }, { footer: ['a', 'b'], topics: [{ id: 'x', name: ['a', 'b'] }] }].forEach(r => assert.equal(O.clean(r), null, JSON.stringify(r)));
});

test('only http(s) links, complete names and plain text are kept', () => {
  const p = O.clean(REC());
  assert.deepEqual(p.plan.map(s => s.id), ['ctfl-course', 'java-videos', 'iq-book']);
  assert.ok(p.plan.every(s => s.url === '' || /^https?:/.test(s.url)));
  assert.equal(p.text.plan_dsa_note, undefined, 'markup never reaches the interface text');
  assert.deepEqual(p.text.plan_st_quizA, ['Do sample Quiz A', 'حل Quiz A التجريبي']);
  const odd = O.clean({ plan: [{ id: 'a', topic: 't', url: 'data:text/html,x', name: ['a', 'b'] }, { id: 'b', topic: 't', url: 'https://example.com/ x', name: ['a', 'b'] }, { id: 'c', topic: 't', name: ['only one'] }, { id: 'd', topic: 't', name: ['a', 'b'] }, null] });
  assert.deepEqual(odd.plan.map(s => s.id), ['d']);
});

test('applying a pack fills in notes, references and documents; doing it twice adds nothing', () => {
  const content = () => ({ questions: [{ id: 'CP-4202', source: 'general', chapter: 'C · pointers' }, { id: 'Q1', source: 'general' }], lessons: [{ id: 'L-C-POINTERS', references: ['cppreference.com'] }], documents: [{ id: 'A', title: 'a' }] });
  const p = O.clean(REC()), c = content();
  O.apply(c, p); const once = JSON.stringify(c); O.apply(c, p);
  assert.equal(JSON.stringify(c), once);
  assert.equal(c.questions[0].source, 'Sample source note'); assert.equal(c.questions[1].source, 'general', 'other questions stay as they were');
  assert.deepEqual(c.documents.map(d => d.id), ['A', 'DOC-SAMPLE-SOURCES-MD']); assert.deepEqual(c.lessons[0].references, ['Sample course, chapter 7']);
});

test('a private text stands in only for the published text it was made from: a later correction is always shown', () => {
  const content = (model, md) => ({ questions: [{ id: 'Q', modelEn: model, explainAr: 'شرح', keyPoints: [{ en: 'a', ar: 'أ', kw: ['a'] }] }], lessons: [{ id: 'L', conceptEn: model, terms: ['t'] }], documents: [{ id: 'D', path: 'd.md', title: 'D', group: 'g', markdown: md }] });
  const old = content('published', '# published'), M = O.mark;
  const pack = O.clean({ questions: [{ ids: ['Q'], set: { modelEn: 'mine', explainAr: 'شرحي', keyPoints: [{ en: 'b', ar: 'ب' }] }, base: { modelEn: M('published'), keyPoints: M(old.questions[0].keyPoints) } }],
    lessons: { L: { conceptEn: 'mine', terms: ['x'], base: { conceptEn: M('published'), terms: M(['t']) } } }, docs: [{ id: 'D', path: 'd.md', title: 'D', markdown: '# mine', base: M('# published') }] });
  const same = O.apply(content('published', '# published'), pack), once = JSON.stringify(same);
  assert.deepEqual([same.questions[0].modelEn, same.questions[0].explainAr, same.questions[0].keyPoints[0].en, same.lessons[0].conceptEn, same.lessons[0].terms[0], same.documents[0].markdown], ['mine', 'شرحي', 'b', 'mine', 'x', '# mine']);
  assert.equal(JSON.stringify(O.apply(same, pack)), once, 'applying it again changes nothing');
  const later = O.apply(content('corrected', '# corrected'), pack);
  assert.deepEqual([later.questions[0].modelEn, later.lessons[0].conceptEn, later.documents[0].markdown], ['corrected', 'corrected', '# corrected']);
  assert.notEqual(M('a'), M('b')); assert.equal(M('نص'), M('نص'));
});

test('a lesson in a pack is a list of references, or an object with its own explanation and terms', () => {
  const c = { questions: [], documents: [], lessons: [{ id: 'A', references: ['r'], conceptEn: 'general', conceptAr: 'عام', terms: ['t'] }, { id: 'B', references: ['r'], conceptEn: 'general' }] };
  O.apply(c, O.clean({ lessons: { A: { conceptEn: 'mine', conceptAr: ' ', terms: ['x', 5, 'y'], title: 'not allowed' }, B: ['mine only'], C: ['no such lesson'], D: {}, E: 'text' } }));
  assert.deepEqual(c.lessons, [{ id: 'A', references: ['r'], conceptEn: 'mine', conceptAr: 'عام', terms: ['x', 'y'] }, { id: 'B', references: ['mine only'], conceptEn: 'general' }]);
});
