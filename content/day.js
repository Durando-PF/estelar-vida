/* One day in the bairro: clock words, time slots, money, home, the landlady and the journal (pure data).
   NEEDS NATIVE REVIEW: see content/REVIEW.md. */
(window.VIDA = window.VIDA || { content: {} }).content.day = {
  // telling the time, the São Paulo everyday way: "São oito e meia", "É uma hora", "É meio-dia"
  clock: {
    HOURS: { 1: 'uma', 2: 'duas', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez', 11: 'onze', 12: 'doze' },
    ONE: 'É', MANY: 'São',           // "É uma hora", "São duas horas"
    HOUR: 'hora', HOURS_WORD: 'horas',
    HALF: 'meia',                    // "oito e meia"
    MIDDAY: 'meio-dia', MIDNIGHT: 'meia-noite',
    PERIOD: { manha: 'da manhã', tarde: 'da tarde', noite: 'da noite' } // said only when it helps ("São sete horas da noite")
  },
  // the day: wake up, two slots to spend, then home in the evening (rent, journal, sleep)
  WAKE: [6, 30],
  SLOTS: [
    { id: 'manha', pt: 'Manhã', en: 'Morning', time: [8, 0] },
    { id: 'tarde', pt: 'Tarde', en: 'Afternoon', time: [13, 30] },
    { id: 'noite', pt: 'Noite', en: 'Evening', time: [19, 0] }
  ],
  FREE_SLOTS: 2,                    // morning and afternoon are yours; the evening is at home
  SLEEP: [22, 30],
  startMoney: 40,
  rent: 95,                         // due every evening in the prototype (weekly in the real game)
  lateFee: 5,

  PLACES: [
    { id: 'padaria', icon: '🥖', pt: 'Padaria', en: 'Work a shift at the counter' },
    { id: 'escola', icon: '📚', pt: 'Escola', en: 'Take a class' }
  ],

  PEOPLE: {
    me: { name: 'Você', g: 'm', skin: '#d9a77c', hair: 'short', hairColor: '#3b2a1a', shirt: '#3a5ba0' },
    landlady: { name: 'Dona Ivone', g: 'f', skin: '#a8714a', hair: 'bun', hairColor: '#cfcfcf', shirt: '#9c4f8a', rate: 0.9, pitch: 1.1 }
  },

  HOME: {
    alarm: { pt: 'Trrrim! {time}!', en: "Brrring! It's {time}!" },
    wake: { pt: 'Hora de levantar. O que eu faço hoje?', en: 'Time to get up. What do I do today?', chunk: 'Hora de levantar' },
    plan: { pt: '{time}. Aonde eu vou agora?', en: "It's {time}. Where do I go now?", chunk: 'Aonde eu vou?' },
    evening: { pt: '{time}. Que dia! Finalmente em casa.', en: "It's {time}. What a day! Home at last.", chunk: 'Finalmente em casa' },
    sleep: { pt: '{time}. Boa noite, bairro.', en: "It's {time}. Good night, neighbourhood." }
  },

  // the landlady knocks in the evening. {rent}: the amount in words
  RENT: {
    knock: { pt: 'Toc toc! Boa noite! Vim buscar o aluguel. São {rent}.', en: "Knock knock! Good evening! I've come for the rent. It's {rent}.", chunk: 'aluguel' },
    replies: [
      { id: 'r-pay', pt: 'Boa noite, Dona Ivone! Aqui está: {rent}.', en: 'Good evening, Dona Ivone! Here you go: {rent}.', pay: true, polite: 2, chunk: 'Aqui está' },
      { id: 'r-later', pt: 'Desculpa, Dona Ivone… Posso pagar amanhã?', en: 'Sorry, Dona Ivone… Can I pay tomorrow?', later: true, polite: 2, chunk: 'Posso pagar amanhã?' },
      { id: 'r-curt', pt: 'Agora não dá.', en: "Can't right now.", later: true, polite: 0 }
    ],
    paid: { pt: 'Certinho! {obrigado}, viu? Dorme bem.', en: 'All correct! Thank you. Sleep well.' },
    laterOk: { pt: 'Tá bom, mas amanhã sem falta, viu? Vou pôr uma multinha de {fee}.', en: "OK, but tomorrow without fail, alright? I'll add a small fee of {fee}." },
    laterCurt: { pt: 'Hmm… amanhã a gente conversa. Com multa de {fee}.', en: "Hmm… we'll talk tomorrow. With a fee of {fee}." }
  },

  // the journal names phrases met during the day; every chunk the game can show needs an English gloss here
  GLOSSARY: {
    'Quanto é…?': 'How much is…?', 'Quanto custa…?': 'How much does … cost?', 'Quanto que tá…?': 'How much is… (casual)',
    'Me vê…': 'Can I get… (padaria ordering)', 'Vou querer…': "I'll have…", 'Me dá…': 'Give me…', 'Queria…': "I'd like…",
    'pra viagem': 'to go / takeaway', 'Quanto deu?': 'How much did it come to?', 'Quanto ficou?': 'How much was it?',
    'Tem troco?': 'Do you have change?', 'O que vai ser?': "What'll it be?", 'Pois não?': 'How can I help?',
    'Volte sempre!': 'Come back soon!', 'De nada': "You're welcome", 'Até amanhã!': 'See you tomorrow!', 'Deu…': 'That comes to…',
    'Hora de levantar': 'Time to get up', 'Aonde eu vou?': 'Where do I go?', 'Finalmente em casa': 'Home at last',
    'aluguel': 'rent', 'Aqui está': 'Here you go', 'Posso pagar amanhã?': 'Can I pay tomorrow?',
    'troco': 'change (money)', 'reais e centavos': 'reais and cents'
  },

  // what the player sees in their own language on the day screens
  UI: {
    planPrompt: { manha: 'What do you do this morning?', tarde: 'What do you do this afternoon?' },
    padariaSub: 'Shift: R$ {wage} + tips',
    escolaSub: 'Class: {lesson} · unlocks {unlock}',
    escolaDone: 'Review the class (you have the card)'
  }
};
