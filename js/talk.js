/* Estelar Vida: runs a conversation from content/people.js, one step at a time, on the talk screen.
   Teaching happens here: a person explains a phrase, you try it once or twice, and they give you a grammar card.
   ctx: { slot, xp(n), flag(id), payDebt() → Promise, askTime() → [h, m] (moves the clock on, digits only), showTime() (the words again), has(card), card(id), useCard(id), heart(pid, n), job(id), word(kind, value) } */
'use strict';
const Talk = (() => {
  const N = VIDA.num;
  async function run(pid, talk, ctx) {
    const P = C.people.WHO[pid];
    for (const st of talk.steps) await step(st, P, pid, ctx);
    UI.you('');
  }
  const cardName = id => (C.school.CARDS.find(c => c.id === id) || {}).pt || id;
  // player agreement: "{Misterioso|Misteriosa}" in an NPC's Portuguese picks the form for the player's
  // obrigado/obrigada setting ('f' = feminine, anything else masculine). Both sides must be nonempty, with no
  // braces, pipes or line breaks. A brace group that is not a clean pair (nested, unclosed, or with a stray "}" right
  // after it) is left exactly as written, pairs inside it too. English and chunk stay as authored; a line without a
  // pair is passed on unchanged.
  const NOT_IN_PAIR = /[{}|\n\r\u2028\u2029]/;
  const pairs = (s, f) => {
    let out = '', i = 0;
    for (;;) {
      const open = s.indexOf('{', i);
      if (open < 0) return out + s.slice(i);
      let d = 0, j = open;
      for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) break; }
      if (j >= s.length) return out + s.slice(i);   // unclosed: leave the rest alone
      const inner = s.slice(open + 1, j), bar = inner.indexOf('|'), a = inner.slice(0, bar), b = inner.slice(bar + 1);
      const ok = bar > 0 && b && !NOT_IN_PAIR.test(a) && !NOT_IN_PAIR.test(b) && s[j + 1] !== '}';
      out += s.slice(i, open) + (ok ? (f ? b : a) : s.slice(open, j + 1));
      i = j + 1;
    }
  };
  const agree = l => {
    if (!l || typeof l.pt !== 'string') return l;
    const pt = pairs(l.pt, SET.playerG === 'f');
    return pt === l.pt ? l : { ...l, pt };
  };
  async function react(ok, st, P, pid, ctx, right, rightEn) {
    if (ok) { sfx('coin'); UI.setMood('happy'); if (st.hearts) ctx.heart(pid, st.hearts); if (ctx.xp) ctx.xp(C.story.STATS.xp.right); }
    else { sfx('soft'); UI.setMood('neutral'); }
    await UI.talk(line(agree(ok ? st.right : st.wrong), { right, obrigado: thanks(P.g) }, { right: rightEn || right }));
    UI.you(''); UI.setMood('happy');
  }
  async function step(st, P, pid, ctx) {
    if (st.say) {
      const sl = C.day.SLOTS.find(x => x.id === ctx.slot) || C.day.SLOTS[0];
      await UI.talk(line(agree(st.say), { obrigado: thanks(P.g), hello: sl.hello }, { hello: sl.helloEn, helloEn: sl.helloEn }));
      return;
    }
    if (st.ask) {
      const me = { obrigado: thanks(SET.playerG) };
      const i = await UI.choices(st.ask, st.replies.map(r => ({ label: fill(r.pt, me), en: fill(r.en, { obrigado: 'thank you' }), locked: r.requires && !ctx.has(r.requires) ? cardName(r.requires) : null })), { note: st.note || C.help.talk });
      const r = st.replies[i];
      UI.you(fill(r.pt, me));
      if (r.hearts) { ctx.heart(pid, r.hearts); UI.setMood('happy'); } else UI.setMood('neutral');
      if (r.then) for (const s of r.then) await step(s, P, pid, ctx);
      else await UI.pause(700);
      UI.you(''); UI.setMood('happy');
      return;
    }
    if (st.amount != null) {
      const a = await UI.amountPanel(st.prompt, st.amount, null, st.note);
      UI.you(cap(N.money(a.cents)) + '.');
      const ok = a.cents === st.amount;
      if (ok && !U.helped) ctx.useCard('numeros');
      ctx.word('amounts', N.money(st.amount));
      await react(ok, st, P, pid, ctx, N.money(st.amount), N.digits(st.amount));
      return;
    }
    if (st.pick) {
      const opts = shuffle(st.options);
      const i = await UI.choices(st.pick, opts.map(o => ({ label: o })), { note: st.note || C.help.clock });
      UI.you(opts[i] + '.');
      await react(opts[i] === st.answer, st, P, pid, ctx, st.show || st.answer);
      return;
    }
    if (st.clockNow) {
      const [h, m] = ctx.askTime(), right = VIDA.clockWords(h, m);
      const wrong = [VIDA.clockWords(h, (m + 15) % 60), VIDA.clockWords((h + 1) % 24, m), VIDA.clockWords((h + 11) % 24, m)];
      const opts = shuffle([right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 2)]);
      const i = await UI.choices(st.prompt, opts.map(o => ({ label: o })), { note: st.note || C.help.clock });
      UI.you(opts[i] + '.');
      const ok = opts[i] === right;
      if (ok && !U.helped) ctx.useCard('horas');
      ctx.showTime();
      await react(ok, st, P, pid, ctx, right, VIDA.clockDigits(h, m));
      return;
    }
    if (st.card) { ctx.card(st.card); await cardPanel(st.card); return; }
    if (st.flag) { if (ctx.flag) ctx.flag(st.flag); return; }
    if (st.payDebt) { if (ctx.payDebt) await ctx.payDebt(P); return; }
    if (st.job) { ctx.job(st.job); const j = C.people.JOBS[st.job]; showToast(`💼 New side job: ${j.title}`); return; }
  }
  function cardPanel(id) {
    const card = C.school.CARDS.find(c => c.id === id);
    sfx('done');
    return new Promise(res => {
      UI.setPanel(`<div class="card-big">
          <div class="card-top">📇 New card: <b>${esc(card.pt)}</b></div>
          <div class="card-state">Provisional · from ${esc(card.from || '')}</div>
          <p>${esc(card.name)}. Use it right ${card.uses} times around the bairro, without ❔ Help, to make it permanent.</p>
          <p class="hint">Unlocks:</p><ul>${card.unlocks.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
        </div><button class="primary wide" id="gotcard">Got it</button>`, { Enter: () => go() });
      const go = () => { U.keys = {}; res(); };
      $('#gotcard').onclick = go;
    });
  }
  return { run };
})();
function showToast(text) { const t = el('div', 'toast', esc(text)); document.body.appendChild(t); sfx('done'); setTimeout(() => t.remove(), 3200); }
