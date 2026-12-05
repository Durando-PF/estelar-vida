#!/usr/bin/env node
/* Tests the night recap "Hoje você aprendeu" (VID-011): which rows it shows, its screen, Continue, reloads,
   and that the typed quiz is off by default but still works when turned on. Run: node tools/test-recap.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const tick = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

// a page with a pretend screen: enough for js/review.js
function page() {
  const els = {};
  const element = () => ({ tagName: 'DIV', innerHTML: '', hidden: false, value: '', onclick: null, onsubmit: null, focus() { }, select() { }, rows: [],
    querySelectorAll(sel) { if (sel !== '.jrow') return []; this.rows = [...this.innerHTML.matchAll(/class="jrow" data-i="(\d+)"/g)].map(m => ({ tagName: 'BUTTON', dataset: { i: m[1] }, onclick: null, click() { this.onclick && this.onclick(); } })); return this.rows; } });
  const box = { console, location: { search: '' }, URLSearchParams, localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, setTimeout, clearTimeout,
    document: { activeElement: null, querySelector: s => (els[s] = els[s] || element()), querySelectorAll: () => [], createElement: element } };
  box.window = box; box.globalThis = box; vm.createContext(box);
  for (const f of ['content/items', 'content/numbers', 'content/day', 'content/review', 'js/numbers', 'js/clock', 'js/check', 'js/reviewpick', 'js/recap', 'js/core'])
    vm.runInContext(fs.readFileSync(path.join(ROOT, f + '.js'), 'utf8'), box, { filename: f });
  vm.runInContext('var U = { keys: {}, skip: null }; var said = []; say = t => said.push(t);', box);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/review.js'), 'utf8'), box, { filename: 'js/review.js' });
  return { box, els, ev: x => vm.runInContext(x, box), screen: () => els['#screen'] };
}
const p0 = page(), V = p0.box.VIDA, R = V.recap, GL = V.content.day.GLOSSARY;
const blank = () => ({ items: [], chunks: [], amounts: [], orders: [], did: [], earned: 0, startMoney: 50, rent: null });

/* ---------- the rows ---------- */
{ // a mixed day with repeats and more than 6 candidates
  const T = Object.assign(blank(), {
    chunks: ['Pois não?', 'Me vê…', 'pois não', 'Quanto deu?', 'not a known phrase', 'Tem troco?', 'Me vê…'],
    amounts: ['quatro reais', 'Quatro reais', 'oito e cinquenta', 'não é dinheiro', 'cento e dez reais'],
    orders: [{ pt: 'Me vê dois cafezinhos, por favor.', en: 'Can I get two small black coffees, please?' }, { pt: 'me vê  dois cafezinhos, por favor!', en: 'again' },
      { pt: 'Vou querer um pão de queijo.', en: "I'll have a cheese bread." }, { pt: '', en: 'no Portuguese' }, { pt: 'Sem inglês' }, null]
  });
  const r = R.rows(T, GL);
  eq(r.length, 6, 'six rows at most');
  eq(r.map(x => x.kind), ['phrase', 'price', 'order', 'phrase', 'price', 'order'], 'one of each kind in turn: phrase, price, order');
  eq(r.map(x => x.pt), ['Pois não?', 'Quatro reais', 'Me vê dois cafezinhos, por favor.', 'Me vê…', 'Oito e cinquenta', 'Vou querer um pão de queijo.'], 'in the order they were met, first wording kept');
  eq(r[1].en, 'R$ 4,00', 'a price shows R$ below the words');
  eq([r[0].en, r[3].en], [GL['Pois não?'], GL['Me vê…']], 'a phrase shows its gloss');
  eq(r[3].say, 'Me vê', 'the voice says the words without "…"');
  ok(r.every(x => x.pt && x.en && x.say), 'every row has Portuguese, English and something to say');
  const keys = r.map(x => R.same(x.pt)); ok(new Set(keys).size === keys.length, 'no repeats');
  ok(!r.some(x => /not a known|Sem inglês|não é dinheiro/.test(x.pt)), 'entries without both languages are left out');
}
{ // fewer than 6: everything, still in turn
  const r = R.rows(Object.assign(blank(), { chunks: ['Tem troco?', 'Tem troco'], amounts: ['dois reais'] }), GL);
  eq(r.map(x => x.pt), ['Tem troco?', 'Dois reais'], 'a short day shows all of it, repeats once');
  eq(R.rows(Object.assign(blank(), { chunks: Array(9).fill(0).map((_, i) => Object.keys(GL)[i]) }), GL).length, 6, 'only phrases: still 6 at most');
}
{ // same words: spaces, capitals, closing punctuation; accents count
  ok(R.same(' Pois  não? ') === R.same('pois não') && R.same('Me vê…') === R.same('me vê'), 'spaces, capitals and closing punctuation do not count');
  ok(R.same('Até amanhã!') !== R.same('Ate amanha'), 'accents count');
  eq(R.rows(Object.assign(blank(), { chunks: ['Quanto deu?'], orders: [{ pt: 'quanto deu', en: 'x' }] }), GL).length, 1, 'a phrase and an order with the same words show once');
}
{ // an empty day, a broken day, an old save without orders
  for (const T of [blank(), {}, null, undefined, { chunks: 'x', amounts: 5, orders: {} }, { chunks: [null, 3], amounts: [null, 7], orders: [5, 'x', {}] }])
    eq(R.rows(T, GL), [], 'nothing met: no rows ' + JSON.stringify(T));
  eq(R.rows({ items: ['agua'], chunks: ['Tem troco?'], amounts: [] }, GL).length, 1, 'an old save without orders still works');
  eq(R.rows(Object.assign(blank(), { items: ['agua', 'coxinha'] }), GL), [], 'items alone are not rows (orders carry the words)');
}

/* ---------- the screen ---------- */
async function night(T, opts) {
  const p = page(), G = { day: 2, journal: [], today: T }; p.box.G = G;
  let saves = 0, done = 0; p.box.store = () => { saves++; p.box.last = JSON.stringify(G); };
  p.ev('Review.run(G, store, ' + !!(opts && opts.quiz) + ')').then(() => done++);
  await tick();
  return { p, G, saves: () => saves, done: () => done, html: () => (p.screen() || {}).innerHTML || '' };
}
(async () => {
  const day = () => Object.assign(blank(), { chunks: ['Pois não?', 'Quanto deu?'], amounts: ['quatro reais'], orders: [{ pt: 'Me vê dois cafezinhos, por favor.', en: 'Can I get two small black coffees, please?' }] });
  { // shows, plays, continues once
    const a = await night(day());
    ok(a.html().includes('Hoje você aprendeu') && a.html().includes('Continuar'), 'the recap shows with one Continue');
    ok(!/<input|<form/.test(a.html()), 'no typing');
    eq((a.html().match(/class="jrow"/g) || []).length, 4, 'one button per row');
    ok(a.html().includes('Me vê dois cafezinhos, por favor.') && a.html().includes('R$ 4,00'), 'Portuguese and English on each row');
    a.p.screen().rows[1].onclick(); eq(a.p.ev('said'), ['Quatro reais'], 'a tap plays the Portuguese');
    eq([a.saves(), a.done()], [0, 0], 'waits for Continue, saving nothing');
    const next = a.p.els['#rv-next']; next.onclick(); next.onclick(); a.p.ev('U.keys.Enter && U.keys.Enter()'); await tick();
    eq([a.saves(), a.done(), a.G.today.recapDone], [1, 1, true], 'Continue saves once and goes on once');
    ok(JSON.parse(a.p.box.last).today.recapDone === true, 'the saved game has the marker');
    ok(!a.G.review, 'the quiz progress is not touched');
  }
  { // Enter on a focused row plays it and stays; on Continue or with nothing focused it goes on once
    const a = await night(day()), doc = a.p.box.document, next = a.p.els['#rv-next'];
    Object.assign(next, { tagName: 'BUTTON', click() { this.onclick && this.onclick(); } });
    doc.activeElement = a.p.screen().rows[0]; a.p.ev('U.keys.Enter()'); await tick();
    eq([a.p.ev('said'), a.saves(), a.done(), !!a.G.today.recapDone], [['Pois não?'], 0, 0, false], 'Enter on a focused row plays it and keeps the recap');
    doc.activeElement = a.p.screen().rows[2]; a.p.ev('U.keys.Enter()'); await tick();
    eq([a.p.ev('said').length, a.saves(), a.done()], [2, 0, 0], 'Enter on another row plays that one, still no Continue');
    doc.activeElement = next; a.p.ev('U.keys.Enter()'); a.p.ev('U.keys.Enter && U.keys.Enter()'); await tick();
    eq([a.saves(), a.done(), a.G.today.recapDone], [1, 1, true], 'Enter on a focused Continue goes on once');
    const b = await night(day()); b.p.box.document.activeElement = null; b.p.ev('U.keys.Enter()'); b.p.ev('U.keys.Enter && U.keys.Enter()'); await tick();
    eq([b.saves(), b.done(), b.p.ev('said')], [1, 1, []], 'Enter with nothing focused goes on once and plays nothing');
  }
  { // reload before Continue: the same rows; after: straight on
    const T = day(), a = await night(JSON.parse(JSON.stringify(T))), b = await night(JSON.parse(JSON.stringify(T)));
    ok(a.html() && a.html() === b.html(), 'a reload before Continue shows the same rows');
    const c = await night(Object.assign(day(), { recapDone: true }));
    eq([c.html(), c.saves(), c.done()], ['', 0, 1], 'a reload after Continue goes straight to the journal');
  }
  { // nothing met: no screen
    const a = await night(blank());
    eq([a.html(), a.saves(), a.done()], ['', 0, 1], 'an empty day shows no recap');
  }
  { // the quiz is off by default and still works when turned on
    const src = fs.readFileSync(path.join(ROOT, 'js/day.js'), 'utf8');
    ok(/const QUIZ = VIDA\.nightQuiz === true;/.test(src) && /Review\.run\(G, store, QUIZ\)/.test(src), 'js/day.js: one flag, off unless VIDA.nightQuiz === true');
    const a = await night(day(), { quiz: true });
    ok(a.html().includes('rv-form') && a.html().includes('Antes de dormir'), 'with the flag on, the typed quiz shows');
    ok(a.G.review && a.G.review.tonight && a.G.review.tonight.list.length > 0 && a.saves() === 1, 'and keeps its own saved progress');
  }
  console.log(bad ? `\n${bad} of ${n} failed` : `\nRecap OK: ${n} checks`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
