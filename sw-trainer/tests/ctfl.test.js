/* node --test tests/ — CTFL mocks follow the official chapter mix, use unseen questions first, and the
   CTFL gate only counts unseen, full, timed, independent results (ASSESSMENT.md). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const C = require('../js/core/ctfl.js');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'content.js'), 'utf8'), sandbox);
const content = JSON.parse(JSON.stringify(sandbox.window.BI_CONTENT));
const pool = content.questions.filter(q => q.subject === 'ctfl' && (q.options || []).length);

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

test('quotas follow the official 8/6/4/11/9/2 mix and always add up', () => {
  assert.deepEqual(C.quotas(40), { 1: 8, 2: 6, 3: 4, 4: 11, 5: 9, 6: 2 });
  for (let n = 0; n <= 80; n++) assert.equal(Object.values(C.quotas(n)).reduce((a, b) => a + b, 0), n, 'n=' + n);
  assert.deepEqual(C.quotas(20), { 1: 4, 2: 3, 3: 2, 4: 6, 5: 4, 6: 1 });
});

test('every CTFL MCQ has a chapter and a K-level, and the bank holds four full mocks per chapter and K-level', () => {
  assert.equal(pool.length, 176);
  const per = {}, cells = {};
  pool.forEach(q => {
    const c = C.chapterOf(q), k = C.kLevelOf(q);
    assert.ok(c >= 1 && c <= 6, q.id + ' ' + q.chapter); assert.ok(k, 'K-level ' + q.id);
    assert.match(q.lo || '', /^FL-[1-6]\.\d\.\d$/, 'learning objective ' + q.id);
    per[c] = (per[c] || 0) + 1; cells[c + k] = (cells[c + k] || 0) + 1;
  });
  assert.deepEqual(per, { 1: 32, 2: 29, 3: 18, 4: 48, 5: 41, 6: 8 });
  Object.keys(C.OFFICIAL.cells).forEach(c => Object.keys(C.OFFICIAL.cells[c]).forEach(k => {
    assert.ok((cells[c + k] || 0) >= 4 * C.OFFICIAL.cells[c][k], 'four mocks need ' + 4 * C.OFFICIAL.cells[c][k] + ' in ' + c + k + ', have ' + cells[c + k]);
  }));
  const sumK = { K1: 0, K2: 0, K3: 0 };
  Object.keys(C.OFFICIAL.cells).forEach(c => Object.keys(C.OFFICIAL.cells[c]).forEach(k => { sumK[k] += C.OFFICIAL.cells[c][k]; }));
  assert.deepEqual(sumK, C.OFFICIAL.kLevels, 'the per-chapter K split adds up to 8/24/8');
  assert.equal(C.kLevelOf({ chapter: 'CTFL 4.2 · FL-4.2.1 (K3)' }), 'K3');
  assert.equal(C.kLevelOf({ chapter: 'CTFL 4.2' }), '');
  assert.equal(C.chapterOf({ chapter: 'CTFL Ch.1' }), 1);
  assert.equal(C.chapterOf({ chapter: 'CTFL 1.1 / 3.1' }), 1);
  assert.equal(C.chapterOf({ lo: 'FL-4.2.2', chapter: '' }), 4);
  assert.equal(C.chapterOf({ chapter: 'SQL' }), 0);
});

test('the v5 items cover all 64 learning objectives with the official K-level spread available', () => {
  const v5 = pool.filter(q => q.version === 'seed-5');
  assert.equal(v5.length, 137);
  assert.equal(new Set(v5.map(q => q.lo)).size, 64);
  v5.forEach(q => {
    assert.match(q.lo, /^FL-[1-6]\.\d\.\d$/, q.id);
    assert.match(q.kLevel, /^K[123]$/, q.id);
    assert.equal(C.chapterOf(q), +q.lo[3], q.id);
    assert.match(q.source, /Not an ISTQB sample question/, q.id);
    assert.equal(q.options.length, 4, q.id);
    assert.ok(q.modelEn.startsWith(q.correct + ' — '), q.id);
    assert.ok(q.explainAr.startsWith('الإجابة ' + q.correct + '.'), q.id);
  });
  const letters = {};
  pool.forEach(q => { letters[q.correct] = (letters[q.correct] || 0) + 1; });
  assert.deepEqual(letters, { A: 44, B: 44, C: 44, D: 44 }, 'answer letters are balanced across the CTFL pool');
});

test('four mocks in a row are full, unseen and disjoint, with the official chapter and K-level split; the fifth repeats and says so', () => {
  const used = {}, rand = seeded(7), seen = [];
  for (let k = 0; k < 4; k++) {
    assert.equal(C.freshMocksLeft(pool, used, 40), 4 - k);
    const m = C.pickMock(pool, 40, used, rand);
    assert.equal(m.questions.length, 40);
    assert.ok(C.isOfficialMix(m.mix, m.cells), JSON.stringify(m.cells));
    const ks = { K1: 0, K2: 0, K3: 0 }; m.questions.forEach(q => { ks[C.kLevelOf(q)]++; });
    assert.deepEqual(ks, { K1: 8, K2: 24, K3: 8 });
    assert.deepEqual(m.repeats, []);
    const chs = m.questions.map(C.chapterOf);
    assert.deepEqual(chs, chs.slice().sort((a, b) => a - b), 'ordered by chapter');
    m.questions.forEach(q => { assert.ok(!seen.includes(q.id), 'disjoint ' + q.id); seen.push(q.id); used[q.id] = 1; });
  }
  assert.equal(seen.length, 160);
  assert.equal(C.freshMocksLeft(pool, used, 40), 0);
  const fifth = C.pickMock(pool, 40, used, rand);
  assert.ok(fifth.repeats.length > 0, 'a fifth full mock cannot be fully unseen');
  assert.ok(C.isOfficialMix(fifth.mix, fifth.cells));
  assert.equal(C.isOfficialMix({ 1: 8, 2: 6, 3: 4, 4: 11, 5: 9, 6: 2 }, { '1K1': 8, '2K2': 6, '3K2': 4, '4K2': 11, '5K2': 9, '6K2': 2 }), false, 'right chapters, wrong K split');
});

test('a partly used bank still keeps the mix and puts unseen questions first', () => {
  const used = {};
  const ch4k2 = pool.filter(q => C.chapterOf(q) === 4 && C.kLevelOf(q) === 'K2');
  ch4k2.slice(0, ch4k2.length - 2).forEach(q => { used[q.id] = 1; });
  const m = C.pickMock(pool, 40, used, seeded(3));
  assert.ok(C.isOfficialMix(m.mix, m.cells));
  assert.equal(m.repeats.length, 4, 'chapter 4 K2 has 2 unseen left, so 4 of its 6 repeat');
  const small = C.pickMock(pool, 3, {}, seeded(1));
  assert.equal(small.questions.length, 3);
  assert.equal(C.isOfficialMix(small.mix), false);
});

test('K-level breakdown counts correct answers per K-level', () => {
  const qs = [{ id: 'a', kLevel: 'K1', correct: 'A' }, { id: 'b', kLevel: 'K3', correct: 'B' }, { id: 'c', kLevel: 'K3', correct: 'C' }];
  assert.deepEqual(C.kBreakdown(qs, { a: { option: 'A' }, b: { option: 'C' }, c: { option: 'C' } }),
    [{ k: 'K1', correct: 1, total: 1, official: 8 }, { k: 'K3', correct: 1, total: 2, official: 8 }]);
});

test('chapter breakdown counts correct answers per chapter', () => {
  const qs = [{ id: 'a', lo: 'FL-1.1.1', correct: 'A' }, { id: 'b', lo: 'FL-1.2.1', correct: 'B' }, { id: 'c', lo: 'FL-4.2.1', correct: 'C' }];
  assert.deepEqual(C.chapterBreakdown(qs, { a: { option: 'A' }, b: { option: 'C' }, c: { option: 'C' } }),
    [{ chapter: 1, correct: 1, total: 2, official: 8 }, { chapter: 4, correct: 1, total: 1, official: 11 }]);
});

test('official sample results are validated and never trusted blindly', () => {
  const ok = C.officialRecord({ set: 'b', date: '2026-12-10', score: '37', minutesUsed: '70', nonNative: true, independent: true }, '2026-12-17');
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.record.officialSet, 'B');
  assert.equal(ok.record.scorePct, 92.5);
  assert.equal(ok.record.limitMin, 75);
  assert.equal(ok.record.withinTime, true);
  assert.equal(ok.record.passedOfficial, true);
  assert.equal(ok.record.selfReported, true);
  assert.equal(ok.record.finishedAt.slice(0, 10), '2026-12-10');
  assert.equal(C.officialRecord({ set: 'B', date: '2026-12-10', score: 37, minutesUsed: 70, nonNative: false, independent: true }, '2026-12-17').record.withinTime, false, '70 > 60 for a native-language exam');
  const bad = (o, key) => assert.ok(C.officialRecord(Object.assign({ set: 'A', date: '2026-12-10', score: 30, minutesUsed: 60 }, o), '2026-12-17').errors.includes(key), key);
  bad({ set: 'E' }, 'offErrSet');
  bad({ date: '2026-12-18' }, 'offErrDate');
  bad({ date: '2026-02-30' }, 'offErrDate');
  bad({ score: 41 }, 'offErrScore');
  bad({ score: 36.5 }, 'offErrScore');
  bad({ score: '' }, 'offErrScore');
  bad({ minutesUsed: 0 }, 'offErrMinutes');
});

test('the CTFL gate is the plan booking rule: two different official sets, first attempts, closed book, in time, 30/40 or more', () => {
  const mock = (id, day, pct, o) => Object.assign({ id, mode: 'ctfl', finalized: true, independent: true, fullLength: true, repeats: [], durationMin: 60, scorePct: pct, finishedAt: day + 'T10:00:00Z' }, o);
  const off = (id, set, day, score, o) => Object.assign({ id }, C.officialRecord({ set, date: day, score, minutesUsed: 60, nonNative: true, independent: true }, '2030-01-01').record, o);
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 30), off('o2', 'B', '2026-12-04', 31)]).passed, true, '30/40 and 31/40 on two sets');
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 30), off('o2', 'B', '2026-12-01', 31)]).passed, true, 'the same day is fine');
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 29), off('o2', 'B', '2026-12-04', 38)]).passed, false, '29/40 is below the rule');
  assert.equal(C.gate([mock('m1', '2026-12-01', 98), mock('m2', '2026-12-03', 99)]).passed, false, 'SW Trainer mocks are practice only');
  assert.equal(C.gate([mock('m1', '2026-12-01', 98), off('o1', 'A', '2026-12-04', 37)]).passed, false, 'one official set is not enough');
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 25), off('o2', 'A', '2026-12-04', 38), off('o3', 'B', '2026-12-05', 36)]).passed, false, 'a repeated set is not fresh');
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 37), off('o2', 'B', '2026-12-04', 38, { withinTime: false })]).passed, false, 'over time');
  assert.equal(C.gate([off('o1', 'A', '2026-12-01', 37), off('o2', 'B', '2026-12-04', 38, { independent: false })]).passed, false, 'assisted');
  assert.deepEqual(C.gate([off('o1', 'C', '2026-12-01', 33), off('o2', 'A', '2026-12-04', 30)]).sets, ['A', 'C']);
  const first = C.firstOfficialIds([off('o2', 'A', '2026-12-04', 38), off('o1', 'A', '2026-12-01', 30)]);
  assert.equal(first.A, 'o1', 'the earliest attempt of a set is the fresh one, whatever the entry order');
  assert.equal(C.gateReason(off('o2', 'A', '2026-12-04', 38), first), 'gateWhyRepeatSet');
  assert.equal(C.gateReason(off('o1', 'A', '2026-12-01', 29)), 'gateWhyScore');
  assert.equal(C.gateReason(mock('m', '2026-12-01', 100)), 'gateWhyMock');
  assert.equal(C.gateReason(Object.assign(mock('m', '2026-12-01', 100), { finalized: false })), 'gateWhyUnfinished');
  assert.equal(C.gateReason({ id: 'x', mode: 'sql', finalized: true }), 'gateWhyMode');
});
