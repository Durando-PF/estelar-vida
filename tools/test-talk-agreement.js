#!/usr/bin/env node
/* Tests player agreement in NPC dialogue (VID-004): an inline {masculine|feminine} pair in Portuguese picks the
   form for the player's obrigado/obrigada setting (SET.playerG: 'f' → feminine, anything else → masculine).
   Lines without a pair must stay exactly as before.
   Run: node tools/test-talk-agreement.js   (pretend screen, no browser, no saves) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

// one pretend page: the content, core and talk.js, with a UI that records every NPC line
const box = { console, URLSearchParams, location: { search: '' }, window: null, document: { querySelector: () => null, createElement: () => ({}), body: {} } };
box.window = box; box.globalThis = box; vm.createContext(box);
const run = (code, f) => vm.runInContext(code, box, { filename: f || 'test' });
const load = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
const files = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
files.filter(f => f.startsWith('content/')).forEach(load);
['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
run(`var U = { keys: {} }, SET = { playerG: 'm' }, PLAN = {}, SAID = [];
  var UI = { talk(l) { SAID.push(l); return Promise.resolve(); }, you() {}, setMood() {}, pause: () => Promise.resolve(),
    choices(p, o) { return Promise.resolve(PLAN.choose(o)); }, amountPanel() { return Promise.resolve({ cents: PLAN.cents }); } };
  sfx = () => {};`);
load('js/talk.js');
const B = run('({ C, line, thanks, Talk, VIDA })'), { C } = B, WHO = C.people.WHO, SLOTS = C.day.SLOTS;
const setG = g => { run(g === undefined ? 'SET = { playerG: "m" }; delete SET.playerG' : `SET.playerG = ${JSON.stringify(g)}`); };
const plain = l => l && { pt: l.pt, en: l.en, chunk: l.chunk };
const ASK_AT = [10, 15], RIGHT_TIME = B.VIDA.clockWords(...ASK_AT);
const ctx = slot => ({ slot, xp() {}, heart() {}, has: () => true, useCard() {}, word() {}, askTime: () => ASK_AT, showTime() {}, flag() {}, job() {} });

// run one step for a person and return what they said: { slot, g, reply (index), win (true/false for a check) }
async function say(pid, st, o) {
  setG(o.g);
  run('SAID = []');
  const p = run('PLAN');
  p.cents = o.win ? st.amount : st.amount + 1;
  p.choose = opts => {
    if (st.ask) return o.reply || 0;
    const right = st.clockNow ? RIGHT_TIME : st.answer;
    const i = opts.findIndex(x => (x.label === right) === !!o.win);
    return i < 0 ? 0 : i;
  };
  await B.Talk.run(pid, { steps: [st] }, ctx(o.slot || 'manha'));
  return run('SAID').map(plain);
}
const has = s => /\{[^{}]*\|/.test(s);   // loose on purpose: anything that might be a pair counts
const G_ALL = ['m', 'f', undefined, 'x', ''];

(async () => {
  // 1 + 2. Jú's line after "É complicado… de muito longe."
  const papo = C.people.TALKS.bia.find(t => t.id === 'bia-papo'), ask = papo.steps.find(s => s.ask);
  eq(ask.replies[0].then[0].say.pt, '{Misterioso|Misteriosa}, hein? Gostei.', 'content: Jú line uses the pair');
  for (const g of ['m', undefined, 'x', '', 'F', 'feminino'])
    eq(await say('bia', ask, { g, reply: 0 }), [{ pt: 'Misterioso, hein? Gostei.', en: 'Mysterious, huh? I like it.' }], `masculine with playerG ${JSON.stringify(g)}`);
  eq(await say('bia', ask, { g: 'f', reply: 0 }), [{ pt: 'Misteriosa, hein? Gostei.', en: 'Mysterious, huh? I like it.' }], 'feminine with playerG "f"');
  // the setting is read when the line is shown, not cached
  eq((await say('bia', ask, { g: 'm', reply: 0 }))[0].pt, 'Misterioso, hein? Gostei.', 'switch back to masculine');

  // 3a. expected strings captured from main (bd20716) before the change, for both settings
  const T = C.people.TALKS, find = (pid, id) => T[pid].find(t => t.id === id).steps;
  const MAIN = [
    ['bia', ask, { reply: 1 }, [{ pt: 'Tranquilo, sem problema.', en: 'No worries, no problem.' }]],
    ['duda', find('duda', 'duda-mano')[0], {}, [{ pt: 'Mano, sabia que aqui em São Paulo a gente fala "mano" pra tudo?', en: 'Dude, did you know here in São Paulo we say "mano" (bro) for everything?', chunk: 'mano' }]],
    ['antonio', find('antonio', 'antonio-horas')[0], { slot: 'manha' }, [{ pt: 'Bom dia, jovem! Senta aqui. Você sabe dizer as horas em português?', en: 'Good morning, young one! Sit here. Can you tell the time in Portuguese?' }]],
    ['antonio', find('antonio', 'antonio-horas')[0], { slot: 'noite' }, [{ pt: 'Boa noite, jovem! Senta aqui. Você sabe dizer as horas em português?', en: 'Good evening, young one! Sit here. Can you tell the time in Portuguese?' }]],
    ['ze', find('ze', 'ze-troco').find(s => s.amount === 850), { win: false }, [{ pt: 'Quase. É oito e cinquenta.', en: "Almost. It's R$ 8,50." }]],
    ['ze', find('ze', 'ze-troco').find(s => s.amount === 850), { win: true }, [{ pt: 'Isso! Simples assim.', en: "That's it! Simple as that." }]],
    ['antonio', find('antonio', 'antonio-relogio').find(s => s.clockNow), { win: true }, [{ pt: 'Ah! São dez e quinze. Obrigado!', en: 'Ah! 10:15. Thank you!' }]],
    ['antonio', find('antonio', 'antonio-relogio').find(s => s.clockNow), { win: false }, [{ pt: 'Hmm? Olha ali o relógio do parque! São dez e quinze.', en: 'Hmm? Look at the park clock: 10:15.' }]]
  ];
  for (const [pid, st, o, want] of MAIN) for (const g of ['m', 'f'])
    eq(await say(pid, st, { ...o, g }), want, `main output: ${pid} ${JSON.stringify(want[0].pt)} (playerG ${g})`);

  // 3b. every NPC line in content/people.js without a pair: same output as before the change (the old path was
  // line(template, slots) with the speaker's own obrigado), for every time slot and setting
  const oldSay = (P, slot, l) => { const sl = SLOTS.find(x => x.id === slot) || SLOTS[0]; return plain(B.line(l, { obrigado: B.thanks(P.g), hello: sl.hello }, { hello: sl.helloEn, helloEn: sl.helloEn })); };
  const oldReact = (P, l, right, rightEn) => plain(B.line(l, { right, obrigado: B.thanks(P.g) }, { right: rightEn || right }));
  let lines = 0;
  for (const [pid, talks] of Object.entries(T)) for (const t of talks) for (const st of t.steps) {
    const P = WHO[pid];
    for (const g of G_ALL) for (const sl of SLOTS) {
      if (st.say && !has(st.say.pt)) { lines++; eq(await say(pid, st, { g, slot: sl.id }), [oldSay(P, sl.id, st.say)], `${t.id} say (${g}, ${sl.id})`); }
      if (st.ask) for (let r = 0; r < st.replies.length; r++) {
        const then = (st.replies[r].then || []).filter(s => s.say);
        if (then.some(s => has(s.say.pt))) continue;
        lines++; eq(await say(pid, st, { g, slot: sl.id, reply: r }), then.map(s => oldSay(P, sl.id, s.say)), `${t.id} reply ${r} (${g}, ${sl.id})`);
      }
    }
    for (const g of G_ALL) for (const win of [true, false]) {
      const l = win ? st.right : st.wrong;
      if (!l || has(l.pt)) continue;
      let want;
      if (st.amount != null) want = oldReact(P, l, B.VIDA.num.money(st.amount), B.VIDA.num.digits(st.amount));
      else if (st.pick) want = oldReact(P, l, st.show || st.answer);
      else if (st.clockNow) want = oldReact(P, l, RIGHT_TIME, B.VIDA.clockDigits(...ASK_AT));
      else continue;
      lines++; eq(await say(pid, st, { g, win }), [want], `${t.id} feedback ${win ? 'right' : 'wrong'} (${g})`);
    }
  }
  ok(lines > 50, `walked the pair-free lines (${lines})`);
  const allPt = [];
  const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.pt === 'string') allPt.push(x.pt); Object.values(x).forEach(walk); } };
  walk(C.people);
  eq(allPt.filter(has), ['{Misterioso|Misteriosa}, hein? Gostei.'], 'only one line in people.js has a pair');

  // 4. the formatter, through the real say and feedback paths
  const S = (pt, en, chunk) => ({ say: { pt, en: en || 'EN {x|y}', ...(chunk ? { chunk } : {}) } });
  const pt = async (pid, st, o) => (await say(pid, st, o)).map(l => l.pt);
  for (const [g, want] of [['m', 'Pronto? Cansado, hein?'], ['f', 'Pronta? Cansada, hein?']])
    eq(await pt('ze', S('{Pronto|Pronta}? {Cansado|Cansada}, hein?'), { g }), [want], `two pairs in one line (${g})`);
  eq(await pt('ze', S('{hello}, {novo|nova} por aqui? {Bem-vindo|Bem-vinda}!'), { g: 'f', slot: 'tarde' }), ['Boa tarde, nova por aqui? Bem-vinda!'], 'pair beside {hello}');
  eq(await pt('ze', S('{novo|nova} aqui, {obrigado}.'), { g: 'f' }), ['nova aqui, obrigado.'], 'pair keeps its own case; slot after it mid-sentence stays lower case');
  eq(await pt('ze', S('{Pronto|Pronta}. {obrigado}!'), { g: 'f' }), ['Pronta. Obrigado!'], 'slot after a resolved sentence gets its capital');
  eq(await pt('ze', S('{obrigado}, {querido|querida}!'), { g: 'f' }), ['Obrigado, querida!'], '{obrigado} still reaches fill() with the speaker gender (Seu Zé)');
  eq(await pt('bia', S('{obrigado}, {querido|querida}!'), { g: 'm' }), ['Obrigada, querido!'], '{obrigado} still reaches fill() with the speaker gender (Jú)');
  eq(await pt('ze', S('{ÓTIMO|ÓTIMA}. {o senhor|a senhora}'), { g: 'f' }), ['ÓTIMA. a senhora'], 'case and multi-word alternatives kept');
  for (const bad of ['{|nova}', '{novo|}', '{novo|{nova}}', '{{novo|nova}}', '{novo\n|nova}', '{novo|\nnova}', '{novo|nova|novx}', '{novo nova}', '{|}'])
    for (const g of ['m', 'f']) eq(await pt('ze', S(`Oi ${bad} aqui.`), { g }), [`Oi ${bad} aqui.`], `malformed left alone: ${JSON.stringify(bad)} (${g})`);
  // a good-looking pair inside a malformed or unclosed group stays as written too (review finding 1)
  const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
  const inside = [
    ['{novo|prefixo {velho|velha} fim}', '{novo|prefixo {velho|velha} fim}'],
    ['{novo|{velho|velha}}', '{novo|{velho|velha}}'],
    ['{a {velho|velha}', '{a {velho|velha}'],
    ['{novo|nova}}', '{novo|nova}}'],
    ['{novo|nova', '{novo|nova'],
    // Unicode line and paragraph separators are line breaks: rejected like \n and \r (review finding 2)
    [`{novo${LS}|nova}`, `{novo${LS}|nova}`], [`{novo|${LS}nova}`, `{novo|${LS}nova}`],
    [`{novo${PS}|nova}`, `{novo${PS}|nova}`], [`{novo|no${PS}va}`, `{novo|no${PS}va}`]
  ];
  for (const [src, want] of inside) for (const g of ['m', 'f'])
    eq(await pt('ze', S(`Oi ${src} aqui.`), { g }), [`Oi ${want} aqui.`], `malformed left alone: ${JSON.stringify(src)} (${g})`);
  eq(await pt('ze', S('x} {novo|nova} {a|{b}} {Velho|Velha}.'), { g: 'f' }), ['x} nova {a|{b}} Velha.'], 'good pairs around a malformed group still resolve (f)');
  eq(await pt('ze', S('x} {novo|nova} {a|{b}} {Velho|Velha}.'), { g: 'm' }), ['x} novo {a|{b}} Velho.'], 'good pairs around a malformed group still resolve (m)');
  const en = await say('ze', S('{Pronto|Pronta}!', 'Ready {x|y}!', 'pronto {a|b}'), { g: 'f' });
  eq(en, [{ pt: 'Pronta!', en: 'Ready {x|y}!', chunk: 'pronto {a|b}' }], 'English and chunk stay as authored');
  // nested then inside an ask reply
  const nested = { ask: 'A', replies: [{ pt: 'x', en: 'x', then: [S('{Esperto|Esperta}!'), S('Valeu.', 'Thanks.')] }] };
  eq(await pt('ze', nested, { g: 'f' }), ['Esperta!', 'Valeu.'], 'nested then (f)');
  eq(await pt('ze', nested, { g: 'm' }), ['Esperto!', 'Valeu.'], 'nested then (m)');
  // feedback in react(): success and failure, all three check kinds
  const fb = { right: { pt: '{Esperto|Esperta}! {right}.', en: 'R' }, wrong: { pt: 'Quase, {querido|querida}: {right}. {obrigado}!', en: 'Almost. It\'s {right}.' } };
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  const checks = [['amount', { amount: 850, ...fb }, 'Oito e cinquenta', 'oito e cinquenta'], ['pick', { pick: 'P', options: ['uma', 'duas'], answer: 'uma', ...fb }, 'Uma', 'uma'], ['clockNow', { clockNow: true, prompt: 'P', ...fb }, Cap(RIGHT_TIME), RIGHT_TIME]];
  for (const [kind, st, rightCap, right] of checks) {
    eq(await pt('ze', st, { g: 'f', win: true }), [`Esperta! ${rightCap}.`], `${kind} success feedback (f)`);
    eq(await pt('ze', st, { g: 'm', win: true }), [`Esperto! ${rightCap}.`], `${kind} success feedback (m)`);
    eq(await pt('ze', st, { g: 'f', win: false }), [`Quase, querida: ${right}. Obrigado!`], `${kind} failure feedback (f)`);
    eq(await pt('bia', st, { g: 'm', win: false }), [`Quase, querido: ${right}. Obrigada!`], `${kind} failure feedback (m)`);
  }

  console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} talk agreement checks pass`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e.stack || e)); process.exit(1); });
