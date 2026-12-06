/* Help for answers: the ❔ button on an answer panel shows the English under each answer and one short grammar note.
   Help is always free. A reply or a talk step can carry its own note: { note: '…' }; these are the shared ones.
   Keep notes easy to scan: one rule per line (a \n between lines), and each example on its own line starting with "- ".
   js/shift.js joins two shared notes ("greetAll" or "bye", then "polite") with a \n, so no note starts with one.
   NEEDS NATIVE REVIEW: see content/REVIEW.md. */
(window.VIDA = window.VIDA || { content: {} }).content.help = {
  money: 'Prices: say the reais, "e", then the cents.\n- R$ 1,75 is "um e setenta e cinco".\nIn a shop people usually drop "reais" and "centavos".\nA round price keeps "reais":\n- "cem reais"\nUnder R$ 1 you say the centavos:\n- "vinte e cinco centavos"',
  change: 'Count up from the bill to what they gave you:\n- from 3,50 to 4 → "cinquenta centavos"\n- from 4 to 5 → "mais um real"\n- R$ 1,50 back, "um e cinquenta"',
  clock: 'Telling the time: "São" + the hour for most hours:\n- "São dez horas"\n- "São três e meia"\nOne o\'clock, noon and midnight are singular:\n- "É uma hora"\n- "É meio-dia"\n- "É meia-noite"\nHalf past = "e meia".',
  greet: {
    manha: '"Bom dia" until about noon.',
    tarde: '"Boa tarde" from noon until it gets dark.',
    noite: '"Boa noite" once it\'s dark.\nIt means both "good evening" and "good night".'
  },
  greetAll: 'Greetings change with the time of day:\n- "Bom dia" (morning)\n- "Boa tarde" (afternoon)\n- "Boa noite" (evening)\n"Bom" is masculine (o dia), "Boa" is feminine (a tarde, a noite).',
  polite: '"Obrigado" if you\'re a man, "obrigada" if you\'re a woman: it agrees with the speaker.\nShort answers like "Fala." or "Que foi?" sound rude to a customer.',
  bye: 'What a shop says:\n- "Volte sempre!" (come back soon)\n- "Até mais!" (see you)\n"Deu…" + the total tells them what it came to:\n- "Deu oito e cinquenta"',
  rent: '"Posso…?" (can I…?) + an infinitive is the polite way to ask:\n- "Posso pagar amanhã?" = can I pay tomorrow?\n"Desculpa" softens it.',
  talk: 'Pick what you\'d really say.\nFriendly, curious answers earn friendship ❤️.\nNothing here is a test.'
};
