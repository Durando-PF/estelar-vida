/* Estelar Vida: reads a typed Portuguese answer: 'right', 'mistake' (with why), 'digits' (written in numbers) or 'unknown'.
   Unknown is never called wrong: it may be good Portuguese. No screen code, so tools/test-review.js can test it alone. */
'use strict';
(function (root) {
  const V = root.VIDA = root.VIDA || { content: {} };
  const R = () => V.content.review;
  // "Oi, eu queria duas águas, por favor!" → "queria duas aguas" ("para" and "pra" are the same)
  const norm = s => (' ' + V.num.strip(s).replace(/[^a-z0-9$]+/g, ' ') + ' ').replace(/ por favor(?= )/g, ' ').replace(/ (eu|oi)(?= )/g, ' ').replace(/ para(?= )/g, ' pra').replace(/\s+/g, ' ').trim();
  const right = () => ({ kind: 'right' }), unknown = () => ({ kind: 'unknown' }), mistake = why => ({ kind: 'mistake', why });
  const same = (a, b) => norm(a) === norm(b);
  const item = id => V.content.items.ITEMS.find(i => i.id === id);

  /* ---------- phrases ---------- */
  // every way to name the item in "quanto é {x}"
  const xs = it => {
    const [the, one, this1, this2] = it.gender === 'f' ? ['a', 'uma', 'essa', 'esta'] : ['o', 'um', 'esse', 'este'];
    return [...[the, one, this1, this2].map(w => w + ' ' + it.pt), it.pt, this1, this1 + ' aqui', this1 + ' ' + it.pt + ' aqui', the + ' ' + it.pt + ' aqui'];
  };
  const badXs = it => (it.gender === 'f' ? ['o', 'um', 'esse'] : ['a', 'uma', 'essa']).map(w => w + ' ' + it.pt);
  const spread = (tpl, s) => s.item && tpl.includes('{x}') ? xs(item(s.item)).map(x => tpl.replace('{x}', x)) : [tpl];
  const best = s => s.item ? s.best.replace('{x}', (item(s.item).gender === 'f' ? 'a ' : 'o ') + item(s.item).pt) : s.best;
  const accepts = s => s.accept.flatMap(a => spread(a, s));
  function phrase(s, text) {
    if (/\d/.test(norm(text))) return { kind: 'digits' };
    for (const [m, why] of s.mistakes) if (spread(m, s).some(x => same(x, text))) return mistake(why);
    const it = s.item && item(s.item);
    if (it && s.accept.some(a => a.includes('{x}') && badXs(it).some(x => same(a.replace('{x}', x), text)))) return mistake(`"${it.pt}" is ${it.gender === 'f' ? 'feminine: "a"' : 'masculine: "o"'}.`);
    return accepts(s).some(a => same(a, text)) ? right() : unknown();
  }

  /* ---------- orders: "dois pães de queijo" ---------- */
  const NUMS = { um: [1, 'm'], uma: [1, 'f'], dois: [2, 'm'], duas: [2, 'f'], tres: [3], quatro: [4], cinco: [5], seis: [6], sete: [7], oito: [8], nove: [9], dez: [10] };
  const longest = list => list.map(norm).sort((a, b) => b.length - a.length);
  function order(q, text) {
    const it = item(q.item), C = R();
    let t = norm(text);
    if (/\d/.test(t)) return { kind: 'digits' };
    const start = longest(C.ORDER_STARTS).find(s => t.startsWith(s + ' '));
    if (start) t = t.slice(start.length + 1);
    if (t.startsWith('so ')) t = t.slice(3);
    const end = longest(C.ORDER_ENDS).find(s => t.endsWith(' ' + s));
    if (end) t = t.slice(0, -end.length - 1);
    const words = t.split(' '), num = NUMS[words[0]], food = num ? words.slice(1).join(' ') : t;
    const is = x => food === norm(x.pt) || food === norm(x.plural);
    if (!is(it)) {
      const other = V.content.items.ITEMS.find(x => x.id !== it.id && is(x));
      return other && num ? mistake(`"${other.pt}" means ${other.en}.`) : unknown();
    }
    if (!num) return q.n === 1 && food === norm(it.pt) ? right() : unknown();
    if (num[1] && num[1] !== it.gender) return mistake(`"${it.pt}" is ${it.gender === 'f' ? 'feminine' : 'masculine'}: "${V.num.intWords(num[0], it.gender === 'f')}".`);
    if (num[0] !== q.n) return mistake(`That is ${num[0]}, not ${q.n}.`);
    // "dois pão de queijo": a native has to decide, so for now it isn't called wrong
    return food === norm(q.n > 1 ? it.plural : it.pt) ? right() : unknown();
  }
  const orderBest = q => { const it = item(q.item); return 'Me vê ' + V.num.intWords(q.n, it.gender === 'f') + ' ' + (q.n > 1 ? it.plural : it.pt) + '.'; };

  /* ---------- prices ---------- */
  function price(q, text) {
    const t = norm(text);
    if (/\d/.test(t)) return { kind: 'digits' };
    if (/\b(?!um\b)[a-z]+ real\b/.test(t)) return unknown(); // "dois real": a native has to decide
    // "vinte cinco": only the "e" is missing
    const joined = t.replace(/\b(vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa) (?=(um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove)\b)/g, '$1 e ');
    if (joined !== t && V.num.parse(joined) === q.cents) return mistake('Add "e": "' + joined + '".');
    const v = V.num.parse(text);
    return v == null ? unknown() : v === q.cents ? right() : mistake(`That is ${V.num.digits(v)}.`);
  }
  const priceBest = q => { const s = V.num.money(q.cents); return s[0].toUpperCase() + s.slice(1) + '.'; };

  /* ---------- times ---------- */
  // every way to say a time, without the verb or the part of the day
  function forms(h, m) {
    const K = V.content.day.clock, out = [];
    const name = x => x === 12 ? 'meio dia' : x === 0 ? 'meia noite' : norm(K.HOURS[x % 12 || 12]);
    const hs = [name(h)];
    if (h === 12) hs.push('doze', 'doze horas');
    if (h > 12) hs.push(norm(V.num.intWords(h, true)));
    for (const H of hs) for (const b of h === 12 || h === 0 ? [H] : [H, H + ' hora', H + ' horas']) {
      if (m === 0) { out.push(b, b + ' em ponto'); continue; }
      const w = norm(V.num.intWords(m));
      out.push(`${b} e ${w}`, `${b} e ${w} minutos`);
      if (m === 30) out.push(b + ' e meia');
    }
    if (m === 45) {
      const nx = (h + 1) % 24;
      const to = nx === 12 ? ['pro', 'para o', 'pra'] : nx === 0 || nx === 1 || nx === 13 ? ['pra', 'para a'] : ['pras', 'para as', 'pra'];
      for (const p of to.map(norm)) out.push(`quinze ${p} ${name(nx)}`, `faltam quinze ${p} ${name(nx)}`, `quinze minutos ${p} ${name(nx)}`);
    }
    return out;
  }
  let ALL = null;
  function allForms() {
    if (!ALL) {
      ALL = {};
      for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) forms(h, m).forEach(f => { (ALL[f] = ALL[f] || []).push([h, m]); });
    }
    return ALL;
  }
  function time(q, text) {
    let t = norm(text);
    if (/\d/.test(t)) return { kind: 'digits' };
    t = t.replace(/^(agora|ja) /, '');
    const verb = (t.match(/^(sao|e) /) || [])[1];
    if (verb) t = t.slice(verb.length + 1);
    const part = (t.match(/ da (manha|tarde|noite|madrugada)$/) || [])[1];
    if (part) t = t.slice(0, -(' da ' + part).length);
    const hits = allForms()[t];
    if (!hits) return unknown();
    const [h, m] = q.at;
    if (!hits.some(([a, b]) => a === h && b === m)) return mistake('That is a different time.');
    if (verb && t.startsWith('faltam ')) return unknown(); // "são faltam quinze"
    const one = /^(uma|meio dia|meia noite)\b/.test(t), toOne = /^quinze (minutos )?.+ (uma|meio dia|meia noite)$/.test(t); // "é quinze pra uma"
    if (verb === 'sao' && one) return mistake('One o\'clock, noon and midnight use "é".');
    if (verb === 'e' && !one && !toOne) return unknown(); // "é oito horas": a native has to decide
    const fits = h < 12 ? ['manha'] : h < 18 ? ['tarde'] : h === 18 ? ['tarde', 'noite'] : ['noite'];
    if (part && !fits.includes(part)) return mistake('The time is right, but not the part of the day.');
    return right();
  }
  const timeBest = q => V.clockWords(q.at[0], q.at[1], false) + '.';

  /* ---------- one door for all four ---------- */
  // q: {kind:'phrase', id, sit} | {kind:'order', item, n} | {kind:'price', cents} | {kind:'time', at:[h,m]}
  const sitOf = q => R().PHRASES.find(p => p.id === q.id).situations[q.sit];
  // the answer with polite words and names taken off: first only the end ("boa tarde, Dona Keiko" → "boa tarde"), then the start too
  function plain(text) {
    const C = R(), name = `(?:(?:seu|dona|professora) )?(?:${C.NAMES.map(norm).join('|')})`;
    const starts = new RegExp(`^(?:${longest(C.POLITE_STARTS).join('|')}|${name}) (?=.)`), ends = new RegExp(` (?:${name}|${longest(C.POLITE_ENDS).join('|')})$`);
    const all = (t, re) => { let was; do { was = t; t = t.replace(re, ''); } while (t !== was); return t; };
    const end = all(norm(text), ends);
    return [end, all(end, starts)];
  }
  function once(q, text) {
    if (q.kind !== 'phrase') return { order, price, time }[q.kind](q, text);
    const r = phrase(sitOf(q), text), tail = R().PHRASES.find(p => p.id === q.id).tail;
    if (r.kind !== 'unknown' || !tail) return r;
    const m = norm(text).match(new RegExp('^(.+?) ' + tail + '$'));
    return m ? phrase(sitOf(q), m[1]) : r;
  }
  function check(q, text) {
    if (!norm(text)) return { kind: 'empty' };
    const r = once(q, text);
    if (r.kind !== 'unknown') return r;
    for (const p of plain(text)) if (p && p !== norm(text)) { const x = once(q, p); if (x.kind !== 'unknown') return x; }
    return r;
  }
  const answer = q => q.kind === 'phrase' ? best(sitOf(q)) : { order: orderBest, price: priceBest, time: timeBest }[q.kind](q);
  V.check = { norm, check, answer, sitOf, accepts, forms };
})(typeof window !== 'undefined' ? window : globalThis);
