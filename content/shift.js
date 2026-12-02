/* Shift rules and numbers (pure data). Tune the feel here, not in code.
   Lines are NEEDS NATIVE REVIEW: see content/REVIEW.md. */
(window.VIDA = window.VIDA || { content: {} }).content.shift = {
  customers: 6,            // customers per shift (plan: 5–8)
  wage: 45,                // reais for working the shift, whatever happens
  translateHints: 6,       // tap-to-translate uses per shift
  // tip per customer, in reais
  tip: { right: 1.00, polite: 0.50, fast: 1.00, bonusReply: 1.50 },
  // seconds from the request to your answer. fast = tip; patience = when the face stops smiling (nobody ever walks out)
  speed: { 1: { fast: 8, patience: 20 }, 2: { fast: 14, patience: 30 }, 3: { fast: 22, patience: 45 } },
  // how many of each type, roughly (weights); the first customer is always the easiest unlocked type
  mix: { 1: 2, 2: 3, 3: 2 },
  orderItems: { min: 1, max: 3, maxQty: 3, cats: ['cafe', 'salgado', 'doce', 'bebida'] }, // type 2: different items from these shelf groups, up to maxQty of each
  changeItems: { min: 1, max: 3 },             // type 3: items brought to the till (any group; add cats: [...] to limit)
  // the cash drawer, in reais; the customer pays with the smallest note that covers the bill (sometimes the next one up)
  notes: [2, 5, 10, 20, 50, 100],
  coins: [0.05, 0.10, 0.25, 0.50, 1],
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
