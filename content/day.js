/* One day in the bairro: clock words, time slots, money, home, Dona Ivone and the rent, the map and the journal (pure data).
   NEEDS NATIVE REVIEW: see content/REVIEW.md. */
(window.VIDA = window.VIDA || { content: {} }).content.day = {
  // telling the time, the São Paulo everyday way: "São oito e meia", "É uma hora", "É meio-dia"
  clock: {
    HOURS: { 1: 'uma', 2: 'duas', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez', 11: 'onze', 12: 'doze' },
    ONE: 'É', MANY: 'São',           // "É uma hora", "São duas horas"
    HOUR: 'hora', HOURS_WORD: 'horas',
    HALF: 'meia',                    // "oito e meia"
    // times Seu Antônio may ask, by time of day (each after the start of that slot)
    ASK: { manha: [[9, 0], [9, 15], [10, 30], [11, 10], [11, 45]], tarde: [[14, 0], [14, 30], [15, 20], [16, 15], [17, 45]] },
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
  // The map is a picture (art/city/city.webp, 3:2, no text in it). It isn't geographic: each place is a building in the picture.
  // A place's x/y is the % position of its door in the picture; the name tag hangs just below it.
  // Districts are names only: shown on the place screen and the phone contacts.
  // x/y: % of the map. Who is at a place, and when, is in content/people.js.
  DISTRICTS: [
    { id: 'centro', pt: 'Centro', en: 'Downtown' },
    { id: 'belavista', pt: 'Bela Vista', en: 'the Bixiga' },
    { id: 'liberdade', pt: 'Liberdade', en: 'Japanese quarter' },
    { id: 'vilamadalena', pt: 'Vila Madalena', en: 'artsy, bars' },
    { id: 'paulista', pt: 'Av. Paulista', en: 'the big avenue' },
    { id: 'ibirapuera', pt: 'Ibirapuera', en: 'the big park' }
  ],
  // pic: the painted background (without it, or if it can't load, the drawn one shows); pics: pictures for a time of day (pic is used for the others, darkened in the evening); focus: the part kept in view when it is cropped
  PLACES: [
    { id: 'casa', pic: 'art/room.webp', pics: { manha: 'art/places/casa-manha.webp', tarde: 'art/places/casa-tarde.webp', noite: 'art/places/casa-noite.webp' }, focus: '50% 30%', district: 'belavista', icon: '🏠', pt: 'Casa', en: 'Your room', x: 35.4, y: 20.1 },
    { id: 'padaria', pic: 'art/places/padaria.webp', pics: { manha: 'art/places/padaria-manha.webp', tarde: 'art/places/padaria-tarde.webp', noite: 'art/places/padaria-noite.webp' }, focus: '62% 55%', district: 'belavista', icon: '🥖', pt: 'Padaria', en: 'Your job', x: 16.4, y: 20.1, open: ['manha', 'tarde'], closed: { pt: 'A padaria já fechou.', en: 'The padaria has closed.' } },
    { id: 'mercadao', pic: 'art/places/mercadao.webp', pics: { manha: 'art/places/mercadao-manha.webp', tarde: 'art/places/mercadao-tarde.webp', noite: 'art/places/mercadao-noite.webp' }, focus: '50% 60%', district: 'centro', icon: '🥪', pt: 'Mercadão', en: 'City market', x: 81.6, y: 20.1, open: ['manha', 'tarde'], closed: { pt: 'O Mercadão já fechou. Abre amanhã cedo.', en: 'The Mercadão has closed. It opens early tomorrow.' } },
    { id: 'alfandega', pic: 'art/places/alfandega.webp', pics: { manha: 'art/places/alfandega-manha.webp', tarde: 'art/places/alfandega-tarde.webp', noite: 'art/places/alfandega-noite.webp' }, focus: '36% 70%', district: 'centro', icon: '🏛️', pt: 'Alfândega', en: 'Customs office', x: 57.8, y: 20.1, open: ['manha', 'tarde'], closed: { pt: 'A Alfândega só abre de dia. Repartição, né?', en: "Customs only opens during the day. It's a government office." } },
    { id: 'feira', pic: 'art/places/feira.webp', pics: { manha: 'art/places/feira-manha.webp', noite: 'art/places/feira-night.webp' }, focus: '50% 60%', district: 'liberdade', icon: '🏮', pt: 'Feirinha', en: 'Street market', x: 70.8, y: 40.4, open: ['tarde', 'noite'], closed: { pt: 'A feirinha só abre à tarde.', en: 'The street market only opens in the afternoon.' } },
    { id: 'beco', pic: 'art/places/beco.webp', pics: { manha: 'art/places/beco-manha.webp', noite: 'art/places/beco-night.webp' }, focus: '45% 60%', district: 'vilamadalena', icon: '🎨', pt: 'Beco do Batman', en: 'Graffiti alley', x: 85.9, y: 43.0 },
    { id: 'escola', pic: 'art/places/escola.webp', pics: { manha: 'art/places/escola-manha.webp', tarde: 'art/places/escola-tarde.webp', noite: 'art/places/escola-noite.webp' }, focus: '50% 60%', district: 'paulista', icon: '📚', pt: 'Escola', en: 'Language school', x: 11.9, y: 46.3 },
    { id: 'praca', pic: 'art/places/praca.webp', pics: { manha: 'art/places/praca-manha.webp', noite: 'art/places/praca-night.webp' }, focus: '62% 60%', district: 'ibirapuera', icon: '🌳', pt: 'Ibirapuera', en: 'The park', x: 24.4, y: 77.1 }
  ],

  PEOPLE: {
    // moods: the painted faces; img is the one used for any other mood
    me: { name: 'Você', g: 'm', img: 'art/people/me/happy.webp', moods: { happy: 'art/people/me/happy.webp', smile: 'art/people/me/smile.webp', amused: 'art/people/me/amused.webp', neutral: 'art/people/me/neutral.webp', laugh: 'art/people/me/laugh.webp', sad: 'art/people/me/sad.webp', serious: 'art/people/me/serious.webp', doubt: 'art/people/me/doubt.webp', down: 'art/people/me/down.webp', angry: 'art/people/me/angry.webp', wonder: 'art/people/me/wonder.webp', asleep: 'art/people/me/asleep.webp' },
       skin: '#d9a77c', hair: 'short', hairColor: '#3b2a1a', shirt: '#3a5ba0' }
  },

  HOME: {
    alarm: { pt: 'Desligar o alarme', en: 'Turn off the alarm' }, // the button; the alarm itself is only a sound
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
    winBack: 1, // a polite answer (paying or asking to pay tomorrow) brings her back up to this many hearts
    paid: { pt: 'Certinho! {obrigado}, viu? Dorme bem.', en: 'All correct! Thank you. Sleep well.' },
    laterOk: { pt: 'Tá bom, mas amanhã sem falta, viu? Vou pôr uma multinha de {fee}.', en: "OK, but tomorrow without fail, alright? I'll add a small fee of {fee}." },
    laterCurt: { pt: 'Hmm… amanhã a gente conversa. Com multa de {fee}.', en: "Hmm… we'll talk tomorrow. With a fee of {fee}." },
    // paying late: she takes what you have now; only the rest (+ the fee) goes onto tomorrow, so one bad day never snowballs
    partial: { pt: 'Então me dá o que você tem agora, {paid}, e o resto amanhã.', en: 'Then give me what you have now, {paid}, and the rest tomorrow.' }
  },

  // the night recap before the journal (VID-011): today's phrases, prices and orders, tap to hear
  RECAP: { title: 'Hoje você aprendeu', sub: 'Today you learned. Tap one to hear it.', next: 'Continuar', nextEn: 'Continue' },

  // the map bar guide (VID-012): one step per header symbol, in this order. role: which header item it points at.
  // example: what shows in the card (labelled "Example") when that item is hidden or off the screen
  MAP_GUIDE: {
    title: 'Your map bar', skip: 'Skip', next: 'Next', done: 'Done', example: 'Example',
    STEPS: [
      { role: 'money', name: 'Money (dinheiro).', text: 'This is what you can spend.', example: '💰 R$ 20,00' },
      { role: 'energy', name: 'Energy (energia).', text: 'Work uses it. Food and rest refill it.', example: '⚡80' },
      { role: 'level', name: 'Portuguese level.', text: 'Earn XP to level up.', example: '🗣️ 1' },
      { role: 'card', name: 'Learning card.', text: 'Tap a 📇 chip or open Phone → Learning cards. For example, 3/8 means 3 correct uses without Help toward 8 for that card. ★ means you keep it.', example: '📇 3/8' },
      { role: 'phone', name: 'Phone.', text: 'Tap it to see your goals and contacts.', example: '📱' }
    ]
  },

  // the learning card list (VID-015): a 📇 chip on the header or Phone → Learning cards. {n}/{of}: correct uses so far / the card's target
  CARD_LIST: {
    title: '📇 Learning cards', phoneBtn: '📇 Learning cards', back: '← Back to phone', close: 'Close',
    uses: '{n}/{of} correct uses', kept: '★ Permanent', counts: 'Correct answers without Help count.',
    empty: 'No learning cards yet. People around São Paulo teach you cards as you play. Talk to Seu Zé at the Padaria to get started.',
    // where to practise each card still being learned (one per card in content/school.js)
    PRACTICE: {
      numeros: 'Practice prices or totals on a Padaria shift, or practice prices with Seu Zé. Shift credit appears after completing the shift.',
      horas: 'Answer Seu Antônio\'s time questions.'
    }
  },

  // the journal names phrases met during the day; every chunk the game can show needs an English gloss here
  GLOSSARY: {
    'Onde eu tô?': 'Where am I?', 'CPF': 'Brazilian tax ID number (you need it for everything)', 'Será que…?': 'I wonder if…', 'senha': 'ticket number (in a queue); also password',
    'comprovante de residência': 'proof of address', 'conta de luz': 'electricity bill', 'Imagina!': 'Not at all! / Don\'t mention it', 'Qual é o seu nome?': 'What\'s your name?',
    'carteira assinada': 'a formal, registered job', 'Topo!': 'I\'m in!', 'Tô com vergonha': 'I\'m shy / embarrassed', 'Arrasou!': 'You nailed it!',
    'Posso te contar um segredo?': 'Can I tell you a secret?', 'Tô sem energia': 'I\'ve got no energy',
    'Primeira vez?': 'First time?', 'dá pra dois': 'enough for two', 'Prova!': 'Try it!', 'Quer provar?': 'Want to try?',
    'Posso…?': 'Can I…?', 'E aí!': 'Hey! / What\'s up?', 'da hora': 'really cool (São Paulo slang)', 'mano': 'bro, dude (São Paulo)',
    'Quanto é…?': 'How much is…?', 'Quanto custa…?': 'How much does … cost?', 'Quanto que tá…?': 'How much is… (casual)',
    'Me vê…': 'Can I get… (padaria ordering)', 'Vou querer…': "I'll have…", 'Me dá…': 'Give me…', 'Queria…': "I'd like…",
    'pra viagem': 'to go / takeaway', 'Quanto deu?': 'How much did it come to?', 'Quanto ficou?': 'How much was it?',
    'Tem troco?': 'Do you have change?', 'O que vai ser?': "What'll it be?", 'Pois não?': 'How can I help?',
    'Volte sempre!': 'Come back soon!', 'De nada': "You're welcome", 'Até amanhã!': 'See you tomorrow!', 'Deu…': 'That comes to…',
    'Hora de levantar': 'Time to get up', 'Aonde eu vou?': 'Where do I go?', 'Finalmente em casa': 'Home at last',
    'aluguel': 'rent', 'Aqui está': 'Here you go', 'Posso pagar amanhã?': 'Can I pay tomorrow?',
    'troco': 'change (money)', 'seis e cinquenta': 'R$ 6,50, said the short way',
    'gente boa': 'nice, easy to like (one person or many)', 'Qualquer coisa': 'Anything (you need)', 'Prazer!': 'Nice to meet you!',
    'Você me faria um favor?': 'Would you do me a favour?', 'São … horas': "It's … o'clock", 'Que horas são?': 'What time is it?',
    'sarau': 'poetry and music night', 'um dinheirinho': 'a bit of money', 'De onde você é?': 'Where are you from?',
    'Me traz…': 'Bring me…'
  },

};
