/* In-app navigation, as pure rules (tests/nav.test.js):
   - the pages opened in this tab, so Back and Forward always know where they go (the browser's own history cannot say
     whether there is a page to go back to, and an installed app on a phone has no browser buttons at all);
   - the page one level up, where Back goes when this tab has no earlier page;
   - the previous and next item of an ordered list (questions, lessons, drills, labs). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.nav = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX = 60;   // pages kept per tab
  var HOME = 'today';

  /** '#/bank/CT-905/' -> 'bank/CT-905'; an empty address is the home page. */
  function routeOf(hash) {
    var r = String(hash || '').replace(/^#?\/?/, '').replace(/\/+$/, '');
    return r || HOME;
  }

  /** The page one level up: 'bank/CT-905' -> 'bank', 'library/lesson/D001-B01' -> 'library'; a top page -> the home page;
      the home page -> null. */
  function parentOf(route) {
    route = routeOf(route);
    var parts = route.split('/');
    if (parts.length > 1) return parts[0];
    return route === HOME ? null : HOME;
  }

  function fresh(h) {
    return h && Array.isArray(h.list) && typeof h.i === 'number' && h.i < h.list.length ? { list: h.list.slice(), i: h.i } : { list: [], i: -1 };
  }

  /**
   * Record that route is now shown. o.to = the index Back/Forward moved to; o.replace = the page takes the place of the
   * current one (Back with no earlier page goes up a level). Any other visit that matches the page just before or just
   * after the current one counts as a move there (the phone's own back button, or a link back to where you came from);
   * otherwise the pages after the current one are dropped and route is added.
   */
  function visit(h, route, o) {
    h = fresh(h); o = o || {};
    if (o.replace && h.i >= 0) { h.list = h.list.slice(0, h.i); h.list.push(route); h.i = h.list.length - 1; return h; }
    if (typeof o.to === 'number' && h.list[o.to] === route) { h.i = o.to; return h; }
    if (h.list[h.i] === route) return h;
    if (h.i > 0 && h.list[h.i - 1] === route) { h.i--; return h; }
    if (h.i + 1 < h.list.length && h.list[h.i + 1] === route) { h.i++; return h; }
    h.list = h.list.slice(0, h.i + 1); h.list.push(route);
    if (h.list.length > MAX) h.list = h.list.slice(h.list.length - MAX);
    h.i = h.list.length - 1;
    return h;
  }

  /** Where Back goes: the previous page of this tab, else one level up (replacing this page), else nowhere (null). */
  function backTarget(h, route) {
    h = fresh(h);
    if (h.i > 0) return { route: h.list[h.i - 1], to: h.i - 1 };
    var p = parentOf(route || h.list[h.i]);
    return p ? { route: p, replace: true } : null;
  }

  /** Where Forward goes: the page you came back from, else nowhere (null). */
  function forwardTarget(h) {
    h = fresh(h);
    return h.i >= 0 && h.i + 1 < h.list.length ? { route: h.list[h.i + 1], to: h.i + 1 } : null;
  }

  /** The previous and next id around id in an ordered list, with its position (1-based); null when id is not in it. */
  function neighbours(ids, id) {
    var i = (ids || []).indexOf(id);
    if (i < 0) return null;
    return { prev: i > 0 ? ids[i - 1] : null, next: i + 1 < ids.length ? ids[i + 1] : null, pos: i + 1, total: ids.length };
  }

  return { MAX: MAX, HOME: HOME, routeOf: routeOf, parentOf: parentOf, visit: visit, backTarget: backTarget, forwardTarget: forwardTarget, neighbours: neighbours };
});
