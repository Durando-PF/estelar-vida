#!/usr/bin/env node
/* Tests saving, copies and restore, old saves, full or blocked storage, and closing the page at any moment.
   Run: node tools/test-save.js   (it uses its own pretend storage, never a real save) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), KEY = 'estelar_vida_save', COPY = KEY + '_backup_';
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const tick = async () => { for (let i = 0; i < 60; i++) await Promise.resolve(); };

// pretend localStorage. blocked: every use throws. full: nothing new fits (limit = how many characters in all)
function storage(data) {
  const m = new Map(Object.entries(data || {}));
  const s = {
    blocked: false, limit: Infinity, writes: 0, m,
    stop() { if (s.blocked) throw new Error('blocked'); },
    get length() { s.stop(); return m.size; },
    key(i) { s.stop(); return [...m.keys()][i] ?? null; },
    getItem(k) { s.stop(); return m.has(k) ? m.get(k) : null; },
    setItem(k, v) {
      s.stop(); v = String(v);
      const size = [...m].reduce((a, [x, y]) => a + (x === k ? 0 : x.length + y.length), 0) + k.length + v.length;
      if (size > s.limit) throw new Error('QuotaExceededError');
      m.set(k, v); s.writes++;
    },
    removeItem(k) { s.stop(); m.delete(k); },
    size: () => [...m].reduce((a, [x, y]) => a + x.length + y.length, 0),
    copies: () => [...m.keys()].filter(k => k.startsWith(COPY))
  };
  return s;
}
const files = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
// one page load. The screen is pretend: UI stops at each line or choice until the test answers (Enter on the journal waits a moment after it shows, so a test moves the clock on: Date.now = () => 9e15)
function page(store, search) {
  const els = {}, toasts = [];
  const element = () => new Proxy({ hidden: true, textContent: '', innerHTML: '', classList: { toggle() { }, add() { }, remove() { } }, remove() { }, after(e) { if (e && e.id) els['#' + e.id] = e; }, querySelectorAll: () => [], querySelector: () => element(), getAttribute: () => '', setAttribute() { } },
    { get: (t, k) => k in t ? t[k] : undefined, set: (t, k, v) => { t[k] = v; return true; } });
  const st = { waiting: null, log: [], shift: null, jobDone: null, map: 0 };
  const stop = what => { st.log.push(what); return new Promise(r => { st.waiting = { ...what, go: r }; }); };
  const box = {
    console, localStorage: store, location: { search: search || '' }, URLSearchParams, setInterval: () => 0, clearInterval() { }, setTimeout: () => 0, clearTimeout() { }, Image: class { }, matchMedia: () => ({ matches: false }), addEventListener() { },
    document: { querySelector: s => s === '#savewarn' ? (els[s] || null) : (els[s] = els[s] || element()), querySelectorAll: () => [], createElement: element, body: element(), addEventListener() { } }
  };
  box.window = box; box.globalThis = box; vm.createContext(box);
  const run = (code, f) => vm.runInContext(code, box, { filename: f });
  const load = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
  files.filter(f => f.startsWith('content/')).forEach(load);
  ['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
  box.stop = stop; box.st = st; box.toasts = toasts;
  run(`var U = { keys: {} };
    var UI = { frame() { U.onChunk = null; }, setWho(p) { U.who = p; }, setMood() {}, enter() {}, speak(l) { if (l.chunk && U.onChunk) U.onChunk(l.chunk); st.log.push({ speak: l.pt }); }, you() {}, pause: () => Promise.resolve(),
      talk(l) { if (l.chunk && U.onChunk) U.onChunk(l.chunk); return stop({ talk: l.pt }); }, choices(p, o) { return stop({ ask: p, opts: o }); } };
    var Shift = { start(o) { st.shift = o; } };
    var Jobs = { run(id, ctx) { st.jobCtx = ctx; return new Promise(r => { st.jobDone = r; }); } };
    var Talk = { run: () => stop({ talk: 'talk' }) };
    var City = { start() {} }, CityAudio = { start() {} }, room = () => '', placePic = () => '', mapArt = () => { st.map++; return ''; }, waitMapArt = () => {}, MAP_READY = new Set(), loadPlaces = () => {}, showToast = t => toasts.push(t), SET = {}, sfx = () => {};
    var Review = { run: async () => {}, stop: g => { st.stopped = true; }, unknown: { list: () => [] } };`);
  if (!run('typeof DEV !== "undefined"')) run('var DEV = false;');
  load('js/save.js'); load('js/day.js');
  if (files.includes('js/review.js')) ['js/check.js', 'js/reviewpick.js'].forEach(load);
  const ev = x => run(x);
  const p = {
    st, els, toasts, ev, Save: ev('Save'), C: ev('C'),
    raw: () => store.m.get(KEY), saved: () => JSON.parse(store.m.get(KEY)),
    start: async g => { box.startG = g || p.Save.load(); ev('Day.resume(startG, () => { st.quit = true; })'); await tick(); },
    // tap on; i = the choice
    tap: async i => { const w = st.waiting; st.waiting = null; w.go(i || 0); await tick(); },
    at: t => !!st.waiting && JSON.stringify(st.waiting).includes(t)
  };
  return p;
}
const bare = () => page(storage());
const game = (over, today) => { const g = bare().Save.fresh(); g.intro = true; Object.assign(g, over); Object.assign(g.today, today); return g; };
const put = g => storage({ [KEY]: JSON.stringify(g) });

(async () => {
  /* ---------- saving and copies ---------- */
  {
    const s = storage(), p = page(s);
    ok(p.Save.load() === null && p.Save.status() === 'none', 'no save yet');
    ok(p.Save.save(game({ day: 3 })) === true && p.Save.load().day === 3 && s.copies().length === 0, 'saves and loads, without a copy');
    ok(p.Save.clear() && !s.m.has(KEY) && p.Save.copies()[0].g.day === 3, 'a new game keeps a dated copy');
    p.Save.save(game({ day: 1 })); p.Save.clear(); p.Save.save(game({ day: 1, money: 5 })); p.Save.clear();
    ok(p.Save.copies().some(c => c.g.day === 3), 'a second and third new game keep the first save');
    for (let i = 0; i < 30; i++) { p.Save.save(game({ day: 1, money: 100 + i })); p.Save.clear(); }
    ok(s.copies().length === 9 && p.Save.copies().some(c => c.g.day === 3), 'old copies go, but never the one that got furthest');
  }
  {
    const old = JSON.stringify(game({ day: 9 })), s = put(game({ day: 2 })); s.m.set(KEY + '_old', old);
    const p = page(s); p.Save.load(); p.Save.clear();
    ok(s.m.get(KEY + '_old') === old, 'the copy from older versions stays');
    ok(p.Save.copies().length === 2 && p.Save.copies()[1].time === 0, 'and is in the list');
    p.Save.save(game({ day: 1, money: 7 })); const now = s.m.get(KEY);
    ok(p.Save.restore(KEY + '_old') && s.m.get(KEY) === old, 'restore brings it back');
    ok([...s.m.values()].filter(v => v === now).length === 1 && s.m.has(KEY + '_old'), 'the game before the restore is kept, and so is the copy');
    p.Save.save(game({ day: 1 })); ok(s.m.get(KEY) === old, 'nothing writes over it before the page reloads');
    const q = page(s); ok(q.Save.load().day === 9 && q.Save.save(q.Save.load()), 'after the reload it plays and saves');
  }
  {
    const s = put(game({ day: 4 })), copy = JSON.stringify(game({ day: 2 })); s.m.set(COPY + 100, copy); const p = page(s); p.Save.load();
    const was = s.m.get(KEY); s.limit = s.size() + 10;
    ok(!p.Save.restore(COPY + 100) && s.m.get(KEY) === was && s.m.get(COPY + 100) === copy, 'no room to copy: no restore, nothing changed');
    ok(!p.Save.clear() && s.m.get(KEY) === was, 'no room to copy: no new game, nothing changed');
    ok(!p.Save.restore(COPY + 999), 'a missing copy is not restored');
    s.m.set(COPY + 200, '{bad'); ok(!p.Save.restore(COPY + 200) && s.m.get(KEY) === was, 'a damaged copy is not restored');
    s.limit = Infinity; p.Save.save(p.Save.load()); ok(p.Save.restore(COPY + 100), 'with room again it works');
  }

  /* ---------- saves that can't be opened ---------- */
  for (const [raw, kind] of [['{broken', 'unreadable'], ['null', 'unreadable'], ['[]', 'unreadable'], ['{"v":3}', 'unreadable'], ['{"v":0}', 'unreadable'], ['{"day":3}', 'unreadable'], ['{"v":99,"day":5}', 'newer']]) {
    let s = storage({ [KEY]: raw }), p = page(s);
    for (let i = 0; i < 5; i++) ok(p.Save.load() === null, `${raw} does not open`);
    ok(p.Save.status() === kind && s.copies().length === 1, `${raw}: ${kind}, copied once in five title visits`);
    ok(p.Save.save(game({})) && [...s.m.values()].includes(raw), `${raw}: still kept after a new game saves`);
    s = storage({ [KEY]: raw }); s.limit = s.size() + 5; p = page(s);
    p.Save.load(); ok(!p.Save.save(game({})) && !p.Save.clear() && s.m.get(KEY) === raw, `${raw}: no room for a copy, so never overwritten`);
    s.limit = Infinity; ok(p.Save.save(game({})) && [...s.m.values()].includes(raw), `${raw}: copied as soon as there is room`);
  }
  { // copies the old title screen made again and again
    const s = storage({ [KEY]: '{x' }); for (let i = 1; i < 6; i++) s.m.set(COPY + i, '{x');
    const p = page(s); p.Save.load(); p.Save.save(game({ day: 2 })); p.Save.clear();
    ok([...s.m.values()].filter(v => v === '{x').length === 1, 'the same copy five times becomes one');
  }

  /* ---------- old saves ---------- */
  const v1 = { v: 1, day: 4, phase: 'shift', money: 77, owed: 10, lateCount: 1, cards: { numeros: { state: 'permanent', uses: 9, day: 1 }, gone: {} }, today: { x: 1 }, journal: [{ day: 1, rent: 'paid' }, { day: 2, rent: 'late' }, { day: 3, rent: 'paid' }] };
  const v2 = { v: 2, day: 6, phase: 'map', slot: 1, at: 'praca', money: 55, owed: 0, lateCount: 0, cards: {}, hearts: { ivone: 2 }, done: {}, talked: {}, jobs: {}, jobsToday: {}, today: bare().Save.blankDay(55), journal: [{ day: 1, rent: 'paid' }] };
  for (const [g, rent] of [[v1, 2], [v2, 1]]) {
    let s = put(g), p = page(s), m = p.Save.load();
    ok(m && m.v === 3 && m.day === g.day && m.money === g.money && m.stats.rentPaid === rent, `v${g.v} loads`);
    ok(!m.cards.gone && p.saved().v === 3 && s.copies().length === 1 && s.m.get(s.copies()[0]) === JSON.stringify(g), `v${g.v} is copied, then upgraded`);
    await p.start(m); ok(p.st.waiting || p.st.map, `v${g.v} plays`);
    s = put(g); s.limit = s.size() + 5; p = page(s); m = p.Save.load();
    ok(m && m.day === g.day && JSON.parse(s.m.get(KEY)).v === g.v && !p.Save.save(m), `v${g.v}, no room for the copy: plays, and the old save stays`);
  }
  { const g = game({ day: 2 }); delete g.jobsToday; delete g.today.did; const m = page(put(g)).Save.load(); ok(m && m.jobsToday && m.today.did, 'a save without a newer small part is filled in'); }

  /* ---------- full or blocked storage ---------- */
  {
    const s = put(game({ day: 2, phase: 'map' })), p = page(s); await p.start();
    const was = s.m.get(KEY); s.limit = s.size() - 5;
    await p.start(p.Save.load()); ok(true, 'full storage does not crash the map');
    const g = p.Save.load(); g.money = 12345678901; ok(!p.Save.save(g) && p.Save.failed() && s.m.get(KEY) === was, 'full: says it failed, the last save stays');
  }
  {
    const s = put(game({ day: 2, phase: 'journal' }, { rent: 'paid' })), p = page(s); const g = p.Save.load();
    s.blocked = true; await p.start(g);
    ok(!!p.els['#savewarn'], 'a failed save shows the warning bar');
    p.ev('Date.now = () => 9e15; U.keys.Enter()'); await tick(); await p.tap();
    ok(p.at('Not saved') && !p.at('Saved. Sleep'), 'it does not say "Saved" when it was not');
  }
  {
    const s = put(game({ day: 5 })); s.blocked = true; const p = page(s);
    ok(p.Save.load() === null && p.Save.status() === 'blocked' && !p.Save.save(game({})), 'blocked: nothing is loaded or saved, and it says so');
    s.blocked = false; ok(p.Save.save(game({})) && p.Save.copies().some(c => c.g.day === 5), 'unblocked: the save that was never read is copied before it is overwritten');
  }
  { // development mode never writes
    const s = put(v1), p = page(s); p.Save.readOnly(); const w = s.writes; const m = p.Save.load();
    ok(m && m.day === 4 && p.Save.save(m) && p.Save.clear() && !p.Save.restore(KEY) && s.writes === w && s.m.get(KEY) === JSON.stringify(v1), 'read only: nothing is written');
  }

  /* ---------- settings (js/main.js, the top part) ---------- */
  for (const raw of ['{bad', 'null', '5', null, 'blocked']) {
    const s = storage(raw && raw !== 'blocked' ? { estelar_vida_settings: raw } : {}); s.blocked = raw === 'blocked';
    const src = fs.readFileSync(path.join(ROOT, 'js/main.js'), 'utf8'), top = src.slice(src.indexOf('const SET_KEY'), src.indexOf('// load the main character'));
    const box = { localStorage: s, SFX: {}, TTS: {}, location: { search: '' }, URLSearchParams, Save: { readOnly() { } }, document: { body: { classList: { toggle() { } } } } };
    vm.createContext(box);
    try { const r = vm.runInContext(top + '; [SET.sound, applySettings()]', box); ok(r[0] === true && r[1] === (raw !== 'blocked'), `settings ${raw}: normal settings`); } catch (e) { ok(false, `settings ${raw}: ${e.message}`); }
  }

  /* ---------- closing the page in each phase, then coming back ---------- */
  for (const phase of ['wake', 'map', 'place', 'story', 'night', 'journal']) {
    const g = game({ phase, at: 'padaria', day: 2, money: 200 }), p = page(put(g)); let e = null;
    try { await p.start(); } catch (x) { e = x; }
    ok(!e && (p.st.waiting || p.st.map || phase === 'journal'), `resume in ${phase}`);
    const a = p.saved(); ok(a.money === 200 && a.owed === 0 && a.energy === 100 && a.day === 2, `resume in ${phase} costs nothing`);
    if (phase === 'wake') await p.tap();
  }

  // rent: close at every point of the night, come back, finish
  for (const [pick, name] of [[0, 'pays'], [1, 'asks to pay tomorrow'], [2, 'is rude']]) {
    let want = null;
    for (let closeAt = 0; closeAt < 12; closeAt++) {
      const money = pick ? 60.5 : 200, ivone = { ivone: 2 };
      const g = game({ phase: 'night', slot: 3, day: 2, money, owed: 0, hearts: ivone, done: { 'ivone-oi': true, 'ze-troco': true }, stats: { shifts: 1, rentPaid: 0, jobs: 0 }, ch: 0 });
      const s = put(g); let p = page(s); await p.start();
      let steps = 0, seen = '';
      const play = async () => { while (p.st.waiting) { if (steps++ === closeAt) return true; seen += JSON.stringify(p.st.waiting); await p.tap(p.st.waiting.opts ? pick : 0); } return false; };
      const closed = await play();
      if (closed) { p = page(s); await p.start(); steps = 99; await play(); }
      const r = p.saved(), got = { money: r.money, owed: r.owed, late: r.lateCount, paid: r.stats.rentPaid, ch: r.ch, ivone: r.hearts.ivone, rent: r.today.rent, phase: r.phase, opening: !!r.opening };
      want = want || got;
      eq(got, want, `night, the player ${name}, closed at step ${closeAt}`);
      if (pick === 0 && got.ch === 1) ok((seen + JSON.stringify(p.st.log)).includes('Uma carta da Alf'), `the next chapter's first lines are shown (closed at step ${closeAt})`);
      if (closeAt === 0) {
        if (pick === 0) eq([got.money, got.owed, got.paid, got.ch, got.rent], [90, 0, 1, 1, 'paid'], 'pays once');
        else eq([got.money, got.owed, got.late, got.rent], [0.5, 55, 1, 'late'], 'debt is added once');
      }
      if (!closed) break;
    }
  }
  { // two reloads in the night after paying
    const s = put(game({ phase: 'night', slot: 3, money: 150 })); let p = page(s); await p.start(); await p.tap(); await p.tap(0);
    eq(p.saved().money, 40, 'paid');
    for (let i = 0; i < 3; i++) { p = page(s); await p.start(); }
    eq([p.saved().money, p.saved().phase], [40, 'journal'], 'three reloads later: paid once, at the journal');
  }
  { // a new day asks again
    const s = put(game({ phase: 'journal', slot: 3, day: 2, money: 40 }, { rent: 'paid' })), p = page(s); await p.start(); p.ev('Date.now = () => 9e15; U.keys.Enter()'); await tick();
    eq([p.saved().day, p.saved().today.rent, p.saved().phase], [3, null, 'wake'], 'sleep starts a day with the rent not settled');
  }
  // a chapter that ends in the day: closing in the next one's first lines
  {
    const g = game({ phase: 'map', slot: 1, ch: 1, flags: { alfandega: true, comprovante: true, cpf: true } }), s = put(g); let p = page(s); await p.start();
    while (p.st.waiting && p.saved().ch === 1) await p.tap();
    ok(p.at('sarau do Ibirapuera'), 'the next chapter begins');
    p = page(s); await p.start();
    ok(p.saved().ch === 2 && p.at('sarau do Ibirapuera'), 'closed there: its first lines again');
    await p.tap(); ok(p.at('New:'), 'then its goals'); await p.tap();
    ok(p.st.map === 1 && p.saved().phase === 'map' && !p.saved().opening, 'then the map, once');
    p = page(s); await p.start(); ok(p.st.map === 1 && !p.st.waiting, 'and not again');
  }

  /* ---------- shifts and side jobs ---------- */
  const tapOpt = async (p, text) => p.tap(p.st.waiting.opts.findIndex(o => o.label.includes(text)));
  const result = { earned: 50.25, cardUses: { numeros: 2 }, words: { items: ['agua'], chunks: ['Tem troco?'], amounts: ['dois reais'] } };
  for (const slot of [0, 1]) {
    const g = game({ phase: 'place', at: 'padaria', slot, money: 10, energy: 60, cards: { numeros: { state: 'provisional', uses: 0, day: 1 } } }), s = put(g); let p = page(s); await p.start();
    const before = p.raw(); await tapOpt(p, 'Work a shift');
    ok(p.st.shift && p.raw() === before, 'starting a shift saves nothing');
    for (let i = 0; i < 4; i++) { p = page(s); await p.start(); await tapOpt(p, 'Work a shift'); }
    ok(p.raw() === before, 'closing a shift four times: no cost, no credit, same slot');
    p.st.shift.finished(result);
    const a = p.saved(); eq([a.energy, a.money, a.slot, a.stats.shifts, a.cards.numeros.uses, a.today.did, a.today.chunks], [20, 60.25, slot + 1, 1, 2, ['padaria'], ['Tem troco?']], 'the end saves energy, pay, learning and the slot together');
    p = page(s); await p.start(); const b = p.saved();
    eq([b.money, b.energy, b.slot, b.stats.shifts, b.xp], [60.25, 20, slot + 1, 1, a.xp], 'closing on the summary keeps it, once');
    ok(p.st.map === 1, 'and comes back on the map');
  }
  { const s = put(game({ phase: 'place', at: 'padaria', slot: 1, energy: 100 })), p = page(s); await p.start(); await tapOpt(p, 'Work a shift'); p.st.shift.finished(result); const m = p.saved().money; p.st.shift.done(result); await tick(); eq([p.saved().money, p.saved().slot], [m, 2], 'the summary button does not pay twice'); }
  for (const slot of [0, 2]) {
    const g = game({ phase: 'place', at: 'casa', slot, money: 10, energy: 50, jobs: { mercado: true }, hearts: { ivone: 1 } }), s = put(g); let p = page(s); await p.start();
    const before = p.raw(); await tapOpt(p, 'Errand');
    p.st.jobCtx.word('chunks', 'Me traz…'); p.st.jobCtx.word('items', 'agua');
    ok(p.raw() === before, 'starting a side job saves nothing');
    p = page(s); await p.start(); ok(p.raw() === before && p.st.waiting.opts.some(o => o.label.includes('Errand')), 'closed in the middle: it can be done again');
    await tapOpt(p, 'Errand'); p.st.jobCtx.word('chunks', 'Me traz…'); p.st.jobDone({ earned: 15, ok: true }); await tick();
    const a = p.saved(); eq([a.energy, a.money, a.slot, a.stats.jobs, a.hearts.ivone, a.jobsToday.mercado, a.today.chunks[0]], [30, 25, slot + 1, 1, 2, true, 'Me traz…'], 'the end saves it all together');
    p = page(s); await p.start(); eq([p.saved().money, p.saved().slot], [25, slot === 2 ? 3 : 1], 'and once'); ok(slot < 2 || p.saved().phase === 'night', 'after the evening comes the night');
  }

  /* ---------- Dona Ivone can always be won back ---------- */
  {
    const talks = p => p.ev("C.people.TALKS.ivone"), done = { 'ivone-oi': true };
    const s = put(game({ phase: 'night', slot: 3, money: 5, done, hearts: { ivone: 0 } })); const p = page(s); await p.start(); await p.tap(); await p.tap(1);
    eq(p.saved().hearts.ivone, 1, 'a polite "can I pay tomorrow?" brings her back');
    const q = page(put(game({ phase: 'night', slot: 3, money: 500, done, hearts: { ivone: 0 } }))); await q.start(); await q.tap(); await q.tap(0);
    eq(q.saved().hearts.ivone, 1, 'so does paying politely');
    const r = page(put(game({ phase: 'night', slot: 3, money: 500, done, hearts: { ivone: 3 } }))); await r.start(); await r.tap(); await r.tap(0);
    eq(r.saved().hearts.ivone, 3, 'it is no way to earn more');
    const t = page(put(game({ phase: 'night', slot: 3, money: 500 }))); await t.start(); await t.tap(); await t.tap(0);
    ok(!t.saved().hearts.ivone, 'not before you have met her');
    ok(talks(t).find(x => x.id === 'ivone-favor').need.hearts === 1, 'her errand still needs one heart');
  }

  { // the review breaks: the journal comes anyway, and you can sleep
    const p = page(put(game({ phase: 'journal', slot: 3, day: 2 }, { rent: 'paid' }))); p.ev('Review.run = async () => { throw new Error("a test: this error is meant to be here"); }; console = { error() {} };');
    await p.start(); ok(p.st.stopped && p.els['#screen'].innerHTML.includes('journal'), 'a broken review ends and the journal shows');
    p.ev('Date.now = () => 9e15; U.keys.Enter()'); await tick(); eq(p.saved().day, 3, 'and you can sleep');
  }

  console.log(bad ? `\n${bad} of ${n} failed` : `\nSaves OK: ${n} checks`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
