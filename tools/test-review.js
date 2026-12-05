#!/usr/bin/env node
/* Tests the night review's answer reader and picker. Run: node tools/test-review.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { console }; box.window = box; box.globalThis = box; vm.createContext(box);
for (const f of ['content/items', 'content/numbers', 'content/day', 'content/review', 'js/numbers', 'js/clock', 'js/check', 'js/reviewpick'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8'), box, { filename: f });
const V = box.VIDA, K = V.check, P = V.reviewPick;
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const ph = (id, sit = 0) => ({ kind: 'phrase', id, sit }), or = (item, k) => ({ kind: 'order', item, n: k }), pr = c => ({ kind: 'price', cents: c }), ti = (h, m) => ({ kind: 'time', at: [h, m] });
const T = (q, kind, ...list) => list.forEach(t => { const r = K.check(q, t); ok(r.kind === kind, `"${t}" is ${r.kind}, wanted ${kind}`); });

// good answers
T(ph('quanto-e'), 'right', 'Quanto é a coxinha?', 'quanto custa essa coxinha, por favor?', 'Oi, quanto tá a coxinha', 'a coxinha é quanto?');
T(ph('troco'), 'right', 'Tem troco?', 'tem troco pra cinquenta?');
T(ph('posso', 1), 'right', 'posso experimentar?', 'Posso provar essa camisa?');
T(ph('bom-dia', 1), 'right', 'Boa tarde!');
T(ph('de-onde'), 'right', 'De onde você é?', 'você é de onde');
T(ph('ate-amanha'), 'right', 'ate amanha');
T(or('pao-de-queijo', 2), 'right', 'me vê dois pães de queijo', 'Eu quero dois paes de queijo, por favor', 'dois pães de queijo', 'vou querer dois pães de queijo pra viagem', 'me vê só dois pães de queijo');
T(or('agua', 2), 'right', 'duas águas', 'queria duas águas');
T(or('cafezinho', 1), 'right', 'um cafezinho', 'me dá um cafezinho');
T(pr(850), 'right', 'oito e cinquenta', 'oito reais e cinquenta centavos', 'são oito e cinquenta');
T(pr(1400), 'right', 'quatorze reais', 'catorze');
T(ti(8, 30), 'right', 'oito e meia', 'São oito e meia.', 'oito e trinta', 'são oito e meia da manhã');
T(ti(8, 45), 'right', 'quinze pras nove', 'oito e quarenta e cinco');
T(ti(12, 30), 'right', 'meio-dia e meia', 'é meio-dia e meia');
T(ti(13, 0), 'right', 'é uma hora', 'uma da tarde', 'treze horas');
T(ti(12, 45), 'right', 'quinze pra uma');
T(ti(11, 45), 'right', 'quinze pro meio-dia');
T(ti(20, 0), 'right', 'oito da noite', 'são vinte horas');
// polite words and names
T(ph('que-horas'), 'right', 'com licença, que horas são?', 'Desculpa, que horas são?', 'moço, que horas são?', 'Boa tarde, que horas são, seu Zé?');
T(ph('bom-dia', 1), 'right', 'boa tarde, Dona Keiko'); T(ph('bom-dia'), 'right', 'bom dia, seu Zé');
T(ph('ate-amanha'), 'right', 'até amanhã, seu Zé'); T(ph('prazer'), 'right', 'prazer, eu sou o Alex', 'muito prazer, meu nome é Ana');
T(or('agua', 2), 'right', 'me vê duas águas, obrigado', 'bom dia, me vê duas águas'); T(ph('nome'), 'right', 'como se chama?', 'qual o nome?', 'Qual é o seu nome, moça?');
T(ph('pra-viagem'), 'right', 'quero pra viagem'); T(ph('quanto-e'), 'right', 'quanto a coxinha custa?');
T(ti(12, 30), 'right', 'doze e meia', 'doze e trinta', 'são doze e meia'); T(ti(12, 0), 'right', 'doze horas', 'são doze horas');
T(ph('bom-dia', 1), 'mistake', 'bom dia, Dona Keiko'); T(or('agua', 2), 'mistake', 'dois águas, obrigado'); T(pr(2500), 'mistake', 'vinte cinco reais');
ok(K.check(pr(2500), 'vinte cinco').why.startsWith('Add "e"'), 'says the "e" is missing');
T(pr(2550), 'right', 'vinte e cinco e cinquenta'); T(ph('prazer'), 'unknown', 'eu sou o Alex');
// known mistakes
T(ph('quanto-e'), 'mistake', 'quando é a coxinha', 'quanto é o coxinha');
T(ph('de-onde'), 'mistake', 'onde você é');
T(ph('bom-dia', 1), 'mistake', 'bom tarde', 'bom dia');
T(ph('posso'), 'mistake', 'posso tentar');
T(ph('troco'), 'mistake', 'tem mudança');
T(or('agua', 2), 'mistake', 'dois águas', 'dois água', 'três águas', 'me vê um agua');
T(or('pao-de-queijo', 2), 'mistake', 'duas pães de queijo', 'dois cafezinhos');
T(pr(850), 'mistake', 'sete e cinquenta', 'oito e quinze');
T(ti(13, 0), 'mistake', 'são uma hora');
T(ti(8, 30), 'mistake', 'sete e meia', 'oito e meia da noite');
// right answers the audit found rejected
for (const sit of [0, 1]) T(ph('quanto-e', sit), 'right', 'Quanto custa?', 'Quanto é?', 'Quanto é isso?', 'quanto tá?', 'Quanto custa isso, por favor?');
T(ph('troco'), 'right', 'Tem troco pra cinquenta reais?', 'Você tem troco para cinquenta?', 'cê tem troco pra cinquenta?', 'Só tenho cinquenta reais. Tem troco?');
T(ph('troco', 1), 'right', 'Você tem troco para cem reais?');
T(ph('troco'), 'digits', 'Tem troco pra 50?', 'Tem troco para R$ 50?'); T(ph('troco', 1), 'digits', 'tem troco pra 100');
T(ph('posso', 1), 'right', 'Posso provar esta camisa?', 'posso experimentar esta?'); T(ph('posso'), 'right', 'posso provar este?');
for (const sit of [0, 1]) T(ph('pra-viagem', sit), 'right', 'Vou levar pra viagem', 'vou levar para viagem', 'é para viagem');
T(ti(12, 45), 'right', 'É quinze pra uma', 'É quinze para uma', 'São quinze pra uma', 'quinze para a uma', 'faltam quinze para uma');
T(ti(11, 45), 'right', 'É quinze pro meio-dia', 'quinze para o meio-dia'); T(ti(8, 45), 'right', 'quinze para as nove', 'São quinze pras nove');
// and still not wrong meanings
T(ph('quanto-e'), 'mistake', 'quando é a coxinha', 'quanto é o coxinha'); T(ph('quanto-e'), 'unknown', 'quanto é o suco de laranja', 'quanto é tudo', 'que horas são', 'quanto');
T(ph('troco'), 'unknown', 'tem troco pra cem', 'tem troco pra cem reais', 'tem troco pra cinquenta centavos', 'não tem troco'); T(ph('troco', 1), 'unknown', 'tem troco pra cinquenta reais');
T(ph('posso', 1), 'unknown', 'posso provar este camisa', 'posso levar esta camisa'); T(ph('posso'), 'mistake', 'pode provar');
T(ph('pra-viagem'), 'mistake', 'para ir', 'para viajar'); T(ph('pra-viagem'), 'unknown', 'vou viajar', 'vou comer aqui'); T(ph('de-nada'), 'mistake', 'para nada');
T(ti(12, 45), 'mistake', 'É quinze pras duas', 'É quinze pro meio-dia', 'É uma e quinze'); T(ti(8, 45), 'unknown', 'É quinze pras nove', 'São faltam quinze pras nove'); T(ti(13, 0), 'mistake', 'É quinze pra uma');
// not understood: never called wrong
T(ph('quanto-e'), 'unknown', 'asdf', 'qual o valor da coxinha');
T(ph('troco', 1), 'unknown', 'tem troco pra cinquenta');
T(ph('prazer'), 'unknown', 'bom te conhecer', 'que legal');
T(or('pao-de-queijo', 2), 'unknown', 'dois pão de queijo', 'aquele ali', 'pão');
T(pr(850), 'unknown', 'oito e meio', 'asdf', 'oito real e cinquenta', 'caro');
T(pr(200), 'unknown', 'dois real');
T(ti(8, 30), 'unknown', 'é oito e meia', 'cedo', 'oito e pouco');
T(ph('nome'), 'unknown', 'fala aí seu nome');
T(ph('de-nada'), 'unknown', 'tranquilo');
// digits and empty
T(pr(850), 'digits', '8,50', 'R$ 8,50'); T(ti(8, 30), 'digits', '8:30'); T(or('agua', 2), 'digits', '2 águas'); T(ph('nome'), 'empty', ' ... ');

// the picker
const day = d => new Date(2026, 0, d, 22);
const g0 = () => ({ day: 1, journal: [], today: { items: ['agua', 'coxinha'], chunks: ['Tem troco?'], amounts: ['oito e cinquenta'], shown: [] } });
const turn = G => { G.journal.push({ day: G.day, ...G.today }); G.day++; G.today = { items: [], chunks: [], amounts: [], shown: [] }; };
for (let k = 0; k < 200; k++) {
  const G = g0(); let t = P.tonight(G, day(1));
  ok(t.list.length === 3, 'day 1 has 3');
  ok(new Set(t.list.map(x => x.key)).size === 3, 'no repeats');
  const first = JSON.stringify(t); G.review = JSON.parse(JSON.stringify(G.review));
  ok(JSON.stringify(P.tonight(G, day(1))) === first, 'a reload keeps the questions');
  const old = t.list; old.forEach(x => P.mark(G, x.key, x.q, 'wrong', day(1))); P.finish(G);
  ok(P.tonight(G, day(1)) === null, 'not twice a night');
  turn(G); G.today.chunks = ['Prazer!', 'De nada', 'pra viagem']; t = P.tonight(G, day(1));
  old.forEach(o => { const x = t.list.find(y => y.key === o.key); ok(x, 'a miss is back the next game night'); ok(x && JSON.stringify(x.q) !== JSON.stringify(o.q), 'with a different question'); });
  ok(t.list.length === 5, 'five when there is enough');
  const keys = t.list.map(x => x.key); t.list.forEach(x => P.mark(G, x.key, x.q, 'right', day(1))); P.finish(G);
  for (let d = 0; d < 4; d++) { turn(G); t = P.tonight(G, day(1)); ok(!t || t.list.every(x => !keys.includes(x.key)), 'right ones wait real days'); P.finish(G); }
  turn(G); t = P.tonight(G, day(2)); ok(t && keys.some(m => t.list.some(x => x.key === m)), 'a real day later they are back');
}
{ // five misses all come back the next game night
  const G = g0(); G.day = 2; ['p:troco', 'o:agua', 'o:coxinha', 'time', 'p:bom-dia'].forEach(k => P.mark({ ...G, day: 1, review: P.state(G) }, k, null, 'wrong', day(1)));
  G.today.chunks.push('Prazer!'); const l = P.pick(G, day(1));
  ok(l.length === 5 && !l.includes('p:prazer') && !l.includes('price:cents'), 'five misses come first');
}
{
  const G = g0(); G.today.shown = ['Tem troco?', 'Só uma coxinha, Dona Ivone.'];
  for (let k = 0; k < 50; k++) { const l = P.pick(G, day(1)); ok(!l.includes('p:troco') && !l.includes('o:coxinha'), 'never what tonight showed'); }
}
{
  const G = g0(), x = P.tonight(G, day(1)).list[0], it = () => G.review.items.time, go = (r, d) => P.mark(G, 'time', {}, r, day(d));
  P.mark(G, x.key, x.q, 'skip', day(1)); ok(!G.review.items[x.key], 'skip leaves it as it was');
  go('right', 1); go('right', 2); ok(it().due === '2026-01-05', 'the second gap is 3 days');
  go('unknown', 5); ok(it().s === 2, 'not understood keeps the gap');
  go('second', 5); ok(it().s === 2, 'a second try keeps the gap');
  go('helped', 5); ok(it().s === 1, 'help lowers it');
  for (let k = 0; k < 100; k++) ok([0, 30].includes(P.ask(g0(), 'time').at[1]), 'whole and half hours before the clock card');
}
{
  const G = g0(); G.day = 3; G.journal = [{ day: 1, items: V.content.items.ITEMS.map(i => i.id), chunks: ['Prazer!', 'De nada'], amounts: ['cem reais'] }];
  const l = P.pick(G, day(1)); ok(l.length === 5, 'an old save fills the review');
  ok(l.filter(k => !['p:troco', 'price:cents'].includes(k)).length >= 2, '2 or more from earlier days');
}
{ // a saved question whose phrase, situation or item is gone from the game
  const gone = [{ key: 'p:gone', q: { kind: 'phrase', id: 'gone', sit: 0 }, tries: 0, help: 0, res: null }, { key: 'p:troco', q: { kind: 'phrase', id: 'troco', sit: 9 }, tries: 1, help: 0, res: null },
    { key: 'o:gone', q: { kind: 'order', item: 'gone', n: 1 }, tries: 0, help: 0, res: null }, { key: 'x' }, null];
  const good = { key: 'time', q: { kind: 'time', at: [8, 0] }, tries: 0, help: 0, res: null };
  const save = list => ({ ...g0(), review: { items: { 'p:gone': { s: 1, due: '2025-01-01', miss: null, last: null }, 'o:gone': { s: 0, due: null, miss: 0 } }, tonight: { day: 1, list }, doneDay: 0 } });
  let G = save([...gone, good]), t = P.tonight(G, day(1));
  ok(t && t.list.length === 1 && t.list[0].key === 'time', 'gone questions are left out, the rest are asked');
  ok(t.list.every(x => K.answer(x.q) && K.check(x.q, 'oi nada')), 'and can be answered');
  G = save(gone); ok(P.tonight(G, day(1)) === null && G.review.doneDay === 1, 'nothing left: the review is over');
  ok(P.pick({ ...save([]), day: 3 }, day(1)).every(k => !/gone/.test(k)), 'gone ids are never picked again');
  for (const r of [undefined, null, 5, {}, { items: null }, { items: {}, tonight: { day: 1 }, doneDay: 0 }]) { G = { ...g0(), review: r }; let e = null; try { P.tonight(G, day(1)); P.finish(G); } catch (x) { e = x; } ok(!e, 'a damaged review does not crash: ' + JSON.stringify(r)); }
}
{ // VID-011: the typed quiz is off (the recap shows instead) but kept: one flag in js/day.js brings it back.
  // Everything above tests the quiz as it runs with the flag on; tools/test-recap.js tests the recap and the quiz screen.
  const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(/const QUIZ = VIDA\.nightQuiz === true;/.test(src('js/day.js')) && /Review\.run\(G, store, QUIZ\)/.test(src('js/day.js')), 'the quiz flag is in js/day.js, off by default');
  ok(/async function run\(G, store, quiz\)[\s\S]*if \(!quiz\) return recap\(G, store\);[\s\S]*P\.tonight\(G, today\(\)\)/.test(src('js/review.js')), 'the quiz code is kept behind the flag');
  ok(src('index.html').includes('content/review.js') && src('index.html').includes('js/reviewpick.js'), 'its content and picker still load');
}
console.log(bad ? `\n${bad} of ${n} failed` : `\nReview OK: ${n} checks`);
process.exit(bad ? 1 : 0);
