/* Estelar Vida: the shared talk screen (backdrop, portrait, speech bubble with 🔊 🐢 EN, one decision panel).
   Used by the padaria shift, every place in the bairro, conversations and side jobs. */
'use strict';
const U = { keys: {}, skip: null, who: null, mood: null, line: null, lineShown: false, helped: false, hints: 0, hintsUsed: 0, onChunk: null, onHud: null, onLine: null };
const UI = (() => {
  // draw the scene. place: the sign text in the header (drawn by the game, not baked into art)
  function frame(o) {
    $('#sign').textContent = o.place || '';
    $('#screen').innerHTML = `<div class="counter ${o.cls || ''}">
      <div class="scene" id="scene">
        <div class="backdrop">${o.backdrop || backdrop(o.slot)}</div>
        <div class="who" id="who"><div class="portrait" id="portrait"></div><div class="who-name" id="who-name"></div>
          <div class="patience" id="patience" hidden><i></i></div></div>
        <div class="speech"><div class="bubble" id="bubble" hidden><p class="pt" id="b-pt"></p><p class="en" id="b-en" hidden></p>
          <div class="bubble-tools"><button class="tool" id="b-say" title="Hear it again" aria-label="Hear it again">🔊</button>
          <button class="tool" id="b-slow" title="Slowly" aria-label="Hear it slowly">🐢</button>
          <button class="tool" id="b-tr" title="Translate">EN <span id="b-hints"></span></button></div></div>
        <div class="you" id="you" hidden></div></div>
        <div class="strip" id="strip"></div>
        <div class="tapnext" id="tapnext" hidden>tap ▸</div>
      </div>
      <div class="panel" id="panel"></div>
    </div>`;
    $('#b-say').onclick = () => U.line && say(U.line.pt, U.who);
    $('#b-slow').onclick = () => U.line && say(U.line.pt, U.who, true);
    $('#b-tr').onclick = translate;
    $('#scene').addEventListener('click', e => { if (U.skip && !e.target.closest('button')) U.skip(); });
    U.keys = {}; U.skip = null; U.who = null; U.line = null; U.onHud = null; U.onChunk = null;
    $('#hud-shift').innerHTML = ''; $('#hud-day').hidden = !!o.hideDay;
    hints();
  }
  function hints() { const b = $('#b-hints'); if (b) b.textContent = U.hints >= 99 ? '' : U.hints; if (U.onHud) U.onHud(); }
  function setWho(p, mood) {
    U.who = p; U.mood = mood;
    // a painted picture stays in place (only its source changes): drawing it again would make it flash
    const look = p.look || p, pic = $('#portrait .pic'), face = faceOf(look, mood);
    if (!face || !pic) $('#portrait').innerHTML = portrait(look, mood);
    else if (pic.getAttribute('src') !== face) pic.src = face;
    $('#who-name').textContent = p.name;
    const w = $('#who'); w.hidden = false;
  }
  const setMood = m => { if (U.mood !== m && U.who) setWho(U.who, m); };
  const enter = () => { const w = $('#who'); w.classList.remove('enter'); void w.offsetWidth; w.classList.add('enter'); };
  function speak(l) {
    U.line = l; U.lineShown = false;
    if (U.onLine) U.onLine(l.pt); // the night review never asks what tonight's scenes showed
    const b = $('#bubble'); b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    $('#b-pt').textContent = l.pt; $('#b-en').textContent = l.en; $('#b-en').hidden = true;
    $('#b-tr').disabled = U.hints <= 0;
    if (l.chunk && U.onChunk) U.onChunk(l.chunk);
    say(l.pt, U.who);
  }
  function translate() {
    if (!U.line) return;
    const en = $('#b-en');
    if (!en.hidden) { en.hidden = true; return; }
    if (!U.lineShown) { if (U.hints <= 0) return; if (U.hints < 99) U.hints--; U.lineShown = true; U.hintsUsed++; }
    en.hidden = false; hints();
  }
  function you(text) { const y = $('#you'); y.textContent = text; y.hidden = !text; y.classList.remove('pop'); void y.offsetWidth; y.classList.add('pop'); }
  // wait a moment (longer for longer lines) and until the voice has finished; a tap on the scene, Space or Enter skips
  function pause(ms) {
    return new Promise(res => {
      const tn = $('#tapnext'); tn.hidden = false; $('#panel').classList.add('wait');
      let over = false, timeUp = false, voiceUp = false;
      const done = () => { if (over) return; over = true; clearTimeout(t); U.skip = null; tn.hidden = true; res(); };
      const t = setTimeout(() => { timeUp = true; if (voiceUp) done(); }, ms);
      TTS.done.then(() => setTimeout(() => { voiceUp = true; if (timeUp) done(); }, 250));
      U.skip = done;
    });
  }
  const readMs = l => 1800 + Math.min(5000, (l && l.pt ? l.pt.length : 20) * 70);
  // say a line and wait for the player: Continue, a tap on the scene, Space or Enter (never moves on by itself)
  function talk(l) {
    speak(l);
    return new Promise(res => {
      let over = false;
      const tn = $('#tapnext'); tn.hidden = false;
      const done = () => { if (over) return; over = true; U.skip = null; U.keys = {}; tn.hidden = true; setPanel(''); res(); };
      const p = setPanel('<button class="primary wide" id="go-on">Continuar ▸<small> Continue</small></button>');
      p.querySelector('#go-on').onclick = () => { sfx('tap'); done(); };
      U.skip = done;
    });
  }

  /* ---------- panels: each resolves with the player's one decision ---------- */
  function setPanel(html, keys) { const p = $('#panel'); p.classList.remove('wait', 'help-on'); U.helped = false; p.innerHTML = html; p.scrollTop = 0; U.keys = keys || {}; return p; }
  // U.helped: Help was opened on this question (the answer counts, but not towards a card). Help closes on the next question.
  // the ❔ Help button: shows the English under each answer and one grammar note (always free; key H)
  function helpBtn(help) { return help ? `<button class="helpbtn" id="helpbtn" aria-label="Help: English and grammar">❔ Help</button>` : ''; }
  // a help note is one rule per line ("\n" between lines); a line that starts with "- " is an example, shown indented
  function helpNote(help) {
    const lines = help && help.note ? String(help.note).split('\n').map(l => l.trim()).filter(Boolean) : [];
    if (!lines.length) return '';
    return `<div class="help-note">${lines.map((l, i) => l.startsWith('- ') ? `<span class="help-ex">${esc(l.slice(2))}</span>` : `<span class="help-line">${i ? '' : '💡 '}${esc(l)}</span>`).join('')}</div>`;
  }
  function wireHelp(p, help) {
    if (!help) return;
    const t = () => { U.helped = true; p.classList.toggle('help-on'); sfx('tap'); };
    $('#helpbtn').onclick = t; U.keys.h = t; U.keys.H = t; U.keys['?'] = t;
  }
  // opts: [{label, sub, en, locked: 'card name', bonus, disabled: 'why'}]; help: {note} or true (shows a ❔ button when any option has en)
  function choices(prompt, opts, help) {
    if (U.onLine) opts.forEach(o => U.onLine(o.label));
    if (help === true || (help == null && opts.some(o => o.en))) help = {};
    return new Promise(res => {
      const p = setPanel(`<div class="prompt-row"><p class="prompt">${prompt}</p>${helpBtn(help)}</div>${helpNote(help)}<div class="choices">${opts.map((o, i) => {
        const off = o.locked || o.disabled;
        return `<button class="choice${off ? ' locked' : ''}${o.bonus ? ' bonus' : ''}" data-i="${i}" ${off ? 'disabled' : ''}>
          <span class="k">${o.icon || i + 1}</span><span class="t">${esc(o.label)}${o.en ? `<small class="opt-en">${esc(o.en)}</small>` : ''}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${o.locked ? `<small>(Requires: ${esc(o.locked)})</small>` : ''}${o.disabled ? `<small>${esc(o.disabled)}</small>` : ''}</span></button>`;
      }).join('')}</div>`);
      const go = i => { if (opts[i] && !opts[i].locked && !opts[i].disabled) { sfx('tap'); U.keys = {}; res(i); } };
      p.querySelectorAll('.choice').forEach(b => b.onclick = () => go(+b.dataset.i));
      opts.forEach((o, i) => U.keys[String(i + 1)] = () => go(i));
      wireHelp(p, help);
    });
  }
  // say an amount: 3 choices (words, or prices in digits with show:'digits') or type it in words (Help shows the rule, never the answers). note: extra grammar help
  function amountPanel(prompt, right, show, note) {
    const N = VIDA.num, help = { note: note || (C.help && C.help.money) };
    return new Promise(res => {
      const opts = shuffle([right, ...N.distractors(right, 2)]);
      const label = c => show === 'digits' ? N.digits(c) : cap(N.money(c));
      const p = setPanel(`<div class="prompt-row"><p class="prompt">${prompt}</p>${helpBtn(help)}</div>${helpNote(help)}
        <div class="choices">${opts.map((c, i) => `<button class="choice" data-c="${c}"><span class="k">${i + 1}</span><span class="t">${label(c)}</span></button>`).join('')}</div>
        ${show === 'digits' ? '' : `<button class="linkbtn" id="typeit">⌨ Type it instead</button>
        <form class="typeform" id="typeform" hidden><input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. um e setenta e cinco"><button class="primary">OK</button></form>
        <p class="hint" id="typehint" hidden></p>`}`);
      const done = (c, typed) => { U.keys = {}; sfx('tap'); res({ cents: c, typed, helped: U.helped }); };
      p.querySelectorAll('.choice').forEach((b, i) => { b.onclick = () => done(+b.dataset.c, false); U.keys[String(i + 1)] = () => done(+b.dataset.c, false); });
      wireHelp(p, help);
      if (show === 'digits') return;
      $('#typeit').onclick = () => { $('#typeform').hidden = false; $('#typeit').hidden = true; U.keys = {}; $('#typed').focus(); };
      $('#typeform').onsubmit = e => {
        e.preventDefault();
        const txt = $('#typed').value, v = /\d/.test(txt) ? null : N.parse(txt); // words only: copying the digits isn't saying it
        if (v == null) { const h = $('#typehint'); h.hidden = false; h.textContent = 'Write it in words, like "um e setenta e cinco" or "cem reais".'; return; }
        done(v, true);
      };
    });
  }
  /* ---------- a small window over the screen (VID-010) ---------- */
  // html: its content, with one heading id="modal-h" (its name for screen readers). While it is open the screen behind gets no
  // taps or keys, and Tab stays inside it. o.back: what gets the focus back when it closes (else what had it before);
  // o.onEsc: what Esc does. Returns { el, close }
  // o.cls: more classes for the layer (e.g. 'guide-spot'). Returns { el, sheet, close }
  function modal(html, o = {}) {
    const back = o.back || document.activeElement;
    const sh = el('div', 'sheet modal' + (o.cls ? ' ' + o.cls : ''), `<div class="sheet-card modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-h" tabindex="-1">${html}</div>`);
    const card = sh.firstChild;
    sh.addEventListener('keydown', e => {
      e.stopPropagation(); // the game's keys (1–8, Space, Enter to go on) never reach the screen behind
      if (e.key === 'Escape') { if (o.onEsc) { e.preventDefault(); o.onEsc(); } return; }
      if (e.key !== 'Tab') return;
      const f = [...card.querySelectorAll('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])')];
      if (!f.length) { e.preventDefault(); return; }
      const i = f.indexOf(document.activeElement), last = f.length - 1;
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[last].focus(); }
      else if (!e.shiftKey && (i === last || i < 0)) { e.preventDefault(); f[0].focus(); }
    });
    sh.addEventListener('click', e => e.stopPropagation());
    document.body.append(sh);
    (card.querySelector('[autofocus]') || card).focus();
    const close = () => {
      if (!sh.isConnected) return;
      sh.remove();
      if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    };
    return { el: card, sheet: sh, close };
  }

  /* ---------- the spotlight guide (VID-012): points at one thing on the screen at a time ---------- */
  // remembered "seen" flags kept apart from the game save; if the device won't store it, it is remembered until the page closes
  function flag(key) {
    let here = false;
    return {
      get() { if (here) return true; try { return localStorage.getItem(key) === '1'; } catch (e) { return false; } },
      set() { here = true; try { localStorage.setItem(key, '1'); } catch (e) { } }
    };
  }
  // the first of els that can be seen now (has a size, is on the screen, not visibility:hidden), else null
  function spotPick(els, vw, vh) {
    for (const e of els || []) {
      if (!e || !e.getBoundingClientRect) continue;
      const r = e.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh)) continue;
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(e) : null;
      if (cs && (cs.visibility === 'hidden' || +cs.opacity === 0)) continue;
      return e;
    }
    return null;
  }
  // where the card, the outline and the arrow go. target/header: rects (target null: nothing to point at).
  // The card sits under the whole header (even when it wraps) and inside the iPhone safe area (safeT/safeB: the top and
  // bottom insets, from env(safe-area-inset-*)), kept inside the screen; the arrow stays on the target's middle.
  // No target: no outline and no arrow up to the header; the arrow in the card points at the example chip (chipArrow).
  function spotPlace({ target, header, vw, vh, maxW = 360, margin = 8, gap = 24, pad = 4, safeT = 0, safeB = 0 }) {
    const w = Math.max(0, Math.min(maxW, vw - 2 * margin));
    const top = Math.round(Math.max(header.bottom, safeT) + gap);
    const out = { width: w, top, maxH: Math.max(120, Math.floor(vh - top - margin - safeB)), ring: null, arrow: null, chipArrow: !target };
    if (!target) { out.left = Math.round(Math.max(margin, (vw - w) / 2)); return out; }
    const cx = target.left + target.width / 2;
    out.left = Math.round(Math.min(Math.max(cx - w / 2, margin), Math.max(margin, vw - margin - w)));
    out.ring = { left: target.left - pad, top: target.top - pad, width: target.width + 2 * pad, height: target.height + 2 * pad };
    const from = out.ring.top + out.ring.height + 10; // under the arrow head
    out.arrow = { x: Math.round(cx), top: Math.round(from), height: Math.max(4, top - from) };
    return out;
  }
  // steps: [{ name, text, example, find: () => [elements, best first] }]; o: { title, skip, next, done, example, back, onClose }
  // Skip, Esc and Done close it (onClose runs); Next goes on. Taps and keys never reach the screen behind.
  function spotlight(steps, o = {}) {
    let i = 0, raf = 0;
    // each step's words are in a polite live region (with "Step 2 of 5" for screen readers), so changing step reads them out
    const m = modal(`<p class="spot-count" id="spot-count" aria-hidden="true"></p><h3 id="modal-h">${esc(o.title || '')}</h3>
      <div aria-live="polite" aria-atomic="true" id="spot-live"><span class="sr-only" id="spot-step"></span><p class="spot-text" id="spot-text"></p>
      <p class="spot-ex" id="spot-ex" hidden><span class="spot-ex-arrow" aria-hidden="true"></span><span class="spot-chip"><span class="spot-ex-l"></span> <span class="spot-ex-v"></span></span></p></div>
      <div class="row spot-btns"><button class="ghost" data-skip>${esc(o.skip || 'Skip')}</button><button class="primary" data-next autofocus>${esc(o.next || 'Next')}</button></div>`,
    { back: o.back, cls: 'guide-spot', onEsc: () => end() });
    const sh = m.sheet, card = m.el;
    card.setAttribute('aria-describedby', 'spot-live');
    // safe: an empty box whose padding is env(safe-area-inset-top/bottom) (css/vida.css), so the real insets can be read
    const ring = el('div', 'spot-ring'), arrow = el('div', 'spot-arrow'), below = el('div', 'spot-below'), safe = el('div', 'spot-safe');
    [ring, arrow, below, safe].forEach(x => x.setAttribute('aria-hidden', 'true'));
    sh.prepend(safe, below, ring, arrow);
    const q = s => card.querySelector(s);
    function place() {
      raf = 0;
      if (!sh.isConnected) return;
      const vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight, top = $('#top');
      const header = top ? top.getBoundingClientRect() : { bottom: 0 };
      const tgt = spotPick(steps[i].find(), vw, vh);
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(safe) : null;
      const inset = k => (cs && parseFloat(cs[k])) || 0;
      const p = spotPlace({ target: tgt && tgt.getBoundingClientRect(), header, vw, vh, safeT: inset('paddingTop'), safeB: inset('paddingBottom') });
      sh.classList.toggle('no-target', !tgt);
      q('#spot-ex').hidden = !p.chipArrow;
      Object.assign(card.style, { left: p.left + 'px', top: p.top + 'px', width: p.width + 'px', maxHeight: p.maxH + 'px' });
      below.style.top = Math.round(header.bottom) + 'px';
      ring.hidden = arrow.hidden = !tgt;
      if (!tgt) return;
      Object.assign(ring.style, { left: p.ring.left + 'px', top: p.ring.top + 'px', width: p.ring.width + 'px', height: p.ring.height + 'px' });
      Object.assign(arrow.style, { left: p.arrow.x + 'px', top: p.arrow.top + 'px', height: p.arrow.height + 'px' });
    }
    const soon = () => { if (!raf) raf = requestAnimationFrame(place); };
    function show() {
      const s = steps[i], last = i === steps.length - 1;
      q('#spot-count').textContent = `${i + 1} / ${steps.length}`;
      q('#spot-step').textContent = `Step ${i + 1} of ${steps.length}.`;
      q('#spot-text').innerHTML = `<b>${esc(s.name)}</b> ${esc(s.text)}`;
      q('.spot-ex-l').textContent = o.example || 'Example';
      q('.spot-ex-v').textContent = s.example || '';
      q('[data-next]').textContent = last ? (o.done || 'Done') : (o.next || 'Next');
      place();
    }
    // the header changes (money, a card, it wraps) or the screen turns or resizes: measure again
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(soon) : null;
    if (mo && $('#top')) mo.observe($('#top'), { childList: true, subtree: true, characterData: true, attributes: true });
    addEventListener('resize', soon);
    if (window.visualViewport) { visualViewport.addEventListener('resize', soon); visualViewport.addEventListener('scroll', soon); }
    let over = false;
    function end() {
      if (over) return; over = true;
      if (mo) mo.disconnect();
      removeEventListener('resize', soon);
      if (window.visualViewport) { visualViewport.removeEventListener('resize', soon); visualViewport.removeEventListener('scroll', soon); }
      if (raf) cancelAnimationFrame(raf);
      sfx('tap'); m.close();
      if (o.onClose) o.onClose();
    }
    q('[data-skip]').onclick = end;
    q('[data-next]').onclick = () => { if (i >= steps.length - 1) return end(); i++; sfx('tap'); show(); };
    show();
    return { close: end, step: () => i };
  }
  const modalOpen = () => !!document.querySelector('.sheet.modal');
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || !$('#settings').hidden || modalOpen()) return;
    const f = U.keys[e.key]; if (f) { e.preventDefault(); f(); }
    else if ((e.key === ' ' || e.key === 'Enter') && U.skip) { e.preventDefault(); U.skip(); }
  });
  return { frame, hints, setWho, setMood, enter, speak, translate, you, pause, readMs, talk, setPanel, helpNote, choices, amountPanel, modal, modalOpen, flag, spotPick, spotPlace, spotlight };
})();
