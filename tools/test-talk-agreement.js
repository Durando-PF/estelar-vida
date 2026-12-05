#!/usr/bin/env node
/* The player is always a man (VID-013, replacing VID-004's obrigado/obrigada setting).
   Checks: no {masculine|feminine} pairs are left in the content; every line in content/people.js comes out in the
   masculine form whatever an old settings value says; NPCs still say obrigado/obrigada for themselves; the player's own
   lines say "obrigado"; the setting is gone from Settings and an old stored 'f' is dropped when the game loads.
   Run: node tools/test-talk-agreement.js   (pretend screen, no browser, no saves) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

// one pretend page: the content, core and talk.js, with a UI that records every NPC line and every choice offered
const box = { console, URLSearchParams, location: { search: '' }, window: null, document: { querySelector: () => null, createElement: () => ({}), body: {} } };
box.window = box; box.globalThis = box; vm.createContext(box);
const run = (code, f) => vm.runInContext(code, box, { filename: f || 'test' });
const load = f => run(src(f), f);
const files = [...src('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
files.filter(f => f.startsWith('content/')).forEach(load);
['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
run(`var U = { keys: {} }, SET = {}, PLAN = {}, SAID = [], OFFERED = [], YOU = [];
  var UI = { talk(l) { SAID.push(l); return Promise.resolve(); }, you(t) { if (t) YOU.push(t); }, setMood() {}, pause: () => Promise.resolve(),
    choices(p, o) { OFFERED.push(...o); return Promise.resolve(PLAN.choose(o)); }, amountPanel() { return Promise.resolve({ cents: PLAN.cents }); } };
  sfx = () => {};`);
load('js/talk.js');
const B = run('({ C, line, thanks, Talk, VIDA })'), { C } = B, WHO = C.people.WHO, SLOTS = C.day.SLOTS, T = C.people.TALKS;
const plain = l => l && { pt: l.pt, en: l.en, chunk: l.chunk };
const ASK_AT = [10, 15], RIGHT_TIME = B.VIDA.clockWords(...ASK_AT);
const ctx = slot => ({ slot, xp() {}, heart() {}, has: () => true, useCard() {}, word() {}, askTime: () => ASK_AT, showTime() {}, flag() {}, job() {} });
// old settings values a player may still have stored: none of them may change a line
const OLD = [undefined, 'm', 'f', 'x', ''];

// run one step for a person: what they said, what the player was offered and what the player said
async function say(pid, st, o) {
  run(o.g === undefined ? 'SET = {}' : `SET = { playerG: ${JSON.stringify(o.g)} }`);
  run('SAID = []; OFFERED = []; YOU = []');
  const p = run('PLAN');
  p.cents = o.win ? st.amount : st.amount + 1;
  p.choose = opts => {
    if (st.ask) return o.reply || 0;
    const right = st.clockNow ? RIGHT_TIME : st.answer;
    const i = opts.findIndex(x => (x.label === right) === !!o.win);
    return i < 0 ? 0 : i;
  };
  await B.Talk.run(pid, { steps: [st] }, ctx(o.slot || 'manha'));
  return { said: run('SAID').map(plain), offered: run('OFFERED').map(x => x.label), you: run('YOU').slice() };
}
const isPair = s => /\{[^{}]*\|/.test(s);   // loose on purpose: anything that might be a pair counts

(async () => {
  // 1. no pairs anywhere in the content (people, customers, replies, jobs, story…)
  const allPt = [];
  const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.pt === 'string') allPt.push(x.pt); Object.values(x).forEach(walk); } };
  walk(C);
  ok(allPt.length > 300, `walked the content lines (${allPt.length})`);
  eq(allPt.filter(isPair), [], 'no {masculine|feminine} pair left in the content');
  ok(!/\bagree\(|pairs\(|playerG/.test(src('js/talk.js')), 'talk.js has no player agreement code left');

  // 2. Jú's line after "É complicado… de muito longe." is masculine, whatever an old setting says
  const papo = T.bia.find(t => t.id === 'bia-papo'), ask = papo.steps.find(s => s.ask);
  eq(ask.replies[0].then[0].say.pt, 'Misterioso, hein? Gostei.', 'content: Jú line is masculine');
  for (const g of OLD)
    eq((await say('bia', ask, { g, reply: 0 })).said, [{ pt: 'Misterioso, hein? Gostei.', en: 'Mysterious, huh? I like it.' }], `Jú line with old setting ${JSON.stringify(g)}`);

  // 3. every step in content/people.js, every time slot, every old setting: NPC lines are the template filled with the
  //    speaker's own obrigado; the player's choices and words are the authored text, with no slot and no "obrigada"
  const npcSay = (P, slot, l) => { const sl = SLOTS.find(x => x.id === slot) || SLOTS[0]; return plain(B.line(l, { obrigado: B.thanks(P.g), hello: sl.hello }, { hello: sl.helloEn, helloEn: sl.helloEn })); };
  const npcReact = (P, l, right, rightEn) => plain(B.line(l, { right, obrigado: B.thanks(P.g) }, { right: rightEn || right }));
  let lines = 0, mine = 0;
  for (const [pid, talks] of Object.entries(T)) for (const t of talks) for (const st of t.steps) {
    const P = WHO[pid];
    for (const g of OLD) for (const sl of SLOTS) {
      if (st.say) { lines++; eq((await say(pid, st, { g, slot: sl.id })).said, [npcSay(P, sl.id, st.say)], `${t.id} say (${g}, ${sl.id})`); }
      if (st.ask) for (let r = 0; r < st.replies.length; r++) {
        const out = await say(pid, st, { g, slot: sl.id, reply: r });
        lines++; eq(out.said, (st.replies[r].then || []).filter(s => s.say).map(s => npcSay(P, sl.id, s.say)), `${t.id} reply ${r} (${g}, ${sl.id})`);
        eq(out.offered, st.replies.map(x => x.pt), `${t.id} choices are the authored text (${g})`);
        eq(out.you, [st.replies[r].pt], `${t.id} player says reply ${r} (${g})`);
        out.offered.forEach(x => { mine++; ok(!/obrigada|\{/i.test(x), `${t.id} player line is masculine and filled: ${JSON.stringify(x)}`); });
      }
    }
    for (const g of OLD) for (const win of [true, false]) {
      const l = win ? st.right : st.wrong;
      if (!l) continue;
      let want;
      if (st.amount != null) want = npcReact(P, l, B.VIDA.num.money(st.amount), B.VIDA.num.digits(st.amount));
      else if (st.pick) want = npcReact(P, l, st.show || st.answer);
      else if (st.clockNow) want = npcReact(P, l, RIGHT_TIME, B.VIDA.clockDigits(...ASK_AT));
      else continue;
      lines++; eq((await say(pid, st, { g, win })).said, [want], `${t.id} feedback ${win ? 'right' : 'wrong'} (${g})`);
    }
  }
  ok(lines > 50 && mine > 20, `walked the people lines (${lines}) and player choices (${mine})`);

  // 4. NPCs still agree with themselves: Seu Antônio says "Obrigado", Jú would say "Obrigada"
  const rel = T.antonio.find(t => t.id === 'antonio-relogio').steps.find(s => s.clockNow);
  for (const g of OLD) eq((await say('antonio', rel, { g, win: true })).said[0].pt, 'Ah! São dez e quinze. Obrigado!', `Seu Antônio thanks (${g})`);
  eq((await say('bia', { say: { pt: '{obrigado}!', en: 'Thanks!' } }, { g: 'm' })).said[0].pt, 'Obrigada!', 'Jú says obrigada for herself');

  // 5. the player's own lines: Dona Ivone, the counter replies; no {obrigado} slot or "obrigada" in anything the player says
  eq(T.ivone && T.ivone.flatMap(t => t.steps).filter(s => s.ask).flatMap(s => s.replies).map(r => r.pt).filter(p => /obrigad/i.test(p)), ['Muito obrigado, Dona Ivone!'], 'Dona Ivone reply');
  const R = C.replies, playerPt = [];
  Object.values(R).forEach(v => Array.isArray(v) && v.forEach(r => r && typeof r.pt === 'string' && playerPt.push(r.pt)));
  Object.values(T).flat().flatMap(t => t.steps).filter(s => s.ask).forEach(s => s.replies.forEach(r => playerPt.push(r.pt)));
  ok(playerPt.length > 30, `walked the player lines (${playerPt.length})`);
  eq(playerPt.filter(p => /\{obrigado\}|obrigada/i.test(p)), [], 'player lines: no {obrigado} slot, no "obrigada"');
  eq(R.BYE.filter(r => ['b-volte', 'b-total'].includes(r.id)).map(r => r.pt), ['Obrigado! Volte sempre!', 'Deu {total}. Obrigado, volte sempre!'], 'counter goodbyes say Obrigado');

  // 6. Settings: the option is gone, and an old stored 'f' (or anything) is dropped when the game loads
  const main = src('js/main.js');
  ok(!/obrigada|'playerG'/.test(main), 'Settings has no obrigado/obrigada option');
  ok(!/playerG/.test(src('js/shift.js')) && !/playerG/.test(src('js/day.js')), 'shift.js and day.js no longer read playerG');
  const head = main.slice(0, main.indexOf('applySettings();') + 'applySettings();'.length);
  for (const old of ['f', 'm', 'x']) {
    const store = { estelar_vida_settings: JSON.stringify({ sound: false, playerG: old, slot: 'noite', motion: 'auto' }) };
    const sb = { localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, SFX: {}, TTS: {}, document: { body: { classList: { toggle() {} } } } };
    vm.createContext(sb); vm.runInContext(head + '\nthis.OUT = SET;', sb);
    const saved = JSON.parse(store.estelar_vida_settings);
    ok(!('playerG' in sb.OUT) && !('playerG' in saved), `old settings with playerG ${JSON.stringify(old)}: dropped`);
    eq([saved.sound, saved.slot, saved.motion], [false, 'noite', 'full'], `old settings with playerG ${JSON.stringify(old)}: the other settings are kept`);
  }

  console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} talk agreement checks pass`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e.stack || e)); process.exit(1); });
