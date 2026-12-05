#!/usr/bin/env node
/* Tests the player's counter replies at the Padaria (VID-017, design/learning/VID-017.md). Run: node tools/test-padaria-replies.js
   The new lines word for word, every other field kept (ids, scores, slots, answersThanks, bonus, requires, for, chunks),
   the journal gloss for "Até mais!" (and the old "Até amanhã!" one for older journals), the goodbye help, the help notes
   joined with a line break in js/shift.js, and what the goodbye draw can offer in each slot, with and without thanks. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

const box = {}; box.window = box; vm.createContext(box);
for (const f of ['content/replies.js', 'content/day.js', 'content/help.js']) vm.runInContext(read(f), box, { filename: f });
const C = box.VIDA.content, R = C.replies, row = (k, id) => R[k].find(r => r.id === id);
const fields = r => { const o = Object.assign({}, r); delete o.id; delete o.pt; delete o.en; return o; };

/* ---------- the new lines (pt, en) ---------- */
const NEW = {
  'b-ate': ['Obrigado, até mais!', 'Thanks, see you!'],
  'b-ta': ['Tchau.', 'Bye.'],
  'b-denada': ['De nada! Bom dia!', 'You’re welcome! Have a good day!'],
  'b-denada-t': ['De nada! Boa tarde!', 'You’re welcome! Have a good afternoon!'],
  'b-denada-n': ['De nada! Boa noite!', 'You’re welcome! Have a good night!']
};
Object.entries(NEW).forEach(([id, [pt, en]]) => { const r = row('BYE', id); ok(r, `${id} is still there`); eq([r.pt, r.en], [pt, en], `${id} words`); });
eq([row('GREET', 'g-que').pt, row('GREET', 'g-que').en], ['Que foi?', 'What is it?'], 'g-que: same Portuguese, English carries the impatience');

/* ---------- everything else kept ---------- */
// the fields of each row at Vida 9c64391 (before VID-017); only b-ate's chunk changes, to "Até mais!"
const BEFORE = {
  GREET: { 'g-bomdia': { polite: 2, slot: 'manha', chunk: 'O que vai ser?' }, 'g-bomdia2': { polite: 2, slot: 'manha', chunk: 'Pois não?' },
    'g-boatarde': { polite: 2, slot: 'tarde', chunk: 'Pois não?' }, 'g-boatarde2': { polite: 2, slot: 'tarde' }, 'g-boanoite': { polite: 2, slot: 'noite' },
    'g-boanoite2': { polite: 2, slot: 'noite' }, 'g-fala': { polite: 0 }, 'g-que': { polite: 0 }, 'g-ha': { polite: 0 } },
  BYE: { 'b-volte': { polite: 2, chunk: 'Volte sempre!' }, 'b-denada': { polite: 2, slot: 'manha', chunk: 'De nada', answersThanks: true },
    'b-denada-t': { polite: 2, slot: 'tarde', chunk: 'De nada', answersThanks: true }, 'b-denada-n': { polite: 2, slot: 'noite', chunk: 'De nada', answersThanks: true },
    'b-ate': { polite: 2, chunk: 'Até mais!' }, 'b-ta': { polite: 0 }, 'b-proximo': { polite: 0 },
    'b-total': { polite: 2, bonus: true, requires: 'numeros', for: [2], chunk: 'Deu…' } }
};
for (const k of ['GREET', 'BYE']) {
  eq(R[k].map(r => r.id), Object.keys(BEFORE[k]), `${k}: same ids in the same order`);
  R[k].forEach(r => eq(fields(r), BEFORE[k][r.id], `${r.id}: scores, slot, chunk and flags kept`));
}
eq([row('BYE', 'b-volte').pt, row('BYE', 'b-proximo').pt], ['Obrigado! Volte sempre!', 'Próximo!'], 'kept: Volte sempre, Próximo');
eq([row('BYE', 'b-total').pt, row('BYE', 'b-total').en], ['Deu {total}. Obrigado, volte sempre!', 'That comes to {total}. Thank you, come back soon!'], 'kept: the bonus, {total} in both languages');
eq(R.GREET.filter(r => r.polite === 2).map(r => r.pt.split('! ')[1]).filter((v, i, a) => a.indexOf(v) === i).sort(), ['O que vai ser?', 'Pois não?'], 'greetings: "Pois não?" and "O que vai ser?" across the slots');
ok(!R.BYE.concat(R.GREET).some(r => /pra você|Valeu! Até amanhã|^Tá\.$/.test(r.pt)), 'none of the old lines are left');
ok(!R.BYE.concat(R.GREET).some(r => /obrigada/i.test(r.pt)), 'the player (a man) says "obrigado"');

/* ---------- journal and help ---------- */
const GL = C.day.GLOSSARY;
eq(GL['Até mais!'], 'See you!', 'journal gloss for "Até mais!"');
eq(GL['Até amanhã!'], 'See you tomorrow!', 'old journals: "Até amanhã!" still glossed');
['De nada', 'Deu…', 'Volte sempre!'].forEach(c => ok(GL[c], `journal gloss kept for ${c}`));
ok(/"Até mais!"/.test(C.help.bye) && !/Até amanhã/.test(C.help.bye), 'goodbye help models "Até mais!" as the general farewell');
ok(/"Deu…"/.test(C.help.bye) && /"Volte sempre!"/.test(C.help.bye), 'goodbye help still has "Volte sempre!" and "Deu…"');

/* ---------- js/shift.js ---------- */
const S = read('js/shift.js');
ok(S.includes("{ note: C.help.greetAll + '\\n' + C.help.polite }"), 'Greet them: help notes joined with a line break');
ok(S.includes("{ note: C.help.bye + '\\n' + C.help.polite }"), 'Say goodbye / Finish the order: help notes joined with a line break');
ok(!/C\.help\.\w+ \+ ' ' \+ C\.help/.test(S), 'no help notes joined with a space');
// the goodbye draw (same rule as js/shift.js): one warm reply that fits the slot (a thanks-only one only after thanks), one curt, the bonus
const DRAW = "let bOpts = [pick(B.filter(r => r.polite === 2 && !r.bonus && fits(r) && (!r.answersThanks || thanked))), pick(B.filter(r => !r.polite))];";
ok(S.includes(DRAW), 'js/shift.js draws one warm and one curt goodbye (both flows)');
for (const slot of ['manha', 'tarde', 'noite']) for (const thanked of [false, true]) {
  const fits = r => !r.slot || r.slot === slot;
  const warm = R.BYE.filter(r => r.polite === 2 && !r.bonus && fits(r) && (!r.answersThanks || thanked)).map(r => r.pt);
  const curt = R.BYE.filter(r => !r.polite).map(r => r.pt);
  const thanks = { manha: 'De nada! Bom dia!', tarde: 'De nada! Boa tarde!', noite: 'De nada! Boa noite!' }[slot];
  eq(warm, ['Obrigado! Volte sempre!', ...(thanked ? [thanks] : []), 'Obrigado, até mais!'], `${slot}, ${thanked ? 'after thanks' : 'no thanks'}: warm goodbyes`);
  eq(curt, ['Tchau.', 'Próximo!'], `${slot}: curt goodbyes`);
}

console.log(bad ? `\n${bad} of ${n} checks FAILED` : `\nPadaria replies OK: ${n} checks`);
process.exit(bad ? 1 : 0);
