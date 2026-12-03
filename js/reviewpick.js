/* Estelar Vida: which things the night review asks, and when each comes back. No screen code (tools/test-review.js tests it).
   G.review = { items: { key: {s: step, due: 'YYYY-MM-DD' | null, miss: game day | null, last: question} }, tonight, doneDay }
   Right answers wait real days; a miss comes back the next game night. */
'use strict';
(function (root) {
  const V = root.VIDA = root.VIDA || { content: {} };
  const R = () => V.content.review;
  const dateStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function state(G) {
    const r = G.review;
    if (!r || typeof r !== 'object' || !r.items || typeof r.items !== 'object') G.review = { items: {}, tonight: null, doneDay: 0 };
    return G.review;
  }
  // can this saved question still be asked? (a phrase or an item may be gone from the game since)
  function canAsk(x) {
    const q = x && x.q;
    if (!q || typeof x.key !== 'string') return false;
    if (q.kind === 'phrase') { const p = R().PHRASES.find(y => y.id === q.id); return !!p && !!p.situations[q.sit]; }
    if (q.kind === 'order') return V.content.items.ITEMS.some(i => i.id === q.item) && [1, 2, 3].includes(q.n);
    if (q.kind === 'price') return Number.isFinite(q.cents);
    return q.kind === 'time' && Array.isArray(q.at);
  }
  const typeOf = k => k.startsWith('price') ? 'price' : k === 'time' ? 'time' : k[0]; // 'p' phrase, 'o' order
  const itemOf = k => V.content.items.ITEMS.find(i => i.id === k.slice(2));
  const phraseOf = k => R().PHRASES.find(p => p.id === k.slice(2));

  // everything the player has met: key → the first game day
  function metOn(G) {
    const met = {}, add = (k, d) => { if (!(k in met) || d < met[k]) met[k] = d; };
    const day = (d, j) => {
      R().PHRASES.forEach(p => { if (p.chunks && (j.chunks || []).some(c => p.chunks.includes(c))) add('p:' + p.id, d); });
      (j.items || []).forEach(id => { if (itemOf('o:' + id)) add('o:' + id, d); });
      (j.amounts || []).forEach(a => { const c = V.num.parse(a); if (c != null) add(c % 100 ? 'price:cents' : 'price:whole', d); });
    };
    (G.journal || []).forEach(j => day(j.day, j));
    day(G.day, G.today || {});
    add('time', 1);
    R().PHRASES.forEach(p => { if (p.start) add('p:' + p.id, 1); });
    return met;
  }
  // tonight's rent and story lines, as one searchable text
  const shownText = G => ' ' + ((G.today || {}).shown || []).map(V.check.norm).join(' | ') + ' ';
  // was any answer to this shown tonight? (prices and times get a fresh amount or hour instead)
  function wasShown(key, text) {
    const has = s => text.includes(' ' + V.check.norm(s) + ' '), t = typeOf(key);
    if (t === 'p') return phraseOf(key).situations.some(s => V.check.accepts(s).some(has));
    if (t === 'o') return has(itemOf(key).pt) || has(itemOf(key).plural);
    return false;
  }
  // one of each type in turn, so ten new foods don't push everything else out
  function inTurn(keys) {
    const by = {}; mix(keys).forEach(k => (by[typeOf(k)] = by[typeOf(k)] || []).push(k));
    const out = [];
    while (Object.values(by).some(l => l.length)) for (const t of mix(Object.keys(by))) if (by[t].length) out.push(by[t].shift());
    return out;
  }
  function pick(G, now) {
    const S = state(G).items, met = metOn(G), today = dateStr(now), text = shownText(G);
    const keys = Object.keys(met).filter(k => !wasShown(k, text));
    const misses = keys.filter(k => S[k] && S[k].miss != null && S[k].miss < G.day).sort((a, b) => S[a].miss - S[b].miss);
    const dated = keys.filter(k => S[k] && S[k].miss == null && S[k].due && S[k].due <= today).sort((a, b) => S[a].due < S[b].due ? -1 : 1);
    const earlier = [...dated, ...inTurn(keys.filter(k => !S[k] && met[k] < G.day))];
    const todays = inTurn(keys.filter(k => !S[k] && met[k] === G.day));
    const out = misses.slice(0, 5);
    while (out.length < 3 && earlier.length) out.push(earlier.shift());
    out.push(...todays.slice(0, Math.min(5 - out.length, G.day === 1 ? 3 : 2)));
    while (out.length < 5 && earlier.length) out.push(earlier.shift());
    return out;
  }
  // a question for a key, different from the last one asked
  function ask(G, key) {
    const last = JSON.stringify((state(G).items[key] || {}).last), text = shownText(G), t = typeOf(key);
    const banned = ((G.today || {}).amounts || []).map(a => V.num.parse(a));
    let pool = [];
    if (t === 'p') pool = phraseOf(key).situations.map((_, sit) => ({ kind: 'phrase', id: key.slice(2), sit }));
    else if (t === 'o') pool = [1, 2, 3].map(n => ({ kind: 'order', item: key.slice(2), n }));
    else if (t === 'price') {
      if (key === 'price:whole') for (let r = 2; r <= 60; r++) pool.push({ kind: 'price', cents: r * 100 });
      else for (let r = 2; r < 30; r++) for (const c of [20, 25, 50, 75, 80, 90]) pool.push({ kind: 'price', cents: r * 100 + c });
      pool = pool.filter(q => !banned.includes(q.cents) && !text.includes(' ' + V.check.norm(V.num.money(q.cents)) + ' '));
    } else { // the night scene says nine o'clock, so nothing from 8:45 to 9:45. Before the clock card: only whole and half hours
      const mins = (G.cards || {}).horas ? [0, 15, 30, 45] : [0, 30];
      for (let h = 7; h <= 20; h++) for (const m of mins) if (h !== 9 && !(m === 45 && (h === 8 || h === 20))) pool.push({ kind: 'time', at: [h, m] });
    }
    const ok = pool.filter(q => JSON.stringify(q) !== last);
    return rnd(ok.length ? ok : pool);
  }
  // result: 'right' | 'wrong' | 'helped' | 'unknown' | 'second' | 'skip'
  function mark(G, key, q, result, now) {
    if (result === 'skip') return; // stays as it was: still due
    const S = state(G).items, it = S[key] || { s: 0, due: null, miss: null }, gaps = R().GAPS;
    it.last = q;
    if (result === 'right') { it.s = Math.min(it.s + 1, gaps.length); it.due = dateStr(plus(now, gaps[it.s - 1])); it.miss = null; }
    else { if (result === 'wrong' || result === 'helped') it.s = Math.max(0, it.s - 1); it.due = null; it.miss = G.day; }
    S[key] = it;
  }
  // tonight's questions: made once and kept, so a reload shows the same ones
  function tonight(G, now) {
    const S = state(G);
    if (S.doneDay === G.day) return null;
    if (!S.tonight || S.tonight.day !== G.day) S.tonight = { day: G.day, list: pick(G, now).map(key => ({ key, q: ask(G, key), tries: 0, help: 0, res: null })) };
    S.tonight.list = (Array.isArray(S.tonight.list) ? S.tonight.list : []).filter(canAsk);
    if (S.tonight.list.length) return S.tonight;
    finish(G); return null;
  }
  function finish(G) { const S = state(G); S.doneDay = G.day; S.tonight = null; }
  V.reviewPick = { pick, ask, mark, tonight, finish, metOn, state };
})(typeof window !== 'undefined' ? window : globalThis);
