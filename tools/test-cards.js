#!/usr/bin/env node
/* Tests the learning card list (VID-015): its rows (catalogue order, each card's own target, where to practise, ★ for kept
   cards), the empty state, the guide's 📇 step words, and how the game wires it up: the 📇 chips are buttons, the phone
   always has the row, Back from a phone-opened list goes back to the phone, a chip-opened list closes to the map and gives the
   focus back, and a card only moves on for a right answer without Help. No save change.
   The real screen is checked in a browser (see README). Run: node tools/test-cards.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

// content + js/day.js in a sandbox (nothing runs until resume(), so no page is needed for cardRows)
const box = { console, window: null };
box.window = box; box.globalThis = box;
box.VIDA = { content: {}, num: {} }; box.C = box.VIDA.content; box.DEV = false;
vm.createContext(box);
for (const f of ['content/school.js', 'content/day.js']) vm.runInContext(read(f), box, { filename: f });
vm.runInContext(read('js/day.js') + '\n;globalThis.T = { Day };', box, { filename: 'js/day.js' });
const { Day } = box.T, CARDS = box.C.school.CARDS, T = box.C.day.CARD_LIST;

/* ---------- the words ---------- */
{
  ok(T, 'content/day.js has CARD_LIST');
  eq(T.empty, 'No learning cards yet. People around São Paulo teach you cards as you play. Talk to Seu Zé at the Padaria to get started.', 'the empty state words');
  eq(T.phoneBtn, '📇 Learning cards', 'the phone row');
  eq(T.counts, 'Correct answers without Help count.', 'the Help rule');
  CARDS.forEach(d => ok(d.practice, `${d.id} says where to practise (with the card data)`));
  eq(CARDS.find(d => d.id === 'numeros').practice, 'Practice prices or totals on a Padaria shift, or practice prices with Seu Zé. Shift credit appears after completing the shift.', 'numeros practice words');
  eq(CARDS.find(d => d.id === 'horas').practice, "Answer Seu Antônio's time questions.", 'horas practice words');
  const step = box.C.day.MAP_GUIDE.STEPS.find(s => s.role === 'card');
  eq(step.text, 'Tap a 📇 chip or open Phone → Learning cards. For example, 3/8 means 3 correct uses without Help toward 8 for that card. ★ means you keep it.', 'the guide step says where the list is');
  eq(step.example, '📇 3/8', 'the guide keeps its labelled example (empty saves too)');
}

/* ---------- the rows ---------- */
{
  eq(Day.cardRows({}), [], 'no cards: no rows (the empty state shows)');
  const r = Day.cardRows({ horas: { state: 'provisional', uses: 0, day: 2 }, numeros: { state: 'provisional', uses: 3, day: 1 } });
  eq(r.map(x => x.id), ['numeros', 'horas'], 'catalogue order, not the order they were earned');
  eq([r[0].pt, r[0].en, r[0].status], ['Números e preços', 'Numbers & prices', '3/8 correct uses'], 'numeros: names and its own target (8)');
  eq([r[1].pt, r[1].en, r[1].status], ['As horas', 'Telling the time', '0/3 correct uses'], 'a new horas card: 0/3, its own target');
  ok(/Padaria shift/.test(r[0].practice) && /Seu Zé/.test(r[0].practice) && /after completing the shift/.test(r[0].practice), 'numeros: where to practise, shift credit after the shift');
  ok(/Seu Antônio/.test(r[1].practice), 'horas: where to practise');
  r.forEach(x => ok(x.practice.endsWith('Correct answers without Help count.'), `${x.id}: says answers without Help count`));
  const k = Day.cardRows({ numeros: { state: 'permanent', uses: 8, day: 1 }, horas: { state: 'provisional', uses: 2, day: 3 } });
  eq([k[0].status, k[0].kept, k[0].practice], ['★ Permanent', true, ''], 'a kept card: ★ Permanent, nothing to practise');
  eq(k[1].status, '2/3 correct uses', 'next to a kept card, a provisional one still shows its count');
  eq(Day.cardRows({ horas: { state: 'provisional', uses: 9, day: 1 } })[0].status, '3/3 correct uses', 'never more than the target');
  eq(Day.cardRows({ zzz: { state: 'provisional', uses: 1 } }), [], 'an id that is not in the catalogue is left out, no error');
}

/* ---------- the game's wiring ---------- */
{
  const day = read('js/day.js'), css = read('css/vida.css');
  ok(/<button type="button" class="hud-card" data-g="card" data-state="\$\{c\.state\}" data-card="\$\{id\}"/.test(day), 'each 📇 chip is a button (taps work without hover), marked for the guide');
  ok(/aria-label="📇 \$\{esc\(d\.pt\)\} \$\{st\}\. Open your learning cards"/.test(day), "the chip's name is in its label, not only a hover title");
  ok(/\$\('#hud-day'\)\.onclick = e => \{ const b = e\.target\.closest && e\.target\.closest\('\[data-g="card"\]'\); if \(b\) cardList\(b\); \}/.test(day), 'a tap on any chip opens the list');
  ok(/<button class="ghost wide" id="phone-cards">/.test(day) && !/\$\{[^}]*\?[^}]*id="phone-cards"/.test(day), 'the phone always has the 📇 Learning cards row');
  ok(/\$\('#phone-cards'\)\.onclick = \(\) => cardList\('phone'\);/.test(day), 'the phone row opens the list');
  ok(/const back = fromPhone \? \(\) => \{ release\(\); phone\(\); const b = \$\('#phone-cards'\); if \(b\) b\.focus\(\); \} : close;/.test(day), 'Back from a phone-opened list goes back to the phone, focus on its row');
  ok(/fromPhone \? T\.back : T\.close/.test(day), 'the button says Back (phone) or Close (chip)');
  ok(/\(chip && \$\(`#hud-day \[data-card="\$\{chip\}"\]`\)\) \|\| \$\('#phone'\)/.test(day), 'closing a chip-opened list gives the focus back to that chip');
  ok(/e\.key === 'Escape'/.test(day), 'Esc works like the button');
  ok(/role="dialog" aria-modal="true" aria-labelledby="cards-h"/.test(day), 'the list is a named dialog');
  ok(/\.phone-card \{ max-height: 85vh; overflow: auto; \}/.test(css) && /class="sheet-card phone-card cards-card"/.test(day), 'the list scrolls inside the phone sheet (safe area padding from .sheet-card)');
  ok(/\.hud \.hud-card \{[^}]*background: none; border: 0;/.test(css), 'the chip looks like the other header items');
  ok(!/G\.cards\[[^\]]+\] = /.test(day.split('function cardRows')[1].split('/* ---------- wake')[0]), 'the list only reads the cards');
  // a card moves on only for a right answer without Help (talk and shift), and only that card
  const talk = read('js/talk.js'), shift = read('js/shift.js');
  ok(/if \(ok && !U\.helped\) ctx\.useCard\('numeros'\);/.test(talk) && /if \(ok && !U\.helped\) ctx\.useCard\('horas'\);/.test(talk), 'talks: a right answer without Help moves its own card');
  ok(/if \(ok\) \{ if \(!a\.helped\) cardUse\('numeros'\);/.test(shift), 'shifts: a right total without Help moves numeros');
  ok(/useCard\('numeros', \(r\.cardUses \|\| \{\}\)\.numeros \|\| 0\);/.test(day) && /finished: r =>/.test(day), 'shift credit is given when the shift is finished');
}

/* ---------- the game's keys while the list is open (Vida Reviewer 12:21: "2" opened a place behind the list) ---------- */
{
  // a pretend window that delivers a keydown like a browser: capture listeners first, then the game's own (js/ui.js, bubble)
  const win = { cap: [], bub: [],
    addEventListener(t, f, c) { if (t === 'keydown') (c ? this.cap : this.bub).push(f); },
    removeEventListener(t, f, c) { const a = c ? this.cap : this.bub, i = a.indexOf(f); if (i >= 0) a.splice(i, 1); },
    key(key, shiftKey) {
      const e = { key, shiftKey: !!shiftKey, stopped: false, prevented: false, stopPropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; } };
      for (const f of this.cap.slice()) { f(e); if (e.stopped) return e; }
      for (const f of this.bub.slice()) { f(e); if (e.stopped) return e; }
      return e;
    } };
  const doc = { activeElement: null };
  const btn = name => ({ name, focus() { doc.activeElement = this; } });
  const b1 = btn('row'), b2 = btn('close');
  const card = { isConnected: true, ownerDocument: doc, focus() { doc.activeElement = this; }, querySelectorAll: () => [b1, b2] };
  const sh = { hidden: false };
  // the game's shortcut handler, as in js/ui.js: 1–8 open a place, Space/Enter go on
  const opened = [];
  const keys = { 1: () => opened.push('casa'), 2: () => opened.push('padaria'), h: () => opened.push('help') };
  win.addEventListener('keydown', e => { const f = keys[e.key]; if (f) { e.preventDefault(); f(); } else if (e.key === ' ' || e.key === 'Enter') opened.push('skip'); });
  win.key('2');
  eq(opened, ['padaria'], 'before the list opens, "2" opens a place');
  opened.length = 0;
  let escs = 0;
  const release = Day.trapKeys(win, sh, card, () => escs++);
  card.focus();
  ['1', '2', ' ', 'Enter', 'h'].forEach(k => win.key(k));
  eq(opened, [], 'while the list is open, 1, 2, Space, Enter and h do nothing behind it');
  ok(win.key('Tab').prevented && doc.activeElement === b1, 'Tab from the list itself goes to its first button');
  ok(!win.key('Tab').prevented, 'Tab between buttons is left to the browser');
  doc.activeElement = b2; ok(win.key('Tab').prevented && doc.activeElement === b1, 'Tab from the last button wraps to the first (focus stays in the list)');
  ok(win.key('Tab', true).prevented && doc.activeElement === b2, 'Shift+Tab from the first button wraps to the last');
  doc.activeElement = null; win.key('Tab'); ok(doc.activeElement === b1, 'focus lost to the page: Tab brings it back into the list');
  ok(win.key('Escape').prevented && escs === 1, 'Esc does what the list button does');
  release();
  win.key('2');
  eq(opened, ['padaria'], 'after the list closes, "2" opens a place again');
  eq(win.cap.length, 0, 'closing leaves no listener behind');
  // a list that something else hid (or redrew) lets go by itself on the next key
  opened.length = 0;
  Day.trapKeys(win, sh, card, () => escs++);
  sh.hidden = true; win.key('2');
  eq([opened, win.cap.length], [['padaria'], 0], 'a hidden list never blocks the game: the key goes through and the trap is gone');
  // js/day.js uses it for the list, and every way out lets go
  const list = read('js/day.js').split('function cardList')[1].split('function trapKeys')[0];
  ok(/release = trapKeys\(window, sh, card, back\);/.test(list), 'the card list traps the keys while it is open');
  ok(/const close = \(\) => \{\s*release\(\); sh\.hidden = true;/.test(list), 'Close (and a tap outside) lets go before hiding');
}

console.log(bad ? `\n${bad} of ${n} failed` : `\nCards OK: ${n} checks`);
process.exit(bad ? 1 : 0);
