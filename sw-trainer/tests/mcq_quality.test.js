// MCQ item-writing guard: a learner who does not read the question must not beat chance by
// picking the longest option, the shortest one, or the one without absolute words.
// Aptitude items (numeric answers) and the learner's own log items are exempt.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

global.window = global.window || {};
require(path.join(__dirname, '..', 'data', 'content.js'));
const C = window.BI_CONTENT;
const ABSOLUTE = /\b(always|never|only|all|every|guarantee[sd]?|completely|entirely|impossible|100%|exhaustive(ly)?|must)\b/i;

function rates(pool) {
  let longest = 0, shortest = 0, noAbsolute = 0, ratio = 0;
  pool.forEach(q => {
    const L = q.options.map(o => o.text.length), mx = Math.max(...L), mn = Math.min(...L);
    const corr = q.options.find(o => o.id === q.correct);
    const top = q.options.filter((o, i) => L[i] === mx), low = q.options.filter((o, i) => L[i] === mn);
    longest += top.includes(corr) ? 1 / top.length : 0;
    shortest += low.includes(corr) ? 1 / low.length : 0;
    let keep = q.options.filter(o => !ABSOLUTE.test(o.text)); if (!keep.length) keep = q.options;
    noAbsolute += keep.includes(corr) ? 1 / keep.length : 0;
    const others = L.filter((x, i) => q.options[i] !== corr);
    ratio += corr.text.length / (others.reduce((a, b) => a + b, 0) / others.length);
  });
  const n = pool.length;
  return { n, longest: longest / n, shortest: shortest / n, noAbsolute: noAbsolute / n, ratio: ratio / n };
}

const mcq = C.questions.filter(q => (q.options || []).length && q.subject !== 'aptitude' && !/^Q\d{3}$/.test(q.id));

test('guessing without reading does not beat chance across all MCQs', () => {
  const r = rates(mcq);
  assert.ok(mcq.length >= 280, 'MCQ pool shrank unexpectedly: ' + mcq.length);
  assert.ok(r.longest >= 0.15 && r.longest <= 0.33, 'pick-the-longest = ' + r.longest.toFixed(2));
  assert.ok(r.shortest <= 0.33, 'pick-the-shortest = ' + r.shortest.toFixed(2));
  assert.ok(r.noAbsolute <= 0.32, 'drop absolute words, then guess = ' + r.noAbsolute.toFixed(2));
});

test('no subject pool gives the answer away by option length', () => {
  const by = {};
  mcq.forEach(q => (by[q.subject] = by[q.subject] || []).push(q));
  Object.keys(by).forEach(s => {
    const r = rates(by[s]), big = r.n >= 25;
    assert.ok(r.longest <= (big ? 0.35 : 0.5), s + ': pick-the-longest = ' + r.longest.toFixed(2));
    assert.ok(r.shortest <= (big ? 0.35 : 0.5), s + ': pick-the-shortest = ' + r.shortest.toFixed(2));
    assert.ok(r.ratio >= (big ? 0.85 : 0.8) && r.ratio <= (big ? 1.15 : 1.2), s + ': correct/other length ratio = ' + r.ratio.toFixed(2));
  });
});

test('the CTFL mock pool on its own is not guessable by length', () => {
  const ctfl = mcq.filter(q => q.subject === 'ctfl');
  const r = rates(ctfl);
  assert.ok(ctfl.length >= 150);
  assert.ok(r.longest <= 0.33 && r.shortest <= 0.33, JSON.stringify(r));
});
