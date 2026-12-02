/* Estelar Vida: one day in the bairro (prototype step 2).
   WAKE (home) → morning: padaria or escola → afternoon: padaria or escola → EVENING (home: rent, journal) → sleep.
   The game saves after every step; sleeping starts the next day. */
'use strict';
const Day = (() => {
  const D = () => C.day;
  const N = VIDA.num;
  let G = null, onQuit = null;

  /* ---------- header: clock and money ---------- */
  function setClock(h, m) {
    const w = VIDA.clockWords(h, m, h >= 18);
    $('#clock').innerHTML = `<button class="clockbtn" id="clockbtn" title="Hear the time">🕗 ${esc(w)} <small>${VIDA.clockDigits(h, m)}</small></button>`;
    $('#clockbtn').onclick = () => say(w);
    return w;
  }
  function hud() {
    const c = G.cards.numeros;
    $('#hud-day').innerHTML = `<span title="Money">💰 ${reais(G.money)}</span>${c ? `<span title="Grammar card: ${esc(cardOf('numeros').pt)} (${c.state})">📇${c.state === 'provisional' ? '<sup>' + c.uses + '/' + cardOf('numeros').uses + '</sup>' : '★'}</span>` : ''}`;
  }
  const cardOf = id => C.school.CARDS.find(c => c.id === id);
  const hasCard = id => !!G.cards[id];
  const due = () => D().rent + G.owed;
  const me = () => Object.assign({}, D().PEOPLE.me, { g: SET.playerG });
  function store() { Save.save(G); hud(); }
  // home, bairro and rent lines: translation is free, and their phrases go into today's journal
  function bind() { U.hints = 99; const b = $('#b-hints'); if (b) b.textContent = ''; U.onHud = null; U.onChunk = c => { if (!G.today.chunks.includes(c)) G.today.chunks.push(c); }; }
  function addWords(w) {
    const T = G.today;
    for (const k of ['items', 'chunks', 'amounts']) (w[k] || []).forEach(x => { if (!T[k].includes(x)) T[k].push(x); });
  }

  /* ---------- the day ---------- */
  function resume(g, quit) {
    G = g; onQuit = quit; $('#hud-shift').innerHTML = ''; hud();
    ({ wake, plan, evening, journal }[G.phase] || wake)();
  }
  async function wake() {
    G.phase = 'wake'; store();
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room('manha') }); bind();
    UI.setWho(me(), 'neutral');
    const t = setClock(...D().WAKE);
    sfx('bell');
    await UI.talk(line(D().HOME.alarm, { time: t }));
    UI.setMood('happy');
    UI.speak(line(D().HOME.wake, {}));
    await UI.choices(G.owed ? `Rent tonight: ${reais(due())} (includes yesterday's)` : `Day ${G.day}. Rent is due tonight: ${reais(due())}`, [{ label: 'Levantar', sub: 'Get up', icon: '☀️' }]);
    G.slot = 0; plan();
  }
  async function plan() {
    G.phase = 'plan'; store();
    const slot = D().SLOTS[G.slot];
    UI.frame({ place: 'Bairro', slot: slot.id }); bind();
    UI.setWho(me(), 'happy');
    const t = setClock(...slot.time);
    UI.speak(line(D().HOME.plan, { time: t }));
    const lesson = C.school.LESSONS[0], card = cardOf(lesson.card);
    const need = due() - G.money;
    const opts = [
      { label: D().PLACES[0].pt, icon: D().PLACES[0].icon, sub: fill(D().UI.padariaSub, { wage: C.shift.wage }) + (hasCard('numeros') ? ' · cash customers today' : '') },
      { label: D().PLACES[1].pt, icon: D().PLACES[1].icon, sub: hasCard(lesson.card) ? D().UI.escolaDone : fill(D().UI.escolaSub, { lesson: lesson.pt, unlock: card.unlocks[0].toLowerCase() }) }
    ];
    const left = D().FREE_SLOTS - G.slot;
    const c = await UI.choices(`${D().UI.planPrompt[slot.id] || 'Where to?'} <span class="need">${need > 0 ? `Rent tonight ${reais(due())}: you need ${reais(need)} more` : `Rent tonight ${reais(due())}: covered ✓`} · ${left} slot${left > 1 ? 's' : ''} left</span>`, opts);
    G.today.did.push(c === 0 ? 'padaria' : 'escola'); store();
    if (c === 0) shift(slot.id); else school(slot.id);
  }
  function shift(slotId) {
    Shift.start({
      slot: slotId, types: hasCard('numeros') ? [1, 2, 3] : [1, 2], cards: { numeros: hasCard('numeros') }, playerG: SET.playerG,
      doneLabel: 'Back to the bairro',
      done: r => {
        G.money = Math.round((G.money + r.earned) * 100) / 100; G.today.earned += r.earned;
        addWords(r.words);
        const toast = useCard('numeros', (r.cardUses || {}).numeros || 0);
        $('#hud-shift').innerHTML = '';
        next(toast);
      }
    });
  }
  // correct uses make a provisional card permanent
  function useCard(id, n) {
    const c = G.cards[id]; if (!c || !n) return null;
    c.uses += n;
    if (c.state === 'provisional' && c.uses >= cardOf(id).uses) { c.state = 'permanent'; return `📇 ${cardOf(id).pt} is now a permanent card!`; }
    return null;
  }
  function school(slotId) {
    const lesson = C.school.LESSONS[0];
    Lesson.start({
      lesson, slot: slotId, hasCard: hasCard(lesson.card),
      done: r => {
        addWords(r.words);
        if (r.newCard) G.cards[r.newCard] = { state: 'provisional', uses: 0, day: G.day };
        next();
      }
    });
  }
  function next(toast) {
    G.slot++;
    store();
    if (G.slot >= D().FREE_SLOTS) evening(toast); else plan().then(() => { });
    if (toast && G.slot < D().FREE_SLOTS) showToast(toast);
  }
  function showToast(text) { const t = el('div', 'toast', esc(text)); document.body.appendChild(t); sfx('done'); setTimeout(() => t.remove(), 3200); }

  /* ---------- evening: rent ---------- */
  async function evening(toast) {
    G.phase = 'evening'; store();
    const slot = D().SLOTS[D().FREE_SLOTS];
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room(slot.id) }); bind();
    if (toast) showToast(toast);
    UI.setWho(me(), 'happy');
    const t = setClock(...slot.time);
    await UI.talk(line(D().HOME.evening, { time: t }));
    // the landlady knocks
    const R = D().RENT, rent = due(), words = N.money(N.toCents(rent));
    UI.setWho(D().PEOPLE.landlady, 'happy'); UI.enter(); sfx('soft');
    UI.speak(line(R.knock, { rent: words }, { rent: reais(rent) }));
    const opts = R.replies.map(r => ({
      label: fill(r.pt, { rent: words }),
      disabled: r.pay && G.money < rent ? `You have ${reais(G.money)}` : null
    }));
    const c = await UI.choices(`Rent: ${reais(rent)} · you have ${reais(G.money)}`, opts);
    const r = R.replies[c];
    if (r.chunk) U.onChunk(r.chunk);
    UI.you(fill(r.pt, { rent: words }));
    if (r.pay) {
      G.money = Math.round((G.money - rent) * 100) / 100; G.owed = 0; G.today.rent = 'paid';
      sfx('coin'); store();
      await UI.talk(line(R.paid, { obrigado: thanks('f') }));
    } else {
      G.owed = rent + D().lateFee; G.lateCount++; G.today.rent = 'late';
      UI.setMood(r.polite ? 'happy' : 'neutral'); store();
      await UI.talk(line(r.polite ? R.laterOk : R.laterCurt, { fee: N.money(N.toCents(D().lateFee)) }, { fee: reais(D().lateFee) }), 400);
    }
    G.today.amounts.includes(words) || G.today.amounts.push(words);
    journal();
  }

  /* ---------- journal and sleep ---------- */
  function journal() {
    G.phase = 'journal'; store();
    $('#sign').textContent = 'Diário · Dia ' + G.day;
    $('#hud-shift').innerHTML = ''; $('#hud-day').hidden = false;
    setClock(21, 30);
    const T = G.today, gl = D().GLOSSARY;
    const items = T.items.map(id => ITEM[id]).filter(Boolean);
    const sec = (title, rows) => rows.length ? `<h4>${title}</h4><div class="jlist">${rows.join('')}</div>` : '';
    const row = (pt, en, ic) => `<button class="jrow" data-say="${esc(pt)}"><span class="pt">${ic ? ic + ' ' : ''}${esc(pt)}</span><span class="en">${esc(en || '')}</span></button>`;
    const c = G.cards.numeros;
    $('#screen').innerHTML = `<div class="journal">
      <h2>📔 Dia ${G.day}</h2>
      <div class="pay"><div><span>Morning money</span><b>${reais(T.startMoney)}</b></div><div><span>Earned</span><b>${reais(T.earned)}</b></div><div class="sum"><span>Now</span><b>${reais(G.money)}</b></div></div>
      <p class="jnote">${T.rent === 'paid' ? '🏠 Rent paid.' : `🏠 Rent late: ${reais(G.owed)} (fee included) is added to tomorrow's rent.`}
        ${c ? ` 📇 ${esc(cardOf('numeros').pt)}: ${c.state === 'permanent' ? 'permanent ★' : `provisional, ${Math.min(c.uses, cardOf('numeros').uses)}/${cardOf('numeros').uses} uses`}.` : ' 📇 No grammar card yet: the escola has one.'}</p>
      <p class="hint">Words and phrases you met today. Tap one to hear it.</p>
      ${sec('Coisas · Things', items.map(it => row(it.pt, it.en, it.icon)))}
      ${sec('Frases · Phrases', T.chunks.map(ch => row(ch, gl[ch])))}
      ${sec('Valores · Amounts', T.amounts.map(a => row(a, N.digits(N.parse(a)))))}
      ${!items.length && !T.chunks.length ? '<p class="hint">Nothing yet today.</p>' : ''}
      <button class="primary wide" id="sleep">😴 Dormir (sleep and save)</button>
      <button class="linkbtn" id="quit">Back to the title screen</button></div>`;
    $('#screen').querySelectorAll('.jrow').forEach(b => b.onclick = () => say(b.dataset.say));
    U.keys = { Enter: () => sleep() };
    $('#sleep').onclick = sleep;
    $('#quit').onclick = () => onQuit && onQuit();
  }
  async function sleep() {
    U.keys = {};
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room('noite') });
    UI.setWho(me(), 'happy');
    const t = setClock(...D().SLEEP);
    G.journal.push({ day: G.day, items: G.today.items, chunks: G.today.chunks, amounts: G.today.amounts, earned: G.today.earned, rent: G.today.rent });
    G.day++; G.phase = 'wake'; G.slot = 0; G.today = Save.blankDay(G.money);
    store();
    await UI.talk(line(D().HOME.sleep, { time: t }));
    sfx('done');
    await UI.choices('Saved. Sleep well!', [{ label: `Start day ${G.day}`, icon: '☀️' }, { label: 'Back to the title screen', icon: '🏠' }]).then(c => c ? onQuit && onQuit() : wake());
  }
  return { resume, setClock };
})();
