/* node --test tests/*.test.js — anyone can open the published app, so its files say nothing about one particular person and
   it sends nothing anywhere. The files checked are the ones .github/workflows/pages.yml publishes. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(APP, f), 'utf8');
const walk = d => fs.readdirSync(path.join(APP, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const CODE = ['index.html', 'manifest.webmanifest', 'sw.js'].concat(walk('css'), walk('js'));
const PUBLISHED = CODE.concat(['data/content.js', 'data/sources_text.js']);
const C = (() => { const w = {}; vm.runInNewContext(read('data/content.js'), { window: w }); return w.BI_CONTENT; })();
/** Every line of every string in the content, with the place it comes from. */
function lines(o, at, out) {
  out = out || [];
  if (typeof o === 'string') o.split('\n').forEach(l => out.push([at, l]));
  else if (Array.isArray(o)) o.forEach((x, i) => lines(x, at + '[' + ((x && (x.id || x.path)) || i) + ']', out));
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => lines(o[k], at + '.' + k, out));
  return out;
}
const TEXT = lines(C, 'content').concat(CODE.flatMap(f => read(f).split('\n').map((l, i) => [f + ':' + (i + 1), l])));
const find = re => TEXT.filter(([, l]) => re.test(l)).map(([at, l]) => at + ': ' + l.trim().slice(0, 120));

test('the published content holds no learner records', () => {
  assert.match(C.meta.dataMode, /^public\b/); assert.equal(C.meta.log, ''); assert.equal(C.originalLogMarkdown || '', '');
  ['attempts', 'weaknesses', 'reviews', 'testCases'].forEach(k => assert.equal((C.logImport[k] || []).length, 0, k));
  assert.equal((C.sources || []).length, 0, 'no list of anybody\'s own files');
  assert.match(read('data/sources_text.js'), /window\.BI_SOURCES_TEXT = \{\};/);
});

test('no email address, phone number or national ID in any published file', () => {
  const all = PUBLISHED.map(f => [f, read(f)]);
  all.forEach(([f, s]) => {
    const mails = [...s.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g)].filter(m => !/^example\.(test|com)(\.com)?$/i.test(m[1])).map(m => m[0]);
    assert.deepEqual(mails, [], f + ': only the reserved example addresses');
    assert.deepEqual(s.match(/(?<![\d.])(?:\+?20|0)1[0125]\d{8}(?!\d)/g) || [], [], f + ': an Egyptian mobile number');
    assert.deepEqual(s.match(/(?<!\d)[23]\d{13}(?!\d)/g) || [], [], f + ': a 14-digit national ID');
  });
});

test('nothing in the app describes or addresses one particular learner', () => {
  // sentence shapes that only make sense for one person: their studies, their own project, what they sent, asked for or chose
  assert.deepEqual(find(/The learner is .*\bgraduate\b|\bgraduate, prior\b|^\s*You studied \w+ \(\w+\)|إنت خريج \S+ \(|خلفيتك ال\S+ية(?=[\s؛،.]|$)|عائق حقيقي لخريج |لخريج \S+ عنده/), []);
  assert.deepEqual(find(/\bexisting [A-Z][a-z]+[A-Z]\w* QA\b/), [], 'a project of one learner');
  assert.deepEqual(find(/learner'?s? (request|choice|books|files|posts?)\b|the learner (shared|studies|sent)|(posts?|files?|link) you (sent|shared)|البوست(ات)? اللي بعت|LinkedIn اللي بعت|بطلبك|بطلب المتدرب|حسب قاعدتك/i), []);
  assert.deepEqual(find(/\btwo prior chat exports|pasted text|البداية: السبت \d/i), []);
});

test('the interface speaks to anybody: no project, round or place of one learner', () => {
  assert.deepEqual(find(/SW testing preparation|بروجكت ["«]|in your "[^"]+" project/), []);
  assert.match(read('js/data/store.js'), /DEFAULT_SETTINGS = \{[^}]*\bround: 1,/, 'a new learner begins in round 1');
  assert.deepEqual(find(/\bRound 2 (coaching|·)|محاولات الجولة الثانية|Session 001 A · D001/), []);
});

test('the documents of the repository tell nobody\'s story: not what one person asked for, chose, started or answered', () => {
  const root = path.join(APP, '..'), skip = /^(\.git|node_modules|sw-trainer|sources)$/;
  const docs = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (d === root && skip.test(e.name) ? [] : docs(path.join(d, e.name))) : /\.(md|txt)$/.test(e.name) ? [path.join(d, e.name)] : []);
  const all = docs(root).concat([path.join(APP, 'README.md')], docs(path.join(APP, 'docs')));
  assert.ok(all.length > 40, String(all.length));
  const story = /[Tt]he (owner|learner) (asked|answered|started|began|downloaded|decided|enabled|wanted|sent|scored|finished|studied)\b|(owner|learner)'s (private )?(plan page|request|choice|call|decision|notes|answers? \()|\b(confused|set by|changed by) the (owner|learner)\b|طلبت (إن|تتعمل)|بطلبك|رديت على|وإنت مشغول|إنت فعّلت|اتشغلوا على جهازك|خطوة منك/;
  const code = ['js', 'css', 'tools', 'tests'].flatMap(d => walk(d)).filter(f => /\.(js|css|py|html)$/.test(f) && !/public_content\.test\.js$/.test(f)).concat(['server.py', 'sw.js', 'index.html']).map(f => path.join(APP, f));
  assert.deepEqual(all.concat(code).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').map((l, i) => [path.relative(root, f) + ':' + (i + 1), l])).filter(([, l]) => story.test(l) || /posts they shared|the ITI posts\b|the plan document of 20/.test(l)).map(([at, l]) => at + ': ' + l.trim().slice(0, 140)), []);
});

test('the published app holds no private sources: no posts, no files, no sources table; only the plan\'s public courses, in one place', () => {
  assert.match(read('js/data/own_sources.js'), /BI\.ownSourcesFile = null;/, 'the private file is empty in the repository');
  assert.ok(read('js/data/own_sources.js').length < 700, 'and nothing else was added to it');
  // links to courses, tutorials and official pages: this list, in js/core/plan.js only
  const P = require('../js/core/plan.js'), hosts = P.LINKS.map(l => new URL(l.url).host);
  assert.deepEqual(P.LINKS.map(l => l.id), ['ctflCourse', 'syllabus', 'samples', 'javaPlaylist', 'cCourse', 'cppCourse', 'w3c', 'w3cpp', 'introCourse', 'tcCourse', 'itiValues']);
  assert.deepEqual([...new Set(hosts)].sort(), ['istqb.org', 'iti.gov.eg', 'maharatech.gov.eg', 'www.istqb.org', 'www.w3schools.com', 'youtube.com']);
  assert.ok(P.LINKS.every(l => /^https:/.test(l.url) && l.name.length === 2 && l.name.every(Boolean) && l.slots.length === 1));
  assert.deepEqual(find(/maharatech\.gov\.eg|youtu\.?be|w3schools/i).filter(x => !x.startsWith('js/core/plan.js:')), [], 'course links outside the list');
  assert.deepEqual(find(/lnkd\.in|linkedin\.com|drive\.google|wa\.me|t\.me\/|udemy|coursera/i), [], 'links from posts and chats');
  assert.deepEqual(find(/LinkedIn posts?\b|from the post|\bthe (ITI )?posts (suggest|warn|say|list|name|ask)|البوستات|(في|من) البوست|\bPDFs? (says|in the)|\w+\.pdf\b/i)
    .filter(x => !/ISTQB_CTFL_Syllabus|ISTQB-CT/.test(x)), [], 'names');
  assert.ok(C.documents.length > 40 && C.documents.every(d => !/SOURCE/.test(d.path)), 'no document about sources');
});

test('the interface shows no fixed start day: the plan\'s own start is used only in js/core/plan.js', () => {
  const dates = CODE.filter(f => f !== 'js/core/plan.js').flatMap(f => read(f).split('\n')
    .filter(l => /'20\d\d-\d\d-\d\d'/.test(l.replace(/\/\/.*$/, ''))).map(l => f + ': ' + l.trim().slice(0, 160)));
  // two known lines: the range check of the plan settings, and the date of the job-listings sample
  assert.deepEqual(dates.filter(l => !/f\.start < '2020-01-01'|var SAMPLE = \{ listings:/.test(l)), []);
});

test('the app sends nothing to anybody: no trackers, no other hosts, and only the local server is ever called', () => {
  const js = CODE.filter(f => /\.js$/.test(f)).map(f => [f, read(f)]);
  js.forEach(([f, s]) => assert.doesNotMatch(s, /sendBeacon|XMLHttpRequest|WebSocket|EventSource|importScripts|document\.cookie|gtag\(|googletagmanager|google-analytics/, f));
  const calls = js.flatMap(([f, s]) => [...s.matchAll(/fetch\(([^,)]*)/g)].map(m => f + ' ' + m[1].trim()));
  assert.deepEqual(calls.filter(c => !/^(sw\.js (req\.mode === 'navigate' \? req\.url : req|'index\.html')|js\/ui\/components\.js f\.dataUrl|\S+ '\/?api\/(health|coach|sources)'|js\/shoplab\/shop\.js '\/api'\+path)$/.test(c)), [], 'a new network call: check what it sends, then list it here');
  // the practice shop asks for /api/..., and js/shoplab/server.js, loaded before it, answers inside the page
  assert.deepEqual([...read('js/shoplab/index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), ['server.js', 'shop.js']);
  const html = read('index.html');
  assert.deepEqual([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => /^(https?:)?\/\//.test(u)), [], 'every script, style and icon comes from the app itself');
});

/** Width and height of a JPEG, read from its frame header. */
function jpegSize(b) {
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) return null;
    if ([0xc0, 0xc1, 0xc2].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

test('a shared link shows a real picture of the right size, and its numbers are the app\'s own', () => {
  const html = read('index.html'), site = 'https://mohamedatef27120.github.io/sw-trainer/';
  const meta = k => { const m = [...html.matchAll(new RegExp('<meta (?:property|name)="' + k + '" content="([^"]*)">', 'g'))]; assert.equal(m.length, 1, k + ' appears once'); return m[0][1]; };
  assert.equal(meta('og:url'), site);
  assert.ok(meta('og:title').length <= 70 && meta('description').length <= 170, 'short enough to be shown whole');
  assert.equal(meta('og:description'), meta('description'));
  assert.equal(meta('twitter:card'), 'summary_large_image');
  // the picture is one of the files that pages.yml publishes (icons/), and its address is complete, as the sites ask for
  assert.ok(meta('og:image').startsWith(site + 'icons/'), meta('og:image'));
  const picture = fs.readFileSync(path.join(APP, meta('og:image').slice(site.length)));
  assert.deepEqual(jpegSize(picture), [+meta('og:image:width'), +meta('og:image:height')]);
  assert.deepEqual(jpegSize(picture), [1200, 630]);
  assert.ok(picture.length < 300000, 'light enough for every chat app');
  const card = read('tools/share_card.html').replace(/<\/?nobr>/g, ''), q = C.questions.find(x => x.id === 'CT-1201');
  [meta('description'), meta('og:image:alt'), card].forEach(s => {
    assert.ok(s.includes(C.questions.length + ' سؤال'), 'the number of questions: ' + s.slice(0, 80));
    assert.ok(s.includes(C.practice.tasks.length + ' مهمة عملية'), 'the number of tasks: ' + s.slice(0, 80));
  });
  [q.promptEn, q.promptAr].concat(q.options.map(o => o.text)).forEach(s => assert.ok(card.includes(s), 'the question on the picture is the one in the app: ' + s));
});
