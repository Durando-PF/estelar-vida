/* Estelar Vida: side jobs ("bicos") from content/people.js JOBS. Each uses one time slot.
   Jobs.run(id, {slot, word(kind, value)}) → Promise<{earned, ok}>. */
'use strict';
const Jobs = (() => {
  const N = VIDA.num;
  async function run(id, ctx) {
    const J = C.people.JOBS[id];
    return J.kind === 'errand' ? errand(J, ctx) : flyers(J, ctx);
  }
  // listen to a list, pick it from the shelf; one correction, one retry
  async function errand(J, ctx) {
    const P = C.people.WHO[J.who];
    UI.setWho(P, 'happy'); UI.enter();
    const o = Shift.makeOrder(J.items.min, J.items.max, J.items.maxQty, J.cats);
    o.forEach(x => ctx.word('items', x.it.id));
    const ask = line(pick(J.ask), { order: Shift.orderPt(o) }, { order: Shift.orderEn(o) });
    ctx.word('orders', { pt: ask.pt, en: ask.en }); // for the night recap
    UI.speak(ask);
    const tray = {};
    let ok = false;
    for (let attempt = 0; attempt < 2; attempt++) {
      await Shift.shelfPanel(attempt ? 'Fix it' : 'Get her list from the shelf', tray, J.cats);
      const d = Shift.orderDiff(o, tray);
      if (!d) { ok = true; break; }
      UI.setMood('neutral'); sfx('soft');
      if (attempt) { await UI.talk(line(J.giveUp, {})); break; }
      UI.speak(d.missing ? line(J.missing, { missing: qtyPt(d.it, d.q) }, { missing: qtyEn(d.it, d.q) }) : line(J.extra, { extra: qtyPt(d.it, d.q) }, { extra: qtyEn(d.it, d.q) }));
    }
    const earned = ok ? J.pay : Math.round(J.pay * 2 / 3);
    if (ok) { UI.setMood('happy'); await UI.talk(line(J.right, { obrigado: thanks(P.g) })); }
    sfx('coin');
    return { earned, ok };
  }
  // greet passers-by for the time of day and offer a flyer
  async function flyers(J, ctx) {
    const boss = C.people.WHO[J.who];
    const people = shuffle(C.customers.PEOPLE).slice(0, J.people);
    const greet = J.greetings[ctx.slot], other = Object.keys(J.greetings).filter(k => k !== ctx.slot);
    let given = 0, polite = 0; // the extra per flyer is only for the right greeting
    $('#strip').innerHTML = '<span class="ic big">📄</span>';
    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      UI.setWho(p, 'neutral'); UI.enter(); $('#bubble').hidden = true;
      await wait(350);
      const wrongG = J.greetings[pick(other)];
      const right = { l: line(pick(J.offer), { greet: greet.pt }, { greetEn: greet.en }), kind: 'right' };
      const wrongT = { l: line(pick(J.offer), { greet: wrongG.pt }, { greetEn: wrongG.en }), kind: 'time', said: wrongG.pt.replace('!', '') };
      const curt = { l: line(pick(J.curt), {}), kind: 'curt' };
      const opts = shuffle([right, wrongT, curt]);
      const c = await UI.choices(`${i + 1}/${people.length} · ${p.name} walks by. Offer a flyer`, opts.map(o => ({ label: o.l.pt, en: o.l.en })), { note: C.help.greetAll });
      const o = opts[c];
      UI.you(o.l.pt);
      if (o.kind === 'curt') { UI.setMood('neutral'); sfx('soft'); await UI.talk(line(pick(J.refused), { obrigado: thanks(p.g) })); }
      else {
        given++; if (o.kind === 'right') polite++;
        UI.setMood('happy'); sfx('coin');
        await UI.talk(o.kind === 'right' ? line(pick(J.took), { obrigado: thanks(p.g) }) : line(pick(J.wrongTime), { said: o.said, right: greet.part }, { said: o.said, right: greet.partEn }));
      }
      UI.you('');
    }
    $('#strip').innerHTML = '';
    const earned = J.pay + J.perFlyer * polite;
    UI.setWho(boss, 'happy'); UI.enter();
    await UI.talk(line(J.done, {}));
    sfx('coin');
    return { earned, ok: polite >= Math.ceil(people.length / 2), given };
  }
  return { run };
})();
