/* ShopLab in the browser: the same practice shop as lab/server.py, without Python, so it opens from a link and on a phone.
   Learners: this file is the shop's code. Do not read it before you test the shop.
   It answers the page's /api requests itself. Nothing leaves the browser: the shop lives in this tab (sessionStorage).
   tests/shoplab.test.js sends the same requests here and to lab/server.py and compares the answers: change both together. */
(function (root) {
  'use strict';
  var KEY = 'shoplab-web-1';
  var PRODUCTS = [[1, 'Notebook', 45, 12, 1], [2, 'Headphones', 250, 4, 1], [3, 'Pen', 15, 20, 1], [4, 'Cable', 90, 0, 1], [5, 'Archived bag', 100, 5, 0]];
  var memory = null;

  function fresh() {
    return { products: PRODUCTS.map(function (p) { return { id: p[0], name: p[1], price: p[2], stock: p[3], active: p[4] }; }), lastOrder: 0, session: null };
  }
  function load() {
    try { var saved = root.sessionStorage.getItem(KEY); if (saved) return JSON.parse(saved); } catch (e) { /* storage is blocked: the shop lives until a refresh */ }
    return memory || (memory = fresh());
  }
  function save(db) {
    memory = db;
    try { root.sessionStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* same */ }
  }
  function reset() { memory = null; try { root.sessionStorage.removeItem(KEY); } catch (e) { /* same */ } }

  function money(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function product(db, id) { return db.products.filter(function (p) { return p.id === id; })[0]; }
  function line(s, id) { return s.cart.filter(function (l) { return l.id === id; })[0]; }
  function cart(db) {
    var s = db.session, items = s.cart.map(function (l) {
      var p = product(db, l.id);
      return { id: l.id, name: p.name, price: p.price, quantity: l.quantity, line_total: money(p.price * l.quantity) };
    });
    var sub = money(items.reduce(function (sum, i) { return sum + i.line_total; }, 0)), discount = s.coupon ? money(sub * 0.10) : 0;
    return { items: items, subtotal: sub, discount: discount, total: money(sub - discount), coupon: s.coupon };
  }
  function whole(x) { return typeof x === 'number' && Number.isInteger(x); }

  /** One request, answered like lab/server.py: [status, body]. */
  function handle(db, method, url, body) {
    var cut = url.indexOf('?'), path = cut < 0 ? url : url.slice(0, cut), query = new URLSearchParams(cut < 0 ? '' : url.slice(cut + 1)), data = {};
    function fail(status, text) { return [status, { error: text }]; }
    if (method === 'POST' || method === 'PATCH') {
      if (body && body.length > 100000) return fail(400, 'Request too large');
      try { data = body ? JSON.parse(body) : {}; } catch (e) { return fail(400, 'Invalid JSON'); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return fail(400, 'Invalid JSON');
    }
    var s = db.session, at = method + ' ' + path;
    if (at === 'GET /api/session') return [200, { authenticated: !!s }];
    if (at === 'GET /api/products') {
      var q = query.get('q') || '', sort = query.get('sort') || '';
      var rows = db.products.filter(function (p) { return p.active === 1 && p.name.indexOf(q) >= 0; }).map(function (p) { return { id: p.id, name: p.name, price: p.price, stock: p.stock }; });
      if (sort === 'asc') rows.sort(function (a, b) { return a.price - b.price; });
      if (sort === 'desc') rows.sort(function (a, b) { return b.price - a.price; });
      return [200, { products: rows }];
    }
    if (at === 'POST /api/login') {
      var email = data.email, pw = data.password;
      if (typeof email !== 'string' || typeof pw !== 'string' || !pw || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return fail(400, 'Email and password required; use a valid email');
      if (email.trim() !== 'tester@example.test' || pw !== 'Test1234!') return fail(401, 'Invalid credentials');
      db.session = { cart: [], coupon: '', orders: [] };
      return [200, { message: 'Logged in' }];
    }
    var item = /^\/api\/cart\/(\d+)$/.exec(path);
    if (['/api/logout', '/api/cart', '/api/coupon', '/api/checkout', '/api/orders'].indexOf(path) < 0 && !item) return fail(404, 'Unknown endpoint');
    if (!s) return fail(401, 'Authentication required');
    if (at === 'POST /api/logout') { db.session = null; return [200, { message: 'Logged out' }]; }
    if (at === 'GET /api/cart') return [200, cart(db)];
    if (path === '/api/cart' && (method === 'POST' || method === 'PATCH')) {
      var id = data.id, n = data.quantity;
      if (!whole(id) || !whole(n) || n < 1 || n > 5) return fail(400, 'Invalid quantity or product');
      var p = product(db, id), l = line(s, id), final = n + (method === 'POST' && l ? l.quantity : 0);
      if (!p || p.active !== 1 || final > p.stock || final > 6) return fail(400, 'Quantity or stock limit');
      if (l) l.quantity = final; else s.cart.push({ id: id, quantity: final });
      return [200, cart(db)];
    }
    if (method === 'DELETE' && item) {
      if (!line(s, Number(item[1]))) return fail(404, 'Cart item not found');
      s.cart = s.cart.filter(function (x) { return x.id !== Number(item[1]); });
      return [200, cart(db)];
    }
    if (at === 'POST /api/coupon') {
      if (['', 'SAVE10', 'save10'].indexOf(data.code) < 0) return fail(400, 'Invalid coupon');
      s.coupon = data.code; return [200, cart(db)];
    }
    if (at === 'POST /api/checkout') {
      if (!s.cart.length || !['name', 'address'].every(function (k) { return typeof data[k] === 'string' && data[k].trim(); })) return fail(400, 'Cart and customer details required');
      var total = cart(db).total;
      if (s.cart.some(function (x) { return product(db, x.id).stock < x.quantity; })) return fail(400, 'Insufficient stock');
      s.cart.forEach(function (x) { product(db, x.id).stock -= x.quantity; });
      db.lastOrder += 1;
      s.orders.push({ order_id: db.lastOrder, total: total }); s.cart = []; s.coupon = '';
      return [201, { order_id: db.lastOrder, total: total }];
    }
    if (at === 'GET /api/orders') return [200, { orders: s.orders }];
    return fail(404, 'Unknown endpoint');
  }

  root.ShopLab = { fresh: fresh, handle: handle, reset: reset };
  if (typeof root.document === 'undefined') return;
  var network = root.fetch;
  root.fetch = function (input, options) {
    if (typeof input !== 'string' || input.indexOf('/api/') !== 0) return network.apply(root, arguments);
    var o = options || {}, db = load(), answer = handle(db, (o.method || 'GET').toUpperCase(), input, o.body);
    save(db);
    return Promise.resolve(new Response(JSON.stringify(answer[1]), { status: answer[0], headers: { 'Content-Type': 'application/json' } }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
