#!/usr/bin/env node
/* Tests the map bar guide (VID-012): its five steps and words, where the card, outline and arrow go (phone upright and
   sideways, a wrapped header, a PC), which header item each step points at (hidden ones are skipped), the "seen" setting
   (its own key, ?dev apart, remembered in memory if the device won't store it) and how the game wires it up.
   It also runs the real guide (UI.spotlight) on a pretend page: safe area, dimming, the example chip arrow, announcements.
   The real screen is checked in a browser (see README). Run: node tools/test-guide.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

// js/ui.js with just enough of a page around it; store: a pretend localStorage (or one that throws)
function load(store) {
  const box = { console, addEventListener() { }, localStorage: store, getComputedStyle: e => e.style || {} };
  box.window = box; box.globalThis = box; vm.createContext(box);
  vm.runInContext(read('content/day.js'), box, { filename: 'content/day.js' });
  vm.runInContext(read('js/ui.js') + '\n;globalThis.T = { UI };', box, { filename: 'js/ui.js' });
  return box;
}
const mem = () => { const d = {}; return { d, getItem: k => k in d ? d[k] : null, setItem: (k, v) => { d[k] = String(v); }, removeItem: k => { delete d[k]; } }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
const box = load(mem()), UI = box.T.UI;
const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const item = (r, style) => ({ getBoundingClientRect: () => r, style: style || {} });

/* ---------- the words: five steps, in the spec's order ---------- */
{
  const G = box.VIDA.content.day.MAP_GUIDE;
  ok(G, 'content/day.js has MAP_GUIDE');
  eq(G.STEPS.map(s => s.role), ['money', 'energy', 'level', 'card', 'phone'], 'steps go 💰 ⚡ 🗣️ 📇 📱');
  G.STEPS.forEach(s => ok(s.name && s.text && s.example, `step ${s.role} has a name, a text and an example`));
  ok(/dinheiro/.test(G.STEPS[0].name) && /energia/.test(G.STEPS[1].name), 'money and energy give the Portuguese word');
  ok(/3\/8/.test(G.STEPS[3].text) && /without Help/.test(G.STEPS[3].text) && /★/.test(G.STEPS[3].text), 'the card step explains 3/8, Help and ★');
  eq(G.STEPS[3].example, '📇 3/8', 'the card example chip is 📇 3/8');
  ['💰', '⚡', '🗣️', '📇', '📱'].forEach((ic, i) => ok(G.STEPS[i].example.startsWith(ic), `example ${i + 1} starts with ${ic}`));
  eq([G.skip, G.next, G.done, G.example], ['Skip', 'Next', 'Done', 'Example'], 'button and chip words');
}

/* ---------- the "seen" setting ---------- */
{
  const s = mem(), b = load(s), f = b.T.UI.flag('k2');
  ok(!f.get(), 'not seen at first');
  f.set(); eq(s.d.k2, '1', 'seen is stored'); ok(f.get(), 'and read back');
  ok(load(s).T.UI.flag('k2').get(), 'still seen after a reload');
  ok(!load(s).T.UI.flag('k').get(), 'another key (the old VID-010 one) does not count');
  const g = load(broken).T.UI.flag('k2');
  ok(!g.get(), 'blocked storage: not seen, no error');
  g.set(); ok(g.get(), 'blocked storage: closing still counts until the page closes');
  ok(!load(broken).T.UI.flag('k2').get(), 'blocked storage: a new page shows it again (nothing could be kept)');
}

/* ---------- which item a step points at ---------- */
{
  const vw = 390, vh = 844;
  const shown = item(rect(10, 10, 40, 20)), gone = item(rect(0, 0, 0, 0)), off = item(rect(400, 10, 40, 20)), up = item(rect(10, -40, 40, 20));
  const invisible = item(rect(10, 10, 40, 20), { visibility: 'hidden' }), clear = item(rect(10, 10, 40, 20), { opacity: '0' });
  eq(UI.spotPick([shown], vw, vh), shown, 'a visible item');
  eq(UI.spotPick([gone, off, up, invisible, clear, shown], vw, vh), shown, 'skips hidden, off-screen, invisible and see-through items');
  eq(UI.spotPick([gone, off], vw, vh), null, 'nothing visible: null (the card shows the example instead)');
  eq(UI.spotPick([], vw, vh), null, 'no items: null');
  eq(UI.spotPick([null, undefined], vw, vh), null, 'missing items: null');
}

/* ---------- where things go ---------- */
const inside = (p, vw, vh) => p.left >= 8 && p.left + p.width <= vw - 8 && p.top + p.maxH <= vh - 8;
const overlaps = (a, b) => a.left < b.right && a.left + a.width > b.left && a.top < b.bottom && a.top + a.maxH > b.top;
{ // iPhone 390×844, the header wraps onto two rows (bottom at 96); every target in turn
  const header = rect(0, 0, 390, 96), vw = 390, vh = 844;
  const targets = { money: rect(150, 52, 80, 22), energy: rect(236, 52, 36, 22), level: rect(278, 52, 34, 22), card: rect(318, 52, 40, 22), phone: rect(300, 8, 40, 32), left: rect(2, 52, 30, 22), right: rect(360, 8, 28, 32) };
  for (const [k, t] of Object.entries(targets)) {
    const p = UI.spotPlace({ target: t, header, vw, vh });
    ok(p.top > header.bottom, `${k}: the card is under the whole header`);
    ok(inside(p, vw, vh), `${k}: the card stays on the screen (${p.left}+${p.width}, top ${p.top}, max ${p.maxH})`);
    ok(!overlaps(p, t), `${k}: the card does not cover the symbol`);
    eq(p.arrow.x, Math.round(t.left + t.width / 2), `${k}: the arrow is on the symbol's middle`);
    ok(p.arrow.x >= p.left && p.arrow.x <= p.left + p.width, `${k}: the arrow meets the card`);
    ok(p.arrow.top > t.bottom && p.arrow.top + p.arrow.height === p.top, `${k}: the arrow runs from under the symbol to the card`);
    ok(p.ring.left < t.left && p.ring.top < t.top && p.ring.left + p.ring.width > t.right && p.ring.top + p.ring.height > t.bottom, `${k}: the outline goes round the symbol`);
  }
  // the safe area at the bottom (Home Screen app)
  const p = UI.spotPlace({ target: targets.money, header, vw, vh, safeB: 34 });
  ok(p.top + p.maxH <= vh - 8 - 34, 'the card keeps clear of the bottom safe area');
}
{ // sideways phone 844×390 and a Windows window 1280×720: one header row
  for (const [vw, vh] of [[844, 390], [1280, 720], [320, 568]]) {
    const header = rect(0, 0, vw, 46), t = rect(vw - 120, 10, 60, 26);
    const p = UI.spotPlace({ target: t, header, vw, vh });
    ok(inside(p, vw, vh) && !overlaps(p, t), `${vw}×${vh}: on screen, symbol not covered`);
    ok(p.width <= 360, `${vw}×${vh}: the card is at most 360 px wide`);
    ok(p.maxH >= 120, `${vw}×${vh}: the card has room (${p.maxH})`);
  }
}
{ // nothing to point at: the card is centred, no outline, no arrow up to the header; the arrow points at the example chip
  const p = UI.spotPlace({ target: null, header: rect(0, 0, 390, 46), vw: 390, vh: 844 });
  ok(p.ring === null && p.arrow === null, 'no target: no outline and no arrow to the header (never a blank spot or a neighbour)');
  ok(p.chipArrow === true, 'no target: the arrow points at the example chip');
  ok(UI.spotPlace({ target: rect(10, 10, 40, 20), header: rect(0, 0, 390, 46), vw: 390, vh: 844 }).chipArrow === false, 'a target: no example chip arrow');
  ok(inside(p, 390, 844) && p.top > 46, 'no target: the card is under the header, on the screen');
}
{ // the top safe area: the card is never above it, even if the header were shorter
  const p = UI.spotPlace({ target: null, header: rect(0, 0, 390, 30), vw: 390, vh: 844, safeT: 47 });
  ok(p.top >= 47 + 24, 'the card keeps clear of the top safe area');
}

/* ---------- the live guide (UI.spotlight) on a pretend page: what it really measures and draws ---------- */
// A tiny page: elements remember their style, classes and attributes; a card's inner parts are made on first ask.
// getComputedStyle gives an element's own style, so the test sets the safe-area box's padding like a phone would.
function page({ vw, vh, headerBottom, safeT, safeB }) {
  const made = [], listeners = {}, frames = [];
  function node(tag) {
    const kids = {}, attrs = {}, cls = new Set();
    const e = {
      tagName: String(tag).toUpperCase(), style: {}, hidden: false, isConnected: false, dataset: {}, textContent: '', children: [],
      get className() { return [...cls].join(' '); }, set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => cls.add(c)); },
      classList: { toggle: (c, on) => { (on === undefined ? !cls.has(c) : on) ? cls.add(c) : cls.delete(c); }, contains: c => cls.has(c) },
      _html: '', set innerHTML(h) { e._html = h; }, get innerHTML() { return e._html; },
      get firstChild() { return kids.first || (kids.first = Object.assign(node('div'), { isConnected: true, _outer: e._html })); },
      querySelector: s => kids[s] || (kids[s] = Object.assign(node('x'), { _sel: s, isConnected: true })),
      querySelectorAll: () => [], setAttribute: (k, v) => { attrs[k] = String(v); }, getAttribute: k => attrs[k],
      addEventListener() { }, focus() { }, getBoundingClientRect: () => rect(0, 0, 0, 0),
      prepend: (...xs) => xs.forEach(x => { x.isConnected = true; e.children.push(x); }), append: (...xs) => xs.forEach(x => { x.isConnected = true; e.children.push(x); }),
      remove() { e.isConnected = false; }
    };
    made.push(e); return e;
  }
  const top = node('div'); top.getBoundingClientRect = () => rect(0, 0, vw, headerBottom);
  const body = node('body'), doc = { createElement: node, body, activeElement: null, documentElement: { clientWidth: vw },
    querySelector: s => s === '#top' ? top : null, querySelectorAll: () => [] };
  const b = { console, document: doc, innerWidth: vw, innerHeight: vh, localStorage: mem(),
    addEventListener: (k, f) => { (listeners[k] = listeners[k] || []).push(f); }, removeEventListener: (k, f) => { listeners[k] = (listeners[k] || []).filter(x => x !== f); },
    requestAnimationFrame: f => { frames.push(f); return frames.length; }, cancelAnimationFrame() { },
    getComputedStyle: e => e.style, sfx() { },
    esc: x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
    el: (tag, c, h) => { const e = node(tag); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; } };
  b.$ = s => doc.querySelector(s); b.window = b; b.globalThis = b; vm.createContext(b);
  vm.runInContext(read('content/day.js'), b);
  vm.runInContext(read('js/ui.js') + '\n;globalThis.T = { UI };', b);
  const inset = () => { const s = made.find(e => e.classList.contains('spot-safe')); if (s) Object.assign(s.style, { paddingTop: safeT + 'px', paddingBottom: safeB + 'px' }); };
  const flush = () => { while (frames.length) frames.shift()(); };
  return { b, made, listeners, inset, flush, find: c => made.find(e => e.classList.contains(c)) };
}
{ // iPhone 390×844 Home Screen app: header 96 high (wrapped), safe area 47 top / 34 bottom
  const vw = 390, vh = 844, P = page({ vw, vh, headerBottom: 96, safeT: 47, safeB: 34 });
  const money = item(rect(150, 52, 80, 22)), G = P.b.VIDA.content.day.MAP_GUIDE;
  const steps = G.STEPS.map(s => Object.assign({}, s, { find: () => s.role === 'card' ? [] : [money] }));
  const g = P.b.T.UI.spotlight(steps, { title: G.title, example: G.example });
  const sh = P.made.find(e => e.classList.contains('guide-spot')), card = sh.firstChild;
  const safe = P.find('spot-safe'), below = P.find('spot-below'), ring = P.find('spot-ring'), arrow = P.find('spot-arrow');
  ok(safe && sh.children.includes(safe) && safe.getAttribute('aria-hidden') === 'true', 'live: the safe-area box is on the guide layer, hidden from screen readers');
  P.inset(); P.listeners.resize.forEach(f => f()); P.flush(); // the page measures the insets on the next frame
  const px = v => parseFloat(v);
  ok(px(card.style.top) >= 96 + 24, `live: the card is under the whole header (top ${card.style.top})`);
  ok(px(card.style.top) + px(card.style.maxHeight) <= vh - 8 - 34, `live: the card ends above the bottom safe area (top ${card.style.top}, max ${card.style.maxHeight})`);
  eq(below.style.top, '96px', 'live: only the screen under the header is dimmed');
  ok(!ring.hidden && !arrow.hidden && card.querySelector('#spot-ex').hidden, 'live: step 1 outlines 💰 with the arrow, no example chip');
  eq(arrow.style.left, Math.round(150 + 40) + 'px', 'live: the arrow is on the 💰 middle');
  eq(card.querySelector('#spot-step').textContent, 'Step 1 of 5.', 'live: step 1 is in the live region');
  eq(card.getAttribute('aria-describedby'), 'spot-live', 'live: the window is described by the step text');
  ok(/aria-live="polite"[^>]*id="spot-live"><span class="sr-only" id="spot-step">/.test(card._outer), 'live: the step number and words sit in the polite live region');
  for (let k = 0; k < 3; k++) card.querySelector('[data-next]').onclick(); // to step 4: 📇, no card on the header
  eq(g.step(), 3, 'live: Next went to step 4');
  eq(card.querySelector('#spot-step').textContent, 'Step 4 of 5.', 'live: the new step is announced');
  ok(/3\/8/.test(card.querySelector('#spot-text').innerHTML), 'live: step 4 words are the card text');
  ok(ring.hidden && arrow.hidden, 'live: no card on the header: no outline, no arrow to a neighbour');
  ok(!card.querySelector('#spot-ex').hidden && /class="spot-ex-arrow"[^>]*><\/span><span class="spot-chip">/.test(card._outer), 'live: the example chip shows with the arrow pointing at it');
  eq(card.querySelector('.spot-ex-v').textContent, '📇 3/8', 'live: the chip says 📇 3/8');
  ok(px(card.style.top) + px(card.style.maxHeight) <= vh - 8 - 34, 'live: still above the bottom safe area');
  card.querySelector('[data-next]').onclick(); card.querySelector('[data-next]').onclick();
  ok(!sh.isConnected && !(P.listeners.resize || []).length, 'live: Done closes it and stops measuring');
}
{ // a phone with no safe area (PC): the card may use the space down to the margin
  const P = page({ vw: 1280, vh: 720, headerBottom: 46, safeT: 0, safeB: 0 });
  const t = item(rect(1100, 10, 60, 26)), G = P.b.VIDA.content.day.MAP_GUIDE;
  P.b.T.UI.spotlight(G.STEPS.map(s => Object.assign({}, s, { find: () => [t] })), {});
  P.inset(); P.listeners.resize.forEach(f => f()); P.flush();
  const card = P.made.find(e => e.classList.contains('guide-spot')).firstChild;
  eq([card.style.top, card.style.width], ['70px', '360px'], 'live PC: card under the header, capped width');
  eq(parseFloat(card.style.top) + parseFloat(card.style.maxHeight), 720 - 8, 'live PC: no safe area, the card may reach the margin');
}

/* ---------- the game's wiring (js/day.js, js/ui.js, css/vida.css) ---------- */
{
  const day = read('js/day.js'), ui = read('js/ui.js'), css = read('css/vida.css');
  ok(/DEV \? 'estelar_vida_dev_mapguide2' : 'estelar_vida_mapguide2'/.test(day), 'a new "seen" key (old players see it once), ?dev has its own');
  ok(/function mapReady\(\) \{ if \(G\.phase === 'map' && !guideFlag\(\)\.get\(\)\) guide\(\); \}/.test(day), 'it opens on the first ready map only when not seen');
  ok(/onClose: \(\) => \{ guideFlag\(\)\.set\(\);/.test(day), 'closing (Skip, Esc or Done) marks it seen');
  ok(/\$\('#phone-guide'\)\.onclick = \(\) => \{ close\(\); guide\(\$\('#phone'\)\); \}/.test(day), 'phone → 🧭 Map bar guide closes the phone, opens the guide and gives focus back to 📱');
  ok(/🧭 Map bar guide/.test(day), 'the phone still has the 🧭 Map bar guide button');
  for (const r of ['money', 'energy', 'level']) ok(new RegExp(`data-g="${r}"`).test(day), `the header marks ${r}`);
  ok(/data-g="card" data-state="\$\{c\.state\}"/.test(day), 'each 📇 card is marked with its state');
  ok(/filter\(e => e\.dataset\.state === 'provisional'\), \.\.\.hudPart\('card'\)\.filter\(e => e\.dataset\.state !== 'provisional'\)/.test(day), 'cards: one being learned first, then a kept one');
  ok(/let i = 0/.test(ui) && /if \(guideOn\) return;/.test(day), 'each opening starts at step 1; never two at once');
  ok(/onEsc: \(\) => end\(\)/.test(ui) && /\[data-skip\]'\)\.onclick = end/.test(ui), 'Esc and Skip end it');
  ok(/aria-live="polite"/.test(ui), 'each step is announced');
  ok(!/9999px/.test(css), 'no full-screen shadow round the outline: the header is never dimmed');
  ok(/\.spot-safe \{[^}]*env\(safe-area-inset-top\)[^}]*env\(safe-area-inset-bottom\)/.test(css), 'the safe-area box reads the real insets');
  ok(/\.guide-spot \.modal-card\.sheet-card \{[^}]*env\(safe-area-inset-bottom\)/.test(css), "the guide card keeps the sheet's bottom safe-area padding");
  ok(/\.spot-ex-arrow::after/.test(css), 'the example chip arrow is drawn in CSS');
  ok(/new MutationObserver\(soon\)/.test(ui) && /addEventListener\('resize', soon\)/.test(ui), 'measured again when the header changes or the screen resizes');
  ok(/mo\.disconnect\(\)/.test(ui) && /removeEventListener\('resize', soon\)/.test(ui), 'stops measuring when closed');
  ok(/prefers-reduced-motion: no-preference[^}]*\{[^}]*transition/.test(css), 'movement only when the device allows it');
  ok(!/transition/.test(css.split('@media (prefers-reduced-motion: no-preference)')[0].split('/* the map bar guide (VID-012)')[1] || ''), 'no movement outside that rule');
  ok(/cls: 'guide-spot'/.test(ui) && !/cls: 'spot'/.test(ui), "the guide's layer is not called .spot (the map's own dimmer has that name and is see-through)");
  ok(/\.spot-btns button \{[^}]*min-height: 44px; min-width: 44px;/.test(css), 'buttons are at least 44×44');
}

console.log(bad ? `\n${bad} of ${n} failed` : `\nGuide OK: ${n} checks`);
process.exit(bad ? 1 : 0);
