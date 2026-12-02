/* Estelar Vida: a class at the escola. A few explanation pages, then a short quiz, one question at a time.
   Passing gives a provisional grammar card (plan §5.2). Lesson.start({lesson, slot, hasCard, done}) calls
   done({passed, newCard, words}) when the player leaves. */
'use strict';
const Lesson = (() => {
  const N = VIDA.num;
  let L = null, W = null;

  async function start(o) {
    L = o.lesson; W = { chunks: new Set(), amounts: new Set() };
    UI.frame({ place: 'Escola', backdrop: classroom() });
    U.hints = 99; U.onChunk = c => W.chunks.add(c); U.onHud = null; UI.hints();
    $('#b-tr').title = 'Translate (free in class)';
    UI.setWho(C.school.TEACHER, 'happy'); UI.enter();
    UI.speak(line(L.hello[o.slot] || L.hello.manha, {}));
    await UI.choices(L.en + ' · about 3 minutes', [{ label: 'Start the class', icon: '📚' }]);
    for (let i = 0; i < L.pages.length; i++) await page(L.pages[i], i);
    let res = await quiz();
    while (!res.passed) {
      UI.setMood('neutral'); UI.speak(line(L.failed, {}));
      const c = await UI.choices(`${res.score} of ${L.quiz.length} right (${L.pass} to pass)`, [{ label: 'Try the quiz again', icon: '↻' }, { label: 'Leave for now', icon: '🚪' }]);
      if (c === 1) break;
      UI.setMood('happy'); res = await quiz();
    }
    if (res.passed) {
      UI.setMood('happy'); sfx('done'); UI.speak(line(L.passed, {}));
      await cardScreen(o.hasCard);
    }
    hush();
    o.done({ passed: res.passed, newCard: res.passed && !o.hasCard ? L.card : null, words: { chunks: [...W.chunks], amounts: [...W.amounts], items: [] } });
  }
  // one explanation page: title, body, examples you can tap to hear
  function page(p, i) {
    return new Promise(res => {
      const panel = UI.setPanel(`<p class="prompt">${i + 1}/${L.pages.length} · ${esc(p.title)}</p>
        <p class="lesson-body">${esc(p.body)}</p>
        <div class="examples">${(p.examples || []).map((e, j) => `<button class="example" data-j="${j}"><span class="pt">🔊 ${esc(e.pt)}</span><span class="en">${esc(e.en)}</span></button>`).join('')}</div>
        <button class="primary wide" id="next">${i + 1 < L.pages.length ? 'Next ▸' : 'Quiz time ▸'}</button>`, { Enter: () => go() });
      panel.querySelectorAll('.example').forEach(b => b.onclick = () => say(p.examples[+b.dataset.j].pt, C.school.TEACHER));
      const go = () => { U.keys = {}; sfx('tap'); res(); };
      $('#next').onclick = go;
    });
  }
  async function quiz() {
    let score = 0;
    for (let i = 0; i < L.quiz.length; i++) {
      const q = L.quiz[i], tag = `${i + 1}/${L.quiz.length} · `;
      $('#strip').innerHTML = '';
      let ok, right;
      if (q.kind === 'phrase') {
        const opts = shuffle(q.options);
        const c = await UI.choices(tag + q.q, opts.map(x => ({ label: x })));
        ok = opts[c] === q.answer; right = q.answer;
      } else {
        const cents = q.cents;
        let prompt = q.q, show;
        if (q.kind === 'read') $('#strip').innerHTML = `<span class="tag">${N.digits(cents)}</span>`;
        if (q.kind === 'hear') { show = 'digits'; say(N.money(cents), C.school.TEACHER); $('#strip').innerHTML = `<button class="tool big-say" id="hear">🔊 again</button>`; $('#hear').onclick = () => say(N.money(cents), C.school.TEACHER); }
        if (q.kind === 'change') prompt = fill(q.q, { total: N.digits(q.total), paid: N.digits(q.paid) });
        const a = await UI.amountPanel(tag + prompt, cents, show);
        ok = a.cents === cents; right = show === 'digits' ? N.digits(cents) : N.money(cents);
        W.amounts.add(N.money(cents));
      }
      if (ok) { score++; sfx('coin'); UI.setMood('happy'); await UI.talk(line(pick(L.right), {})); }
      else { sfx('soft'); UI.setMood('neutral'); await UI.talk(line(pick(L.wrong), { right }), 600); UI.setMood('happy'); }
    }
    $('#strip').innerHTML = '';
    return { score, passed: score >= L.pass };
  }
  function cardScreen(had) {
    const card = C.school.CARDS.find(c => c.id === L.card);
    return new Promise(res => {
      UI.setPanel(`<div class="card-big">
          <div class="card-top">📇 ${had ? 'Your card' : 'New card'}: <b>${esc(card.pt)}</b></div>
          <div class="card-state">${had ? '' : 'Provisional'}</div>
          <p>${esc(card.name)}. Use it correctly ${card.uses} times at the padaria to make it permanent.</p>
          <p class="hint">Unlocks:</p><ul>${card.unlocks.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
        </div><button class="primary wide" id="leave">Back to the bairro</button>`, { Enter: () => go() });
      const go = () => { U.keys = {}; res(); };
      $('#leave').onclick = go;
    });
  }
  return { start };
})();
