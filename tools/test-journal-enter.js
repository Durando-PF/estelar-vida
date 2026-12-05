#!/usr/bin/env node
/* Tests the keys from the night recap to the journal and sleep (VID-018): the Enter that closes the recap,
   pressed twice quickly, must not skip the journal; Enter on the journal still sleeps, once only.
   Run: node tools/test-journal-enter.js   (pretend storage and screen, never a real save) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), KEY = 'estelar_vida_save';
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const tick = async () => { for (let i = 0; i < 60; i++) await Promise.resolve(); };

const files = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
// one page load with a pretend screen and clock; the recap is a stand-in that closes on Enter, like js/review.js
function page(g) {
  const m = new Map([[KEY, JSON.stringify(g)]]);
  const store = { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  const els = {};
  const element = () => new Proxy({ hidden: true, textContent: '', innerHTML: '', classList: { toggle() { }, add() { }, remove() { } }, remove() { }, after() { }, querySelectorAll: () => [], querySelector: () => element(), getAttribute: () => '', setAttribute() { } },
    { get: (t, k) => k in t ? t[k] : undefined, set: (t, k, v) => { t[k] = v; return true; } });
  const st = { waiting: null, recaps: 0 };
  const stop = what => new Promise(r => { st.waiting = { ...what, go: r }; });
  const box = {
    console, localStorage: store, location: { search: '' }, URLSearchParams, setInterval: () => 0, clearInterval() { }, setTimeout: () => 0, clearTimeout() { }, Image: class { }, matchMedia: () => ({ matches: false }), addEventListener() { },
    document: { querySelector: s => s === '#savewarn' ? (els[s] || null) : (els[s] = els[s] || element()), querySelectorAll: () => [], createElement: element, body: element(), addEventListener() { } }
  };
  box.window = box; box.globalThis = box; vm.createContext(box);
  const run = (code, f) => vm.runInContext(code, box, { filename: f });
  const load = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
  files.filter(f => f.startsWith('content/')).forEach(load);
  ['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
  box.stop = stop; box.st = st;
  run(`var now = 1000000; Date.now = () => now;
    var U = { keys: {} };
    var UI = { frame() {}, setWho() {}, setMood() {}, enter() {}, speak() {}, you() {}, pause: () => Promise.resolve(),
      talk(l) { return stop({ talk: l.pt }); }, choices(p, o) { return stop({ ask: p, opts: o }); } };
    var Shift = { start() {} }, Jobs = { run: () => new Promise(() => {}) }, Talk = { run: () => stop({ talk: 'talk' }) };
    var City = { start() {} }, CityAudio = { start() {} }, room = () => '', placePic = () => '', mapArt = () => '', waitMapArt = () => {}, MAP_READY = new Set(), loadPlaces = () => {}, showToast = () => {}, SET = {}, sfx = () => {};
    var Review = { run: () => new Promise(res => { st.recaps++; U.keys = { Enter: () => { U.keys = {}; res(); } }; }), stop() {}, unknown: { list: () => [] } };`);
  if (!run('typeof DEV !== "undefined"')) run('var DEV = false;');
  load('js/save.js'); load('js/day.js');
  const ev = x => run(x);
  return {
    st, els, ev, saved: () => JSON.parse(m.get(KEY)),
    start: async () => { box.startG = ev('Save').load(); ev('Day.resume(startG, () => { st.quit = true; })'); await tick(); },
    enter: async () => { ev('U.keys.Enter && U.keys.Enter()'); await tick(); },
    later: async ms => { ev(`now += ${ms}`); await tick(); },
    journal: () => els['#screen'].innerHTML.includes('class="journal"')
  };
}
const game = () => {
  const p = page({}), Save = p.ev('Save'), g = Save.fresh();
  return Object.assign(g, { intro: true, phase: 'journal', slot: 3, day: 2, money: 40, today: Object.assign(Save.blankDay(40), { rent: 'paid' }) });
};

(async () => {
  { // Enter closes the recap; a quick second Enter lands on the journal and must not sleep
    const p = page(game()); await p.start();
    eq(p.st.recaps, 1, 'the recap shows first');
    await p.enter();
    ok(p.journal(), 'Enter closes the recap and the journal shows');
    await p.enter();
    eq([p.saved().day, p.saved().phase], [2, 'journal'], 'a quick second Enter does not skip the journal');
    ok(p.journal() && !p.st.waiting, 'still on the journal, nothing asked');
    await p.later(700); await p.enter();
    eq([p.saved().day, p.saved().phase], [3, 'wake'], 'a later Enter on the journal sleeps');
    ok(p.st.waiting && p.st.waiting.talk, 'the sleep line shows');
  }
  { // Enter and the Sleep button together: one night only
    const p = page(game()); await p.start(); await p.enter(); await p.later(700);
    p.ev('U.keys.Enter()'); p.ev("document.querySelector('#sleep').onclick()"); await tick();
    eq(p.saved().day, 3, 'Enter and a tap on Dormir sleep once: day 3, not 4');
  }
  { // a reload on the journal (recap already done): Enter still needs a moment, then sleeps
    const p = page(game()); p.ev('Review.run = async () => {}'); await p.start();
    ok(p.journal(), 'a reload goes straight to the journal');
    await p.later(700); await p.enter();
    eq([p.saved().day, p.saved().phase], [3, 'wake'], 'Enter on the journal sleeps');
  }

  console.log(bad ? `\n${bad} of ${n} failed` : `\nJournal Enter OK: ${n} checks`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
