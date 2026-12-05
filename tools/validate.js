#!/usr/bin/env node
/* Content validator for Estelar Vida. Run from the repo folder:  node tools/validate.js
   Loads every content file the way the browser does (plus js/numbers.js) and checks that the data
   is complete and that the game can use it: ids, translations, slots, prices, number words, change, cards.
   Prints problems and exits with code 1 if there are any. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const sandbox = { console }; sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const errors = [], warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// every content/*.js file must be loaded by index.html
for (const f of fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.js')))
  if (!scripts.includes('content/' + f)) err('index.html', `content/${f} is not loaded`);
for (const s of scripts.filter(s => s.startsWith('content/') || ['js/numbers.js', 'js/clock.js', 'js/check.js'].includes(s))) {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), sandbox, { filename: s }); }
  catch (e) { err(s, 'does not load: ' + e.message); }
}
const V = sandbox.VIDA || {}, C = V.content || {}, N = V.num;
for (const k of ['items', 'numbers', 'customers', 'replies', 'shift', 'school', 'day', 'people', 'help', 'story', 'intro', 'review']) if (!C[k]) err('content', `VIDA.content.${k} is missing`);
if (errors.length) finish();

/* ---------- helpers ---------- */
const SLOTS = ['o_item', 'esse', 'item', 'order', 'total', 'paid', 'said', 'right', 'missing', 'extra', 'obrigado', 'time', 'name', 'money', 'rent', 'fee', 'greet', 'greetEn', 'hello', 'helloEn', 'price', 'left'];
const TIMES = ['manha', 'tarde', 'noite'];
function checkLine(where, l, opts) {
  opts = opts || {};
  if (!l || typeof l !== 'object') return err(where, 'not a line object');
  for (const k of ['pt', 'en']) {
    if (typeof l[k] !== 'string' || !l[k].trim()) { err(where, `missing ${k}`); continue; }
    const t = l[k];
    if ((t.match(/\{/g) || []).length !== (t.match(/\}/g) || []).length) err(where, `${k} has unbalanced braces: ${t}`);
    for (const m of t.matchAll(/\{(\w*)\}/g)) if (!SLOTS.includes(m[1])) err(where, `${k} uses unknown slot {${m[1]}}`);
    if (/\s{2,}/.test(t)) warn(where, `${k} has double spaces`);
    if (t !== t.trim()) warn(where, `${k} has spaces at the ends`);
  }
  if (opts.need) for (const s of opts.need) if (!(l.pt || '').includes('{' + s + '}')) err(where, `pt should use {${s}}`);
  if ('chunk' in l && !(typeof l.chunk === 'string' && l.chunk.trim())) err(where, 'empty chunk');
}
function lines(where, arr, opts) {
  if (!Array.isArray(arr) || !arr.length) return err(where, 'needs at least one line');
  arr.forEach((l, i) => checkLine(`${where}[${i}]`, l, opts));
}
function uniqueIds(where, arr) {
  const seen = new Set();
  arr.forEach((x, i) => {
    if (!x.id || typeof x.id !== 'string') err(`${where}[${i}]`, 'missing id');
    else if (seen.has(x.id)) err(`${where}[${i}]`, `duplicate id ${x.id}`);
    else seen.add(x.id);
  });
  return seen;
}

/* ---------- numbers ---------- */
const NUM = C.numbers;
for (let i = 0; i <= 20; i++) if (!NUM.SAY[i]) err('numbers.SAY', `no word for ${i}`);
for (let i = 30; i <= 90; i += 10) if (!NUM.SAY[i]) err('numbers.SAY', `no word for ${i}`);
const known = new Set([...Object.values(NUM.SAY), ...Object.keys(NUM.ALSO)].map(N.strip));
NUM.CONFUSABLE.forEach((p, i) => p.forEach(w => { if (!known.has(N.strip(w))) err(`numbers.CONFUSABLE[${i}]`, `"${w}" is not a number word`); }));
// every amount the till can show (5 centavos to R$ 9.999) reads back from its own words, both ways of saying it
let bad = 0;
for (let c = 5; c <= 999995; c += c < 60000 ? 5 : 115) { // past R$ 600: unpaid rent can grow
  for (const say of [N.money, N.moneyLong]) {
    const w = say(c);
    if (N.parse(w) !== c && bad++ < 5) err('numbers', `"${w}" reads back as ${N.parse(w)}, not ${c}`);
  }
}
for (const [txt, want] of [['seis e cinquenta', 650], ['é seis e cinquenta', 650], ['seis reais e cinquenta centavos', 650], ['6,50', 650], ['R$ 12', 1200], ['doze conto', 1200], ['vinte e cinco', 2500], ['cinquenta centavos', 50], ['um e cinquenta', 150], ['catorze', 1400], ['quatorze reais', 1400], ['tres e quinze', 315], ['dois mil e cem', 210000], ['mil duzentos e dez', 121000], ['banana', null]])
  if (N.parse(txt) !== want) err('numbers', `typed "${txt}" should read as ${want}, got ${N.parse(txt)}`);

/* ---------- items ---------- */
const IT = C.items, cats = uniqueIds('items.CATS', IT.CATS);
IT.CATS.forEach((c, i) => checkLine(`items.CATS[${i}]`, c));
const itemIds = uniqueIds('items.ITEMS', IT.ITEMS);
IT.ITEMS.forEach((it, i) => {
  const w = `items.ITEMS[${i}] ${it.id}`;
  for (const k of ['pt', 'plural', 'en', 'enPlural', 'icon']) if (typeof it[k] !== 'string' || !it[k].trim()) err(w, `missing ${k}`);
  if (!['m', 'f'].includes(it.gender)) err(w, 'gender must be m or f');
  if (!cats.has(it.cat)) err(w, `unknown cat ${it.cat}`);
  if (!(it.price > 0) || Math.abs(it.price * 20 - Math.round(it.price * 20)) > 1e-9) err(w, `price ${it.price} must be a positive multiple of 0.05`);
  else if (N.distractors(N.toCents(it.price), 2).length < 2) err(w, 'cannot make 2 wrong price choices');
  if (it.pt === it.plural) warn(w, 'plural equals singular');
});
if (IT.ITEMS.length < 20 || IT.ITEMS.length > 30) warn('items', `${IT.ITEMS.length} items (plan: 20–30)`);

/* ---------- customers ---------- */
const CU = C.customers;
uniqueIds('customers.PEOPLE', CU.PEOPLE).size;
CU.PEOPLE.forEach((p, i) => {
  const w = `customers.PEOPLE[${i}] ${p.id}`;
  if (!p.name) err(w, 'missing name');
  if (!['m', 'f'].includes(p.g)) err(w, 'g must be m or f');
  for (const k of ['skin', 'hairColor', 'shirt']) if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(p[k] || '')) err(w, `${k} must be a #rgb or #rrggbb colour`);
  if (!['short', 'long', 'bun', 'curly', 'cap', 'bald'].includes(p.hair)) err(w, `unknown hair ${p.hair}`);
});
if (CU.PEOPLE.length < (C.shift.customers || 0)) warn('customers.PEOPLE', 'fewer people than customers per shift: someone comes twice');
TIMES.forEach(t => lines(`customers.HELLO.${t}`, CU.HELLO[t]));
lines('customers.PRICE', CU.PRICE);
CU.PRICE.forEach((l, i) => { if (!/\{(o_item|esse|item)\}/.test(l.pt)) err(`customers.PRICE[${i}]`, 'must name or point at the item ({o_item}, {esse} or {item})'); });
lines('customers.ORDER', CU.ORDER, { need: ['order'] });
lines('customers.TOTAL', CU.TOTAL);
lines('customers.PAY', CU.PAY, { need: ['paid'] });
const REACT_NEED = { curt: [], priceRight: [], priceWrong: ['right'], orderRight: [], orderMissing: ['missing'], orderExtra: ['extra'], orderGiveUp: [],
  totalRight: [], totalWrong: ['right'], bye: [], byeHappy: [], byeCurt: [] };
for (const k in REACT_NEED) lines(`customers.REACT.${k}`, CU.REACT[k], { need: REACT_NEED[k] });
TIMES.forEach(t => lines(`customers.REACT.wrongTime.${t}`, CU.REACT.wrongTime && CU.REACT.wrongTime[t], { need: ['said'] }));

/* ---------- replies ---------- */
const RE = C.replies, cardIds = new Set((C.school.CARDS || []).map(c => c.id));
for (const k of ['GREET', 'BYE']) {
  uniqueIds('replies.' + k, RE[k]);
  RE[k].forEach((r, i) => {
    const w = `replies.${k}[${i}] ${r.id}`;
    checkLine(w, r);
    if (![0, 1, 2].includes(r.polite)) err(w, 'polite must be 0, 1 or 2');
    if (r.slot && !TIMES.includes(r.slot)) err(w, `unknown slot ${r.slot}`);
    if (r.requires && !cardIds.has(r.requires)) err(w, `requires unknown card ${r.requires}`);
    if (r.for && !r.for.every(t => [1, 2, 3].includes(t))) err(w, 'for must list customer types 1–3');
  });
  if (!RE[k].some(r => r.polite === 0)) err('replies.' + k, 'needs a curt reply (polite 0)');
}
TIMES.forEach(t => {
  if (!RE.GREET.some(r => r.polite === 2 && r.slot === t)) err('replies.GREET', `no polite greeting for ${t}`);
  if (!RE.GREET.some(r => r.polite === 2 && r.slot && r.slot !== t)) err('replies.GREET', `no wrong-time greeting to offer in the ${t}`);
  if (!RE.BYE.some(r => r.polite === 2 && !r.bonus && (!r.slot || r.slot === t))) err('replies.BYE', `no polite goodbye for ${t}`);
});
RE.GREET.filter(r => r.slot).forEach(r => { if (!r.pt.includes('!')) err(`replies.GREET ${r.id}`, 'needs "!" after the greeting (the customer quotes the part before it)'); });

/* ---------- shift ---------- */
const SH = C.shift;
if (!(SH.customers >= 5 && SH.customers <= 8)) warn('shift.customers', `${SH.customers} (plan: 5–8)`);
[1, 2, 3].forEach(t => { const s = SH.speed[t]; if (!s || !(s.fast > 0) || !(s.patience > s.fast)) err('shift.speed', `type ${t} needs fast < patience`); if (!(SH.mix[t] > 0)) err('shift.mix', `type ${t} needs a weight`); });
for (const g of ['orderItems', 'changeItems']) {
  const o = SH[g];
  if (!(o.min >= 1 && o.max >= o.min)) err('shift.' + g, 'needs 1 <= min <= max');
  if (o.cats) { o.cats.forEach(c => { if (!cats.has(c)) err('shift.' + g, `unknown cat ${c}`); }); if (IT.ITEMS.filter(it => o.cats.includes(it.cat)).length < o.max) err('shift.' + g, 'not enough items in those cats'); }
}
// pay: a fixed wage, no tips (VID-007); cash: the till works out the change, there is no drawer (VID-006)
if (!(SH.wage > 0) || Math.round(SH.wage * 100) !== SH.wage * 100) err('shift.wage', 'needs a positive amount in whole centavos');
if ('tip' in SH || 'coins' in SH) err('shift', 'tips and the change drawer were removed: no tip or coins');
if (!(SH.notes || []).length || SH.notes.some(v => !(v > 0))) err('shift.notes', 'needs the notes customers pay with');
if (!(SH.exactPay >= 0 && SH.exactPay <= 1)) err('shift.exactPay', 'needs a share from 0 to 1');
if (!SH.receipt || !/\{change\}/.test(SH.receipt.change || '') || !SH.receipt.none) err('shift.receipt', 'needs change (with {change}) and none');
if (!(CU.PAY || []).some(l => !l.change)) err('customers.PAY', 'needs a line without change: true, for exact payment');
['byeHappy', 'bye'].forEach(k => (CU.REACT[k] || []).forEach((l, i) => { if (/gorjeta|\btip\b/i.test(l.pt + ' ' + l.en)) err(`customers.REACT.${k}[${i}]`, 'no tips any more'); }));
if (!SH.verdict.some(v => v.from === 0)) err('shift.verdict', 'needs a line with from: 0');
SH.verdict.forEach((v, i) => checkLine(`shift.verdict[${i}]`, v));
TIMES.forEach(t => checkLine(`shift.intro.${t}`, SH.intro && SH.intro[t]));

/* ---------- school ---------- */
const SC = C.school;
uniqueIds('school.CARDS', SC.CARDS);
SC.CARDS.forEach((c, i) => { const w = `school.CARDS[${i}] ${c.id}`; if (!c.name || !c.pt) err(w, 'needs name and pt'); if (!(c.uses > 0)) err(w, 'uses must be > 0'); if (!c.practice) err(w, 'needs practice (where to practise it, for the card list)'); });

/* ---------- day (step 2) ---------- */
const D = C.day;
if (typeof V.clockWords !== 'function') err('js/clock.js', 'clockWords is missing');
else for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) {
  const t = V.clockWords(h, m, true);
  if (!t || /undefined|null/.test(t)) err('day.clock', `${h}:${m} → "${t}"`);
}
if (V.clockWords) for (const [h, m, want] of [[8, 30, 'São oito e meia'], [13, 0, 'É uma hora'], [12, 0, 'É meio-dia'], [19, 0, 'São sete horas da noite'], [6, 30, 'São seis e meia']])
  if (V.clockWords(h, m, h >= 18) !== want) err('day.clock', `${h}:${m} should be "${want}", got "${V.clockWords(h, m, h >= 18)}"`);
if (!Array.isArray(D.SLOTS) || D.SLOTS.length !== 3) err('day.SLOTS', 'needs morning, afternoon, evening');
(D.SLOTS || []).forEach((sl, i) => { if (!TIMES.includes(sl.id)) err(`day.SLOTS[${i}]`, `unknown slot ${sl.id}`); if (!Array.isArray(sl.time)) err(`day.SLOTS[${i}]`, 'needs time [h, m]'); if (!sl.hello || !sl.helloEn) err(`day.SLOTS[${i}]`, 'needs hello and helloEn (the greeting for this time of day)'); });
for (const k of ['rent', 'startMoney', 'lateFee']) if (!(D[k] >= 0)) err('day.' + k, 'must be a number');
// money balance: one shift alone shouldn't cover the rent, a shift plus a side job should
const bestJob = Math.max(0, ...Object.values((C.people || {}).JOBS || {}).map(j => j.pay + (j.perFlyer || 0) * (j.people || 0)));
if (D.startMoney >= D.rent) warn('day', 'start money already covers the rent');
if (D.startMoney + C.shift.wage >= D.rent + 10) warn('day', "one shift easily covers the rent: side jobs and choices don't matter");
if (D.startMoney + C.shift.wage + bestJob < D.rent - 10) warn('day', 'a shift plus the best side job can never cover the rent');
for (const k of ['alarm', 'wake', 'evening', 'night', 'nap', 'sleep']) checkLine('day.HOME.' + k, D.HOME[k]);
for (const k of ['knock', 'paid', 'laterOk', 'laterCurt']) checkLine('day.RENT.' + k, D.RENT[k]);
checkLine('day.RENT.partial', D.RENT.partial, { need: ['paid'] });
uniqueIds('day.RENT.replies', D.RENT.replies);
D.RENT.replies.forEach((r, i) => checkLine(`day.RENT.replies[${i}]`, r));
if (!D.RENT.replies.some(r => r.pay)) err('day.RENT.replies', 'needs a reply that pays');
if (!D.RENT.replies.some(r => r.later && r.polite)) err('day.RENT.replies', 'needs a polite "can I pay later?"');
for (const t in D.clock.ASK || {}) {
  const sl = D.SLOTS.find(s => s.id === t);
  if (!sl) err('day.clock.ASK', `unknown slot ${t}`);
  else D.clock.ASK[t].forEach(x => { if (x[0] * 60 + x[1] < sl.time[0] * 60 + sl.time[1]) err('day.clock.ASK', `${x.join(':')} is before the ${t} slot starts`); });
}
['me'].forEach(k => { if (!D.PEOPLE[k] || !D.PEOPLE[k].name) err('day.PEOPLE', `missing ${k}`); });
// every phrase the journal can list has an English gloss
const chunks = new Set();
const collect = o => { if (Array.isArray(o)) o.forEach(collect); else if (o && typeof o === 'object') { if (typeof o.chunk === 'string') chunks.add(o.chunk); Object.values(o).forEach(collect); } };
collect([C.customers, C.replies, C.school, D, C.people, C.story]);
chunks.forEach(ch => { if (!D.GLOSSARY[ch]) err('day.GLOSSARY', `no English for the phrase "${ch}"`); });
// places on the map
const placeIds = new Set();
(D.PLACES || []).forEach((p, i) => {
  const w = `day.PLACES[${i}] ${p.id}`;
  if (placeIds.has(p.id)) err(w, 'duplicate id'); placeIds.add(p.id);
  if (!p.pt || !p.en || !p.icon) err(w, 'needs pt, en and icon');
  if (!(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100)) err(w, 'x and y must be 0–100 (% of the map picture: the door)');
  (p.open || []).forEach(t => { if (!TIMES.includes(t)) err(w, `unknown slot ${t}`); });
});
if (!placeIds.has('casa')) err('day.PLACES', 'needs casa (home: naps, bed)');
if (!placeIds.has('padaria')) err('day.PLACES', 'needs padaria (shifts)');
// districts of the São Paulo map: every place sits in one; closed places say so
const distIds = new Set();
(D.DISTRICTS || []).forEach((d, i) => {
  const w = `day.DISTRICTS[${i}] ${d.id}`;
  if (distIds.has(d.id)) err(w, 'duplicate id'); distIds.add(d.id);
  if (!d.pt || !d.en) err(w, 'needs pt and en');
});
(D.PLACES || []).forEach(p => {
  if (!distIds.has(p.district)) err(`day.PLACES ${p.id}`, `unknown district ${p.district}`);
  if (p.open && p.open.length < 3) checkLine(`day.PLACES ${p.id}.closed`, p.closed);
});
// pins must not sit on top of each other (a pin is about 24% wide and 13% tall on a phone)
(D.PLACES || []).forEach((a, i) => (D.PLACES || []).slice(i + 1).forEach(b => {
  if (Math.abs(a.x - b.x) < 24 && Math.abs(a.y - b.y) < 13) warn('day.PLACES', `pins ${a.id} and ${b.id} overlap on a phone`);
}));
// painted portraits: the file must exist (people without one get the shape portrait)
Object.entries((C.people || {}).WHO || {}).forEach(([id, w]) => {
  const img = w.look && w.look.img;
  if (img && !require('fs').existsSync(require('path').join(__dirname, '..', img))) err(`people.WHO.${id}`, `missing picture ${img}`);
});
[['shift.boss', (C.shift || {}).boss]].forEach(([w, b]) => {
  const img = b && b.look && b.look.img;
  if (img && !require('fs').existsSync(require('path').join(__dirname, '..', img))) err(w, `missing picture ${img}`);
});
// help: the ❔ notes
const H = C.help || {};
for (const k of ['money', 'change', 'clock', 'greetAll', 'polite', 'bye', 'rent', 'talk']) if (typeof H[k] !== 'string' || H[k].length < 10) err('help.' + k, 'missing note');
TIMES.forEach(t => { if (!(H.greet || {})[t]) err('help.greet', `missing ${t}`); });

/* ---------- people, talks, side jobs ---------- */
const PE = C.people || {};
{
  const cardIdsAll = new Set(SC.CARDS.map(c => c.id)), taught = new Set(), offered = new Set(), talkIds = new Set(), flagsSet = new Set(), needs = [];
  for (const id in PE.WHO || {}) {
    const p = PE.WHO[id], w = `people.WHO.${id}`;
    if (!p.name || !['m', 'f'].includes(p.g)) err(w, 'needs name and g (m|f)');
    if (!placeIds.has(p.place)) err(w, `unknown place ${p.place}`);
    if (!Array.isArray(p.when) || !p.when.length || !p.when.every(t => TIMES.includes(t))) err(w, 'when must list time slots');
    if (!p.look || !['skin', 'hairColor', 'shirt'].every(k => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(p.look[k] || ''))) err(w, 'look needs skin, hairColor, shirt colours');
    lines(`people.SMALL.${id}`, (PE.SMALL || {})[id]);
  }
  if (!(PE.WHO || {}).ivone) err('people.WHO', 'needs ivone (she collects the rent)');
  const stepCheck = (w, st) => {
    const kinds = ['say', 'ask', 'amount', 'pick', 'clockNow', 'card', 'job', 'flag', 'payDebt'].filter(k => st[k] != null);
    if (kinds.length !== 1) return err(w, `a step needs exactly one of say/ask/amount/pick/clockNow/card/job/flag/payDebt (has ${kinds.join(', ') || 'none'})`);
    if (kinds[0] === 'flag') flagsSet.add(st.flag);
    const k = kinds[0];
    if (k === 'say') { checkLine(w, st.say); if (/(Bom dia|Boa tarde|Boa noite)/i.test(st.say.pt)) err(w, 'a time-of-day greeting here is wrong at other times: use {hello}'); }
    if (k === 'ask') {
      if (!Array.isArray(st.replies) || st.replies.length < 2) err(w, 'ask needs 2+ replies');
      (st.replies || []).forEach((r, j) => {
        checkLine(`${w} reply ${j}`, r);
        if (r.requires && !cardIdsAll.has(r.requires)) err(`${w} reply ${j}`, `requires unknown card ${r.requires}`);
        (r.then || []).forEach((t, n) => stepCheck(`${w} reply ${j} then ${n}`, t));
      });
      if (!(st.replies || []).some(r => r.hearts > 0)) warn(w, 'no reply earns friendship');
    }
    if (k === 'amount' || k === 'pick' || k === 'clockNow') {
      checkLine(w + ' right', st.right); checkLine(w + ' wrong', st.wrong, { need: ['right'] });
      if (k !== 'pick' && !st.prompt) err(w, 'needs a prompt');
    }
    if (k === 'amount' && !(st.amount > 0 && N.distractors(st.amount, 2).length === 2)) err(w, 'amount must be > 0 with 2 wrong choices');
    if (k === 'pick' && (!Array.isArray(st.options) || st.options.length < 2 || !st.options.includes(st.answer))) err(w, 'pick needs options that include the answer');
    if (k === 'card') { if (!cardIdsAll.has(st.card)) err(w, `unknown card ${st.card}`); taught.add(st.card); }
    if (k === 'job') { if (!(PE.JOBS || {})[st.job]) err(w, `unknown job ${st.job}`); offered.add(st.job); }
  };
  for (const pid in PE.TALKS || {}) {
    if (!PE.WHO[pid]) err(`people.TALKS.${pid}`, 'no such person in WHO');
    // the most friendship the person's other talks and side jobs can give: a talk that needs more can never open
    // (a repeat talk that gives hearts can fill them all)
    const maxHearts = steps => (steps || []).reduce((n, st) => n + (st.hearts || 0) + (st.replies ? Math.max(0, ...st.replies.map(r => (r.hearts || 0) + maxHearts(r.then))) : 0), 0);
    const list = PE.TALKS[pid] || [];
    const gives = t => t.repeat && maxHearts(t.steps) > 0 ? 5 : maxHearts(t.steps);
    const has = (steps, test) => (steps || []).some(st => test(st) || (st.replies || []).some(r => has(r.then, test)));
    const needOf = t => (t.need || {}).hearts || 0;
    const offers = (o, jid) => has(o.steps, st => st.job === jid);
    // the person's jobs that can be had before t opens: offered by someone else, or by a talk that needs fewer hearts (never by t itself)
    const jobsBefore = t => Object.keys(PE.JOBS || {}).filter(j => PE.JOBS[j].who === pid && PE.JOBS[j].hearts > 0
      && Object.keys(PE.TALKS).some(p => PE.TALKS[p].some(o => o !== t && offers(o, j) && (p !== pid || needOf(o) < (needOf(t) || 1)))));
    const winBack = pid === 'ivone' ? (D.RENT.winBack || 0) : 0; // the rent: a polite answer brings her back
    list.forEach((t, i) => {
      const w = `people.TALKS.${pid}[${i}] ${t.id}`;
      const before = list.filter(o => o !== t && !(needOf(o) >= needOf(t) && needOf(o) > 0));
      const jobs = jobsBefore(t);
      const reachable = (jobs.length ? 5 : 0) + winBack + before.reduce((n, o) => n + gives(o), 0);
      if (needOf(t) > reachable) err(w, `needs ${needOf(t)} hearts but other talks and jobs give at most ${reachable}`);
      // a talk that offers a job or moves the story must stay reachable after every rude answer: only what can be done again counts
      const again = Math.max(winBack, jobs.length || before.some(o => o.repeat && gives(o) === 5) ? 5 : 0);
      if (needOf(t) > again && has(t.steps, st => st.job || st.flag)) err(w, `needs ${needOf(t)} hearts, but after rude answers only ${again} can be won back`);
      if (t.need) needs.push([w, t.need]);
      if (!t.id || talkIds.has(t.id)) err(w, 'missing or duplicate id (ids are saved: never reuse one)'); talkIds.add(t.id);
      if (t.need && t.need.card && !cardIdsAll.has(t.need.card)) err(w, `needs unknown card ${t.need.card}`);
      if (!Array.isArray(t.steps) || !t.steps.length) err(w, 'needs steps');
      (t.steps || []).forEach((st, j) => stepCheck(`${w} step ${j}`, st));
    });
  }
  cardIdsAll.forEach(id => { if (!taught.has(id)) err('school.CARDS', `nobody teaches the card ${id}`); });

  /* ---------- the opening intro (content/intro.js) ---------- */
  for (const k of ['fly', 'warp']) {
    const s = C.intro[k] || {};
    if (!(s.ms > 0)) err(`intro.${k}`, 'needs ms');
    if (!Array.isArray(s.lines) || !s.lines.length) err(`intro.${k}`, 'needs lines');
    else s.lines.forEach((l, i) => { if (!l.text || !(l.at >= 0 && l.at < s.ms)) err(`intro.${k} line ${i}`, 'needs text, and at inside the scene'); });
  }
  if (!((C.intro.wake || {}).ms > 0)) err('intro.wake', 'needs ms');
  const K = C.intro.council || {};
  if (!K.next || !K.who || !Array.isArray(K.lines) || !K.lines.length) err('intro.council', 'needs next, who and lines');
  else K.lines.forEach((l, i) => { if (l.mood && !fs.existsSync(path.join(ROOT, (K.faces || {})[l.mood] || '-'))) err(`intro.council line ${i}`, `no picture for mood ${l.mood}`); if (!l.text || !(K.who[l.who] || {}).name) err(`intro.council line ${i}`, 'needs text and a known speaker'); });
  const faces = ((C.day.PEOPLE || {}).me || {}).moods || {};
  Object.entries(faces).forEach(([m, f]) => { if (!fs.existsSync(path.join(ROOT, f))) err('day.PEOPLE.me.moods', `${m}: missing picture ${f}`); });
  const TT = C.intro.title || {};
  for (const k of ['name', 'lead', 'howBtn', 'close']) if (!TT[k]) err('intro.title', `missing ${k}`);
  if (!Array.isArray(TT.how) || TT.how.some(h => !h.icon || !h.text)) err('intro.title.how', 'needs icon and text on each line');
  for (const k of ['who', 'skip']) if (!C.intro[k]) err('intro', `missing ${k}`);

  /* ---------- the story (content/story.js) ---------- */
  const SY = C.story || {}, chIds = (SY.CHAPTERS || []).map(c => c.id), ST = SY.STATS || {};
  const maxLevel = (ST.levels || []).length;
  needs.forEach(([w, n]) => {
    if (n.chapter && !chIds.includes(n.chapter)) err(w, `needs unknown chapter ${n.chapter}`);
    if (n.flag && !flagsSet.has(n.flag)) err(w, `needs flag ${n.flag}, but no talk sets it`);
    if (n.level && !(n.level <= maxLevel)) err(w, `needs level ${n.level}; the top level is ${maxLevel}`);
    if (n.slot && !TIMES.includes(n.slot)) err(w, `unknown slot ${n.slot}`);
  });
  if (!(ST.energyMax > 0) || !ST.cost || !(ST.nap > 0)) err('story.STATS', 'needs energyMax, cost and nap');
  ['shift', ...new Set(Object.values(PE.JOBS || {}).map(J => J.kind))].forEach(k => { if (!((ST.cost || {})[k] > 0)) err('story.STATS.cost', `missing ⚡ cost for ${k}`); });
  if (!Array.isArray(ST.levels) || ST.levels[0] !== 0 || ST.levels.some((x, i) => i && x <= ST.levels[i - 1])) err('story.STATS.levels', 'must start at 0 and go up');
  for (const k of ['right', 'chunk', 'card', 'permanent', 'shift', 'cardUse', 'job']) if (!((ST.xp || {})[k] > 0)) err('story.STATS.xp', `missing ${k}`);
  if (!(SY.DEBT && SY.DEBT.start > 0 && Array.isArray(SY.DEBT.pays))) err('story.DEBT', 'needs start and pays');
  for (const pl in SY.FOOD || {}) {
    if (!placeIds.has(pl)) err('story.FOOD', `unknown place ${pl}`);
    SY.FOOD[pl].forEach(f => { if (!f.id || !f.pt || !f.en || !f.icon || !(f.price > 0) || !(f.energy > 0)) err(`story.FOOD.${pl}`, `${f.id}: needs id, pt, en, icon, price, energy`); });
  }
  checkLine('story.BUY.ask', (SY.BUY || {}).ask, { need: ['item'] });
  lines('story.BUY.reply', (SY.BUY || {}).reply, { need: ['price'] });
  checkLine('story.TIRED', SY.TIRED); checkLine('story.DEBT_DONE', SY.DEBT_DONE); checkLine('story.DEBT_PAID', SY.DEBT_PAID, { need: ['left'] });
  const storyLine = (w, l) => { checkLine(w, l); if (l && l.mood && !(((C.day.PEOPLE || {}).me || {}).moods || {})[l.mood]) err(w, `unknown mood ${l.mood}`); if (l && l.who !== 'me' && !(PE.WHO || {})[l.who]) err(w, `unknown speaker ${l.who}`); };
  (SY.CHAPTERS || []).forEach((ch, i) => {
    const w = `story.CHAPTERS[${i}] ${ch.id}`;
    if (!ch.pt || !ch.en) err(w, 'needs pt and en titles');
    if (!Array.isArray(ch.goals) || !ch.goals.length) err(w, 'needs goals');
    (ch.intro || []).forEach((l, j) => storyLine(`${w} intro ${j}`, l));
    (ch.done || []).forEach((l, j) => storyLine(`${w} done ${j}`, l));
    (ch.goals || []).forEach(g => {
      const q = g.when || {}, gw = `${w} goal ${g.id}`;
      if (!g.text) err(gw, 'needs text');
      if (q.met && !(PE.WHO || {})[q.met]) err(gw, `unknown person ${q.met}`);
      if (q.flag && !flagsSet.has(q.flag)) err(gw, `no talk sets the flag ${q.flag}`);
      if (q.stat && !['shifts', 'rentPaid', 'jobs'].includes(q.stat)) err(gw, `unknown stat ${q.stat}`);
      if (q.hearts) Object.keys(q.hearts).forEach(p => { if (!(PE.WHO || {})[p]) err(gw, `unknown person ${p}`); });
      if (q.level && q.level > maxLevel) err(gw, `level ${q.level} is above the top level`);
      if (!['met', 'flag', 'stat', 'hearts', 'level'].some(k => q[k] != null)) err(gw, 'unknown or missing "when"');
    });
  });
  for (const id in PE.JOBS || {}) {
    const J = PE.JOBS[id], w = `people.JOBS.${id}`;
    if (!PE.WHO[J.who]) err(w, `unknown person ${J.who}`);
    if (!placeIds.has(J.place)) err(w, `unknown place ${J.place}`);
    if (!(J.pay > 0)) err(w, 'pay must be > 0');
    if (!J.title || !J.sub) err(w, 'needs title and sub');
    if (!Array.isArray(J.when) || !J.when.every(t => TIMES.includes(t))) err(w, 'when must list time slots');
    if (!offered.has(id)) err(w, 'no talk offers this job');
    if (J.kind === 'errand') {
      lines(w + '.ask', J.ask, { need: ['order'] });
      checkLine(w + '.right', J.right); checkLine(w + '.missing', J.missing, { need: ['missing'] }); checkLine(w + '.extra', J.extra, { need: ['extra'] }); checkLine(w + '.giveUp', J.giveUp);
      (J.cats || []).forEach(c => { if (!cats.has(c)) err(w, `unknown cat ${c}`); });
    } else if (J.kind === 'flyers') {
      TIMES.forEach(t => { const g = (J.greetings || {})[t]; if (!g || !g.pt || !g.en || !g.part || !g.partEn) err(w, `greetings.${t} needs pt, en, part, partEn`); });
      lines(w + '.offer', J.offer, { need: ['greet'] }); lines(w + '.curt', J.curt); lines(w + '.took', J.took);
      lines(w + '.wrongTime', J.wrongTime, { need: ['said', 'right'] }); lines(w + '.refused', J.refused); checkLine(w + '.done', J.done);
      if (!(J.people > 0)) err(w, 'people must be > 0');
    } else err(w, `unknown kind ${J.kind}`);
  }
}

/* ---------- night review ---------- */
{
  const RV = C.review, K = V.check;
  uniqueIds('review.PHRASES', RV.PHRASES);
  RV.PHRASES.forEach(p => {
    const w = 'review ' + p.id;
    if (!p.start && !(p.chunks || []).length) err(w, 'needs chunks or start');
    (p.chunks || []).forEach(c => { if (!C.day.GLOSSARY[c]) err(w, `unknown chunk ${c}`); });
    if (p.situations.length < 2) err(w, 'needs 2 or more situations');
    p.situations.forEach((s, sit) => {
      const q = { kind: 'phrase', id: p.id, sit };
      if (!s.en) err(`${w} ${sit}`, 'needs an English cue');
      K.accepts(s).concat(K.answer(q)).forEach(a => { const r = K.check(q, a); if (r.kind !== 'right') err(`${w} ${sit}`, `accepted answer is read as ${r.kind}: ${a}`); });
      s.mistakes.forEach(([m]) => { const it = s.item && C.items.ITEMS.find(i => i.id === s.item); const t = it ? m.replace('{x}', (it.gender === 'f' ? 'a ' : 'o ') + it.pt) : m; if (K.check(q, t).kind !== 'mistake') err(`${w} ${sit}`, `known mistake is not caught: ${t}`); });
    });
  });
  const own = (w, q) => { if (K.check(q, K.answer(q)).kind !== 'right') err(w, `does not accept its own answer: ${K.answer(q)}`); };
  C.items.ITEMS.forEach(i => [1, 2, 3].forEach(n => own('review order', { kind: 'order', item: i.id, n })));
  for (let c = 200; c <= 6000; c += 5) own('review price', { kind: 'price', cents: c });
  for (let h = 7; h <= 20; h++) for (const m of [0, 15, 30, 45]) own('review time', { kind: 'time', at: [h, m] });
}

finish();
function finish() {
  warnings.forEach(w => console.log('warning  ' + w));
  errors.forEach(e => console.log('ERROR    ' + e));
  const n = C.items ? C.items.ITEMS.length : 0;
  console.log(errors.length ? `\n${errors.length} error(s), ${warnings.length} warning(s).` : `\nContent OK: ${n} items, ${warnings.length} warning(s).`);
  process.exit(errors.length ? 1 : 0);
}
