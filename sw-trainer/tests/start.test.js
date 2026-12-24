/* node --test tests/*.test.js — the start question on a real device: the app's own store (js/data/store.js) over the
   in-memory backend. Who is asked «When will you start?», what survives a reload, and what a restored backup does. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(APP, f), 'utf8');
const FILES = ['js/core/util.js', 'js/core/logparser.js', 'js/core/importer.js', 'js/core/rules.js', 'js/core/exporters.js', 'js/core/ctfl.js', 'js/core/ownplan.js', 'js/core/plan.js', 'js/core/ownsources.js', 'js/data/own_sources.js', 'js/data/db.js', 'js/data/store.js'];
const SRC = FILES.map(f => new vm.Script(read(f), { filename: f }));
const loadContent = () => { const w = {}; vm.runInNewContext(read('data/content.js'), { window: w }); return w.BI_CONTENT; };

/** Open the app on a device. backend = the storage of an earlier visit (a reload); none = a device that never had the app. */
async function open(backend) {
  const sb = { console, setTimeout, Promise }; sb.self = sb; vm.createContext(sb);
  SRC.forEach(s => s.runInContext(sb));
  const disk = backend || new sb.BI.db.MemoryBackend();
  sb.BI.db.open = () => Promise.resolve(disk);
  const content = loadContent();   // its own copy: a learner's sources are written into the loaded content
  await sb.BI.store.init(content);
  const st = sb.BI.store, kv = id => st.get('kv', id);
  return { st, disk, kv, content, state: () => sb.BI.plan.startState(kv('plan:settings'), kv('plan:origin')), start: () => (kv('plan:settings') || {}).start || '' };
}
/** A device that was used before the app asked (v8.2 or older): its records are there, plan:origin is not. */
async function usedBefore(rows) {
  const d = await open(); delete d.disk.data.kv['plan:origin'];
  for (const [store, r] of rows) await d.disk.put(store, r);
  return d.disk;
}
const choose = (d, start) => d.st.put('kv', { id: 'plan:settings', start, firstRun: true });   // what the start card saves
const tick = d => d.st.put('kv', { id: 'plan:day:2026-12-20', date: '2026-12-20', done: { ctfl: true } });
const plain = x => JSON.parse(JSON.stringify(x));

test('a new device is asked, and stays asked after answering questions and ticking a chapter', async () => {
  let d = await open();
  assert.equal(d.state(), 'ask');
  await d.st.recordAttempt({ questionId: 'CT-1801', answer: 'x', context: 'training' });
  await d.st.put('kv', { id: 'plan:ch', ch: { 1: { status: 'doing' } } });
  d = await open(d.disk);
  assert.equal(d.st.list('attempts').length, 1, 'the reload kept the work');
  assert.equal(d.state(), 'ask', 'still asked: no start day was chosen');
  await choose(d, '2026-12-26');
  d = await open(d.disk);
  assert.equal(d.state(), 'set'); assert.equal(d.start(), '2026-12-26');
});

test('a device used before the app asked: a followed plan is confirmed, plain practice is asked, a saved start is kept', async () => {
  let d = await open(await usedBefore([['kv', { id: 'plan:day:2026-12-20', date: '2026-12-20', done: { ctfl: true } }]]));
  assert.equal(d.state(), 'confirm');
  assert.equal((await open(d.disk)).state(), 'confirm', 'until it is answered');
  d = await open(await usedBefore([['attempts', { id: 'A1', questionId: 'CT-1801', timestamp: '2026-12-20T10:00:00Z' }]]));
  assert.equal(d.state(), 'ask', 'answers alone say nothing about when the plan started');
  d = await open(await usedBefore([['kv', { id: 'plan:ch', ch: {} }], ['kv', { id: 'plan:settings', start: '2026-12-22', itiDate: '2027-05-01' }]]));
  assert.equal(d.state(), 'set'); assert.equal(d.start(), '2026-12-22');
});

test('moving to a new phone: the day tapped there first gives way to the plan in the backup', async () => {
  const old = await open(); await choose(old, '2026-12-19'); await tick(old);
  const backup = plain(old.st.exportBackup());
  const phone = await open(); await choose(phone, '2027-01-02');
  assert.ok(phone.kv('plan:settings').updatedAt >= backup.data.kv.find(r => r.id === 'plan:settings').updatedAt, 'the tap is the newer record');
  await phone.st.restoreBackup(backup, 'merge');
  assert.equal(phone.start(), '2026-12-19'); assert.ok(phone.kv('plan:day:2026-12-20')); assert.equal(phone.state(), 'set');
  assert.equal((await open(phone.disk)).start(), '2026-12-19', 'also after a reload');
});

test('moving in with a backup from before the app asked: its ticks come back and its start is confirmed, not replaced by the tap', async () => {
  const old = await open(await usedBefore([['kv', { id: 'plan:day:2026-12-20', date: '2026-12-20', done: { ctfl: true }, updatedAt: '2026-12-20T20:00:00Z' }]]));
  const backup = plain(old.st.exportBackup()); backup.data.kv = backup.data.kv.filter(r => r.id !== 'plan:origin');
  const phone = await open(); await choose(phone, '2027-01-02');
  await phone.st.restoreBackup(backup, 'merge');
  assert.equal(phone.kv('plan:settings'), null); assert.equal(phone.state(), 'confirm');
  assert.equal((await open(phone.disk)).state(), 'confirm');
});

test('a plan already in use on this device is not replaced by an older backup', async () => {
  const old = await open(); await old.st.put('kv', { id: 'plan:settings', start: '2026-12-19' });
  const backup = plain(old.st.exportBackup()); backup.data.kv.forEach(r => { r.updatedAt = '2026-12-20T00:00:00.000Z'; });
  const ticked = await open(); await choose(ticked, '2027-01-02'); await tick(ticked);
  await ticked.st.restoreBackup(backup, 'merge');
  assert.equal(ticked.start(), '2027-01-02', 'ticks were made with this start');
  const edited = await open(); await edited.st.put('kv', { id: 'plan:settings', start: '2027-01-09', firstRun: false });
  await edited.st.restoreBackup(backup, 'merge');
  assert.equal(edited.start(), '2027-01-09', 'a start saved in the plan settings is newer than the backup');
});

test('"replace everything" takes the plan of the backup, whatever this device had', async () => {
  const asked = plain((await open()).st.exportBackup());
  const mine = await open(); await choose(mine, '2027-01-02'); await tick(mine);
  await mine.st.restoreBackup(asked, 'replace');
  assert.equal(mine.start(), ''); assert.equal(mine.kv('plan:day:2026-12-20'), null); assert.equal(mine.state(), 'ask');
  const old = await open(); await choose(old, '2026-12-19');
  await mine.st.restoreBackup(plain(old.st.exportBackup()), 'replace');
  assert.equal(mine.start(), '2026-12-19'); assert.equal(mine.state(), 'set');
});

test('a full disk does not stop the app from opening: the question is still there', async () => {
  const disk = (await open()).disk; delete disk.data.kv['plan:origin'];
  const put = disk.put.bind(disk), quiet = console.error; console.error = () => {};
  disk.put = (s, o) => o.id === 'plan:origin' ? Promise.reject(new Error('QuotaExceededError')) : put(s, o);
  try { assert.equal((await open(disk)).state(), 'ask'); } finally { console.error = quiet; }
});

test('two devices share nothing: what one learner writes is never in another learner\'s app', async () => {
  const a = await open(); await choose(a, '2026-12-19');
  await a.st.recordAttempt({ questionId: 'CT-1801', answer: 'ANSWER-OF-A', context: 'training' });
  await a.st.put('bugs', { id: 'BUG-1', kind: 'hypothetical', summary: 'BUG-OF-A' });
  const b = await open();
  const seen = JSON.stringify(b.st.exportBackup());
  assert.doesNotMatch(seen, /OF-A/); assert.equal(b.start(), ''); assert.equal(b.state(), 'ask');
  ['attempts', 'exams', 'weaknesses', 'reviews', 'testCases', 'bugs', 'notes', 'files', 'studySessions', 'checkpoints', 'questions'].forEach(s => assert.equal(b.st.list(s).length, 0, s + ' is empty on a new device'));
});

// ---- a learner's own study sources: private to their browser, never in the published app
const SOURCES_FILE = JSON.parse(read('tests/fixtures/own_sources_sample.json'));
test('the published app has no study sources; a restored sources file adds them on that device only and changes nothing else', async () => {
  let d = await open();
  assert.equal(d.st.ownSources(), null);
  await choose(d, '2026-12-19'); await tick(d); await d.st.recordAttempt({ questionId: 'CT-1801', answer: 'x', context: 'training' });
  const before = plain(d.st.exportBackup().data), docs = d.content.documents.length;
  await d.st.restoreBackup(plain(SOURCES_FILE), 'merge');
  const o = d.st.ownSources();
  assert.deepEqual(plain(o.plan.map(s => s.id)), ['ctfl-course', 'java-videos', 'iq-book'], 'a link that is not http(s) is dropped');
  assert.equal(d.st.question('CP-4202').source, 'Sample source note'); assert.match(d.st.question('CP-4202').chapter, /sample course/);
  assert.deepEqual(plain(d.content.lessons.find(l => l.id === 'L-C-POINTERS').references), ['Sample course, chapter 7']);
  assert.equal(d.content.documents.length, docs + 1);
  const after = plain(d.st.exportBackup().data), kv = x => x.kv.filter(r => !['own:sources', 'plan:origin'].includes(r.id));
  Object.keys(before).filter(k => !['kv', 'activity'].includes(k)).forEach(k => assert.deepEqual(after[k], before[k], k + ' is untouched'));
  assert.deepEqual(kv(after), kv(before)); assert.equal(d.state(), 'set'); assert.equal(d.start(), '2026-12-19');
  d = await open(d.disk);
  assert.equal(d.st.ownSources().plan.length, 3, 'still there after a reload'); assert.equal(d.content.documents.length, docs + 1, 'and added once');
  assert.ok(d.st.exportBackup().data.kv.some(r => r.id === 'own:sources'), 'the learner\'s own backup keeps them');
  assert.equal((await open()).st.ownSources(), null, 'another device has none');
});

test('adding the sources file does not answer or reopen the start question', async () => {
  const asked = await open(); await asked.st.restoreBackup(plain(SOURCES_FILE), 'merge'); assert.equal(asked.state(), 'ask');
  const followed = await open(await usedBefore([['kv', { id: 'plan:day:2026-12-20', date: '2026-12-20', done: { ctfl: true } }]]));
  await followed.st.restoreBackup(plain(SOURCES_FILE), 'merge'); assert.equal(followed.state(), 'confirm');
  const fresh = await open(); await choose(fresh, '2027-01-02'); await fresh.st.restoreBackup(plain(SOURCES_FILE), 'merge');
  assert.equal(fresh.start(), '2027-01-02', 'the tapped day stays: the file holds no plan');
});

test('a sources file given to «Replace» by mistake is only added, and a full replace keeps the sources of this browser', async () => {
  const d = await open(); await choose(d, '2026-12-19'); await tick(d); await d.st.recordAttempt({ questionId: 'CT-1801', answer: 'x', context: 'training' });
  const file = JSON.parse(read('tests/fixtures/own_sources_sample.json')), before = plain(d.st.exportBackup());
  await d.st.restoreBackup(file, 'replace');
  assert.deepEqual([d.start(), !!d.kv('plan:day:2026-12-20'), d.st.list('attempts').length, d.st.ownSources().plan.length], ['2026-12-19', true, 1, 3], 'nothing was wiped');
  await d.st.restoreBackup(before, 'replace');   // a backup made before the sources were added
  assert.equal(d.start(), '2026-12-19'); assert.equal((await open(d.disk)).st.ownSources().plan.length, 3, 'the sources are still there after a reload');
  assert.equal(d.st.list('attempts').length, 1);
});

test('everybody begins in training round 1: the old default of 2 is put right, and answers and logs keep the round they carry', async () => {
  let d = await open();
  assert.equal(d.st.settings().round, 1); assert.equal(d.kv('settings'), null, 'nothing is written for a new learner');
  const a = await d.st.recordAttempt({ questionId: 'CT-1201', answer: 'C', context: 'bank' });
  assert.equal((a.attempt || a).round, 1); assert.equal((await open(d.disk)).st.settings().round, 1);
  // a start day chosen with v8.3-v8.4.1 saved the settings, and the old default with them; nothing was answered yet
  d = await open(await usedBefore([['kv', { id: 'settings', round: 2, restDays: [3] }]]));
  assert.equal(d.st.settings().round, 1); assert.deepEqual(plain(d.st.settings().restDays), [3], 'the rest of the settings stays');
  // answered in the round the app gave then: it goes on there
  d = await open(await usedBefore([['kv', { id: 'settings', round: 2 }], ['attempts', { id: 'A1', questionId: 'CT-1201', round: 2 }]])); assert.equal(d.st.settings().round, 2);
  d = await open(await usedBefore([['attempts', { id: 'A1', questionId: 'CT-1201', round: 2 }]])); assert.equal(d.st.settings().round, 2, 'also when the settings were never saved');
  d = await open(await usedBefore([['attempts', { id: 'A1', questionId: 'Q001', round: 1, historical: true }]])); assert.equal(d.st.settings().round, 2, 'a scored first round from a log is behind this learner');
  // a round the learner raised is never touched
  d = await open(await usedBefore([['kv', { id: 'settings', round: 3 }]])); assert.equal(d.st.settings().round, 3);
  // a log with a scored first round goes on in the second one
  d = await open(); await d.st.importInterviewLog(read('tests/fixtures/sample_interview_log.md'), 'sample.md');
  assert.equal(d.st.settings().round, 2); assert.equal((await open(d.disk)).st.settings().round, 2);
});
