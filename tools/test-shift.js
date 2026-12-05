#!/usr/bin/env node
/* Tests the padaria shift: the till works out the change (VID-006) and every finished shift pays one fixed wage (VID-007).
   Runs the real js/shift.js (and js/day.js for the pay) on a pretend screen that answers for the player.
   Run: node tools/test-shift.js   (its own pretend storage, never a real save) */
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
      showToast = () => {}, SET = { playerG: 'm', slot: 'manha' }, sfx = () => {}, say = () => {};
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
// every cash customer in a shift: [total, paid, receipt] read off the till and the panel
function cash(st) {
  const out = [], digits = s => { const m = /R\$ (\d+),(\d\d)/.exec(s); return m ? +m[1] * 100 + +m[2] : null; };
  st.strips.forEach(h => {
    const paid = /class="paid-note">([^<]+)</.exec(h);
    if (paid) out.push({ total: digits(/class="till-screen">([^<]+)</.exec(h)[1]), paid: digits(paid[1].includes(',') ? paid[1] : paid[1] + ',00') });
  });
  const receipts = st.panels.filter(h => h.includes('receipt'));
  receipts.forEach((h, i) => { if (out[i]) out[i].receipt = /till-screen">([^<]+)</.exec(h)[1]; });
  return { out, receipts: receipts.length };
}
const noDrawer = st => !st.panels.some(h => /drawer|Give the change|Count out/i.test(h));

(async () => {
  /* ---------- the till's change (VID-006) ---------- */
  {
    const p = page(storage(), {}), S = p.Shift, N = p.N;
    eq(S.receiptText(N.toCents(20) - N.toCents(10.5)), 'Troco · Change: R$ 9,50', 'R$ 20,00 against R$ 10,50: R$ 9,50 change');
    eq(S.receiptText(0), 'Sem troco · No change.', 'exact payment: no change');
    ok(!('tip' in p.C.shift) && !('coins' in p.C.shift), 'no tip or drawer coins in the shift content');
    ok(typeof S.changePanel === 'undefined', 'no change-counting panel');
  }
  {
    const p = page(storage(), { random: () => 0 });
    eq(p.Shift.payWith(1050), 1050, 'exactPay: sometimes they pay the exact amount');
    const q = page(storage(), { random: () => 0.99 });
    eq(q.Shift.payWith(1050), 2000, 'otherwise the smallest note that covers it (R$ 10,50 → R$ 20)');
  }
  // whole shifts, cash customers only: right answers, wrong answers, exact and note payments
  for (const [name, play] of [
    ['right totals', { amount: r => r }],
    ['wrong totals', { amount: r => r + 100 }],
    ['wrong totals, exact payment', { amount: r => r + 5, random: () => 0 }],
    ['right totals, paid with a note', { amount: r => r, random: () => 0.5 }]
  ]) {
    const p = page(storage(), play); let res = null, done = null;
    p.st.inShift = true;
    p.Shift.start({ slot: 'manha', types: [3], cards: { numeros: true }, wage: 55, finished: r => { res = r; }, done: r => { done = r; } });
    await settle();
    const { out, receipts } = cash(p.st);
    eq([out.length, receipts], [6, 6], `${name}: every cash customer gets a receipt`);
    ok(out.every(c => c.receipt === (c.paid > c.total ? `Troco · Change: ${p.N.digits(c.paid - c.total)}` : 'Sem troco · No change.')), `${name}: the receipt is paid − total: ${JSON.stringify(out)}`);
    ok(noDrawer(p.st), `${name}: the drawer never opens`);
    ok(res && res.earned === 55 && res.wage === 55 && !('tips' in res), `${name}: shift pay is exactly the wage: ${JSON.stringify(res && res.earned)}`);
    const wrongs = p.st.spoken.filter(t => /Na máquina tá/.test(t)).length;
    ok(play.amount(1000) === 1000 ? wrongs === 0 : wrongs === 6, `${name}: the total gets its Portuguese correction only when wrong`);
    ok(res.log.every(r => r.right === (play.amount(1000) === 1000 ? 1 : 0)), `${name}: only the total answer is graded`);
    ok(p.st.panels.filter(h => h.includes('receipt')).length === 6 && !p.st.spoken.some(t => /gorjeta/i.test(t)), `${name}: no tip lines`);
    const sum = p.els['#screen'].innerHTML;
    ok(/Shift pay/.test(sum) && sum.includes('R$ 55,00') && !/Tip/.test(sum), `${name}: the summary shows "Shift pay R$ 55,00" and no tips`);
    ok(done === null, `${name}: done waits for the summary button`);
    p.els['#sum-next'].onclick(); ok(done && done.earned === 55, `${name}: the summary button hands on the same result`);
    if (play.random && play.random() === 0) ok(out.every(c => c.paid === c.total), `${name}: exact payment shows no change`);
  }
  // the standalone "Just play one shift": all types, no drawer, the content wage
  {
    const p = page(storage(), { amount: r => r }); let res = null;
    p.st.inShift = true;
    p.Shift.start({ slot: 'tarde', types: [1, 3], cards: { numeros: true }, done: () => { } , finished: r => { res = r; } });
    await settle();
    ok(noDrawer(p.st) && res && res.earned === p.C.shift.wage, 'standalone shift: no drawer, the content wage');
  }

  /* ---------- the fixed wage in the day (VID-007) ---------- */
  for (const [cpf, wage] of [[false, 55], [true, 65]]) {
    for (const [who, play] of [['accurate', { amount: r => r }], ['struggling', { amount: r => r + 100, pick: (p, o) => o.length - 1 }]]) {
      const s = storage(), p0 = page(s, play);
      const g = game(p0, { phase: 'place', at: 'padaria', slot: 0, money: 10, energy: 100, flags: cpf ? { cpf: true } : {}, cards: { numeros: { state: 'permanent', uses: 9, day: 1 } } });
      s.setItem(KEY, JSON.stringify(g));
      let p = page(s, play); await p.start(p.Save.load());
      const tag = `${cpf ? 'after' : 'before'} the CPF, ${who}`;
      const offer = p.st.waiting.opts.find(o => o.label.includes('Work a shift'));
      ok(offer && offer.sub.startsWith(`R$ ${wage},00 shift pay`) && !/tip/i.test(offer.sub), `${tag}: the offer shows the exact pay: ${offer && offer.sub}`);
      const before = p.raw();
      await p.tapOpt('Work a shift');
      eq(p.st.shift.wage, wage, `${tag}: the shift is started with the wage`);
      eq(p.saved().money, 10 + wage, `${tag}: one wage is credited when the last customer leaves`);
      eq(p.saved().today.earned, wage, `${tag}: the day's earnings count it once`);
      ok(/Shift pay/.test(p.els['#screen'].innerHTML) && p.els['#screen'].innerHTML.includes(`R$ ${wage},00`), `${tag}: the summary shows the shift pay`);
      ok(noDrawer(p.st), `${tag}: no drawer`);
      // closing on the summary and reloading: still one wage
      p = page(s, play); await p.start(p.Save.load());
      eq([p.saved().money, p.saved().stats.shifts], [10 + wage, 1], `${tag}: reload on the summary keeps one wage`);
      // interrupted: a shift closed before the last customer pays nothing
      const s2 = storage({ [KEY]: before }); let q = page(s2, { hang: true });
      await q.start(q.Save.load()); await q.tapOpt('Work a shift');
      ok(q.st.shift && q.raw() === before, `${tag}: a shift in progress has saved nothing`);
      q = page(s2, play); await q.start(q.Save.load());
      eq(q.saved().money, 10, `${tag}: an interrupted shift pays nothing`);
    }
  }
  // the goal hint on the phone shows the exact pay (no "+ tips")
  {
    const day = fs.readFileSync(path.join(ROOT, 'js/day.js'), 'utf8');
    ok(/Work a shift at the Padaria \(\$\{reais\(wage\(\)\)\}\)/.test(day) && !/\+ tips/.test(day), 'goal hint: exact pay, no "+ tips"');
  }

  console.log(bad ? `\n${bad} of ${n} checks failed` : `All ${n} shift checks pass.`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
