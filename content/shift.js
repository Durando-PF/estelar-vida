/* Shift rules and numbers (pure data). Tune the feel here, not in code.
   Lines are NEEDS NATIVE REVIEW: see content/REVIEW.md. */
(window.VIDA = window.VIDA || { content: {} }).content.shift = {
  customers: 6,            // customers per shift (plan: 5–8)
  wage: 55,                // reais for a finished shift, the same however it went (+ story.WAGE_RAISE after the CPF). No tips.
  translateHints: 6,       // tap-to-translate uses per shift
  // seconds from the request to your answer. fast = a happier goodbye and the boss's verdict; patience = when the face stops smiling (nobody ever walks out)
  speed: { 1: { fast: 8, patience: 20 }, 2: { fast: 14, patience: 30 }, 3: { fast: 22, patience: 45 } },
  // how many of each type, roughly (weights); the first customer is always the easiest unlocked type
  mix: { 1: 2, 2: 3, 3: 2 },
  orderItems: { min: 1, max: 3, maxQty: 3, cats: ['cafe', 'salgado', 'doce', 'bebida'] }, // type 2: different items from these shelf groups, up to maxQty of each
  changeItems: { min: 1, max: 3 },             // type 3: items brought to the till (any group; add cats: [...] to limit)
  // type 3 cash, in reais: the customer pays with the smallest note that covers the bill (sometimes the next one up),
  // or now and then the exact amount. The till works out the change; the player never counts it.
  notes: [2, 5, 10, 20, 50, 100],
  exactPay: 0.2,           // share of cash customers who pay the exact amount
  // the till's receipt after they pay ({change} = R$ 9,50)
  receipt: { change: 'Troco · Change: {change}', none: 'Sem troco · No change.' },
  boss: { name: 'Seu Zé', look: { img: 'art/people/ze.webp', skin: '#b07a50', hair: 'bald', hairColor: '#555', shirt: '#f4f1ea' } },
  // the boss's verdict at the end, by share of points earned (from: lowest share for this line)
  verdict: [
    { from: 0.85, pt: 'Mandou bem demais! Amanhã tem mais.', en: 'You nailed it! More tomorrow.' },
    { from: 0.6, pt: 'Bom trabalho. Tá pegando o jeito!', en: "Good work. You're getting the hang of it!" },
    { from: 0.3, pt: 'Foi corrido, né? Amanhã melhora.', en: 'Hectic, huh? Tomorrow will be better.' },
    { from: 0, pt: 'Calma, todo mundo começa assim.', en: 'Easy, everyone starts like this.' }
  ],
  // the boss opens the shift, by time of day
  intro: {
    manha: { pt: 'Bom dia! O balcão é seu. Atende o pessoal com calma, tá?', en: "Morning! The counter's yours. Take care of folks calmly, OK?" },
    tarde: { pt: 'Boa tarde! Depois do almoço enche. Vai com calma, tá?', en: 'Good afternoon! It gets busy after lunch. Take it easy, OK?' },
    noite: { pt: 'Boa noite! Último turno, o pessoal tá voltando do trabalho.', en: 'Good evening! Last shift, folks are coming home from work.' }
  }
};
