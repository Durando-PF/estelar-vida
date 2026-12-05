#!/usr/bin/env node
/* Tests the VID-008 Padaria wording (data only): the approved lines are there, the dropped ones are gone, and every
   Padaria line fills its {slots} the way js/shift.js fills them, in all three time slots, for every customer
   (older and younger, m and f), for both player settings, and for exact and excess cash.
   Run: node tools/test-padaria-wording.js   (pretend page, no browser, no saves) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };

// one pretend page: the content plus the helpers shift.js uses
const box = { console, URLSearchParams, location: { search: '' }, window: null, document: { querySelector: () => null, createElement: () => ({}), body: {} } };
box.window = box; box.globalThis = box; vm.createContext(box);
const run = (code, f) => vm.runInContext(code, box, { filename: f || 'test' });
const load = f => run(fs.readFileSync(path.join(ROOT, f), 'utf8'), f);
const files = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
files.filter(f => f.startsWith('content/')).forEach(load);
['js/numbers.js', 'js/clock.js', 'js/core.js'].forEach(load);
const { C, line, fill, thanks, art, esse, qtyPt, qtyEn, listPt, listEn, N } =
  run('({ C, line, fill, thanks, art, esse, qtyPt, qtyEn, listPt, listEn, N: VIDA.num })');
const CU = C.customers, R = CU.REACT, SLOTS = C.day.SLOTS, ITEMS = C.items.ITEMS, PEOPLE = CU.PEOPLE;

// a filled line is clean: no slot left, no "undefined", no empty slot, starts with a capital (or a quote/ellipsis)
const clean = (l, where) => {
  for (const k of ['pt', 'en']) {
    const s = l[k];
    ok(typeof s === 'string' && s.length, `${where} ${k}: empty`);
    ok(!/[{}]/.test(s), `${where} ${k}: slot left in "${s}"`);
    ok(!/undefined|null|NaN/.test(s), `${where} ${k}: bad value in "${s}"`);
    ok(!/\s[,.!?]/.test(s) && !/\s{2}/.test(s), `${where} ${k}: spacing in "${s}"`);
    ok(/^[A-ZÀ-Ú"“…]/.test(s), `${where} ${k}: no capital at start of "${s}"`);
  }
};
const has = (pool, pt) => pool.filter(l => l.pt === pt).length;

/* ---------- 1. the approved wording is in, the dropped lines are out ---------- */
const want = [
  [CU.ORDER, 'Me vê {order} pra viagem, por favor.', 'Can I get {order} to go, please?'],
  [CU.ORDER, 'Me vê {order}, por favor?', 'Can I get {order}, please?'],
  [CU.ORDER, 'Me vê {order}, por favor.', 'Can I get {order}, please?'],
  [CU.PAY, 'Tá aqui, {paid}.', 'Here you go, {paid}.'],
  [R.wrongTime.tarde, '{said}? Já é de tarde. Boa tarde!', "{said}? It's already afternoon. Good afternoon!"],
  [R.curt, 'Opa, {hello}! Tudo bem?', 'Hey, {hello}! How are you?'],
  [R.curt, 'Que tal dizer {hello}?', 'How about saying {hello}?'],
  [CU.HELLO.manha, 'Bom dia! Hoje tá fresquinho, né?'], [CU.HELLO.tarde, 'Boa tarde! Passei aqui rapidinho.'],
  [CU.HELLO.tarde, 'Olá, boa tarde! Como vai?'], [CU.HELLO.noite, 'Boa noite! Tudo bem por aí?'], [CU.HELLO.noite, 'Olá! Boa noite.'],
  [CU.PRICE, 'Só pra saber, quanto custa {o_item}?'], [CU.TOTAL, 'Quanto deu no total?'],
  [CU.PAY, 'Vou pagar em dinheiro. Tá aqui: {paid}.'], [CU.PAY, 'Em dinheiro: {paid}.'],
  [R.bye, '{obrigado} pela ajuda. Até logo!'], [R.bye, 'Valeu pela ajuda! Tchau!'],
  [R.byeHappy, 'Foi rápido, hein? {obrigado}! Até mais!'], [R.byeHappy, 'Que bom! Valeu pelo atendimento. Tchau!'],
  [R.byeCurt, 'Ah, tá. Até mais.'], [R.byeCurt, 'Certo. Tchau.'], [R.curt, 'Ah, {hello}! Como vai?'],
  [R.wrongTime.manha, '{said}? Ainda é cedo. Bom dia!'], [R.wrongTime.manha, '{said}? Por aqui ainda é de manhã. Bom dia!'],
  [R.wrongTime.tarde, '{said}? Já passou do meio-dia. Boa tarde!'], [R.wrongTime.tarde, '{said}? A essa hora, é boa tarde!'],
  [R.wrongTime.noite, '{said}? A essa hora, é boa noite!'], [R.wrongTime.noite, '{said}? Já escureceu. Boa noite!'],
  [C.people.SMALL.ze, 'O pão acabou de sair do forno.'], [C.people.SMALL.ze, 'Hoje o café tá saindo sem parar.'],
  // kept unchanged
  [CU.PRICE, 'E {esse} aqui, é quanto?'], [CU.PAY, 'Só tenho {paid}. Tem troco?']
];
want.forEach(([pool, pt, en]) => {
  ok(has(pool, pt) === 1, `"${pt}" should be there exactly once (found ${has(pool, pt)})`);
  if (en) ok(pool.some(l => l.pt === pt && l.en === en), `"${pt}" English should be "${en}"`);
});
const gone = [[CU.PAY, 'Toma, {paid}.'], [CU.ORDER, 'Me vê {order}? É pra viagem.'], [R.wrongTime.tarde, '{said}? Agora é boa tarde, né?'],
  [R.curt, 'Nossa… {hello} pra você também, né?'], [R.curt, 'Hmm. Acordou de mau humor, é?'], [CU.ORDER, 'Pode me ver {order}, por favor?'],
  [R.curt, 'Que tal um “{hello}”?']];
gone.forEach(([pool, pt]) => ok(!has(pool, pt), `"${pt}" should be gone`));
ok(CU.ORDER.find(l => l.pt.includes('pra viagem')).chunk === 'pra viagem', 'takeaway order keeps chunk "pra viagem"');
ok(CU.PAY.find(l => l.pt.includes('Tem troco?')).chunk === 'Tem troco?', '"Tem troco?" keeps its chunk');
// flags as agreed: casual only on the slangy "Valeu" lines, thanks on every line that thanks
const flag = (pool, pt, f) => pool.find(l => l.pt === pt)[f];
ok(flag(R.bye, '{obrigado} pela ajuda. Até logo!', 'thanks') && !flag(R.bye, '{obrigado} pela ajuda. Até logo!', 'casual'), 'formal bye: thanks, not casual');
ok(flag(R.bye, 'Valeu pela ajuda! Tchau!', 'thanks') && flag(R.bye, 'Valeu pela ajuda! Tchau!', 'casual'), 'Valeu bye: thanks + casual');
ok(flag(R.byeHappy, 'Foi rápido, hein? {obrigado}! Até mais!', 'thanks') && !flag(R.byeHappy, 'Foi rápido, hein? {obrigado}! Até mais!', 'casual'), 'Foi rápido: thanks, not casual');
ok(flag(R.byeHappy, 'Que bom! Valeu pelo atendimento. Tchau!', 'thanks') && flag(R.byeHappy, 'Que bom! Valeu pelo atendimento. Tchau!', 'casual'), 'Que bom: thanks + casual');

// Seu Zé's two lesson lines (rows 6, 7)
const zeSteps = C.people.TALKS.ze.find(t => t.id === 'ze-troco').steps.filter(s => s.say).map(s => s.say);
ok(zeSteps.some(s => s.pt === 'Aqui no balcão, dá pra falar "seis e cinquenta" em vez de "seis reais e cinquenta centavos".' && s.chunk === 'seis e cinquenta'), 'Seu Zé row 6');
ok(zeSteps.some(s => s.pt === 'Pronto. Agora você pode atender quem paga em dinheiro. Pra dizer o total, começa com "Deu…".' && s.chunk === 'Deu…'), 'Seu Zé row 7');
zeSteps.concat(C.people.SMALL.ze).forEach((s, i) => clean(line(s, {}), `Seu Zé line ${i}`));
// VID-013 removed the VID-004 {masculine|feminine} pairs: the player is always a man
ok((fs.readFileSync(path.join(ROOT, 'content/people.js'), 'utf8').match(/\{[^{}|]*\|[^{}|]*\}/g) || []).length === 0, 'people.js has no player agreement pairs');

/* ---------- 2. every Padaria line fills, the way shift.js fills it ---------- */
const P = (p, extra) => Object.assign({ obrigado: thanks(p.g) }, extra);
const react = (key, p) => { const all = R[key], okk = p.older ? all.filter(l => !l.casual) : all; return okk.length ? okk : all; };
const orders = [[[ITEMS[0], 1]], [[ITEMS[1], 3]], [[ITEMS[2], 2], [ITEMS[3], 1], [ITEMS[4], 3]]].map(o => o.map(([it, q]) => ({ it, q })));
const notes = C.shift.notes.map(N.toCents);
const payWith = (cents, second) => { const ns = notes.filter(v => v > cents); return ns.length ? ns[second && ns.length > 1 ? 1 : 0] : Math.ceil(cents / 10000) * 10000; };
const totals = [350, 650, 1200, 1990, 4550];
ok(PEOPLE.some(p => p.older) && PEOPLE.some(p => !p.older), 'there are older and younger customers to test');

for (const s of SLOTS) {
  const hello4 = [{ hello: s.hello.toLowerCase() }, { hello: s.helloEn.toLowerCase() }];
  const wrongSaid = C.replies.GREET.filter(r => r.polite === 2 && r.slot && r.slot !== s.id).map(r => r.pt.split('!')[0]);
  for (const person of PEOPLE) {
    const who = `${s.id}/${person.id}`;
    CU.HELLO[s.id].forEach(h => clean(line(h, P(person)), `${who} HELLO "${h.pt}"`));
    R.wrongTime[s.id].forEach(t => wrongSaid.forEach(said => {
      const l = line(t, { said }); clean(l, `${who} wrongTime "${t.pt}"`);
      ok(l.pt.startsWith(said + '?') && l.en.startsWith(said + '?'), `${who} wrongTime keeps what the player said: "${l.pt}"`);
      ok(l.pt.toLowerCase().includes(s.hello.toLowerCase()), `${who} wrongTime gives "${s.hello}": "${l.pt}"`);
    }));
    R.curt.forEach(t => {
      const l = line(t, ...hello4); clean(l, `${who} curt "${t.pt}"`);
      ok(l.pt.includes(s.hello.toLowerCase()) && l.en.includes(s.helloEn.toLowerCase()), `${who} curt has the slot greeting: "${l.pt}" / "${l.en}"`);
    });
    ITEMS.forEach(it => CU.PRICE.forEach(t => {
      const l = line(t, P(person, { o_item: art(it) + ' ' + it.pt, esse: esse(it), item: it.pt }), { item: it.en }); clean(l, `${who} PRICE "${t.pt}" ${it.id}`);
      if (t.pt.includes('{o_item}')) ok(l.pt.includes(art(it) + ' ' + it.pt), `${who} PRICE names the item: "${l.pt}"`);
    }));
    orders.forEach(o => CU.ORDER.forEach(t => {
      const op = listPt(o.map(x => qtyPt(x.it, x.q))), oe = listEn(o.map(x => qtyEn(x.it, x.q)));
      const l = line(t, P(person, { order: op }), { order: oe }); clean(l, `${who} ORDER "${t.pt}"`);
      ok(l.pt.includes(op) && l.en.includes(oe), `${who} ORDER keeps the whole order: "${l.pt}"`);
    }));
    CU.TOTAL.forEach(t => clean(line(t, P(person)), `${who} TOTAL "${t.pt}"`));
    totals.forEach(total => [['exact', total], ['excess', payWith(total)], ['excess2', payWith(total, true)]].forEach(([kind, paid]) => CU.PAY.forEach(t => {
      const l = line(t, { paid: N.money(paid) }, { paid: N.digits(paid) }); clean(l, `${who} PAY ${kind} ${paid} "${t.pt}"`);
      ok(l.pt.includes(N.money(paid)) && l.en.includes(N.digits(paid)), `${who} PAY ${kind} says the amount: "${l.pt}" / "${l.en}"`);
    })));
    for (const key of ['bye', 'byeHappy']) {
      const pool = react(key, person);
      if (person.older) ok(pool.every(l => !l.casual), `${who} older customer gets no casual ${key}`);
      pool.forEach(t => {
        const l = line(t, P(person)); clean(l, `${who} ${key} "${t.pt}"`);
        if (t.pt.includes('{obrigado}')) ok(l.pt.includes(cap(thanks(person.g))) || l.pt.includes(thanks(person.g)), `${who} ${key} agrees with the customer: "${l.pt}"`);
      });
      ok(pool.some(l => l.thanks), `${who} has a ${key} that thanks (so "De nada" can answer)`);
    }
    R.byeCurt.forEach(t => clean(line(t, {}), `${who} byeCurt "${t.pt}"`));
  }
}
function cap(s) { return s[0].toUpperCase() + s.slice(1); }

console.log(bad ? `${bad} of ${n} checks failed` : `Padaria wording OK (${n} checks)`);
process.exit(bad ? 1 : 0);
