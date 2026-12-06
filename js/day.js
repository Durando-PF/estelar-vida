/* Estelar Vida: a day in the bairro.
   WAKE (your room) → the MAP of São Paulo: tap a place (Casa, Padaria, Ibirapuera, Escola, Mercadão…) → a PLACE page with the people there now.
   📱 The phone (header) shows today's goals and your contacts: where and when to find them.
   Talking and walking are free; a padaria shift, a side job or a nap uses one time slot (morning, afternoon, evening).
   After the evening (or going to bed) Dona Ivone comes for the rent → JOURNAL → sleep. Saves after every step.
   Stats: ⚡ energy (work uses it; food and naps bring it back), 🗣️ Portuguese level (XP from right answers, phrases, cards),
   and the crossing fee (paid at the Alfândega). The story (content/story.js) runs in chapters; goals show on the map and phone. */
'use strict';
/* ---------- browser Back/Forward: one step per map → place visit (VID-016) ----------
   The map's history entry is marked { vida: 'map' } (replaceState). Tapping a place on the map adds one same-URL entry
   { vida: 'place', id, parent: true } (pushState); redraws of the map or of the same place add nothing. sid: this page load,
   so an entry left by an earlier load is never taken for "a map behind this place" unless that place entry said so:
   each place entry keeps psid, the load whose map entry is right behind it. A reload in a place adopts that load
   (adopted), so browser Back still lands on a map entry the game reads as "back to the map".
   History only moves the player between the map and a place menu: it never repeats or undoes anything. win: the page
   (a pretend one in tools/test-history.js). With no usable history (very old browser, a sandbox), everything is a no-op. */
function placeNav(win, sid) {
  const h = win && win.history, ok = !!(h && typeof h.pushState === 'function' && typeof h.replaceState === 'function');
  let silent = 0; // our own history.back() calls still to arrive as popstate: they only tidy history, nothing on screen moves
  const adopted = new Set(); // earlier page loads whose map entry sits behind a place entry this load took over (reload + Continue)
  const state = () => { try { return h.state; } catch (e) { return null; } };
  const put = (how, s) => { if (!ok) return false; try { h[how](Object.assign({ sid }, s), ''); return true; } catch (e) { return false; } };
  const mine = s => !!(s && (s.vida === 'map' || s.vida === 'place') && (s.sid === sid || (s.vida === 'map' && adopted.has(s.sid))));
  // on our own place entry with our map entry right behind it
  const hasParent = () => { const s = state(); return !!(s && s.sid === sid && s.vida === 'place' && s.parent === true); };
  return {
    ok,
    // the playable map is on screen. If we are still on the place entry (a shift or a job ended on the map), step back onto
    // the map's entry quietly, so Back from the map leaves like normal instead of landing on an empty step.
    atMap() {
      if (!ok) return;
      if (hasParent()) { silent++; try { h.back(); } catch (e) { silent--; put('replaceState', { vida: 'map' }); } return; }
      put('replaceState', { vida: 'map' });
    },
    // a deliberate tap from the map into a place: one new entry
    enter(id) { put('pushState', { vida: 'place', id, parent: true, psid: sid }); },
    // a place drawn without coming from the map (reload, restored save). If this entry is a Vida place entry with its map
    // right behind (an earlier load's, e.g. reload + Continue), keep that: the map entry's load is adopted. Otherwise this
    // entry is the place with no map behind it.
    restored(id) {
      const s = state();
      if (s && s.sid === sid && s.vida === 'place' && s.id === id) return;
      if (s && s.vida === 'place' && s.parent === true && typeof s.sid === 'string') {
        const p = typeof s.psid === 'string' ? s.psid : s.sid;
        if (p !== sid) adopted.add(p);
        put('replaceState', { vida: 'place', id, parent: true, psid: p });
      } else put('replaceState', { vida: 'place', id, parent: false });
    },
    // the in-game "Back to the map": the same history step when the map is verified to be right behind; false = go directly
    back() { if (!hasParent()) return false; try { h.back(); return true; } catch (e) { return false; } },
    // a popstate: what it means for the game. 'quiet' (our own tidy-up), 'map' (back to our map entry),
    // { place: id } (forward onto our place entry), or null (not ours)
    read(s) {
      if (silent > 0) { silent--; return 'quiet'; }
      if (!mine(s)) return null;
      return s.vida === 'map' ? 'map' : { place: s.id };
    }
  };
}
/* What a browser Back/Forward (placeNav's read) does in the game now (VID-016). g: { phase, idle (the place menu waits for a
   tap), mapShown (the playable map is on screen, not a shift summary, a story beat or a toast before it), guide (the map
   guide is open) }. 'leave' the place menu for the map; 'queue' Back until the flow in progress is over; 'stay' (Forward
   during that flow: the wait is off); 'open' the place menu; 'tidy' history back onto the map (the guide is open); 'none'. */
function popAction(r, g) {
  if (!r || r === 'quiet') return 'none';
  if (r === 'map') return g.phase !== 'place' ? 'none' : g.idle ? 'leave' : 'queue';
  if (g.phase === 'place') return 'stay';
  if (g.phase !== 'map' || !g.mapShown) return 'none'; // e.g. a shift summary (the phase is already map): map() tidies later
  return g.guide ? 'tidy' : 'open';
}
const Day = (() => {
  const D = () => C.day, PP = () => C.people, SY = () => C.story, STS = () => C.story.STATS;
  const N = VIDA.num;
  let G = null, onQuit = null;
  // VID-016: browser Back/Forward between the map and a place (placeNav above). live: the day is on screen (not the title).
  // placeGen: which place menu is current (an older one's answer is ignored); placeIdle: the place menu is waiting for a tap,
  // so Back can leave now; backQueued: Back came during a talk, a purchase, a shift…, so it waits until that flow is over.
  // mapShown: the playable map is on screen (set when map() draws it, cleared by anything else that takes the screen)
  let nav = null, live = false, placeGen = 0, placeIdle = 0, backQueued = false, mapShown = false;
  // the night screen: the recap "Hoje você aprendeu" (VID-011). The typed quiz is off, not gone: VIDA.nightQuiz = true
  // (set before this file loads) brings it back. Its code (js/review.js), content (content/review.js) and tests stay.
  const QUIZ = VIDA.nightQuiz === true;

  /* ---------- header ---------- */
  // digitsOnly: while someone asks the time, the header doesn't give the words away
  // the time now, for a line's English: "6:30 am"
  const timeEn = () => `${G.now[0] % 12 || 12}:${String(G.now[1]).padStart(2, '0')} ${G.now[0] < 12 ? 'am' : 'pm'}`;
  function setClock(h, m, digitsOnly) {
    const w = VIDA.clockWords(h, m, h >= 18);
    $('#clock').innerHTML = `<button class="clockbtn" id="clockbtn" title="Hear the time">🕗 ${digitsOnly ? '' : esc(w)} <small>${VIDA.clockDigits(h, m)}</small></button>`;
    $('#clockbtn').onclick = () => { if (!digitsOnly) say(w); };
    G.now = [h, m];
    return w;
  }
  const cardOf = id => C.school.CARDS.find(c => c.id === id);
  const hasCard = id => !!G.cards[id];
  function hud() {
    const cards = Object.keys(G.cards).map(id => {
      const c = G.cards[id], d = cardOf(id);
      // a button (VID-015): a tap opens the card list; the name is in its label, not only in a hover title
      const st = c.state === 'provisional' ? `${Math.min(c.uses, d.uses)}/${d.uses}` : '★';
      return `<button type="button" class="hud-card" data-g="card" data-state="${c.state}" data-card="${id}" title="${esc(d.pt)} (${c.state})" aria-label="📇 ${esc(d.pt)} ${st}. Open your learning cards">📇${c.state === 'provisional' ? `<sup>${st}</sup>` : '★'}</button>`;
    }).join('');
    const e = G.energy, low = e < 25;
    $('#hud-day').innerHTML = `<span data-g="money" title="Money">💰 ${reais(G.money)}</span><span data-g="energy" class="${low ? 'low' : ''}" title="Energy">⚡${Math.round(e)}</span><span data-g="level" title="Portuguese level">🗣️ ${level()}</span>${cards}`;
  }
  /* ---------- stats ---------- */
  const level = () => STS().levels.filter(x => G.xp >= x).length;
  function xp(n) {
    if (!n) return;
    const before = level(); G.xp += n;
    if (level() > before) { sfx('done'); showToast(`🗣️ Portuguese level ${level()}!`); }
  }
  const cost = kind => STS().cost[kind] || 0;
  const tiredFor = kind => G.energy < cost(kind) ? `Too tired: needs ⚡${cost(kind)}. Eat something or take a nap.` : null;
  const useEnergy = kind => { G.energy = Math.max(0, G.energy - cost(kind)); };
  const wage = () => C.shift.wage + (G.flags.cpf ? SY().WAGE_RAISE : 0);
  const due = () => D().rent + G.owed;
  const slot = () => D().SLOTS[Math.min(G.slot, 2)];
  // the time now: the slot's start, or later if the clock has moved on in this slot (Seu Antônio's question)
  const timeNow = () => { const a = G.clockAt; return a && a.day === G.day && a.slot === G.slot ? a.time : slot().time; };
  function askTime() {
    const last = (G.lastAsk || []).join(':');
    const pool = ((D().clock.ASK || {})[slot().id] || []).filter(t => t.join(':') !== last);
    const t = pool.length ? pick(pool) : timeNow();
    G.clockAt = { day: G.day, slot: G.slot, time: t }; G.lastAsk = t;
    setClock(t[0], t[1], true);
    return t;
  }
  const me = () => D().PEOPLE.me;
  // saves; a save that doesn't work shows a warning bar until one does
  function store() {
    const ok = Save.save(G); hud();
    let w = $('#savewarn');
    if (ok) { if (w) w.remove(); }
    else if (!w) { w = el('div', '', "⚠️ Not saved: this device's storage is full or blocked. Keep this page open, or today is lost."); w.id = 'savewarn'; w.setAttribute('role', 'alert'); $('#top').after(w); }
    return ok;
  }
  const word = (kind, v) => { const T = G.today[kind]; if (T && !T.includes(v)) { T.push(v); if (kind === 'chunks') xp(STS().xp.chunk); } };
  // home, map and conversations: translation is free, and their phrases go into today's journal
  function bind() { U.hints = 99; const b = $('#b-hints'); if (b) b.textContent = ''; U.onHud = null; U.onChunk = c => word('chunks', c); }
  function useCard(id, n) {
    const c = G.cards[id]; if (!c || !n) return;
    c.uses += n;
    xp(STS().xp.cardUse * n);
    if (c.state === 'provisional' && c.uses >= cardOf(id).uses) { c.state = 'permanent'; xp(STS().xp.permanent); showToast(`📇 ${cardOf(id).pt} is now a permanent card!`); }
  }

  /* ---------- people and what they have for you ---------- */
  const here = (placeId, s) => Object.keys(PP().WHO).filter(id => PP().WHO[id].place === placeId && PP().WHO[id].when.includes(s));
  function nextTalk(pid) {
    const n = t => t.need || {};
    const ok = t => (n(t).hearts || 0) <= (G.hearts[pid] || 0) && (!n(t).card || hasCard(n(t).card))
      && (!n(t).chapter || chIndex(n(t).chapter) <= G.ch) && (!n(t).flag || G.flags[n(t).flag])
      && (!n(t).level || level() >= n(t).level) && (!n(t).slot || slot().id === n(t).slot);
    const list = PP().TALKS[pid] || [];
    return list.find(t => !t.repeat && !G.done[t.id] && ok(t)) || list.find(t => t.repeat && ok(t)) || null;
  }
  const hasNews = pid => !G.talked[pid] && !!nextTalk(pid);
  const jobsAt = (placeId, s) => Object.keys(G.jobs).filter(id => { const J = PP().JOBS[id]; return J.place === placeId && J.when.includes(s) && !G.jobsToday[id]; });
  const hearts = pid => '❤️'.repeat(Math.min(5, G.hearts[pid] || 0)) || '🤍';

  /* ---------- the story ---------- */
  const chIndex = id => SY().CHAPTERS.findIndex(c => c.id === id);
  const chapter = () => SY().CHAPTERS[G.ch] || null;
  function goalDone(q) {
    if (q.met) return met(q.met);
    if (q.flag) return !!G.flags[q.flag];
    if (q.stat) return (G.stats[q.stat] || 0) >= (q.n || 1);
    if (q.hearts) return Object.keys(q.hearts).every(p => (G.hearts[p] || 0) >= q.hearts[p]);
    if (q.level) return level() >= q.level;
    return false;
  }
  const chapterDone = () => !!chapter() && chapter().goals.every(g => goalDone(g.when));
  const speaker = who => who === 'me' ? me() : PP().WHO[who];
  async function storyLines(list) {
    for (const l of list || []) { const p = speaker(l.who), same = U.who && U.who.name === p.name; UI.setWho(p, l.mood || 'happy'); if (!same) UI.enter(); await UI.talk(line(l, {})); }
  }
  function storyFrame(ch) {
    const s = slot();
    G.phase = 'story'; store();
    UI.frame({ place: '⭐ ' + ch.pt, backdrop: placePic(G.at, s.id) }); bind();
    setClock(...(G.now || s.time));
  }
  // a chapter's goals are all done: close it, open the next one, then back to the map
  async function storyBeat() {
    const ch = chapter();
    storyFrame(ch);
    sfx('done');
    await storyLines(ch.done);
    G.ch++; G.opening = true; store();
    await openChapter();
  }
  // the new chapter's first lines, then the map. G.opening stays on until they have been seen, so closing the page in them doesn't skip them
  async function openChapter() {
    const next = chapter();
    if (next) {
      await storyLines(next.intro);
      await UI.choices(`⭐ New: ${esc(next.pt)}<span class="newgoals">${next.goals.map(g => `⭐ ${esc(g.text)}`).join('<br>')}</span>`, [{ label: "Let's go", icon: '🗺️' }]);
    } else {
      await UI.choices(`⭐ ${esc(SY().END.text)}`, [{ label: 'Back to the map', icon: '🗺️' }]);
    }
    G.opening = false;
    map();
  }

  /* ---------- goals and the phone ---------- */
  const placeOf = id => D().PLACES.find(p => p.id === id);
  const isOpen = (P, s) => !P.open || P.open.includes(s);
  const met = pid => (G.hearts[pid] || 0) > 0 || (PP().TALKS[pid] || []).some(t => G.done[t.id]);
  // what to do next, most useful first; the map shows the top ones, the phone shows them all
  function goals() {
    const s = slot().id, out = [], need = due() - G.money, inDay = G.slot < 3;
    const ch = chapter();
    if (ch) ch.goals.filter(g => !goalDone(g.when)).slice(0, 2).forEach(g => out.push({ icon: '⭐', text: g.text, story: true }));
    out.push(need > 0 ? { icon: '🏠', text: `Earn ${reais(need)} more before tonight's rent (${reais(due())})` } : { icon: '✅', text: `Rent covered (${reais(due())})`, done: true });
    if (!inDay) return out;
    if (G.energy < 25) out.push({ icon: '⚡', text: 'Low energy: eat something (Padaria, Mercadão, Feirinha) or take a nap at home' });
    Object.keys(PP().WHO).forEach(pid => {
      const W = PP().WHO[pid];
      if (W.when.includes(s) && hasNews(pid)) out.push({ icon: '💬', text: `${met(pid) ? `${W.name} has something new` : `Meet ${W.name}`} · ${placeOf(W.place).pt}` });
    });
    Object.keys(G.jobs).forEach(jid => {
      const J = PP().JOBS[jid];
      if (J.when.includes(s) && !G.jobsToday[jid]) out.push({ icon: '💼', text: `Side job: ${J.title} · ${placeOf(J.place).pt}` });
    });
    if (need > 0 && isOpen(placeOf('padaria'), s)) out.push({ icon: '🥖', text: `Work a shift at the Padaria (${reais(wage())})` });
    Object.keys(G.cards).forEach(id => {
      const c = G.cards[id], d = cardOf(id);
      if (c.state === 'provisional') out.push({ icon: '📇', text: `Use "${d.pt}" right ${d.uses - c.uses} more time${d.uses - c.uses > 1 ? 's' : ''} without Help` });
    });
    return out;
  }
  const goalList = list => `<ul class="goals">${list.map(g => `<li class="${g.done ? 'done' : ''}${g.story ? ' story' : ''}"><span>${g.icon}</span>${esc(g.text)}</li>`).join('')}</ul>`;
  function statsHtml() {
    const L = STS().levels, lv = level(), lo = L[lv - 1], hi = L[lv];
    const pct = hi ? Math.round((G.xp - lo) / (hi - lo) * 100) : 100, ch = chapter();
    const bar = (v, cls) => `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span>`;
    return `<div class="stats">
      <div><span>⚡ Energia</span>${bar(G.energy / STS().energyMax * 100, 'en')}<b>${Math.round(G.energy)}</b></div>
      <div><span>🗣️ Nível ${lv}</span>${bar(pct, 'xp')}<b>${hi ? `${G.xp}/${hi} XP` : 'max'}</b></div>
      <div><span>🧾 Taxa de travessia</span><b class="debt">${G.intro ? reais(G.debt) : '?'}</b></div>
      <div><span>⭐ História</span><b>${ch ? esc(ch.pt) : 'to be continued'}</b></div></div>`;
  }
  /* ---------- the map bar guide (VID-012, was a list in VID-010) ---------- */
  // points at each header symbol in turn: 💰 ⚡ 🗣️ 📇 📱. Shows once, at the first map that is ready (after its picture, VID-009);
  // the phone has it again (from step 1). "Seen" is its own little setting, kept apart from the game save (?dev has its own),
  // and in memory if the device won't store it. The key has a 2: players who closed the old list see the new guide once.
  const GUIDE_KEY = DEV ? 'estelar_vida_dev_mapguide2' : 'estelar_vida_mapguide2';
  let guideOn = null, gf = null;
  const guideFlag = () => gf || (gf = UI.flag(GUIDE_KEY));
  // the header item each step points at; for 📇 the first card still being learned, else the first kept (★) one
  const hudPart = role => [...document.querySelectorAll(`#hud-day [data-g="${role}"]`)];
  const FIND = {
    money: () => hudPart('money'), energy: () => hudPart('energy'), level: () => hudPart('level'),
    card: () => [...hudPart('card').filter(e => e.dataset.state === 'provisional'), ...hudPart('card').filter(e => e.dataset.state !== 'provisional')],
    phone: () => [$('#phone')]
  };
  // back: what gets the focus when it closes (the 📱 button when opened from the phone; else a place on the map)
  function guide(back) {
    if (guideOn) return;
    const T = D().MAP_GUIDE;
    if (!back) back = UI.spotPick($('#screen') ? [...$('#screen').querySelectorAll('.pin')] : [], innerWidth, innerHeight) || $('#phone');
    guideOn = UI.spotlight(T.STEPS.map(s => Object.assign({}, s, { find: FIND[s.role] })),
      { title: T.title, skip: T.skip, next: T.next, done: T.done, example: T.example, back, onClose: () => { guideFlag().set(); guideOn = null; } });
  }
  // the map's picture is ready and everything shows (VID-009): the guide's first time
  function mapReady() { if (G.phase === 'map' && !guideFlag().get()) guide(); }
  function phone() {
    const sh = $('#phone-sheet'), slots = D().SLOTS;
    const contacts = Object.keys(PP().WHO).filter(met).map(pid => {
      const W = PP().WHO[pid], P = placeOf(W.place);
      return `<li><span class="c-face" style="background:${W.look.shirt}"></span><b>${esc(W.name)}</b> ${hearts(pid)}
        <small>📍 ${esc(P.pt)}${(d => d === P.pt ? '' : ` (${esc(d)})`)(D().DISTRICTS.find(d => d.id === P.district).pt)} · ${W.when.map(w => slots.find(x => x.id === w).pt).join(', ')}</small></li>`;
    }).join('');
    sh.innerHTML = `<div class="sheet-card phone-card">${statsHtml()}<h3>📱 Hoje · Today</h3>${goalList(goals())}
      <h3>👥 Contatos · Contacts</h3>${contacts ? `<ul class="contacts">${contacts}</ul>` : '<p class="hint">Nobody yet. Walk around and talk to people!</p>'}
      <button class="ghost wide" id="phone-cards">${esc(D().CARD_LIST.phoneBtn)}</button>
      <button class="ghost wide" id="phone-guide">🧭 Map bar guide</button>
      <button class="primary wide" id="phone-close">Close</button></div>`;
    sh.hidden = false; sh.onkeydown = null;
    const close = () => { sh.hidden = true; };
    $('#phone-close').onclick = close; sh.onclick = e => { if (e.target === sh) close(); };
    $('#phone-cards').onclick = () => cardList('phone');
    $('#phone-guide').onclick = () => { close(); guide($('#phone')); };
  }
  /* ---------- the learning card list (VID-015) ---------- */
  // One read-only list, opened from a 📇 chip in the header or from Phone → 📇 Learning cards, in the phone's sheet.
  // Cards in catalogue order: names and targets from C.school.CARDS, owned and progress from G.cards (no save change),
  // words from content/day.js CARD_LIST, where to practise from each card's own practice field.
  function cardRows(cards) {
    const T = D().CARD_LIST;
    return C.school.CARDS.filter(d => cards[d.id]).map(d => {
      const c = cards[d.id], kept = c.state === 'permanent';
      return { id: d.id, pt: d.pt, en: d.name, kept, status: kept ? T.kept : T.uses.replace('{n}', Math.min(c.uses, d.uses)).replace('{of}', d.uses),
        practice: kept ? '' : [d.practice, T.counts].filter(Boolean).join(' ') };
    });
  }
  // from: 'phone' (its button says Back and goes back to the phone) or the 📇 chip tapped (Close goes back to the map).
  // Closing gives the focus back to what opened it.
  function cardList(from) {
    const sh = $('#phone-sheet'), T = D().CARD_LIST, rows = cardRows(G.cards), fromPhone = from === 'phone';
    const chip = fromPhone ? null : from && from.dataset && from.dataset.card;
    const list = rows.length ? `<ul class="cardlist">${rows.map(r => `<li class="${r.kept ? 'kept' : ''}" data-card="${r.id}"><b lang="pt-BR">📇 ${esc(r.pt)}</b> <span class="cl-en">${esc(r.en)}</span>
      <span class="cl-status">${esc(r.status)}</span>${r.practice ? `<small>${esc(r.practice)}</small>` : ''}</li>`).join('')}</ul>` : `<p class="hint cl-empty">${esc(T.empty)}</p>`;
    sh.innerHTML = `<div class="sheet-card phone-card cards-card" role="dialog" aria-modal="true" aria-labelledby="cards-h" tabindex="-1">
      <h3 id="cards-h">${esc(T.title)}</h3>${list}<button class="primary wide" id="cards-close">${esc(fromPhone ? T.back : T.close)}</button></div>`;
    sh.hidden = false; sh.onkeydown = null;
    const card = $('.cards-card', sh);
    let release = () => {};
    const close = () => {
      release(); sh.hidden = true;
      const b = (chip && $(`#hud-day [data-card="${chip}"]`)) || $('#phone'); if (b && b.focus) b.focus();
    };
    const back = fromPhone ? () => { release(); phone(); const b = $('#phone-cards'); if (b) b.focus(); } : close;
    $('#cards-close').onclick = back;
    sh.onclick = e => { if (e.target === sh) close(); };
    release = trapKeys(window, sh, card, back);
    card.focus();
  }
  // While the card list is open (VID-015): the game's keys (1–8 open a place, Space/Enter go on, h for Help) never reach the
  // screen behind, Tab stays inside the list, Esc does what its button does. One keydown listener on the window, in the
  // capture phase, so it runs before the game's own (js/ui.js) wherever the focus is. Returns release(): the keys work again.
  // If something else redraws or hides the sheet, the next key releases it by itself.
  function trapKeys(win, sh, card, onEsc) {
    const trap = e => {
      if (sh.hidden || !card.isConnected) return release();
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); onEsc(); return; }
      if (e.key !== 'Tab') return;
      const f = [...card.querySelectorAll('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])')];
      const doc = card.ownerDocument, i = f.indexOf(doc && doc.activeElement), last = f.length - 1;
      if (!f.length) { e.preventDefault(); card.focus(); }
      else if (e.shiftKey && i <= 0) { e.preventDefault(); f[last].focus(); }
      else if (!e.shiftKey && (i === last || i < 0)) { e.preventDefault(); f[0].focus(); }
    };
    const release = () => win.removeEventListener('keydown', trap, true);
    win.addEventListener('keydown', trap, true);
    return release;
  }

  /* ---------- wake ---------- */
  function resume(g, quit) {
    U.onLine = null; G = g; onQuit = () => { live = false; quit && quit(); }; hud();
    live = true; backQueued = false;
    if (!nav) { nav = placeNav(window, Date.now().toString(36) + Math.random().toString(36).slice(2)); if (nav.ok) addEventListener('popstate', onPop); }
    $('#phone').hidden = false; $('#phone').onclick = phone;
    $('#hud-day').onclick = e => { const b = e.target.closest && e.target.closest('[data-g="card"]'); if (b) cardList(b); };
    ({ wake, map, story: map, place: () => place(G.at), night, journal }[G.phase] || wake)();
  }
  async function wake() {
    G.phase = 'wake'; G.at = 'casa'; store();
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room('manha') }); bind();
    UI.setWho(me(), 'asleep');
    setClock(...D().WAKE);
    // the alarm rings (a sound, nobody says it) until it is turned off, or for 20 seconds
    let rings = 0;
    const ring = setInterval(() => { if (++rings > 19 || !$('#panel .choice')) clearInterval(ring); else sfx('alarm'); }, 1000);
    sfx('alarm');
    const A = D().HOME.alarm;
    await UI.choices('⏰ ' + VIDA.clockDigits(...D().WAKE), [{ label: A.pt, sub: A.en, icon: '⏰' }], false);
    clearInterval(ring);
    if (!G.intro) { await storyLines((chapter() || {}).intro); G.intro = true; store(); UI.setWho(me(), 'happy'); }
    UI.setMood('happy');
    UI.speak(line(D().HOME.wake, {}));
    await UI.choices(`Day ${G.day}. Rent tonight: ${reais(due())}${G.owed ? ' (includes yesterday’s)' : ''}`, [{ label: 'Levantar', sub: 'Get up', icon: '☀️' }]);
    G.slot = 0; map();
  }

  /* ---------- the map ---------- */
  let mapAt = null; // where the map was scrolled to, so coming back shows the same part
  // the map waits for its picture: until it has loaded, a plain "Loading São Paulo…" shows instead of the art, pins and people,
  // and they all appear together. mapGen: which map is on screen, so a picture that finishes for an older one changes nothing.
  // mapTry: Retry count after the picture failed
  let mapGen = 0, mapTry = 0;
  const MAP_WAIT = 8000; // after this long without the picture, the list of places and Retry show (the picture can still arrive)
  function map() {
    backQueued = false; placeIdle = 0; placeGen++; mapShown = false; // any older place menu is over
    if (G.opening && G.slot < 3) { storyFrame(chapter() || SY().CHAPTERS[G.ch - 1]); return openChapter(); } // the page was closed in a chapter's first lines
    if (chapterDone() && G.slot < 3) return storyBeat();
    G.phase = 'map'; store();
    nav.atMap(); mapShown = true; // VID-016: this is the map's history entry
    const s = slot();
    setClock(...timeNow());
    $('#sign').textContent = 'São Paulo'; $('#hud-shift').innerHTML = ''; $('#hud-day').hidden = false;
    U.keys = {}; U.skip = null;
    // the map stays clean: a small round marker per place. Hover (desktop) or a first tap (phone) shows its card and
    // spotlights the building; a click, a second tap or the card goes in. Keys 1–8 go straight in.
    const hover = matchMedia('(hover: hover)').matches;
    const info = p => {
      const who = here(p.id, s.id);
      return { who, open: isOpen(p, s.id), news: who.some(hasNews) || jobsAt(p.id, s.id).length > 0 };
    };
    const faces = who => who.map(id => `<i class="face" style="background:${PP().WHO[id].look.shirt}"></i>`).join('');
    const pins = D().PLACES.map((p, i) => {
      const f = info(p);
      return `<button class="pin${f.news ? ' news' : ''}${f.open ? '' : ' shut'}" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.pt)}, ${esc(p.en)}">
        <span class="pin-ic">${p.icon}</span>${f.news ? '<b class="dot"></b>' : ''}<span class="faces">${faces(f.who)}</span><kbd>${i + 1}</kbd></button>`;
    }).join('');
    const gen = ++mapGen;
    $('#screen').innerHTML = `<div class="mapscreen">
      <div class="map ${s.id} loading"><div class="board">${mapArt(s.id, mapTry)}<div class="spot"></div>${pins}<div class="cardlayer"></div></div>
        <div class="maploading" role="status"><p class="maploading-msg">Loading São Paulo…</p></div></div>
      <div class="mapbar"><b>${esc(s.pt)}</b> · ${esc(s.en)} · ${3 - G.slot} slot${3 - G.slot > 1 ? 's' : ''} left
        ${goalList(goals().slice(0, 3))}
        <span class="hint">${hover ? 'Point at a place to see it, click to go in.' : 'Swipe to see the whole city. Tap a place to see it, tap again to go in.'} Talking and walking are free. 📱 = all goals.</span></div></div>`;
    loadPlaces(s.id);
    if (DEV) {
      const b = el('button', 'primary wide', '⏩ Skip ahead');
      b.id = 'dev-skip'; $('#screen').querySelector('.mapbar').prepend(b);
      b.onclick = () => { G.talked = {}; if (++G.slot > 2) { G.slot = 0; G.day++; } G.now = null; map(); };
    }
    CityAudio.start($('#screen').querySelector('.mapscreen'), s.id);
    const board = $('#screen').querySelector('.board'), layer = board.querySelector('.cardlayer');
    const box = $('#screen').querySelector('.map'), wait = box.querySelector('.maploading');
    const current = () => gen === mapGen && box.isConnected;
    // the picture is ready: show the art, pins and people in the same frame, then scroll to where the map was
    const reveal = () => {
      if (!current() || box.dataset.shown) return;
      box.dataset.shown = '1';
      box.classList.remove('loading', 'failed'); wait.remove();
      City.start(board, s.id);
      box.scrollTop = mapAt ? mapAt.y : 0;
      box.scrollLeft = mapAt ? mapAt.x : (box.scrollWidth - box.clientWidth) / 2;
      box.onscroll = () => { mapAt = { x: box.scrollLeft, y: box.scrollTop }; };
      mapReady();
    };
    // no picture (yet): a plain list of the places, so the game still goes on, and Retry
    const offerList = why => {
      if (!current() || box.dataset.shown || box.classList.contains('failed')) return;
      box.classList.add('failed');
      wait.innerHTML = `<p class="maploading-msg">${why === 'failed' ? "The map picture didn't load." : 'The map is taking a while.'}</p>
        <ul class="maplist">${D().PLACES.map(p => `<li><button class="choice" data-id="${p.id}"><span class="t">${p.icon} ${esc(p.pt)} <small>${esc(p.en)}</small></span></button></li>`).join('')}</ul>
        <button class="primary wide" data-retry>↻ Retry</button>`;
      wait.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go(b.dataset.id));
      wait.querySelector('[data-retry]').onclick = () => { sfx('tap'); mapTry++; map(); };
    };
    // warm: this picture was shown before and is still ready, so it appears at once (in this same frame, no loading screen)
    const img = board.querySelector('.map-img');
    if (MAP_READY.has(img.getAttribute('src')) && img.complete && img.naturalWidth) reveal();
    else {
      waitMapArt(img, r => { if (r === 'ok') reveal(); else offerList('failed'); });
      setTimeout(() => offerList('slow'), MAP_WAIT);
    }
    let sel = null;
    const go = id => { sfx('tap'); place(id, 'map'); };
    const show = id => {
      sel = id;
      const p = D().PLACES.find(x => x.id === id), f = info(p);
      const dist = D().DISTRICTS.find(d => d.id === p.district).pt;
      const names = f.who.map(w => esc(PP().WHO[w].name)).join(', ');
      const below = p.y < 55;
      layer.innerHTML = `<button class="placecard${below ? '' : ' above'}" style="left:${Math.min(80, Math.max(20, p.x))}%;top:${p.y}%">
        <b>${p.icon} ${esc(p.pt)}</b><small>${esc(p.en)}${dist === p.pt ? '' : ' · ' + esc(dist)}</small>
        ${f.who.length ? `<span class="here"><span class="faces">${faces(f.who)}</span>${names}</span>` : ''}
        ${f.open ? '' : '<span class="pin-closed">Closed now</span>'}${f.news ? '<span class="newline">❗ Something new here</span>' : ''}
        ${hover ? '' : '<span class="go">Entrar ›</span>'}</button>`;
      layer.firstChild.onclick = e => { e.stopPropagation(); go(id); };
      // keep the card inside the picture
      const cr = layer.firstChild.getBoundingClientRect(), br = board.getBoundingClientRect();
      const shift = Math.max(0, br.left + 4 - cr.left) - Math.max(0, cr.right - br.right + 4);
      if (shift) layer.firstChild.style.marginLeft = shift + 'px';
      board.style.setProperty('--fx', p.x + '%'); board.style.setProperty('--fy', (p.y - 7) + '%');
      board.classList.add('focus');
      board.querySelectorAll('.pin').forEach(b => b.classList.toggle('on', b.dataset.id === id));
    };
    const hide = () => { sel = null; layer.innerHTML = ''; board.classList.remove('focus'); board.querySelectorAll('.pin.on').forEach(b => b.classList.remove('on')); };
    board.querySelectorAll('.pin').forEach(b => {
      b.onclick = e => { e.stopPropagation(); if (hover || sel === b.dataset.id) go(b.dataset.id); else { sfx('tap'); show(b.dataset.id); } };
      if (hover) { b.onmouseenter = () => show(b.dataset.id); b.onmouseleave = hide; }
    });
    board.onclick = hide;
    D().PLACES.forEach((p, i) => U.keys[String(i + 1)] = () => go(p.id));
  }

  /* ---------- a place ---------- */
  // how: 'map' (tapped on the map: one new history step), 'history' (Forward onto its step), or nothing (the same place drawn
  // again after a talk or a purchase, or a reload: no new step)
  async function place(id, how) {
    // Back came while a talk or a purchase was going on: it is over and saved now, so go to the map instead of the menu
    if (backQueued && !how && G.phase === 'place') { backQueued = false; return map(); }
    backQueued = false; mapShown = false;
    if (how === 'map') nav.enter(id); else if (!how) nav.restored(id);
    const gen = ++placeGen;
    G.phase = 'place'; G.at = id; store();
    const P = D().PLACES.find(p => p.id === id), s = slot();
    UI.frame({ place: P.pt, backdrop: placePic(id, s.id) }); bind();
    setClock(...timeNow());
    const who = here(id, s.id);
    if (who.length) { UI.setWho(PP().WHO[who[0]], 'happy'); UI.enter(); } else UI.speak({ pt: emptyLine(id, s.id), en: emptyLineEn(id, s.id) });
    if (G.energy < 25 && !who.length) { UI.setWho(me(), 'sad'); UI.speak(line(SY().TIRED, {})); }
    const opts = [];
    who.forEach(pid => {
      const W = PP().WHO[pid];
      opts.push({ icon: '💬', label: `Talk to ${W.name}`, sub: `${hearts(pid)}${hasNews(pid) ? ' · something new' : G.talked[pid] ? ' · talked just now' : ''}`, go: () => talk(pid) });
    });
    if (id === 'padaria' && isOpen(P, s.id))
      opts.push({ icon: '🥖', label: 'Work a shift', sub: `${reais(wage())} shift pay · ⚡${cost('shift')} · uses the ${s.en.toLowerCase()}${hasCard('numeros') ? ' · cash customers too' : ''}`, disabled: tiredFor('shift'), go: shift });
    jobsAt(id, s.id).forEach(jid => {
      const J = PP().JOBS[jid];
      opts.push({ icon: '💼', label: J.title, sub: `${J.sub} · ⚡${cost(J.kind)} · uses the ${s.en.toLowerCase()}`, disabled: tiredFor(J.kind), go: () => job(jid) });
    });
    if (isOpen(P, s.id)) (SY().FOOD[id] || []).forEach(f => {
      const full = G.energy >= STS().energyMax, broke = G.money < f.price;
      opts.push({ icon: f.icon, label: `Buy ${f.en}`, sub: `${reais(f.price)} · +⚡${f.energy}`, disabled: full ? 'You\'re full of energy' : broke ? `You have ${reais(G.money)}` : null, go: () => buy(f, who[0]) });
    });
    if (id === 'casa' && G.slot < 2) opts.push({ icon: '😴', label: 'Take a nap', sub: `+⚡${STS().nap} · uses the ${s.en.toLowerCase()}`, go: nap });
    if (id === 'casa' && G.slot === 2) opts.push({ icon: '🛏️', label: 'Go to bed', sub: 'Rent, journal, sleep', go: night });
    opts.push({ icon: '🗺️', label: 'Back to the map', back: true, go: map });
    placeIdle = gen;
    const c = await UI.choices(`${esc(P.pt)} · ${esc(D().DISTRICTS.find(d => d.id === P.district).pt)} · ${esc(s.en)}`, opts);
    if (gen !== placeGen) return; // this menu was left (Back) before the tap: nothing it offered may run
    // Back to the map: the same step as the browser's Back when the map is right behind (the popstate then leaves, below);
    // otherwise (a reload, a restored page, no history) straight to the map
    if (opts[c].back && nav.back()) return;
    placeIdle = 0;
    opts[c].go();
  }
  // leave the place menu for the map: its choices, keys and speech are dropped first
  function leavePlace() {
    placeIdle = 0; placeGen++; hush(); U.keys = {};
    const sh = $('#phone-sheet'); if (sh && !sh.hidden) { sh.hidden = true; sh.onkeydown = null; }
    map();
  }
  // the browser's Back or Forward (VID-016). Only moves between the map and a place menu; a flow in progress is never cut,
  // repeated or undone: Back during it waits (backQueued) until the flow has finished and saved.
  function onPop(e) {
    if (!live || !G) return;
    const r = nav.read(e.state);
    // Back on the map or at night changes nothing; Forward opens a place menu only from the playable map on screen (not a
    // shift summary, whose phase is already map: the shift's pay is in once and Next goes on as usual)
    const a = popAction(r, { phase: G.phase, idle: !!placeIdle && placeIdle === placeGen, mapShown, guide: !!guideOn });
    if (a === 'leave') leavePlace();
    else if (a === 'queue') backQueued = true;
    else if (a === 'stay') backQueued = false;
    else if (a === 'tidy') nav.atMap();
    else if (a === 'open') {
      const sh = $('#phone-sheet'); if (sh && !sh.hidden) { sh.hidden = true; sh.onkeydown = null; }
      sfx('tap'); place(r.place, 'history');
    }
  }
  const emptyLine = (id, s) => { const P = placeOf(id); return !isOpen(P, s) && P.closed ? P.closed.pt : 'Não tem ninguém aqui agora.'; };
  const emptyLineEn = (id, s) => { const P = placeOf(id); return !isOpen(P, s) && P.closed ? P.closed.en : "There's nobody here right now."; };

  // buy something to eat: you order it ("Me vê…"), they say the price, ⚡ goes up
  async function buy(f, vendor) {
    const B = SY().BUY;
    UI.you(fill(B.ask.pt, { item: f.pt })); if (B.ask.chunk) word('chunks', B.ask.chunk);
    say(fill(B.ask.pt, { item: f.pt }));
    await wait(1200);
    if (vendor) { UI.setWho(PP().WHO[vendor], 'happy'); const price = N.money(N.toCents(f.price)); await UI.talk(line(pick(B.reply), { price }, { price: reais(f.price) })); word('amounts', price); }
    G.money = Math.round((G.money - f.price) * 100) / 100;
    G.energy = Math.min(STS().energyMax, G.energy + f.energy);
    sfx('coin'); store(); UI.you('');
    showToast(`${f.icon} +⚡${f.energy}`);
    place(G.at);
  }
  // the crossing fee: pay what you like, when you like (never required)
  async function payDebt(P) {
    const opts = SY().DEBT.pays.filter(v => v <= G.debt).map(v => ({ label: reais(v), icon: '🧾', disabled: G.money < v ? `You have ${reais(G.money)}` : null, v }));
    opts.push({ label: 'Agora não', en: 'Not now', icon: '🙅', v: 0 });
    const c = await UI.choices(`Crossing fee left: ${reais(G.debt)} · you have ${reais(G.money)} · rent tonight ${reais(due())}`, opts);
    const v = opts[c].v;
    if (!v) { UI.you('Agora não.'); await UI.pause(800); return; }
    G.money = Math.round((G.money - v) * 100) / 100; G.debt = Math.max(0, G.debt - v); sfx('coin'); store();
    UI.setWho(P, 'happy');
    await UI.talk(G.debt > 0 ? line(SY().DEBT_PAID, { left: reais(G.debt) }) : line(SY().DEBT_DONE, {}));
  }
  async function talk(pid) {
    const W = PP().WHO[pid];
    UI.setWho(W, 'happy');
    const t = G.talked[pid] ? null : nextTalk(pid);
    if (!t) { await UI.talk(line(pick(PP().SMALL[pid]), {})); return place(G.at); }
    G.talked[pid] = true;
    await Talk.run(pid, t, {
      slot: C.day.SLOTS[Math.min(G.slot, 2)].id, askTime, showTime: () => setClock(...G.now), has: hasCard,
      card: id => { if (!G.cards[id]) { G.cards[id] = { state: 'provisional', uses: 0, day: G.day }; xp(STS().xp.card); } store(); },
      useCard: id => useCard(id, 1),
      heart: (p, n) => { G.hearts[p] = Math.min(5, (G.hearts[p] || 0) + n); },
      job: id => { G.jobs[id] = true; },
      xp, flag: id => { G.flags[id] = true; store(); }, payDebt,
      word
    });
    if (!t.repeat) G.done[t.id] = true;
    store();
    place(G.at);
  }

  /* ---------- things that use a slot ---------- */
  // Energy, pay, learning, the done mark and the slot are saved together when the work is finished.
  // Closing the page before that costs nothing and gives nothing: the work can be done again from the start.
  function shift() {
    Shift.start({
      wage: wage(),
      slot: slot().id, types: hasCard('numeros') ? [1, 2, 3] : [1, 2], cards: { numeros: hasCard('numeros') },
      doneLabel: 'Back to the map',
      // NAV-REWARD-02: the first finished shift unlocks the Bread basket on the Nave ship (Nave reads stats.shifts >= 1);
      // asked when the summary draws, after finished() has counted this shift
      unlockedKeepsake: () => G.stats.shifts === 1,
      finished: r => { // the last customer has left: the summary is about to show
        useEnergy('shift'); G.stats.shifts++;
        G.money = Math.round((G.money + r.earned) * 100) / 100; G.today.earned += r.earned;
        ['items', 'chunks', 'amounts', 'orders'].forEach(k => (r.words[k] || []).forEach(v => word(k, v)));
        useCard('numeros', (r.cardUses || {}).numeros || 0);
        G.today.did.push('padaria'); xp(STS().xp.shift);
        endSlot();
      },
      done: goOn
    });
  }
  async function job(jid) {
    const J = PP().JOBS[jid], met = [];
    UI.frame({ place: D().PLACES.find(p => p.id === J.place).pt + ' · bico', backdrop: placePic(J.place, slot().id) }); bind();
    U.onChunk = c => met.push(['chunks', c]);
    setClock(...timeNow());
    const r = await Jobs.run(jid, { slot: slot().id, word: (k, v) => met.push([k, v]) });
    G.jobsToday[jid] = true; useEnergy(J.kind); G.stats.jobs++;
    met.forEach(([k, v]) => word(k, v));
    G.money = Math.round((G.money + r.earned) * 100) / 100; G.today.earned += r.earned;
    if (r.ok) G.hearts[J.who] = Math.min(5, (G.hearts[J.who] || 0) + (J.hearts || 0));
    G.today.did.push(jid); xp(r.ok ? STS().xp.job : Math.round(STS().xp.job / 2));
    showToast(`+ ${reais(r.earned)}${r.ok ? ` · ${PP().WHO[J.who].name} ❤️` : ''}`);
    advance();
  }
  async function nap() {
    UI.setWho(me(), 'asleep');
    await UI.talk(line(D().HOME.nap, {}));
    G.energy = Math.min(STS().energyMax, G.energy + STS().nap);
    advance();
  }
  // the slot is over, and saved as over
  function endSlot() { G.slot++; G.talked = {}; G.phase = G.slot >= 3 ? 'night' : 'map'; store(); }
  function goOn() { if (G.slot >= 3) night(true); else { showToast(`${slot().pt} · ${slot().en}`); map(); } }
  function advance() { endSlot(); goOn(); }

  /* ---------- night: rent ---------- */
  async function night(forced) {
    backQueued = false; placeIdle = 0; placeGen++; mapShown = false;
    G.phase = 'night'; G.at = 'casa'; G.slot = 3; if (!G.today.rent || !G.today.shown) G.today.shown = []; store();
    U.onLine = t => { G.today.shown.push(t); };
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room('noite') }); bind();
    UI.setWho(me(), 'smile');
    const t = setClock(21, 0);
    if (G.today.rent) return afterRent(); // the page was closed after the rent was settled: never ask twice
    await UI.talk(line(forced ? D().HOME.night : D().HOME.evening, { time: t }, { time: timeEn() }));
    const R = D().RENT, rent = due(), words = N.money(N.toCents(rent));
    UI.setWho(PP().WHO.ivone, 'happy'); UI.enter(); sfx('soft');
    UI.speak(line(R.knock, { rent: words }, { rent: reais(rent) }));
    const opts = R.replies.map(r => ({ label: fill(r.pt, { rent: words }), en: fill(r.en, { rent: reais(rent) }), disabled: r.pay && G.money < rent ? `You have ${reais(G.money)}` : null }));
    const c = await UI.choices(`Rent: ${reais(rent)} · you have ${reais(G.money)}`, opts, { note: C.help.rent });
    const r = R.replies[c];
    if (r.chunk) word('chunks', r.chunk);
    word('amounts', words);
    UI.you(fill(r.pt, { rent: words }));
    // a polite answer wins her back, so being rude earlier never closes her errand for good
    if (r.polite && met('ivone') && (G.hearts.ivone || 0) < (R.winBack || 0)) { G.hearts.ivone = R.winBack; showToast(`${PP().WHO.ivone.name} ❤️`); }
    // what changes is saved at once, before her answer (G.today.rent = settled for today)
    if (r.pay) {
      G.money = Math.round((G.money - rent) * 100) / 100; G.owed = 0; G.today.rent = 'paid'; G.stats.rentPaid++;
      sfx('coin'); store();
      await UI.talk(line(R.paid, { obrigado: thanks('f') }));
    } else {
      const part = Math.floor(G.money); // she takes what you have (whole reais); the rest and the fee go onto tomorrow
      G.money = Math.round((G.money - part) * 100) / 100;
      G.owed = Math.round((rent - part + D().lateFee) * 100) / 100; G.lateCount++; G.today.rent = 'late'; G.today.rentPart = part;
      if (!r.polite) G.hearts.ivone = Math.max(0, (G.hearts.ivone || 0) - 1);
      UI.setMood(r.polite ? 'happy' : 'neutral'); store();
      await UI.talk(line(r.polite ? R.laterOk : R.laterCurt, { fee: N.money(N.toCents(D().lateFee)) }, { fee: reais(D().lateFee) }));
      if (part > 0) { sfx('coin'); await UI.talk(line(R.partial, { paid: N.money(N.toCents(part)) }, { paid: reais(part) })); }
    }
    afterRent();
  }
  // a chapter may end with the rent; then the journal
  async function afterRent() {
    if (!G.opening && chapterDone()) {
      sfx('done');
      await storyLines(chapter().done);
      G.ch++; G.opening = true; store();
    }
    if (G.opening) {
      const next = chapter();
      if (next) { await storyLines(next.intro); showToast(`⭐ New: ${next.pt}`); }
      G.opening = false;
    }
    journal();
  }

  /* ---------- journal and sleep ---------- */
  async function journal() {
    G.phase = 'journal'; U.onLine = null; store();
    $('#sign').textContent = 'Casa · Dia ' + G.day; $('#hud-shift').innerHTML = '';
    setClock(21, 30, true); // digits only: the header must not give a time answer away
    // whatever goes wrong in the recap (or the quiz), the journal and sleep always come next
    try { await Review.run(G, store, QUIZ); } catch (e) { console.error(e); Review.stop(G); store(); }
    $('#sign').textContent = 'Diário · Dia ' + G.day;
    $('#hud-shift').innerHTML = ''; $('#hud-day').hidden = false;
    setClock(21, 30);
    const T = G.today, gl = D().GLOSSARY;
    const items = T.items.map(id => ITEM[id]).filter(Boolean);
    const sec = (title, rows) => rows.length ? `<h4>${title}</h4><div class="jlist">${rows.join('')}</div>` : '';
    const row = (pt, en, ic) => `<button class="jrow" data-say="${esc(pt)}"><span class="pt">${ic ? ic + ' ' : ''}${esc(pt)}</span><span class="en">${esc(en || '')}</span></button>`;
    const friends = Object.keys(G.hearts).filter(p => G.hearts[p] > 0).map(p => `${esc(PP().WHO[p].name)} ${hearts(p)}`).join(' · ');
    const cards = Object.keys(G.cards).map(id => { const c = G.cards[id], d = cardOf(id); return `📇 ${esc(d.pt)}: ${c.state === 'permanent' ? 'permanent ★' : `provisional, ${Math.min(c.uses, d.uses)}/${d.uses} uses`}`; }).join('<br>');
    $('#screen').innerHTML = `<div class="journal">
      <h2>📔 Dia ${G.day}</h2>
      <div class="pay"><div><span>Morning money</span><b>${reais(T.startMoney)}</b></div><div><span>Earned</span><b>${reais(T.earned)}</b></div><div class="sum"><span>Now</span><b>${reais(G.money)}</b></div></div>
      <p class="jnote">${T.rent === 'paid' ? '🏠 Rent paid.' : `🏠 Rent late: ${T.rentPart ? `you paid ${reais(T.rentPart)} now; ` : ''}${reais(G.owed)} (fee included) is added to tomorrow's rent.`}</p>
      ${cards ? `<p class="jnote">${cards}</p>` : '<p class="jnote">📇 No grammar cards yet. People in the bairro will teach you.</p>'}
      ${friends ? `<p class="jnote">${friends}</p>` : ''}
      <p class="hint">Words and phrases you met today. Tap one to hear it.</p>
      ${sec('Coisas · Things', items.map(it => row(it.pt, it.en, it.icon)))}
      ${sec('Frases · Phrases', T.chunks.map(ch => row(ch, gl[ch])))}
      ${sec('Valores · Amounts', T.amounts.map(a => row(a, N.digits(N.parse(a)))))}
      ${!items.length && !T.chunks.length ? '<p class="hint">Nothing yet today.</p>' : ''}
      <button class="primary wide" id="sleep">😴 Dormir (sleep and save)</button>
      <button class="linkbtn" id="quit">Back to the title screen</button></div>`;
    $('#screen').querySelectorAll('.jrow').forEach(b => b.onclick = () => say(b.dataset.say));
    // Enter sleeps, but not a quick second press of the Enter that closed the recap (VID-018): that one is too soon
    const shown = Date.now();
    U.keys = { Enter: () => { if (Date.now() - shown >= 600) sleep(); } };
    $('#sleep').onclick = sleep;
    $('#quit').onclick = () => onQuit && onQuit();
  }
  async function sleep() {
    if (G.phase !== 'journal') return; // once only: an Enter and a tap together must not skip two days
    U.keys = {};
    UI.frame({ place: 'Casa · Dia ' + G.day, backdrop: room('noite') }); bind();
    UI.setWho(me(), 'asleep');
    const t = setClock(...D().SLEEP);
    G.journal.push({ day: G.day, items: G.today.items, chunks: G.today.chunks, amounts: G.today.amounts, earned: G.today.earned, rent: G.today.rent });
    G.day++; G.phase = 'wake'; G.slot = 0; G.talked = {}; G.jobsToday = {}; G.today = Save.blankDay(G.money); G.energy = STS().energyMax;
    const saved = store();
    await UI.talk(line(D().HOME.sleep, { time: t }, { time: timeEn() }));
    sfx('done');
    const c = await UI.choices(saved ? 'Saved. Sleep well!' : '⚠️ Not saved: storage is full or blocked.', [{ label: `Start day ${G.day}`, icon: '☀️' }, { label: 'Back to the title screen', icon: '🏠' }]);
    if (c) onQuit && onQuit(); else wake();
  }
  return { resume, setClock, cardRows, trapKeys };
})();
