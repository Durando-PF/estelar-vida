/* Estelar Vida: which rows the night recap "Hoje você aprendeu" shows (VID-011). No screen code (tools/test-recap.js tests it).
   From today's journal data only: phrases (G.today.chunks + their gloss), prices (G.today.amounts, said in words, R$ below)
   and orders (G.today.orders: the line as it was said, in Portuguese and English). One of each kind in turn, 6 at most,
   no repeats. Nothing is graded and nothing is scheduled. */
'use strict';
(function (root) {
  const V = root.VIDA = root.VIDA || { content: {} };
  const MAX = 6;
  const str = s => typeof s === 'string' && s.trim() !== '';
  // the same words: spaces, capitals and the closing . ! ? … don't count; accents do
  const same = s => s.trim().replace(/\s+/g, ' ').toLowerCase().replace(/[\s.!?…]+$/, '');
  // a row: what shows (pt over en) and what the voice says (no "…")
  const row = (kind, pt, en) => ({ kind, pt: pt.trim(), en: en.trim(), say: pt.replace(/…/g, ' ').replace(/\s+/g, ' ').trim() });
  // today = G.today; gloss = C.day.GLOSSARY
  function rows(today, gloss) {
    const T = today || {}, list = k => Array.isArray(T[k]) ? T[k] : [], seen = new Set(), cents = new Set();
    const fresh = pt => { const k = same(pt); if (!k || seen.has(k)) return false; seen.add(k); return true; };
    const phrases = [], prices = [], orders = [];
    list('chunks').forEach(c => { if (str(c) && str((gloss || {})[c]) && fresh(c)) phrases.push(row('phrase', c, gloss[c])); });
    list('amounts').forEach(a => {
      const c = str(a) ? V.num.parse(a) : null;
      if (c == null || cents.has(c)) return;
      cents.add(c); prices.push(row('price', a.trim()[0].toUpperCase() + a.trim().slice(1), V.num.digits(c)));
    });
    list('orders').forEach(o => { if (o && str(o.pt) && str(o.en) && fresh(o.pt)) orders.push(row('order', o.pt, o.en)); });
    const out = [], queues = [phrases, prices, orders];
    while (out.length < MAX && queues.some(q => q.length)) for (const q of queues) if (q.length && out.length < MAX) out.push(q.shift());
    return out;
  }
  V.recap = { rows, same, MAX };
})(typeof window !== 'undefined' ? window : globalThis);
