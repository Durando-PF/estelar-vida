/* One day in the bairro: clock words, time slots, money, home, Dona Ivone and the rent, the map and the journal (pure data).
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
  // the day: wake up, then three slots. Working a shift, a side job or a nap uses one; talking and walking are free.
  // After the evening slot (or when you go to bed) Dona Ivone comes for the rent.
  WAKE: [6, 30],
  SLOTS: [
    { id: 'manha', pt: 'Manhã', en: 'Morning', time: [8, 0], hello: 'Bom dia', helloEn: 'Good morning' },
    { id: 'tarde', pt: 'Tarde', en: 'Afternoon', time: [13, 30], hello: 'Boa tarde', helloEn: 'Good afternoon' },
    { id: 'noite', pt: 'Noite', en: 'Evening', time: [19, 0], hello: 'Boa noite', helloEn: 'Good evening' }
  ],
  SLEEP: [22, 30],
  startMoney: 40,
  rent: 110,                        // due every night in the prototype (weekly in the real game)
  lateFee: 5,

  // the bairro map: x, y in % of the map; open = slots when you can do something there besides talking
  PLACES: [
    { id: 'casa', icon: '🏠', pt: 'Casa', en: 'Your room', x: 22, y: 72 },
    { id: 'padaria', icon: '🥖', pt: 'Padaria', en: 'Your job', x: 26, y: 26, open: ['manha', 'tarde'] },
    { id: 'praca', icon: '🌳', pt: 'Praça', en: 'The square', x: 66, y: 52 },
    { id: 'escola', icon: '📚', pt: 'Escola', en: 'Language school', x: 74, y: 18 }
  ],

  PEOPLE: {
    me: { name: 'Você', g: 'm', skin: '#d9a77c', hair: 'short', hairColor: '#3b2a1a', shirt: '#3a5ba0' }
  },

  HOME: {
    alarm: { pt: 'Trrrim! {time}!', en: "Brrring! It's {time}!" },
    wake: { pt: 'Hora de levantar. O que eu faço hoje?', en: 'Time to get up. What do I do today?', chunk: 'Hora de levantar' },
    plan: { pt: '{time}. Aonde eu vou agora?', en: "It's {time}. Where do I go now?", chunk: 'Aonde eu vou?' },
    nap: { pt: 'Um cochilo rapidinho…', en: 'A quick nap…' },
    night: { pt: '{time}. Hora de ir pra casa.', en: "It's {time}. Time to go home." },
    evening: { pt: '{time}. Que dia! Finalmente em casa.', en: "It's {time}. What a day! Home at last.", chunk: 'Finalmente em casa' },
    sleep: { pt: '{time}. Boa noite, bairro.', en: "It's {time}. Good night, neighbourhood." }
  },

  // Dona Ivone knocks in the evening. {rent}: the amount in words
  RENT: {
    knock: { pt: 'Toc toc! Boa noite! Vim buscar o aluguel. São {rent}.', en: "Knock knock! Good evening! I've come for the rent. It's {rent}.", chunk: 'aluguel' },
    replies: [
      { id: 'r-pay', pt: 'Boa noite, Dona Ivone! Aqui está: {rent}.', en: 'Good evening, Dona Ivone! Here you go: {rent}.', pay: true, polite: 2, chunk: 'Aqui está' },
      { id: 'r-later', pt: 'Desculpa, Dona Ivone… Posso pagar amanhã?', en: 'Sorry, Dona Ivone… Can I pay tomorrow?', later: true, polite: 2, chunk: 'Posso pagar amanhã?' },
      { id: 'r-curt', pt: 'Agora não dá.', en: "Can't right now.", later: true, polite: 0 }
    ],
    paid: { pt: 'Certinho! {obrigado}, viu? Dorme bem.', en: 'All correct! Thank you. Sleep well.' },
    laterOk: { pt: 'Tá bom, mas amanhã sem falta, viu? Vou pôr uma multinha de {fee}.', en: "OK, but tomorrow without fail, alright? I'll add a small fee of {fee}." },
    laterCurt: { pt: 'Hmm… amanhã a gente conversa. Com multa de {fee}.', en: "Hmm… we'll talk tomorrow. With a fee of {fee}." },
    // paying late: she takes what you have now; only the rest (+ the fee) goes onto tomorrow, so one bad day never snowballs
    partial: { pt: 'Então me dá o que você tem agora, {paid}, e o resto amanhã.', en: 'Then give me what you have now, {paid}, and the rest tomorrow.' }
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
    'troco': 'change (money)', 'reais e centavos': 'reais and cents',
    'gente boa': 'nice people', 'Qualquer coisa': 'Anything (you need)', 'Prazer!': 'Nice to meet you!',
    'Você me faria um favor?': 'Would you do me a favour?', 'São … horas': "It's … o'clock", 'Que horas são?': 'What time is it?',
    'sarau': 'poetry and music night', 'um dinheirinho': 'a bit of money', 'De onde você é?': 'Where are you from?',
    'Me traz…': 'Bring me…'
  },

};
