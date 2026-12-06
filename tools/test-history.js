#!/usr/bin/env node
/* Tests browser Back/Forward between the map and a place (VID-016). Run: node tools/test-history.js
   Part 1 runs js/day.js's placeNav on a pretend browser history: one step per map → place visit, none for redraws, the in-game
   Back uses the same step only when the map is really behind, a reload or restored place goes straight to the map, a shift
   that ends on the map tidies its step away, entries from another page load are ignored, and no history at all is harmless.
   Part 2 checks how js/day.js uses it: Back from an idle place menu leaves it (its old choices, keys and speech dropped),
   Back during a talk, a purchase or a shift waits until it is over and saved, and Back/Forward never run an action.
   The real screens are checked in a browser at phone size (see README). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

// read as LF so the checks below work in a Windows (CRLF) checkout too (VID-019)
const src = read('js/day.js').replace(/\r\n/g, '\n');
const box = { console, window: null, VIDA: { content: {}, num: {} } }; box.window = box; box.globalThis = box; box.C = box.VIDA.content; box.DEV = false;
vm.createContext(box);
vm.runInContext(src + '\n;globalThis.T = { placeNav, popAction };', box, { filename: 'js/day.js' });
const { placeNav, popAction } = box.T;

// a pretend browser history: entries, the current one, and popstate events waiting to be delivered (they arrive later, like a browser)
function fakeWin(opts = {}) {
  const w = { entries: [{ state: opts.start === undefined ? null : opts.start }], i: 0, waiting: [] };
  const copy = s => s == null ? null : JSON.parse(JSON.stringify(s));
  w.history = {
    get state() { return copy(w.entries[w.i].state); },
    pushState(s) { if (opts.refuse) throw new Error('SecurityError'); w.entries.splice(w.i + 1); w.entries.push({ state: copy(s) }); w.i++; },
    replaceState(s) { if (opts.refuse) throw new Error('SecurityError'); w.entries[w.i].state = copy(s); },
    back() { if (w.i > 0) { w.i--; w.waiting.push(copy(w.entries[w.i].state)); } },
    forward() { if (w.i < w.entries.length - 1) { w.i++; w.waiting.push(copy(w.entries[w.i].state)); } }
  };
  // deliver the waiting popstates to nav.read, as the page's listener would
  w.pop = nav => w.waiting.splice(0).map(s => nav.read(s));
  return w;
}
const at = w => w.entries[w.i].state;

/* ---------- Part 1: placeNav ---------- */
{ // the usual visit: map → place → Back
  const w = fakeWin(), nav = placeNav(w, 'A');
  ok(nav.ok, 'history is usable');
  nav.atMap();
  eq([w.entries.length, at(w).vida], [1, 'map'], 'the map marks its own entry (replaceState, no new step)');
  nav.atMap(); nav.atMap();
  eq(w.entries.length, 1, 'map redraws add no steps');
  nav.enter('feira');
  eq([w.entries.length, at(w).vida, at(w).id, at(w).parent], [2, 'place', 'feira', true], 'tapping a place adds one step');
  nav.restored('feira'); nav.restored('feira');
  eq([w.entries.length, at(w).parent], [2, true], 'the same place drawn again (after a talk or a purchase) adds no step and keeps its map');
  eq(w.pop(nav), [], 'nothing moved yet');
  // native Back
  w.history.back();
  eq(w.pop(nav), ['map'], 'native Back reads as "back to the map"');
  eq(w.i, 0, 'and the browser is on the map entry');
  // Forward
  w.history.forward();
  eq(w.pop(nav), [{ place: 'feira' }], 'Forward reads as "this place again"');
  // the in-game Back to the map: the same step
  ok(nav.back(), 'in-game Back uses history when the map is right behind');
  eq([w.i, w.pop(nav)], [0, ['map']], 'in-game Back: one step back, read as "back to the map"');
  nav.atMap();
  eq([w.entries.length, w.i], [2, 0], 'returning to the map adds nothing (Forward is still there)');
  // a new visit replaces the old forward step
  nav.enter('padaria');
  eq([w.entries.length, at(w).id], [2, 'padaria'], 'a new visit replaces the old Forward step');
  // Back from the map leaves Vida like normal: the map entry is the first one
  w.history.back(); w.pop(nav); w.history.back();
  eq([w.i, w.pop(nav)], [0, []], 'Back from the map goes to whatever was before Vida (nothing here)');
}
{ // repeated visits never stack up
  const w = fakeWin(), nav = placeNav(w, 'A');
  nav.atMap();
  for (let k = 0; k < 5; k++) { nav.enter('feira'); ok(nav.back(), `visit ${k}: in-game Back`); w.pop(nav); nav.atMap(); }
  eq([w.i, w.entries.length], [0, 2], 'five visits: still one map step and one place step');
}
{ // a shift (or a job, a nap) ends on the map while the browser is still on the place step: a quiet step back
  const w = fakeWin(), nav = placeNav(w, 'A');
  nav.atMap(); nav.enter('padaria');
  nav.atMap();
  eq(w.pop(nav), ['quiet'], 'the tidy-up step is quiet (nothing on screen moves)');
  eq([w.i, at(w).vida], [0, 'map'], 'and the browser is on the map step, so Back from the map leaves Vida');
  w.history.back();
  eq(w.pop(nav), [], 'Back from the map after a shift: no empty extra step');
  w.history.forward();
  eq(w.pop(nav), [{ place: 'padaria' }], 'Forward after a shift only reopens the place menu');
}
{ // a restored place whose entry has no map behind it: this entry is the place, nothing else
  const w = fakeWin({ start: { sid: 'OLD', vida: 'place', id: 'feira', parent: false } }), nav = placeNav(w, 'NEW');
  ok(!nav.back(), 'restored place: in-game Back does not use history before it is drawn');
  nav.restored('feira');
  eq([w.entries.length, at(w).sid, at(w).parent], [1, 'NEW', false], 'restored place with no map behind: no map behind now either');
  ok(!nav.back(), 'still no map behind it');
  eq(nav.read({ sid: 'OLD', vida: 'map' }), null, "an earlier page load's entries are not ours (none was adopted)");
  eq(nav.read(null), null, 'an entry with no state is not ours');
  eq(nav.read({ vida: 'map' }), null, 'an entry with no page-load id is not ours');
  nav.atMap();
  eq([w.entries.length, at(w).vida], [1, 'map'], 'then the direct map takes the same entry');
}
{ // Vida Reviewer 12:21 (a): reload inside a place, Continue. The browser still has [map, place] from the old load.
  const w = fakeWin(), old = placeNav(w, 'OLD');
  old.atMap(); old.enter('padaria');
  // the page reloads: a new load id, the same history
  const nav = placeNav(w, 'NEW');
  nav.restored('padaria');
  eq([w.entries.length, w.i, at(w).sid, at(w).parent, at(w).psid], [2, 1, 'NEW', true, 'OLD'], 'reload + Continue: the place keeps its map behind (the old load is adopted)');
  // browser Back: the screen must follow (before the fix it read null and the place stayed on screen)
  w.history.back();
  eq(w.pop(nav), ['map'], 'reload + Continue, then browser Back: read as "back to the map"');
  eq(popAction('map', { phase: 'place', idle: true }), 'leave', 'and the idle place menu leaves for the map');
  nav.atMap();
  eq([w.i, at(w).sid, at(w).vida], [0, 'NEW', 'map'], 'the map entry becomes this load\'s own');
  w.history.forward();
  eq(w.pop(nav), [{ place: 'padaria' }], 'then Forward reopens the place');
  // the in-game Back after a reload uses the same step
  const w2 = fakeWin(), o2 = placeNav(w2, 'A'); o2.atMap(); o2.enter('feira');
  const n2 = placeNav(w2, 'B'); n2.restored('feira');
  ok(n2.back(), 'reload + Continue, then the in-game Back: one history step');
  eq([w2.i, w2.pop(n2)], [0, ['map']], 'it lands on the map entry, read as "back to the map"');
  // two reloads in a row: still the first load's map behind
  const w3 = fakeWin(), o3 = placeNav(w3, 'A'); o3.atMap(); o3.enter('feira');
  placeNav(w3, 'B').restored('feira');
  const n3 = placeNav(w3, 'C'); n3.restored('feira');
  eq(at(w3).psid, 'A', 'two reloads: the place still points at the map entry behind it');
  w3.history.back();
  eq(w3.pop(n3), ['map'], 'two reloads, then Back: back to the map');
  // a shift that ends on the map after a reload tidies its step quietly too
  const w4 = fakeWin(), o4 = placeNav(w4, 'A'); o4.atMap(); o4.enter('padaria');
  const n4 = placeNav(w4, 'B'); n4.restored('padaria'); n4.atMap();
  eq([w4.pop(n4), w4.i], [['quiet'], 0], 'reload, a shift ends on the map: a quiet step back onto the map entry');
}
{ // Vida Reviewer 12:21 (b): Back during a shift, End of shift, then Forward. A small game: the phase, the money, the screen.
  const w = fakeWin(), nav = placeNav(w, 'A');
  const g = { phase: 'map', money: 0, screen: 'map', idle: false, mapShown: true, queued: false, paid: 0 };
  const view = () => ({ phase: g.phase, idle: g.idle, mapShown: g.mapShown, guide: false });
  const pop = () => w.pop(nav).forEach(r => {
    const a = popAction(r, view());
    if (a === 'leave') { g.phase = 'map'; g.screen = 'map'; g.mapShown = true; nav.atMap(); }
    else if (a === 'queue') g.queued = true;
    else if (a === 'stay') g.queued = false;
    else if (a === 'open') { g.phase = 'place'; g.screen = 'padaria menu'; g.mapShown = false; g.idle = true; }
  });
  nav.atMap(); nav.enter('padaria'); g.phase = 'place'; g.screen = 'padaria menu'; g.mapShown = false; g.idle = true;
  g.idle = false; g.screen = 'shift'; // Work a shift
  w.history.back(); pop();
  eq([g.screen, g.queued], ['shift', true], 'Back during a shift: the shift goes on, Back waits');
  // the last customer leaves: pay in, the slot ends (phase map), the summary shows
  g.money += 50; g.paid++; g.phase = 'map'; g.screen = 'summary';
  w.history.forward(); pop();
  eq(g.screen, 'summary', 'Forward on the shift summary leaves the summary on screen (before the fix: the Padaria menu)');
  eq(popAction({ place: 'padaria' }, { phase: 'map', mapShown: false }), 'none', 'Forward with the phase already map but no map on screen: nothing');
  w.history.back(); pop(); w.history.forward(); pop();
  eq(g.screen, 'summary', 'Back and Forward again on the summary: still the summary');
  // Next on the summary: the map is drawn
  g.screen = 'map'; g.mapShown = true; g.queued = false; nav.atMap(); pop();
  eq([g.money, g.paid], [50, 1], 'the wage is in exactly once');
  eq([at(w).vida, w.i], ['map', 0], 'after the summary the browser is on the map entry');
  w.history.back(); pop();
  eq(g.screen, 'map', 'Back from the map after the shift changes nothing on screen');
  // without Back during the shift: Forward on the summary is not possible (no Forward step), and the map tidies as before
  eq(popAction({ place: 'padaria' }, { phase: 'map', mapShown: true, guide: false }), 'open', 'Forward from the playable map opens the place');
  eq(popAction({ place: 'padaria' }, { phase: 'map', mapShown: true, guide: true }), 'tidy', 'Forward while the map guide is open only tidies history');
  eq(popAction({ place: 'padaria' }, { phase: 'night', mapShown: false }), 'none', 'Forward at night: nothing');
  eq(popAction('map', { phase: 'place', idle: false }), 'queue', 'Back during a talk, purchase or shift: waits');
  eq(popAction('map', { phase: 'map', mapShown: false }), 'none', 'Back on the summary or the map: nothing');
  eq(popAction({ place: 'feira' }, { phase: 'place' }), 'stay', 'Forward during a flow only cancels its waiting Back');
  eq([popAction(null, { phase: 'place', idle: true }), popAction('quiet', { phase: 'place', idle: true })], ['none', 'none'], 'not ours, or our own tidy-up: nothing');
}
{ // a fresh page straight onto a place (page closed in a place, Continue)
  const w = fakeWin(), nav = placeNav(w, 'A');
  nav.restored('casa');
  eq([w.entries.length, at(w).parent], [1, false], 'fresh place: no step added');
  ok(!nav.back(), 'fresh place: in-game Back goes to the map directly');
}
{ // no usable history, or one that refuses (some file:// pages, sandboxes): everything is harmless
  const nav = placeNav({}, 'A');
  ok(!nav.ok, 'no history: not usable');
  let threw = false;
  try { nav.atMap(); nav.enter('feira'); nav.restored('feira'); ok(!nav.back(), 'no history: in-game Back goes direct'); } catch (e) { threw = true; }
  ok(!threw, 'no history: nothing throws');
  const w = fakeWin({ refuse: true }), nav2 = placeNav(w, 'A');
  threw = false;
  try { nav2.atMap(); nav2.enter('feira'); nav2.restored('feira'); ok(!nav2.back(), 'refusing history: in-game Back goes direct'); } catch (e) { threw = true; }
  ok(!threw, 'refusing history: nothing throws');
  eq(w.entries.length, 1, 'refusing history: no steps');
}

/* ---------- Part 2: how js/day.js uses it ---------- */
const body = name => { const i = src.indexOf(`function ${name}(`); ok(i >= 0, `js/day.js has ${name}()`); const j = src.indexOf('\n  }\n', i); return src.slice(i, j); };
{
  const m = body('map'), p = body('place'), pop = body('onPop'), leave = body('leavePlace');
  // entering
  ok(/const go = id => \{ sfx\('tap'\); place\(id, 'map'\); \}/.test(m), "a tap on the map (pin, card, keys 1–8, the plain list) enters with 'map'");
  ok((src.match(/nav\.enter\(/g) || []).length === 1 && /if \(how === 'map'\) nav\.enter\(id\)/.test(p), 'only a deliberate map → place tap adds a history step');
  ok(/else if \(!how\) nav\.restored\(id\)/.test(p), 'a redraw, a return from a talk or a reload adds no step');
  ok(m.indexOf('nav.atMap()') > m.indexOf("G.phase = 'map'"), 'the map marks its entry once the playable map is drawn (not for a story beat)');
  ok(/backQueued = false; placeIdle = 0; placeGen\+\+/.test(m.slice(0, 200)), 'drawing the map ends any older place menu and any waiting Back');
  // the place menu
  ok(/const c = await UI\.choices[^\n]*\n\s*if \(gen !== placeGen\) return;/.test(p), 'a place menu that was left ignores a late answer (nothing it offered runs)');
  ok(/placeIdle = gen;\s*\n\s*const c = await UI\.choices/.test(p), 'the place menu is idle only while it waits for a tap');
  ok(/if \(opts\[c\]\.back && nav\.back\(\)\) return;/.test(p), 'in-game Back to the map takes the same history step when it can');
  ok(/label: 'Back to the map', back: true, go: map/.test(p), 'and goes straight to the map otherwise');
  ok(/placeIdle = 0;\s*\n\s*opts\[c\]\.go\(\);/.test(p), 'once a choice runs, the menu is no longer idle');
  ok(/if \(backQueued && !how && G\.phase === 'place'\) \{ backQueued = false; return map\(\); \}/.test(p), 'a waiting Back goes to the map when the talk or purchase is over (instead of the menu)');
  // Back/Forward
  ok(/popAction\(r, \{ phase: G\.phase, idle: !!placeIdle && placeIdle === placeGen, mapShown, guide: !!guideOn \}\)/.test(pop), 'Back/Forward are decided by popAction from the game as it is now');
  ok(/if \(a === 'leave'\) leavePlace\(\);/.test(pop) && /else if \(a === 'queue'\) backQueued = true;/.test(pop) && /else if \(a === 'stay'\) backQueued = false;/.test(pop), 'leave / wait / stay as popAction says');
  ok(/else if \(a === 'open'\) \{[\s\S]*place\(r\.place, 'history'\);/.test(pop) && /else if \(a === 'tidy'\) nav\.atMap\(\);/.test(pop), "Forward opens the place only on 'open'");
  ok(/nav\.atMap\(\); mapShown = true;/.test(m) && /mapShown = false; \/\/ any older place menu is over/.test(m), 'mapShown: only once the playable map is drawn (not a story beat)');
  ok(/backQueued = false; mapShown = false;/.test(p) && /mapShown = false;/.test(body('night')), 'a place, a shift from it, or the night clears mapShown');
  ok(!/\b(buy|talk|shift|job|nap|payDebt|night|useCard|xp|word|store)\(/.test(pop), 'Back/Forward never run a purchase, talk, shift, job, nap or save');
  ok(/if \(!live \|\| !G\) return;/.test(pop), 'Back/Forward do nothing on the title screen');
  ok(/hush\(\)/.test(leave) && /U\.keys = \{\}/.test(leave) && /placeGen\+\+/.test(leave), "leaving a place drops its old choices' keys and speech");
  ok(/sh\.hidden = true/.test(leave), 'leaving a place closes the phone sheet');
  // flows end through their own saved transitions
  const talk = body('talk'), buy = body('buy');
  ok(/store\(\);\s*\n\s*place\(G\.at\);/.test(talk), 'a talk saves, then returns through place() (where a waiting Back applies)');
  ok(/store\(\); UI\.you\(''\);[\s\S]*place\(G\.at\);/.test(buy), 'a purchase saves, then returns through place()');
  ok(/backQueued = false; placeIdle = 0; placeGen\+\+;/.test(body('night')), 'going to bed drops a waiting Back');
  ok(/if \(nav\.ok\) addEventListener\('popstate', onPop\)/.test(src), 'popstate is listened to once, only when history is usable');
  ok(/onQuit = \(\) => \{ live = false;/.test(src), 'back on the title screen, Back/Forward are ignored');
}

console.log(bad ? `\n${bad} of ${n} checks FAILED` : `\nHistory OK: ${n} checks`);
process.exit(bad ? 1 : 0);
