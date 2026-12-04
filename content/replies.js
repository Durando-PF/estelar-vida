/* What the player can say at the counter (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   polite: 2 = warm and right, 1 = polite but off (wrong time of day), 0 = curt.
   slot: manha | tarde | noite when the reply only fits one time of day.
   requires: a grammar card id (content/school.js). Before you have it, the reply shows greyed out as "(Requires: …)".
   answersThanks: only offered when the customer has just said thank you.
   for: which customer types may get this reply (default: all).
   {obrigado} agrees with the player (Settings: "I say obrigado / obrigada"). {total}: the bill in words. */
(window.VIDA = window.VIDA || { content: {} }).content.replies = {
  GREET: [
    { id: 'g-bomdia', pt: 'Bom dia! O que vai ser?', en: "Good morning! What'll it be?", polite: 2, slot: 'manha', chunk: 'O que vai ser?' },
    { id: 'g-bomdia2', pt: 'Bom dia! Pois não?', en: 'Good morning! How can I help?', polite: 2, slot: 'manha', chunk: 'Pois não?' },
    { id: 'g-boatarde', pt: 'Boa tarde! Pois não?', en: 'Good afternoon! How can I help?', polite: 2, slot: 'tarde', chunk: 'Pois não?' },
    { id: 'g-boatarde2', pt: 'Boa tarde! O que vai ser?', en: "Good afternoon! What'll it be?", polite: 2, slot: 'tarde' },
    { id: 'g-boanoite', pt: 'Boa noite! Pois não?', en: 'Good evening! How can I help?', polite: 2, slot: 'noite' },
    { id: 'g-boanoite2', pt: 'Boa noite! O que vai ser?', en: "Good evening! What'll it be?", polite: 2, slot: 'noite' },
    { id: 'g-fala', pt: 'Fala.', en: 'Yeah?', polite: 0 },
    { id: 'g-que', pt: 'Que foi?', en: "What's up?", polite: 0 },
    { id: 'g-ha', pt: 'Hã?', en: 'Huh?', polite: 0 }
  ],
  BYE: [
    { id: 'b-volte', pt: '{obrigado}! Volte sempre!', en: 'Thank you! Come back soon!', polite: 2, chunk: 'Volte sempre!' },
    { id: 'b-denada', pt: 'De nada! Bom dia pra você!', en: 'You are welcome! Have a good day!', polite: 2, slot: 'manha', chunk: 'De nada', answersThanks: true },
    { id: 'b-denada-t', pt: 'De nada! Boa tarde pra você!', en: 'You are welcome! Have a good afternoon!', polite: 2, slot: 'tarde', chunk: 'De nada', answersThanks: true },
    { id: 'b-denada-n', pt: 'De nada! Boa noite pra você!', en: 'You are welcome! Have a good evening!', polite: 2, slot: 'noite', chunk: 'De nada', answersThanks: true },
    { id: 'b-ate', pt: 'Valeu! Até amanhã!', en: 'Thanks! See you tomorrow!', polite: 2, chunk: 'Até amanhã!' },
    { id: 'b-ta', pt: 'Tá.', en: 'Yep.', polite: 0 },
    { id: 'b-proximo', pt: 'Próximo!', en: 'Next!', polite: 0 },
    // the reward for learning numbers: tell an ordering customer their total (practice; the shift pay is fixed).
    { id: 'b-total', pt: 'Deu {total}. {obrigado}, volte sempre!', en: 'That comes to {total}. Thank you, come back soon!', polite: 2, bonus: true, requires: 'numeros', for: [2], chunk: 'Deu…' }
  ]
};
