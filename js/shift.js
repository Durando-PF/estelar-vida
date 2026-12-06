/* Estelar Vida: one padaria shift (the core gameplay).
   Shift.start({slot, types, cards, done}) draws the counter into #screen, serves the customers one at a time,
   then calls finished(result), shows the end-of-shift summary and calls done(result) when the player taps on.
   unlockedKeepsake (true, or a function asked after finished()): the summary shows the Nave keepsake card (NAV-REWARD-02).
   Every customer: greet → their request (type 1 price / 2 order / 3 total, then the till shows the change) → goodbye.
   The shift pays a fixed wage (opts.wage) once, when it is finished; there are no tips and no drawer to count from.
   One decision on screen at a time; at most one correction, said by the customer; no red X. */
'use strict';
const Shift = (() => {
  const CFG = () => C.shift;
  const CU = () => C.customers;
  const N = VIDA.num;
  let S = null;

  /* ---------- planning ---------- */
  function planTypes(n, types) {
    const w = CFG().mix, out = [Math.min(...types)];
    while (out.length < n) {
      const pool = [];
      types.forEach(t => { for (let i = 0; i < (w[t] || 1); i++) pool.push(t); });
      let t = pick(pool);
      if (out.length >= 2 && out[out.length - 1] === t && out[out.length - 2] === t) t = pick(types.filter(x => x !== t)) || t;
      out.push(t);
    }
    return out;
  }
  function makeOrder(min, max, maxQty, cats) {
    const k = min + Math.floor(Math.random() * (max - min + 1));
    return shuffle(C.items.ITEMS.filter(it => !cats || cats.includes(it.cat))).slice(0, k).map(it => ({ it, q: 1 + Math.floor(Math.random() * maxQty) }));
  }
  const orderPt = o => listPt(o.map(x => qtyPt(x.it, x.q)));
  const orderEn = o => listEn(o.map(x => qtyEn(x.it, x.q)));
  const orderCents = o => o.reduce((s, x) => s + N.toCents(x.it.price) * x.q, 0);

  /* ---------- frame ---------- */
  function frame() {
    UI.frame({ place: 'Padaria', backdrop: placePic('padaria', S.slot), cls: 'atwork', hideDay: true });
    U.hints = CFG().translateHints; U.hintsUsed = 0;
    U.onChunk = c => S.words.chunks.add(c); U.onHud = hud;
    hud();
  }
  function hud() {
    const h = $('#hud-shift');
    if (h) h.innerHTML = `<span title="Customer">👤 ${Math.min(S.i + 1, S.n)}/${S.n}</span>`;
    const b = $('#b-hints'); if (b) b.textContent = U.hints;
  }
  const { setWho, setMood, speak, you, pause, readMs, setPanel, choices, amountPanel } = UI;

  /* ---------- patience (never ends a customer; only the face and the goodbye) ---------- */
  function timerStart(type) {
    S.t0 = performance.now(); S.ttype = type;
    const bar = $('#patience i'), sp = CFG().speed[type];
    $('#patience').hidden = false;
    cancelAnimationFrame(S.raf);
    const tick = () => {
      const s = (performance.now() - S.t0) / 1000, f = Math.max(0, 1 - s / sp.patience);
      bar.style.width = (f * 100) + '%';
      bar.className = s <= sp.fast ? 'fast' : f > 0 ? 'ok' : 'slow';
      if (f <= 0) setMood('neutral');
      if (f > 0) S.raf = requestAnimationFrame(tick);
    };
    tick();
  }
  function timerStop() { cancelAnimationFrame(S.raf); $('#patience').hidden = true; return (performance.now() - S.t0) / 1000; }

  /* ---------- panels ---------- */
  // pick the order from the shelf into the tray
  function shelfPanel(prompt, tray, only) {
    return new Promise(res => {
      const cats = C.items.CATS.filter(c => !only || only.includes(c.id)).map(c => `<h4>${esc(c.pt)}</h4><div class="shelf">${C.items.ITEMS.filter(it => it.cat === c.id).map(it =>
        `<button class="item" data-id="${it.id}"><span class="ic">${it.icon}</span><span class="nm">${esc(it.pt)}</span></button>`).join('')}</div>`).join('');
      const p = setPanel(`<div class="trayhead"><p class="prompt">${prompt}</p><div class="tray" id="tray"></div>
        <button class="primary wide" id="deliver">Hand it over ✓</button></div><div class="shelves">${cats}</div>`, { Enter: () => deliver() });
      const draw = () => {
        const ids = Object.keys(tray).filter(k => tray[k] > 0);
        $('#tray').innerHTML = ids.length ? ids.map(id => `<button class="chip" data-id="${id}">${tray[id]}× ${ITEM[id].icon} ${esc(ITEM[id].pt)} <b>−</b></button>`).join('')
          : '<span class="empty">Tray is empty. Tap items on the shelf.</span>';
        $('#tray').querySelectorAll('.chip').forEach(b => b.onclick = () => { tray[b.dataset.id]--; sfx('tap'); draw(); });
        $('#deliver').disabled = !ids.length;
      };
      p.querySelectorAll('.item').forEach(b => b.onclick = () => {
        tray[b.dataset.id] = (tray[b.dataset.id] || 0) + 1; sfx('tap');
        b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); draw();
      });
      const deliver = () => { if (!Object.values(tray).some(q => q > 0)) return; U.keys = {}; res(tray); };
      $('#deliver').onclick = deliver;
      draw();
    });
  }
  /* ---------- the counter strip: what's on the counter ---------- */
  function stripPoint(it) {
    $('#strip').innerHTML = `<div class="pointed"><span class="hand">👉</span><span class="ic big">${it.icon}</span><span class="tag">${N.digits(N.toCents(it.price))}</span></div>`;
  }
  function stripTill(items, cents, paid) {
    $('#strip').innerHTML = `<div class="goods">${items.map(x => `<span class="ic">${x.it.icon}${x.q > 1 ? `<sub>×${x.q}</sub>` : ''}</span>`).join('')}</div>
      <div class="till"><span class="till-screen">${N.digits(cents)}</span>${paid ? `<span class="paid-note">${N.digits(paid).replace(',00', '')}</span>` : ''}</div>`;
  }
  // the till's receipt after they pay: the change, worked out by the till (never by the player), shown before the goodbye
  const receiptText = changeCents => changeCents > 0 ? fill(CFG().receipt.change, { change: N.digits(changeCents) }) : CFG().receipt.none;
  function showReceipt(changeCents) {
    setPanel(`<p class="prompt receipt"><span class="till-screen">${esc(receiptText(changeCents))}</span></p>`);
  }
  const stripClear = () => { $('#strip').innerHTML = ''; };

  /* ---------- one customer ---------- */
  // what this customer would say: older customers skip the slang lines
  const react = (key, p) => { const all = CU().REACT[key], ok = p.older ? all.filter(l => !l.casual) : all; return pick(ok.length ? ok : all); };
  const hello4 = () => { const s = C.day.SLOTS.find(x => x.id === S.slot); return [{ hello: s.hello.toLowerCase() }, { hello: s.helloEn.toLowerCase() }]; };
  const P = (p, extra) => Object.assign({ obrigado: thanks(p.g) }, extra);
  async function serve(person, type) {
    const R = { name: person.name, type, right: 0, polite: [0, 0], fast: false, bonus: false };
    S.rec = R;
    setWho(person, 'happy'); stripClear(); you('');
    UI.enter();
    sfx('bell'); await wait(450);

    // 1. hello
    const hello = pick(CU().HELLO[S.slot]); speak(line(hello, P(person)));
    const G = C.replies.GREET, other = ['manha', 'tarde', 'noite'].filter(s => s !== S.slot);
    const gOpts = shuffle([pick(G.filter(r => r.slot === S.slot)), pick(G.filter(r => other.includes(r.slot))), pick(G.filter(r => !r.polite))]);
    const gi = await choices('Greet them', gOpts.map(r => ({ label: r.pt, en: r.en })), { note: C.help.greetAll + '\n' + C.help.polite });
    const g = gOpts[gi]; R.polite[0] = g.polite; you(g.pt); if (g.chunk) S.words.chunks.add(g.chunk);
    if (g.polite === 1) { setMood('neutral'); const l = line(pick(CU().REACT.wrongTime[S.slot]), { said: g.pt.split('!')[0] }); speak(l); await pause(readMs(l)); setMood('happy'); }
    else if (g.polite === 0) { setMood('neutral'); const l = line(pick(CU().REACT.curt), ...hello4()); speak(l); await pause(readMs(l)); }
    else await wait(500);
    you('');

    // 2. the request
    let total = 0;
    if (type === 1) {
      const it = pick(C.items.ITEMS), cents = N.toCents(it.price); S.words.items.add(it.id);
      stripPoint(it);
      speak(line(pick(CU().PRICE), P(person, { o_item: art(it) + ' ' + it.pt, esse: esse(it), item: it.pt }), { item: it.en }));
      timerStart(1);
      const a = await amountPanel('Tell them the price', cents);
      await amountResult(person, a, cents, 'price');
    } else if (type === 2) {
      const OI = CFG().orderItems, o = makeOrder(OI.min, OI.max, OI.maxQty, OI.cats); total = orderCents(o);
      o.forEach(x => S.words.items.add(x.it.id));
      const ask = line(pick(CU().ORDER), P(person, { order: orderPt(o) }), { order: orderEn(o) });
      S.words.orders.push({ pt: ask.pt, en: ask.en }); // for the night recap
      speak(ask);
      timerStart(2);
      const tray = {};
      for (let attempt = 0; attempt < 2; attempt++) {
        await shelfPanel(attempt ? 'Fix the order' : 'Get their order from the shelf', tray);
        const secs = attempt ? 99 : timerStop();
        const diff = orderDiff(o, tray);
        if (!diff) {
          R.right = attempt ? 0.5 : 1; R.fast = !attempt && secs <= CFG().speed[2].fast;
          setMood('happy'); sfx('coin'); const l = line(react('orderRight', person), P(person)); speak(l); await pause(readMs(l)); break;
        }
        setMood('neutral');
        if (attempt) { const l = line(pick(CU().REACT.orderGiveUp), {}); speak(l); sfx('soft'); await pause(readMs(l)); break; }
        const l = diff.missing ? line(pick(CU().REACT.orderMissing), { missing: qtyPt(diff.it, diff.q) }, { missing: qtyEn(diff.it, diff.q) })
          : line(pick(CU().REACT.orderExtra), { extra: qtyPt(diff.it, diff.q) }, { extra: qtyEn(diff.it, diff.q) });
        sfx('soft'); speak(l);
      }
    } else {
      const CI = CFG().changeItems, o = makeOrder(CI.min, CI.max, 1, CI.cats); total = orderCents(o);
      o.forEach(x => S.words.items.add(x.it.id));
      stripTill(o, total);
      speak(line(pick(CU().TOTAL), P(person)));
      timerStart(3);
      const a = await amountPanel('Tell them the total (it’s on the till)', total);
      await amountResult(person, a, total, 'total'); // only the Portuguese answer is graded
      // they pay; the till works out the change (paid − total, in whole centavos) and shows it as a receipt
      const paid = payWith(total), change = paid - total;
      stripTill(o, total, paid);
      you(''); const pl = line(pick(CU().PAY.filter(x => change > 0 || !x.change)), { paid: N.money(paid) }, { paid: N.digits(paid) }); speak(pl);
      await pause(readMs(pl));
      showReceipt(change); sfx('coin');
      await pause(1600);
    }

    // 3. goodbye. An order's total comes before the customer's goodbye, so there the player speaks first.
    stripClear(); you('');
    const happy = R.right === 1 && R.fast && R.polite[0] === 2, first = type === 2;
    const byeT = react(happy ? 'byeHappy' : 'bye', person), thanked = !first && !!byeT.thanks;
    const B = C.replies.BYE.filter(r => !r.for || r.for.includes(type));
    const fits = r => !r.slot || r.slot === S.slot;
    let bOpts = [pick(B.filter(r => r.polite === 2 && !r.bonus && fits(r) && (!r.answersThanks || thanked))), pick(B.filter(r => !r.polite))];
    const bonus = B.find(r => r.bonus);
    if (bonus) bOpts.push(bonus);
    bOpts = shuffle(bOpts);
    if (!first) speak(line(byeT, P(person)));
    const bi = await choices(first ? 'Finish the order' : 'Say goodbye', bOpts.map(r => ({
      label: fill(r.pt, { total: r.requires && !S.cards[r.requires] ? '…' : N.money(total) }), bonus: r.bonus,
      en: fill(r.en, { total: r.requires && !S.cards[r.requires] ? '…' : N.digits(total) }),
      locked: r.requires && !S.cards[r.requires] ? cardName(r.requires) : null
    })), { note: C.help.bye + '\n' + C.help.polite });
    const b = bOpts[bi]; R.polite[1] = b.polite; if (b.chunk) S.words.chunks.add(b.chunk);
    you(fill(b.pt, { total: N.money(total) }));
    if (b.bonus) { R.bonus = true; S.words.amounts.add(N.money(total)); }
    if (!b.polite) { setMood('neutral'); speak(line(pick(CU().REACT.byeCurt), {})); }
    else if (first) { await wait(1200); speak(line(byeT, P(person))); }
    hud();
    await pause(1600);
    S.log.push(R);
  }
  // check a spoken amount (type 1 price, type 3 total) and grade it; returns true when right
  async function amountResult(person, a, right, kind) {
    const secs = timerStop();
    you(cap(N.money(a.cents)) + '.');
    const ok = a.cents === right;
    S.rec.right = ok ? 1 : 0; S.rec.fast = ok && secs <= CFG().speed[S.rec.type].fast;
    S.words.amounts.add(N.money(right));
    if (ok) { if (!a.helped) cardUse('numeros'); setMood('happy'); sfx('coin'); }
    else { setMood('neutral'); sfx('soft'); }
    const l = line(react(kind + (ok ? 'Right' : 'Wrong'), person), P(person, { said: cap(N.money(a.cents)), right: N.money(right) }),
      { said: N.digits(a.cents), right: N.digits(right), obrigado: 'thanks' });
    speak(l); await pause(readMs(l) + (ok ? 0 : 700));
    if (!ok) setMood('happy');
    return ok;
  }
  // first difference between what was ordered and the tray: {missing|extra, it, q}
  function orderDiff(o, tray) {
    for (const x of o) { const have = tray[x.it.id] || 0; if (have < x.q) return { missing: true, it: x.it, q: x.q - have }; }
    for (const id in tray) { const want = (o.find(x => x.it.id === id) || { q: 0 }).q; if (tray[id] > want) return { extra: true, it: ITEM[id], q: tray[id] - want }; }
    return null;
  }
  function payWith(cents) {
    if (Math.random() < (CFG().exactPay || 0)) return cents;
    const notes = CFG().notes.map(N.toCents).filter(v => v > cents);
    if (!notes.length) return Math.ceil(cents / 10000) * 10000;
    return notes.length > 1 && Math.random() < 0.3 ? notes[1] : notes[0];
  }
  function cardUse(id) { if (S.cards[id]) S.cardUses[id] = (S.cardUses[id] || 0) + 1; }
  const cardName = id => { const c = C.school.CARDS.find(x => x.id === id); return c ? c.pt : id; };

  /* ---------- start / end ---------- */
  async function run() {
    setWho(Object.assign({ name: CFG().boss.name, rate: 0.95, pitch: 0.85 }, CFG().boss.look), 'happy');
    speak(line(CFG().intro[S.slot] || CFG().intro.manha, {}));
    await choices('Ready?', [{ label: 'Open the counter' }]);
    $('#bubble').hidden = true;
    const people = shuffle(CU().PEOPLE), types = planTypes(S.n, S.types);
    for (S.i = 0; S.i < S.n; S.i++) {
      hud();
      const who = $('#who'); who.classList.add('leave'); await wait(S.i ? 350 : 0); who.classList.remove('leave');
      await serve(people[S.i % people.length], types[S.i]);
    }
    hush(); summary();
  }
  // NAV-REWARD-02: the Bread basket, as Nave draws it (a copy of estelar-pt-repo content/nave.js KEEPSAKES 'bread-basket';
  // the two games share no files). Shown once, on the first finished shift's summary: a preview, no link to the ship.
  const BREAD_BASKET = '<ellipse cx="50" cy="52" rx="44" ry="36" fill="#c98b55" stroke="#2a1f4d" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="52" rx="35" ry="27" fill="#7a4d34"/><path d="M26 18q-5 4 0 8M26 78q5 4 0 8" stroke="#8a5a3c" stroke-width="3" fill="none"/><path d="M42 18q-5 4 0 8M42 78q5 4 0 8" stroke="#8a5a3c" stroke-width="3" fill="none"/><path d="M58 18q-5 4 0 8M58 78q5 4 0 8" stroke="#8a5a3c" stroke-width="3" fill="none"/><path d="M74 18q-5 4 0 8M74 78q5 4 0 8" stroke="#8a5a3c" stroke-width="3" fill="none"/><g data-loaf transform="rotate(-28 40 46)"><ellipse cx="40" cy="46" rx="28" ry="10" fill="#efb565" stroke="#2a1f4d" stroke-width="3" stroke-linejoin="round"/><path d="M26 40l6 12" stroke="#b9772f" stroke-width="3" stroke-linecap="round"/><path d="M37 40l6 12" stroke="#b9772f" stroke-width="3" stroke-linecap="round"/><path d="M48 40l6 12" stroke="#b9772f" stroke-width="3" stroke-linecap="round"/></g><g data-loaf><circle cx="64" cy="62" r="15" fill="#b8692c" stroke="#2a1f4d" stroke-width="3" stroke-linejoin="round"/><path d="M56 56l16 12M72 56L56 68" stroke="#7a3f14" stroke-width="3" stroke-linecap="round"/></g>';
  const keepsakeCard = () => `<div class="keepsake"><svg viewBox="0 0 100 100" aria-hidden="true">${BREAD_BASKET}</svg>
        <div><b>Unlocked on your ship: Bread basket</b><span>Ship decoration · Earned in Vida · No combat effect</span></div></div>`;
  function summary() {
    const log = S.log, max = log.length * 3;
    const got = log.reduce((s, r) => s + r.right + (r.polite[0] + r.polite[1]) / 4 + (r.fast ? 1 : 0), 0);
    const share = max ? got / max : 0;
    const v = CFG().verdict.find(x => share >= x.from);
    const pay = S.opts.wage || CFG().wage; // fixed: the same for every finished shift, however it went
    const result = {
      wage: pay, earned: pay,
      share, log, hintsUsed: U.hintsUsed, cardUses: S.cardUses,
      words: { items: [...S.words.items], chunks: [...S.words.chunks], amounts: [...S.words.amounts], orders: S.words.orders }
    };
    if (S.opts.finished) S.opts.finished(result);
    const uk = S.opts.unlockedKeepsake, keep = typeof uk === 'function' ? uk() : !!uk; // after finished(): this shift is counted
    const typeIc = { 1: '🏷️', 2: '🧺', 3: '💵' };
    const boss = Object.assign({}, CFG().boss.look);
    $('#screen').innerHTML = `<div class="summary">
      <div class="boss"><div class="portrait small">${portrait(boss, share >= 0.3 ? 'happy' : 'neutral')}</div>
        <div class="bubble static"><p class="pt">${esc(v.pt)}</p><p class="en">${esc(v.en)}</p></div></div>
      <h2>End of shift</h2>
      <table class="log"><tr><th></th><th>Customer</th><th title="Got it right">Right</th><th title="Polite">Polite</th><th title="Fast">Fast</th></tr>
      ${log.map(r => `<tr><td>${typeIc[r.type]}</td><td>${esc(r.name)}</td><td>${r.right === 1 ? '⭐' : r.right ? '✨' : '·'}</td>
        <td>${r.polite[0] + r.polite[1] >= 4 ? '😊' : r.polite[0] + r.polite[1] >= 2 ? '🙂' : '·'}</td><td>${r.fast ? '⚡' : '·'}</td></tr>`).join('')}</table>
      <div class="pay"><div class="sum"><span>Shift pay</span><b>${reais(result.earned)}</b></div></div>
      <p class="hint">${result.words.items.length} items and ${result.words.chunks.length} phrases met · ${U.hintsUsed} translations used</p>
      ${keep ? keepsakeCard() : ''}
      <button class="primary wide" id="sum-next">${esc(S.opts.doneLabel || 'Continue')}</button></div>`;
    sfx('done');
    U.keys = { Enter: () => $('#sum-next').click() };
    $('#sum-next').onclick = () => { U.keys = {}; S.opts.done && S.opts.done(result); };
  }
  function start(opts) {
    S = {
      opts, slot: opts.slot || 'manha', types: opts.types || [1, 2, 3], cards: opts.cards || {},
      n: opts.customers || CFG().customers, i: 0, log: [], cardUses: {},
      words: { items: new Set(), chunks: new Set(), amounts: new Set(), orders: [] },
    };
    frame(); run();
  }
  return { start, planTypes, orderDiff, payWith, receiptText, shelfPanel, makeOrder, orderPt, orderEn };
})();
