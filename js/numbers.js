/* Estelar Vida: amounts ↔ Portuguese words, using the tables in content/numbers.js.
   Shared by the game and tools/validate.js (works in a browser and in Node). */
'use strict';
(function (root) {
  const V = root.VIDA = root.VIDA || { content: {} };
  const T = () => V.content.numbers;
  const strip = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // 0..9999 as words. fem: "uma", "duas" (also "vinte e duas")
  function intWords(n, fem) {
    const S = T().SAY, F = T().FEM;
    if (!(n >= 0 && n <= 9999) || n % 1) return null;
    if (n === 0) return S[0];
    if (n >= 1000) {
      const th = Math.floor(n / 1000), rest = n % 1000;
      const head = th === 1 ? S[1000] : intWords(th, fem) + ' ' + S[1000];
      // "mil e cem", "mil e cinco", but "mil duzentos e dez"
      return !rest ? head : head + (rest < 100 || rest % 100 === 0 ? ' ' + T().JOIN + ' ' : ' ') + intWords(rest, fem);
    }
    const w = k => (fem && F[k]) || S[k];
    const parts = [], h = Math.floor(n / 100) * 100, r = n % 100;
    if (h) parts.push(r ? (h === 100 ? T().HUNDRED_PREFIX : S[h]) : S[h]);
    if (r) { if (r < 20 || r % 10 === 0) parts.push(w(r)); else parts.push(S[r - r % 10], w(r % 10)); }
    return parts.join(' ' + T().JOIN + ' ');
  }

  const toCents = reais => Math.round(reais * 100);
  const wholeReais = r => r === 1 ? intWords(1) + ' ' + T().REAL : intWords(r) + ' ' + T().REAIS;
  const centWords = c => c === 1 ? intWords(1) + ' ' + T().CENTAVO : intWords(c) + ' ' + T().CENTAVOS;

  // the natural short way to say a price at the counter: "seis e cinquenta", "doze reais", "cinquenta centavos"
  function money(cents) {
    const r = Math.floor(cents / 100), c = cents % 100;
    if (!r) return centWords(c);
    if (!c) return wholeReais(r);
    // "duzentos e dez" would sound like 210, so round hundreds keep the money words
    if (c >= 10 && r % 100) return intWords(r) + ' ' + T().JOIN + ' ' + intWords(c);
    return wholeReais(r) + ' ' + T().JOIN + ' ' + centWords(c);
  }
  // the long, careful way: "seis reais e cinquenta centavos"
  function moneyLong(cents) {
    const r = Math.floor(cents / 100), c = cents % 100;
    if (!r) return centWords(c);
    if (!c) return wholeReais(r);
    return wholeReais(r) + ' ' + T().JOIN + ' ' + centWords(c);
  }
  const digits = cents => 'R$ ' + Math.floor(cents / 100) + ',' + String(cents % 100).padStart(2, '0');

  let MAP = null;
  function wordMap() {
    if (MAP) return MAP;
    MAP = {};
    const S = T().SAY;
    for (const k in S) MAP[strip(S[k])] = +k;
    for (const k in T().ALSO) MAP[strip(k)] = T().ALSO[k];
    return MAP;
  }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // a typed or picked answer → cents, or null when it can't be read as an amount
  function parse(text) {
    let t = strip(text).trim();
    const d = t.replace(/\s+/g, '').replace(/^r\$/, '').match(/^(\d{1,3})(?:[.,](\d{1,2}))?$/);
    if (d) return +d[1] * 100 + (d[2] ? (d[2].length === 1 ? +d[2] * 10 : +d[2]) : 0);
    t = ' ' + t.replace(/[,.!?;:]/g, ' ') + ' ';
    const fill = T().FILLER.map(strip).filter(f => f !== strip(T().JOIN)).sort((a, b) => b.length - a.length);
    for (const f of fill) t = t.replace(new RegExp('\\s' + esc(f) + '(?=\\s)', 'g'), ' ');
    const toks = t.split(/\s+/).filter(Boolean), map = wordMap();
    const RW = T().REAIS_WORDS.map(strip), CW = T().CENTS_WORDS.map(strip), J = strip(T().JOIN);
    const groups = []; let cur = null, joined = false;
    for (const tok of toks) {
      if (tok === J) { joined = !!cur || groups.length > 0; continue; }
      if (RW.includes(tok)) { if (cur) { cur.unit = 'r'; groups.push(cur); cur = null; } joined = false; continue; }
      if (CW.includes(tok)) { if (cur) { cur.unit = 'c'; groups.push(cur); cur = null; } joined = false; continue; }
      const v = map[tok];
      if (v === undefined) return null;
      if (v === 1000) { // "mil", "dois mil"
        if (cur && !joined && cur.val < 10) cur = { val: cur.val * 1000, place: 1000, unit: null };
        else { if (cur) groups.push(cur); cur = { val: 1000, place: 1000, unit: null }; }
        joined = false; continue;
      }
      // "cem" is exactly 100 and takes nothing after it (that's "cento e …"), so "cem e dez" is R$ 100,10
      const place = tok === strip(T().SAY[100]) ? 1 : v >= 100 ? 100 : v >= 20 ? 10 : 1;
      if (cur && (joined || (cur.place === 1000 && v >= 100)) && v < cur.place) { cur.val += v; cur.place = place; }
      else { if (cur) groups.push(cur); cur = { val: v, place, unit: null }; }
      joined = false;
    }
    if (cur) groups.push(cur);
    if (groups.length === 1) return groups[0].unit === 'c' ? groups[0].val : groups[0].val * 100;
    if (groups.length === 2) {
      const [a, b] = groups;
      if (a.unit !== 'c' && b.unit !== 'r' && b.val < 100) return a.val * 100 + b.val;
    }
    return null;
  }

  // wrong answers that sound close to the right one: confusable words first, then near amounts
  function distractors(cents, n, rnd) {
    rnd = rnd || Math.random;
    const out = [], seen = new Set([cents]);
    const add = c => { if (c > 0 && c < 100000 && !seen.has(c)) { seen.add(c); out.push(c); } };
    const toks = money(cents).split(' ');
    const swaps = [];
    toks.forEach((tok, i) => T().CONFUSABLE.forEach(([a, b]) => {
      const st = strip(tok);
      if (st === strip(a)) swaps.push([i, b]); else if (st === strip(b)) swaps.push([i, a]);
    }));
    swaps.sort(() => rnd() - 0.5).forEach(([i, w]) => { const t2 = toks.slice(); t2[i] = w; const v = parse(t2.join(' ')); if (v != null) add(v); });
    const near = [100, -100, 50, -50, 200, -200, 1000, -1000].sort(() => rnd() - 0.5);
    for (const dlt of near) add(cents + dlt);
    return out.slice(0, n);
  }

  V.num = { strip, intWords, money, moneyLong, digits, parse, distractors, toCents };
})(typeof window !== 'undefined' ? window : globalThis);
