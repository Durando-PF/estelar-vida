#!/usr/bin/env node
/* NAV-REWARD-02: the Nave keepsake card on the Padaria end-of-shift summary.
   The first finished shift (stats.shifts becomes 1) shows "Unlocked on your ship: Bread basket" above "Back to the map";
   shift 2 and later do not; a shift closed before the last customer shows nothing and saves nothing; a Shift.start without
   the option (the standalone shift) shows nothing. The card is a picture and two lines, no button, and Vida never reads or
   writes the ship's save. Runs the real js/shift.js and js/day.js on a pretend screen (from tools/test-shift.js).
   Run: node tools/test-keepsake.js   (its own pretend storage, never a real save) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), KEY = 'estelar_vida_save';
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const settle = async () => { for (let i = 0; i < 4000; i++) await new Promise(r => setImmediate(r)); };

function storage(data) {
  const m = new Map(Object.entries(data || {}));
  return { m, get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, setItem(k, v) { m.set(k, String(v)); }, removeItem(k) { m.delete(k); } };
}
const files = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);

/* One page load with the real Shift (and Day when `day` is set). The player's answers come from `play`:
   play.amount(right, kind) → cents said; play.pick(prompt, opts) → index; play.random → Math.random. */
function page(store, play) {
  const els = {};
  const element = () => new Proxy({ hidden: true, textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { toggle() { }, add() { }, remove() { }, contains: () => false }, remove() { }, appendChild() { }, insertAdjacentHTML() { }, after(e) { if (e && e.id) els['#' + e.id] = e; }, querySelectorAll: () => [], querySelector: () => element(), getAttribute: () => '', setAttribute() { }, getBoundingClientRect: () => ({ left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 }) },
    { get: (t, k) => k in t ? t[k] : undefined, set: (t, k, v) => { t[k] = v; return true; } });
  const st = { waiting: null, panels: [], strips: [], spoken: [], shift: null, map: 0, inShift: false };
  const stop = what => new Promise(r => { st.waiting = { ...what, go: r }; });
  const math = Object.create(Math); math.random = play.random || Math.random;
  const box = {
    console, localStorage: store, location: { search: '' }, URLSearchParams, Math: math, performance: { now: () => 0 },
    requestAnimationFrame: () => 0, cancelAnimationFrame() { }, setInterval: () => 0, clearInterval() { },
    setTimeout: f => { if (st.inShift) setImmediate(f); return 0; }, clearTimeout() { }, Image: class { }, matchMedia: () => ({ matches: false }), addEventListener() { },
    document: { querySelector: s => s === '#savewarn' ? (els[s] || null) : (els[s] = els[s] || element()), querySelectorAll: () => [], createElement: element, body: element(), addEventListener() { } }
  };
  box.window = box; box.globalThis = box; vm.createContext(box);
  const run = (code, f) => vm.runInContext(code, box, { filename: f });
  const load = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
  files.filter(f => f.startsWith('content/')).forEach(load);
  ['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
  box.st = st; box.stop = stop; box.play = play;
  run(`var U = { keys: {} };
    var UI = { frame() { U.onChunk = null; }, setWho() {}, setMood() {}, enter() {}, you() {}, pause: () => Promise.resolve(), readMs: () => 0,
      speak(l) { st.spoken.push(l.pt); }, talk: l => stop({ talk: l.pt }),
      setPanel(html) { st.panels.push(html); return document.querySelector('#panel'); },
      choices(p, o) { return st.inShift ? Promise.resolve(play.pick ? play.pick(p, o) : 0) : stop({ ask: p, opts: o }); },
      amountPanel(p, right) { if (play.hang) return new Promise(() => {}); return Promise.resolve({ cents: play.amount ? play.amount(right, p) : right, helped: false }); } };
    var City = { start() {} }, CityAudio = { start() {} }, room = () => '', placePic = () => '', portrait = () => '', mapArt = () => { st.map++; return ''; }, waitMapArt = () => {}, MAP_READY = new Set(), loadPlaces = () => {},
      showToast = () => {}, SET = { slot: 'manha' }, sfx = () => {}, say = () => {};
    var Jobs = { run: () => new Promise(() => {}) }, Talk = { run: () => stop({ talk: 'talk' }) }, Review = { run: async () => {}, unknown: { list: () => [] } };`);
  if (!run('typeof DEV !== "undefined"')) run('var DEV = false;');
  load('js/shift.js');
  // order customers need real taps on the shelf, so the pretend player gets price and cash customers (pay does not depend on type)
  run(`const realStart = Shift.start; Shift.start = o => { st.shift = o; st.inShift = true; realStart(Object.assign({}, o, { types: o.types.filter(t => t !== 2) })); };`);
  // the strip shows the till: record what it shows each time
  const strip = els['#strip'] = element();
  let last = '';
  Object.defineProperty(strip, 'innerHTML', { get: () => last, set: v => { last = v; st.strips.push(v); } });
  load('js/save.js'); load('js/day.js');
  const ev = x => run(x);
  return {
    st, els, ev, C: ev('C'), N: ev('VIDA.num'), Save: ev('Save'), Shift: ev('Shift'),
    saved: () => JSON.parse(store.m.get(KEY)), raw: () => store.m.get(KEY),
    start: async g => { box.startG = g; ev('Day.resume(startG, () => {})'); await settle(); },
    tapOpt: async text => { const w = st.waiting, i = w.opts.findIndex(o => o.label.includes(text)); st.waiting = null; w.go(i); await settle(); },
    finishShift: async () => { st.inShift = false; els['#sum-next'].onclick(); await settle(); }
  };
}
const game = (p, over) => { const g = p.Save.fresh(); g.intro = true; Object.assign(g, over); return g; };
const play = { amount: r => r };
const CARD = /class="keepsake"/;
const card = html => { const m = /<div class="keepsake">([\s\S]*?)<\/div><\/div>/.exec(html); return m ? m[0] : ''; };
// a day in the Padaria with `shifts` shifts already finished, then one more shift worked to its summary
async function workShift(shifts, opts = {}) {
  const s = storage(), p0 = page(s, play);
  const g = game(p0, { phase: 'place', at: 'padaria', slot: 0, money: 10, energy: 100, flags: {}, cards: { numeros: { state: 'permanent', uses: 9, day: 1 } } });
  g.stats = Object.assign({}, g.stats, { shifts });
  s.setItem(KEY, JSON.stringify(g));
  const p = page(s, opts.hang ? { hang: true } : play); await p.start(p.Save.load());
  const before = p.raw();
  await p.tapOpt('Work a shift');
  return { s, p, before, html: (p.els['#screen'] || {}).innerHTML || '' };
}

(async () => {
  // shift 1: the card, above Back to the map
  {
    const { s, p, html } = await workShift(0);
    eq(p.saved().stats.shifts, 1, 'first shift: counted');
    ok(CARD.test(html), 'first shift: the summary shows the keepsake card');
    const c = card(html);
    ok(c.includes('Unlocked on your ship: Bread basket') && c.includes('Ship decoration · Earned in Vida · No combat effect'), `first shift: card text: ${c.replace(/<svg[\s\S]*<\/svg>/, '<svg/>')}`);
    ok(/<svg viewBox="0 0 100 100" aria-hidden="true">/.test(c) && (c.match(/data-loaf/g) || []).length === 2, 'first shift: the bread basket picture, hidden from screen readers');
    ok(!/<button|<a[ >]|onclick/.test(c), 'first shift: the card has no button or link');
    ok(html.indexOf('class="keepsake"') < html.indexOf('id="sum-next"') && html.indexOf('class="pay"') < html.indexOf('class="keepsake"'), 'first shift: the card sits after the pay, before Back to the map');
    ok(/id="sum-next">Back to the map</.test(html), 'first shift: the button is unchanged');
    ok([...s.m.keys()].every(k => !/ship/i.test(k)), `Vida never writes the ship's save: ${[...s.m.keys()]}`);
  }
  // shift 2 and a later one: no card
  for (const k of [1, 5]) {
    const { p, html } = await workShift(k);
    eq(p.saved().stats.shifts, k + 1, `shift ${k + 1}: counted`);
    ok(/Shift pay/.test(html) && !CARD.test(html), `shift ${k + 1}: no keepsake card`);
  }
  // a shift closed before the last customer: no summary, no card, nothing saved
  {
    const { p, before, html } = await workShift(0, { hang: true });
    ok(!/Shift pay/.test(html) && !CARD.test(html) && p.raw() === before, 'unfinished first shift: no summary, no card, nothing saved');
  }
  // Shift.start without the option (the standalone "just play one shift"): no card; true shows it
  for (const [opt, want] of [[undefined, false], [true, true], [() => false, false]]) {
    const p = page(storage(), play); p.st.inShift = true;
    p.Shift.start({ slot: 'manha', types: [3], cards: { numeros: true }, unlockedKeepsake: opt, done: () => { } });
    await settle();
    eq(CARD.test(p.els['#screen'].innerHTML), want, `Shift.start unlockedKeepsake ${String(opt)}`);
  }
  // no code reads the ship's save
  const code = ['js/day.js', 'js/shift.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
  ok(!/estelar_ship|EstelarShip/.test(code), 'Vida code never names the ship save');

  console.log(bad ? `
${bad} of ${n} checks failed` : `All ${n} keepsake checks pass.`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
