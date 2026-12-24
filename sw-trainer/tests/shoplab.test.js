/* node --test tests/*.test.js — the shop that opens in the browser (js/shoplab) is the same shop as lab/server.py:
   the same requests get the same answers, and the page is the same page. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const http = require('http');
const { spawn, spawnSync } = require('child_process');

const APP = path.join(__dirname, '..'), LAB = path.join(APP, '..', 'lab');
const read = f => fs.readFileSync(f, 'utf8');
const web = () => { const box = { URLSearchParams }; vm.createContext(box); vm.runInContext(read(path.join(APP, 'js/shoplab/server.js')), box); return box.ShopLab; };
const part = (s, tag) => new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>').exec(s)[1];
const python = ['python3', 'python'].find(p => spawnSync(p, ['--version']).status === 0);

/** The real server on a free port, with its database in a temporary folder. */
function start() {
  const code = `import importlib.util,sys,pathlib,tempfile
sys.dont_write_bytecode=True
s=importlib.util.spec_from_file_location('lab_server',sys.argv[1]); m=importlib.util.module_from_spec(s); s.loader.exec_module(m)
m.DB=pathlib.Path(sys.argv[2])/'shoplab.sqlite'; m.reset(); m.Handler.log_message=lambda *a:None
h=m.ThreadingHTTPServer(('127.0.0.1',0),m.Handler); print(h.server_address[1],flush=True); h.serve_forever()`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoplab-')), p = spawn(python, ['-c', code, path.join(LAB, 'server.py'), dir], { stdio: ['ignore', 'pipe', 'inherit'] });
  return new Promise((ok, no) => { p.once('error', no); p.stdout.once('data', d => ok({ port: Number(String(d).trim()), stop: () => { p.kill(); fs.rmSync(dir, { recursive: true, force: true }); } })); });
}
function ask(port, jar, method, url, body) {
  return new Promise((ok, no) => {
    const headers = jar.sid ? { Cookie: 'sid=' + jar.sid } : {};
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(body); }
    const r = http.request({ host: '127.0.0.1', port, method, path: url, headers }, res => {
      const set = (res.headers['set-cookie'] || [])[0]; if (set) jar.sid = /sid=([^;]*)/.exec(set)[1];
      let t = ''; res.setEncoding('utf8'); res.on('data', d => { t += d; }); res.on('end', () => ok([res.statusCode, JSON.parse(t)]));
    });
    r.on('error', no); r.end(body);
  });
}
/** Requests a learner's clicks (and a curious learner's console) can send. The numbers come from a fixed seed. */
function requests(seed, count) {
  const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, pick = a => a[Math.floor(next() * a.length)], j = JSON.stringify;
  const login = ['POST', '/api/login', j({ email: 'tester@example.test', password: 'Test1234!' })], out = [['GET', '/api/session'], ['GET', '/api/cart'], login];
  const kinds = [
    () => ['GET', '/api/session'], () => ['GET', '/api/orders'], () => ['GET', '/api/cart'], () => login,
    () => ['GET', '/api/products?q=' + encodeURIComponent(pick(['', '', 'Note', 'note', 'e', 'P', 'bag', ' ', 'a b', '%', '+', 'قلم'])) + '&sort=' + pick(['', 'asc', 'desc', 'name'])],
    () => ['POST', '/api/login', j({ email: pick(['tester@example.test', ' tester@example.test ', 'TESTER@example.test', 'tester', '', 'a@b.c', 'a b@c.d', null, 5]), password: pick(['Test1234!', 'test1234!', ' Test1234!', '', null, 'x']) })],
    () => [pick(['POST', 'POST', 'POST', 'PATCH']), '/api/cart', j({ id: pick([1, 1, 2, 2, 3, 3, 3, 4, 5, 9, '1', null, 1.5]), quantity: pick([1, 1, 2, 2, 3, 4, 5, 6, 0, -1, 1.5, '2', null, true]) })],
    () => [pick(['POST', 'PATCH']), '/api/cart', j({ id: pick([1, 2, 3]), quantity: pick([1, 2, 3, 4, 5]) })],
    () => ['DELETE', '/api/cart/' + pick([1, 2, 3, 4, 9, 'x'])],
    () => ['POST', '/api/coupon', j({ code: pick(['SAVE10', 'SAVE10', 'save10', 'Save10', '', 'FREE', null, 10]) })],
    () => ['POST', '/api/checkout', j({ name: pick(['Mona', 'Mona', ' ', '', null]), address: pick(['Cairo', 'Cairo', 'Cairo', '  ', 7]) })],
    () => ['POST', '/api/checkout', j({ name: 'Mona', address: 'Cairo' })],
    () => pick([['POST', '/api/cart', '{'], ['POST', '/api/cart', '[1]'], ['POST', '/api/login', 'null'], ['PATCH', '/api/coupon', '{}'], ['GET', '/api/checkout'], ['GET', '/api/nothing'], ['POST', '/api/orders', '{}'], ['DELETE', '/api/cart']]),
    () => (next() < 0.25 ? ['POST', '/api/logout', '{}'] : ['GET', '/api/cart'])
  ];
  while (out.length < count) out.push(pick(kinds)());
  return out;
}

test('the browser shop answers every request like lab/server.py', { skip: !python && 'Python is not installed' }, async () => {
  const seen = {};
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const real = await start(), jar = {}, W = web(), db = W.fresh();
    try {
      let n = 0;
      for (const [method, url, body] of requests(seed, 260)) {
        const a = await ask(real.port, jar, method, url, body), b = JSON.parse(JSON.stringify(W.handle(db, method, url, body)));
        n += 1; seen[method + ' ' + url.replace(/[?].*|\/\w+$/g, m => (m[0] === '?' ? '' : m)) + ' ' + a[0]] = 1;
        assert.deepEqual(b, a, 'seed ' + seed + ', request ' + n + ': ' + method + ' ' + url + ' ' + (body || ''));
      }
    } finally { real.stop(); }
  }
  for (const k of ['POST /api/login 200', 'POST /api/login 400', 'POST /api/login 401', 'POST /api/cart 200', 'POST /api/cart 400', 'PATCH /api/cart 200', 'POST /api/coupon 200', 'POST /api/coupon 400', 'POST /api/checkout 201', 'POST /api/checkout 400', 'GET /api/cart 401', 'POST /api/logout 200']) assert.ok(seen[k], 'never tried: ' + k);
});

test('the browser shop is the page of lab/index.html, with the training note above it', () => {
  const page = read(path.join(LAB, 'index.html')), mine = read(path.join(APP, 'js/shoplab/index.html'));
  assert.equal(part(mine, 'main'), part(page, 'main'));
  assert.ok(part(mine, 'style').startsWith(part(page, 'style')));
  assert.ok(read(path.join(APP, 'js/shoplab/shop.js')).includes(part(page, 'script').trim()));
  assert.ok(!/<script(?![^>]*\bsrc=)/.test(mine), 'the local server allows no script inside a page');
});

test('the practice account shown to learners is the one in the requirements', () => {
  const [, email, password] = /demo email `([^`]+)` and password `([^`]+)`/.exec(read(path.join(LAB, 'REQUIREMENTS.md')));
  for (const f of ['js/ui/views-practice.js', 'js/shoplab/index.html']) for (const t of [email, password]) assert.ok(read(path.join(APP, f)).includes('>' + t + '<'), f + ' shows ' + t);
  assert.equal(web().handle(web().fresh(), 'POST', '/api/login', JSON.stringify({ email, password }))[0], 200);
});
