/* Estelar Vida: the night screen between the rent and the journal list.
   Now (VID-011): the recap "Hoje você aprendeu": up to 6 things met today, tap one to hear it, one Continue. No typing, no grading.
   The typed quiz (up to 5 questions) is kept, off: js/day.js turns it on. Everything is saved at once (tries, help, results),
   so a reload neither undoes a miss nor repeats the review. Neither screen touches money, XP, hearts, energy or sleep. */
'use strict';
const Review = (() => {
  const P = VIDA.reviewPick, K = VIDA.check;
  const KEY = DEV ? 'estelar_vida_dev_unknown' : 'estelar_vida_unknown', MAX = 50;
  // answers the game didn't understand, kept on this device only (Settings can copy or clear them)
  const unknown = {
    list() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    add(x) { try { localStorage.setItem(KEY, JSON.stringify([...unknown.list(), x].slice(-MAX))); } catch (e) { } },
    clear() { try { localStorage.removeItem(KEY); } catch (e) { } },
    text() { return unknown.list().map(x => `${x.cue} → ${x.said}`).join('\n'); }
  };
  const cue = q => q.kind === 'phrase' ? K.sitOf(q).en
    : q.kind === 'price' ? C.review.COPY.price
    : q.kind === 'time' ? C.review.COPY.time
    : `Order ${['', 'one', 'two', 'three'][q.n]} ${(C.review.CUES[q.item] || [ITEM[q.item].en, ITEM[q.item].enPlural])[q.n > 1 ? 1 : 0]}.`;
  const shown = q => cue(q) + (q.kind === 'price' ? ' ' + VIDA.num.digits(q.cents) : q.kind === 'time' ? ' ' + VIDA.clockDigits(...q.at) : '');
  function clock(h, m) {
    const hand = (deg, len, w) => `<line x1="50" y1="50" x2="${50 + len * Math.sin(deg * Math.PI / 180)}" y2="${50 - len * Math.cos(deg * Math.PI / 180)}" stroke-width="${w}"/>`;
    return `<div class="rv-clock"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/>${hand(h * 30 + m / 2, 24, 6)}${hand(m * 6, 36, 4)}</svg><b>${VIDA.clockDigits(h, m)}</b></div>`;
  }
  const picture = q => q.kind === 'price' ? `<div class="rv-tag">${VIDA.num.digits(q.cents)}</div>` : q.kind === 'time' ? clock(...q.at) : '';

  // the night screen, then resolves. store: saves the game. quiz: the typed quiz instead of the recap (off: js/day.js)
  async function run(G, store, quiz) {
    if (!quiz) return recap(G, store);
    const T = P.tonight(G, today());
    store();
    if (!T) return;
    for (let i = 0; i < T.list.length; i++) {
      if (T.list[i].res) continue;
      if (await one(G, T, i, store) === 'skipAll') break;
    }
    P.finish(G); store();
  }
  function one(G, T, i, store) {
    const x = T.list[i], q = x.q, COPY = C.review.COPY, best = K.answer(q), bold = `<b>${esc(best)}</b>`;
    return new Promise(res => {
      U.keys = {}; U.skip = null;
      $('#screen').innerHTML = `<div class="rv"><div class="rv-card">
        <div class="rv-top"><b>🌙 ${COPY.title}</b><span>${i + 1} / ${T.list.length}</span></div>
        <p class="hint">${COPY.sub}</p>
        ${picture(q)}<p class="rv-cue">${esc(cue(q))}</p>
        <form class="typeform" id="rv-form"><input id="rv-in" lang="pt-BR" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Em português…" aria-label="Your answer in Portuguese"><button class="primary">OK</button></form>
        <div id="rv-out" aria-live="polite"></div>
        <div class="rv-links" id="rv-links"><button class="linkbtn" id="rv-help">❔ Help</button><button class="linkbtn" id="rv-skip">Skip this one</button><button class="linkbtn" id="rv-all">Skip tonight</button></div>
      </div></div>`;
      const out = $('#rv-out'), box = $('#rv-in');
      const note = html => { out.innerHTML = `<div class="rv-note">${html}</div>`; };
      const end = result => { x.res = result; P.mark(G, x.key, q, result, today()); store(); };
      const next = v => { hush(); sfx('tap'); res(v); };
      const showHelp = () => { note(x.help > 1 ? `💡 ${bold}` : `💡 ${esc(best.split(' ')[0])}${best.includes(' ') ? ' …' : ''}`); if (x.help > 1) $('#rv-help').hidden = true; };
      // the answer is in: show the usual way and go on (retype: practice only, never needed)
      function after(html, cls, retype) {
        $('#rv-links').hidden = true; $('#rv-form').hidden = true;
        out.innerHTML = `<div class="rv-note ${cls}">${html}</div>${retype ? `<form class="typeform" id="rv-re"><input id="rv-rein" lang="pt-BR" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${COPY.retype}" aria-label="${COPY.retype}"></form>` : ''}<button class="primary wide" id="rv-next">Continuar ▸<small> Continue</small></button>`;
        say(best, C.day.PEOPLE.me);
        $('#rv-next').onclick = () => next();
        if (retype) { $('#rv-re').onsubmit = e => { e.preventDefault(); next(); }; $('#rv-rein').focus(); } else $('#rv-next').focus();
      }
      $('#rv-form').onsubmit = e => {
        e.preventDefault();
        const text = box.value, r = K.check(q, text);
        if (r.kind === 'empty') return;
        if (r.kind === 'digits') return note(COPY.digits);
        if (r.kind === 'right') {
          end(x.help ? 'helped' : x.tries ? 'second' : 'right'); sfx('coin');
          return after(`✓ ${K.norm(text) === K.norm(best) ? bold : `Isso! A usual way: ${bold}`}${x.help || x.tries ? '<small>It comes back tomorrow night.</small>' : ''}`, 'good');
        }
        if (r.kind === 'mistake') { end('wrong'); sfx('soft'); return after(`${bold}<small>${esc(r.why)}</small>`, 'fix', true); }
        x.tries++; unknown.add({ cue: shown(q), said: text.slice(0, 120) });
        if (x.tries > 1) { end(x.help ? 'helped' : 'unknown'); return after(`${COPY.unknown}<br>${bold}`, 'fix'); }
        store(); sfx('soft'); note(COPY.huh); box.select();
      };
      $('#rv-help').onclick = () => { x.help = Math.min(2, x.help + 1); store(); showHelp(); box.focus(); };
      $('#rv-skip').onclick = () => { end('skip'); next(); };
      $('#rv-all').onclick = () => next('skipAll');
      if (x.help) showHelp(); else if (x.tries) note(COPY.huh);
      box.focus();
    });
  }
  // the recap: today's rows (js/recap.js) as journal-style buttons. Continue saves G.today.recapDone, so a reload
  // after it goes straight to the journal; a reload before it shows the same rows again. Nothing met today: no screen
  function recap(G, store) {
    const T = G.today || {}, R = C.day.RECAP;
    if (T.recapDone) return Promise.resolve();
    const rows = VIDA.recap.rows(T, C.day.GLOSSARY);
    if (!rows.length) return Promise.resolve();
    return new Promise(res => {
      U.keys = {}; U.skip = null;
      $('#screen').innerHTML = `<div class="rv recap"><div class="rv-card">
        <div class="rv-top"><b>🌙 ${esc(R.title)}</b></div>
        <p class="hint">${esc(R.sub)}</p>
        <div class="jlist">${rows.map((r, i) => `<button class="jrow" data-i="${i}"><span class="pt">${esc(r.pt)}</span><span class="en">${esc(r.en)}</span></button>`).join('')}</div>
        <button class="primary wide" id="rv-next">${esc(R.next)} ▸<small> ${esc(R.nextEn)}</small></button>
      </div></div>`;
      $('#screen').querySelectorAll('.jrow').forEach(b => b.onclick = () => say(rows[+b.dataset.i].say));
      let gone = false;
      const go = () => { if (gone) return; gone = true; U.keys = {}; hush(); sfx('tap'); T.recapDone = true; store(); res(); };
      $('#rv-next').onclick = go;
      // Enter on a focused button is that button's own press (a row plays, Continue goes on); js/ui.js stops the
      // browser's own press for U.keys, so do it here. Nothing focused: Enter goes on
      U.keys = { Enter: () => { const a = document.activeElement; if (a && a.tagName === 'BUTTON' && a.click) a.click(); else go(); } };
    });
  }
  // something went wrong: no more review tonight
  const stop = G => { try { P.finish(G); } catch (e) { G.review = null; } U.keys = {}; U.skip = null; };
  return { run, recap, stop, unknown };
})();
