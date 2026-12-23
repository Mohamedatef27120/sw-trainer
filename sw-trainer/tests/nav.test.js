/* node --test tests/ — in-app Back / Forward and previous / next (js/core/nav.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../js/core/nav.js');

const walk = routes => routes.reduce((h, r) => N.visit(h, r), null);

test('routes and parents: one level up, top pages go home, home has no parent', () => {
  assert.equal(N.routeOf(''), 'today'); assert.equal(N.routeOf('#/'), 'today'); assert.equal(N.routeOf('#/bank/CT-905/'), 'bank/CT-905');
  assert.equal(N.parentOf('bank/CT-905'), 'bank');
  assert.equal(N.parentOf('library/lesson/D001-B01'), 'library');
  assert.equal(N.parentOf('plan/day/2026-12-19'), 'plan');
  assert.equal(N.parentOf('bank'), 'today');
  assert.equal(N.parentOf('today'), null);
});

test('Back goes to the page opened before; Forward returns to it; a new page drops the pages ahead', () => {
  let h = walk(['today', 'plan', 'bank']);
  assert.deepEqual(h, { list: ['today', 'plan', 'bank'], i: 2 });
  assert.equal(N.forwardTarget(h), null, 'nothing ahead yet');
  const b = N.backTarget(h, 'bank'); assert.deepEqual(b, { route: 'plan', to: 1 });
  h = N.visit(h, b.route, b); assert.equal(h.i, 1);
  assert.deepEqual(N.forwardTarget(h), { route: 'bank', to: 2 });
  h = N.visit(h, 'flashcards');
  assert.deepEqual(h, { list: ['today', 'plan', 'flashcards'], i: 2 }, 'a new page drops what was ahead');
});

test('opened straight on an inner page, Back goes one level up and takes its place, then home, then stops', () => {
  let h = walk(['bank/CT-905']);
  let b = N.backTarget(h, 'bank/CT-905'); assert.deepEqual(b, { route: 'bank', replace: true });
  h = N.visit(h, b.route, b); assert.deepEqual(h, { list: ['bank'], i: 0 });
  b = N.backTarget(h, 'bank'); assert.deepEqual(b, { route: 'today', replace: true });
  h = N.visit(h, b.route, b); assert.deepEqual(h, { list: ['today'], i: 0 });
  assert.equal(N.backTarget(h, 'today'), null, 'Back is off on the home page with nothing before it');
  assert.equal(N.forwardTarget(h), null);
});

test("the phone's own back button, or a link back to the previous page, moves instead of adding", () => {
  let h = walk(['today', 'plan', 'bank']);
  h = N.visit(h, 'plan'); assert.deepEqual(h, { list: ['today', 'plan', 'bank'], i: 1 });
  h = N.visit(h, 'bank'); assert.deepEqual(h, { list: ['today', 'plan', 'bank'], i: 2 }, 'and forward again');
  h = N.visit(h, 'bank'); assert.equal(h.i, 2, 'the same page twice is one visit');
});

test('the list keeps the last pages only, and bad saved state starts fresh', () => {
  let h = null; for (let k = 0; k < N.MAX + 15; k++) h = N.visit(h, 'bank/Q' + k);
  assert.equal(h.list.length, N.MAX); assert.equal(h.i, N.MAX - 1); assert.equal(h.list[h.i], 'bank/Q' + (N.MAX + 14));
  assert.deepEqual(N.visit({ list: 'x', i: 9 }, 'plan'), { list: ['plan'], i: 0 });
  assert.deepEqual(N.visit({ list: ['a'], i: 5 }, 'plan'), { list: ['plan'], i: 0 });
});

test('previous / next in an ordered list, with the position', () => {
  assert.deepEqual(N.neighbours(['a', 'b', 'c'], 'b'), { prev: 'a', next: 'c', pos: 2, total: 3 });
  assert.deepEqual(N.neighbours(['a', 'b', 'c'], 'a'), { prev: null, next: 'b', pos: 1, total: 3 });
  assert.deepEqual(N.neighbours(['a', 'b', 'c'], 'c'), { prev: 'b', next: null, pos: 3, total: 3 });
  assert.equal(N.neighbours(['a'], 'z'), null);
});
