/* Estelar Vida: one padaria shift (the core gameplay).
   Shift.start({slot, types, cards, playerG, done}) draws the counter into #screen, serves the customers one at a time,
   then shows the end-of-shift summary and calls done(result) when the player taps on.
   Every customer: greet → their request (type 1 price / 2 order / 3 total + change) → goodbye.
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
    $('#sign').textContent = 'Padaria';
    const scr = $('#screen');
    scr.innerHTML = `<div class="counter">
      <div class="scene" id="scene">
        <div class="backdrop">${backdrop(S.slot)}</div>
        <div class="who" id="who"><div class="portrait" id="portrait"></div><div class="who-name" id="who-name"></div>
          <div class="patience" id="patience" hidden><i></i></div></div>
        <div class="bubble" id="bubble" hidden><p class="pt" id="b-pt"></p><p class="en" id="b-en" hidden></p>
          <div class="bubble-tools"><button class="tool" id="b-say" title="Hear it again" aria-label="Hear it again">🔊</button>
          <button class="tool" id="b-slow" title="Slowly" aria-label="Hear it slowly">🐢</button>
          <button class="tool" id="b-tr" title="Translate">EN <span id="b-hints"></span></button></div></div>
        <div class="you" id="you" hidden></div>
        <div class="strip" id="strip"></div>
        <div class="tapnext" id="tapnext" hidden>tap ▸</div>
      </div>
      <div class="panel" id="panel"></div>
    </div>`;
    $('#b-say').onclick = () => S.line && say(S.line.pt, S.who);
    $('#b-slow').onclick = () => S.line && say(S.line.pt, S.who, true);
    $('#b-tr').onclick = translate;
    $('#scene').addEventListener('click', e => { if (S.skip && !e.target.closest('button')) S.skip(); });
    hud();
  }
  function hud() {
    const h = $('#hud-shift');
    if (h) h.innerHTML = `<span title="Customer">👤 ${Math.min(S.i + 1, S.n)}/${S.n}</span><span title="Tips this shift">🪙 ${reais(S.tips)}</span>`;
    const b = $('#b-hints'); if (b) b.textContent = S.hints;
  }
  function setWho(p, mood) {
    S.who = p; S.mood = mood;
    $('#portrait').innerHTML = portrait(p.look || p, mood);
    $('#who-name').textContent = p.name;
  }
  const setMood = m => { if (S.mood !== m && S.who) setWho(S.who, m); };
  function speak(l) {
    S.line = l; S.lineShown = false;
    const b = $('#bubble'); b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    $('#b-pt').textContent = l.pt; $('#b-en').textContent = l.en; $('#b-en').hidden = true;
    $('#b-tr').disabled = S.hints <= 0;
    if (l.chunk) S.words.chunks.add(l.chunk);
    say(l.pt, S.who);
  }
  function translate() {
    if (!S.line) return;
    const en = $('#b-en');
    if (!en.hidden) { en.hidden = true; return; }
    if (!S.lineShown) { if (S.hints <= 0) return; S.hints--; S.lineShown = true; S.hintsUsed++; }
    en.hidden = false; hud();
  }
  function you(text) { const y = $('#you'); y.textContent = text; y.hidden = !text; y.classList.remove('pop'); void y.offsetWidth; y.classList.add('pop'); }
  // wait a moment (longer for longer lines); a tap on the scene skips
  function pause(ms) {
    return new Promise(res => {
      const tn = $('#tapnext'); tn.hidden = false; $('#panel').classList.add('wait');
      const done = () => { clearTimeout(t); S.skip = null; tn.hidden = true; res(); };
      const t = setTimeout(done, ms); S.skip = done;
    });
  }
  const readMs = l => 1200 + Math.min(3200, (l && l.pt ? l.pt.length : 20) * 45);

  /* ---------- patience (never ends a customer; only the tip and the face) ---------- */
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

  /* ---------- panels: each resolves with the player's one decision ---------- */
  function setPanel(html, keys) { const p = $('#panel'); p.classList.remove('wait'); p.innerHTML = html; p.scrollTop = 0; S.keys = keys || {}; return p; }
  function choices(prompt, opts) {
    return new Promise(res => {
      const p = setPanel(`<p class="prompt">${prompt}</p><div class="choices">${opts.map((o, i) =>
        `<button class="choice${o.locked ? ' locked' : ''}${o.bonus ? ' bonus' : ''}" data-i="${i}" ${o.locked ? 'disabled' : ''}>
          <span class="k">${i + 1}</span><span class="t">${esc(o.label)}${o.locked ? `<small>(Requires: ${esc(o.locked)})</small>` : ''}</span></button>`).join('')}</div>`);
      const go = i => { if (opts[i] && !opts[i].locked) { sfx('tap'); S.keys = {}; res(i); } };
      p.querySelectorAll('.choice').forEach(b => b.onclick = () => go(+b.dataset.i));
      opts.forEach((o, i) => S.keys[String(i + 1)] = () => go(i));
    });
  }
  // say an amount: 3 spoken-form choices or type it
  function amountPanel(prompt, right) {
    return new Promise(res => {
      const opts = shuffle([right, ...N.distractors(right, 2)]);
      const p = setPanel(`<p class="prompt">${prompt}</p>
        <div class="choices">${opts.map((c, i) => `<button class="choice" data-c="${c}"><span class="k">${i + 1}</span><span class="t">${cap(N.money(c))}</span></button>`).join('')}</div>
        <button class="linkbtn" id="typeit">⌨ Type it instead</button>
        <form class="typeform" id="typeform" hidden><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. seis e cinquenta"><button class="primary">OK</button></form>
        <p class="hint" id="typehint" hidden></p>`);
      const done = (c, typed) => { S.keys = {}; sfx('tap'); res({ cents: c, typed }); };
      p.querySelectorAll('.choice').forEach((b, i) => { b.onclick = () => done(+b.dataset.c, false); S.keys[String(i + 1)] = () => done(+b.dataset.c, false); });
      $('#typeit').onclick = () => { $('#typeform').hidden = false; $('#typeit').hidden = true; S.keys = {}; $('#typed').focus(); };
      $('#typeform').onsubmit = e => {
        e.preventDefault();
        const v = N.parse($('#typed').value);
        if (v == null) { const h = $('#typehint'); h.hidden = false; h.textContent = 'Not a price I can read. Try words like "seis e cinquenta" or "doze reais".'; return; }
        done(v, true);
      };
    });
  }
  // pick the order from the shelf into the tray
  function shelfPanel(prompt, tray) {
    return new Promise(res => {
      const cats = C.items.CATS.map(c => `<h4>${esc(c.pt)}</h4><div class="shelf">${C.items.ITEMS.filter(it => it.cat === c.id).map(it =>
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
      const deliver = () => { if (!Object.values(tray).some(q => q > 0)) return; S.keys = {}; res(tray); };
      $('#deliver').onclick = deliver;
      draw();
    });
  }
  // make change from the drawer
  function changePanel(prompt) {
    return new Promise(res => {
      const pile = [];
      const pieces = [...CFG().notes.filter(v => v <= 50).map(v => ({ v, note: true })), ...CFG().coins.slice().reverse().map(v => ({ v, note: false }))];
      const label = v => v >= 1 ? String(v) : String(v.toFixed(2)).replace('0.', '0,');
      const p = setPanel(`<p class="prompt">${prompt}</p>
        <div class="pile" id="pile"></div>
        <p class="running" id="running"></p>
        <div class="drawer">${pieces.map((x, i) => `<button class="money ${x.note ? 'note' : 'coin'} v${String(x.v).replace('.', '_')}" data-i="${i}"><span>${label(x.v)}</span></button>`).join('')}</div>
        <div class="row"><button class="ghost" id="clear">Clear</button><button class="primary" id="give">Give the change ✓</button></div>`, { Enter: () => give() });
      const total = () => pile.reduce((s, x) => s + N.toCents(x.v), 0);
      const draw = (speakIt) => {
        $('#pile').innerHTML = pile.length ? pile.map((x, i) => `<button class="money small ${x.note ? 'note' : 'coin'} v${String(x.v).replace('.', '_')}" data-i="${i}"><span>${label(x.v)}</span></button>`).join('')
          : '<span class="empty">Tap notes and coins to count out the change.</span>';
        $('#pile').querySelectorAll('.money').forEach(b => b.onclick = () => { pile.splice(+b.dataset.i, 1); sfx('tap'); draw(true); });
        const t = total();
        $('#running').innerHTML = t ? `<b>${N.digits(t)}</b> · ${esc(N.money(t))}` : '&nbsp;';
        $('#give').disabled = !t;
        if (speakIt && t) say(N.money(t), null);
      };
      p.querySelectorAll('.drawer .money').forEach(b => b.onclick = () => { pile.push(pieces[+b.dataset.i]); sfx('coin'); draw(true); });
      $('#clear').onclick = () => { pile.length = 0; draw(); };
      const give = () => { if (!total()) return; S.keys = {}; res(total()); };
      $('#give').onclick = give;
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
  const stripClear = () => { $('#strip').innerHTML = ''; };

  /* ---------- one customer ---------- */
  const P = (p, extra) => Object.assign({ obrigado: thanks(p.g) }, extra);
  async function serve(person, type) {
    const R = { name: person.name, type, right: 0, polite: [0, 0], fast: false, bonus: false, tip: 0 };
    S.rec = R;
    setWho(person, 'happy'); stripClear(); you('');
    const who = $('#who'); who.classList.remove('enter'); void who.offsetWidth; who.classList.add('enter');
    sfx('bell'); await wait(450);

    // 1. hello
    const hello = pick(CU().HELLO[S.slot]); speak(line(hello, P(person)));
    const G = C.replies.GREET, other = ['manha', 'tarde', 'noite'].filter(s => s !== S.slot);
    const gOpts = shuffle([pick(G.filter(r => r.slot === S.slot)), pick(G.filter(r => other.includes(r.slot))), pick(G.filter(r => !r.polite))]);
    const gi = await choices('Greet them', gOpts.map(r => ({ label: fill(r.pt, P({ g: S.playerG })) })));
    const g = gOpts[gi]; R.polite[0] = g.polite; you(g.pt); if (g.chunk) S.words.chunks.add(g.chunk);
    if (g.polite === 1) { setMood('neutral'); const l = line(pick(CU().REACT.wrongTime[S.slot]), { said: g.pt.split('!')[0] }); speak(l); await pause(readMs(l)); setMood('happy'); }
    else if (g.polite === 0) { setMood('neutral'); const l = line(pick(CU().REACT.curt), {}); speak(l); await pause(readMs(l)); }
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
      speak(line(pick(CU().ORDER), P(person, { order: orderPt(o) }), { order: orderEn(o) }));
      timerStart(2);
      const tray = {};
      for (let attempt = 0; attempt < 2; attempt++) {
        await shelfPanel(attempt ? 'Fix the order' : 'Get their order from the shelf', tray);
        const secs = attempt ? 99 : timerStop();
        const diff = orderDiff(o, tray);
        if (!diff) {
          R.right = attempt ? 0.5 : 1; R.fast = !attempt && secs <= CFG().speed[2].fast;
          setMood('happy'); sfx('coin'); const l = line(pick(CU().REACT.orderRight), P(person)); speak(l); await pause(readMs(l)); break;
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
      const totalOk = await amountResult(person, a, total, 'total', true);
      const paid = payWith(total);
      stripTill(o, total, paid);
      you(''); const pl = line(pick(CU().PAY), { paid: N.money(paid) }, { paid: N.digits(paid) }); speak(pl);
      const give = await changePanel(`Count out their change (${N.digits(paid)} − ${N.digits(total)})`);
      const secs = timerStop(), right = paid - total;
      if (give === right) {
        R.right = totalOk ? 1 : 0.5; R.fast = secs <= CFG().speed[3].fast; cardUse('numeros');
        setMood('happy'); sfx('coin'); const l = line(pick(CU().REACT.changeRight), P(person)); speak(l); await pause(readMs(l));
      } else {
        R.right = 0; setMood('neutral'); sfx('soft');
        const l = line(pick(CU().REACT[give < right ? 'changeShort' : 'changeOver']), { right: N.money(right) }, { right: N.digits(right) });
        speak(l); await pause(readMs(l) + 600);
      }
      S.words.amounts.add(N.money(right));
    }

    // 3. goodbye
    stripClear(); you('');
    const B = C.replies.BYE.filter(r => !r.for || r.for.includes(type));
    const fits = r => !r.slot || r.slot === S.slot;
    let bOpts = [pick(B.filter(r => r.polite === 2 && !r.bonus && fits(r))), pick(B.filter(r => !r.polite))];
    const bonus = B.find(r => r.bonus);
    if (bonus) bOpts.push(bonus);
    bOpts = shuffle(bOpts);
    const happy = R.right === 1 && R.fast && R.polite[0] === 2;
    const bl = line(pick(CU().REACT[happy ? 'byeHappy' : 'bye']), P(person)); speak(bl);
    const bi = await choices('Say goodbye', bOpts.map(r => ({
      label: fill(r.pt, { obrigado: thanks(S.playerG), total: N.money(total) }), bonus: r.bonus,
      locked: r.requires && !S.cards[r.requires] ? cardName(r.requires) : null
    })));
    const b = bOpts[bi]; R.polite[1] = b.polite; if (b.chunk) S.words.chunks.add(b.chunk);
    you(fill(b.pt, { obrigado: thanks(S.playerG), total: N.money(total) }));
    if (b.bonus) { R.bonus = true; cardUse(b.requires); S.words.amounts.add(N.money(total)); }
    if (!b.polite) { setMood('neutral'); speak(line(pick(CU().REACT.byeCurt), {})); }
    // the tip
    const T = CFG().tip;
    let tip = T.right * R.right + R.polite.reduce((s, x) => s + T.polite * x / 2, 0) + (R.fast ? T.fast : 0) + (R.bonus ? T.bonusReply : 0);
    tip = Math.round(tip * 20) / 20; R.tip = tip; S.tips += tip;
    if (tip > 0) { sfx('coin'); flyTip(tip); }
    hud();
    await pause(1600);
    S.log.push(R);
  }
  // check a spoken amount (type 1 price, type 3 total); returns true when right
  async function amountResult(person, a, right, kind, keepTimer) {
    const secs = keepTimer ? (performance.now() - S.t0) / 1000 : timerStop();
    you(cap(N.money(a.cents)) + '.');
    const ok = a.cents === right;
    if (kind === 'price') { S.rec.right = ok ? 1 : 0; S.rec.fast = ok && secs <= CFG().speed[1].fast; }
    S.words.amounts.add(N.money(right));
    if (ok) { cardUse('numeros'); setMood('happy'); sfx('coin'); }
    else { setMood('neutral'); sfx('soft'); }
    const l = line(pick(CU().REACT[kind + (ok ? 'Right' : 'Wrong')]), P(person, { said: cap(N.money(a.cents)), right: N.money(right) }),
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
    const notes = CFG().notes.map(N.toCents).filter(v => v > cents);
    if (!notes.length) return Math.ceil(cents / 10000) * 10000;
    return notes.length > 1 && Math.random() < 0.3 ? notes[1] : notes[0];
  }
  function cardUse(id) { if (S.cards[id]) S.cardUses[id] = (S.cardUses[id] || 0) + 1; }
  const cardName = id => { const c = C.school.CARDS.find(x => x.id === id); return c ? c.pt : id; };
  function flyTip(tip) {
    const f = el('div', 'flytip', '+' + reais(tip)); $('#scene').appendChild(f); setTimeout(() => f.remove(), 1400);
  }

  /* ---------- start / end ---------- */
  async function run() {
    setWho(Object.assign({ name: CFG().boss.name, rate: 0.95, pitch: 0.85 }, CFG().boss.look), 'happy');
    speak(line(CFG().intro, {}));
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
  function summary() {
    const log = S.log, max = log.length * 3;
    const got = log.reduce((s, r) => s + r.right + (r.polite[0] + r.polite[1]) / 4 + (r.fast ? 1 : 0), 0);
    const share = max ? got / max : 0;
    const v = CFG().verdict.find(x => share >= x.from);
    const result = {
      wage: CFG().wage, tips: Math.round(S.tips * 100) / 100, earned: Math.round((CFG().wage + S.tips) * 100) / 100,
      share, log, hintsUsed: S.hintsUsed, cardUses: S.cardUses,
      words: { items: [...S.words.items], chunks: [...S.words.chunks], amounts: [...S.words.amounts] }
    };
    const typeIc = { 1: '🏷️', 2: '🧺', 3: '💵' };
    const boss = Object.assign({}, CFG().boss.look);
    $('#screen').innerHTML = `<div class="summary">
      <div class="boss"><div class="portrait small">${portrait(boss, share >= 0.3 ? 'happy' : 'neutral')}</div>
        <div class="bubble static"><p class="pt">${esc(v.pt)}</p><p class="en">${esc(v.en)}</p></div></div>
      <h2>End of shift</h2>
      <table class="log"><tr><th></th><th>Customer</th><th title="Got it right">Right</th><th title="Polite">Polite</th><th title="Fast">Fast</th><th>Tip</th></tr>
      ${log.map(r => `<tr><td>${typeIc[r.type]}</td><td>${esc(r.name)}</td><td>${r.right === 1 ? '⭐' : r.right ? '✨' : '·'}</td>
        <td>${r.polite[0] + r.polite[1] >= 4 ? '😊' : r.polite[0] + r.polite[1] >= 2 ? '🙂' : '·'}</td><td>${r.fast ? '⚡' : '·'}</td><td>${reais(r.tip)}</td></tr>`).join('')}</table>
      <div class="pay"><div><span>Wage</span><b>${reais(result.wage)}</b></div><div><span>Tips</span><b>${reais(result.tips)}</b></div><div class="sum"><span>Earned</span><b>${reais(result.earned)}</b></div></div>
      <p class="hint">${result.words.items.length} items and ${result.words.chunks.length} phrases met · ${S.hintsUsed} translations used</p>
      <button class="primary wide" id="sum-next">${esc(S.opts.doneLabel || 'Continue')}</button></div>`;
    sfx('done');
    S.keys = { Enter: () => $('#sum-next').click() };
    $('#sum-next').onclick = () => { S.keys = {}; S.opts.done && S.opts.done(result); };
  }
  function start(opts) {
    S = {
      opts, slot: opts.slot || 'manha', types: opts.types || [1, 2, 3], cards: opts.cards || {}, playerG: opts.playerG || 'm',
      n: opts.customers || CFG().customers, i: 0, hints: CFG().translateHints, hintsUsed: 0, tips: 0, log: [], cardUses: {},
      words: { items: new Set(), chunks: new Set(), amounts: new Set() }, keys: {}
    };
    frame(); run();
  }
  addEventListener('keydown', e => {
    if (!S || !S.keys || e.target.tagName === 'INPUT') return;
    const f = S.keys[e.key]; if (f) { e.preventDefault(); f(); }
    else if ((e.key === ' ' || e.key === 'Enter') && S.skip) { e.preventDefault(); S.skip(); }
  });
  return { start, planTypes, orderDiff, payWith };
})();
