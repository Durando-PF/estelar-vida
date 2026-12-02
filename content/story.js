/* The story and the player's stats (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   The premise (docs/GAME_PLAN.md §1): a cadet's ship hits a rift; you wake up in São Paulo, "Dimension B-17".
   The Interdimensional Customs Office (Alfândega) charges a crossing fee: pay it off and you can go home.
   CHAPTERS run in order. Each has goals; when all are done the chapter closes ("done" lines) and the next opens ("intro").
   A goal's `when`: { met: person } | { stat: 'shifts'|'rentPaid'|'jobs', n } | { flag } | { hearts: { person: n } } | { level: n }.
   Flags are set by talk steps in content/people.js ({ flag: 'id' }); talks can need { chapter, flag, level, slot }.
   How the player's character ('me') speaks: a beginner. Short, halting, simple lines in chapter 1 (a stray English word is fine),
   longer in 2 and 3, fluent by 4. Never with grammar mistakes: players copy what they hear.
   Story lines: { who: 'me' | person id, pt, en, chunk? }. */
(window.VIDA = window.VIDA || { content: {} }).content.story = {
  STATS: {
    energyMax: 100,
    cost: { shift: 40, flyers: 30, errand: 20 },   // ⚡ used by each activity (side jobs by kind)
    nap: 40,                                        // ⚡ back from a nap
    // Portuguese level: total XP needed for level 1, 2, 3…
    levels: [0, 30, 80, 150, 240, 350, 480],
    xp: { right: 5, chunk: 1, card: 15, permanent: 25, shift: 10, cardUse: 2, job: 6 }
  },
  DEBT: { start: 5000, pays: [10, 20, 50, 100] },
  WAGE_RAISE: 10,     // after the CPF: Seu Zé registers you and the shift pays more

  // food: buy it where it's sold, while the place is open. Restores ⚡ energy.
  FOOD: {
    padaria: [
      { id: 'paodequeijo', icon: '🧀', pt: 'um pão de queijo', en: 'a cheese bread', price: 4.5, energy: 20 },
      { id: 'pingado', icon: '☕', pt: 'um pingado', en: 'a coffee with milk', price: 5.5, energy: 10 }
    ],
    mercadao: [
      { id: 'mortadela', icon: '🥪', pt: 'um sanduíche de mortadela', en: 'a mortadella sandwich', price: 32, energy: 70 },
      { id: 'pastel', icon: '🥟', pt: 'um pastel de bacalhau', en: 'a salt-cod pastel', price: 12, energy: 30 }
    ],
    feira: [
      { id: 'guioza', icon: '🥟', pt: 'uma porção de guioza', en: 'a portion of gyoza', price: 15, energy: 35 },
      { id: 'yakisoba', icon: '🍜', pt: 'um yakisoba', en: 'a yakisoba', price: 22, energy: 50 }
    ]
  },
  BUY: {
    ask: { pt: 'Me vê {item}, por favor.', en: 'Can I get {item}, please?', chunk: 'Me vê…' },
    reply: [
      { pt: 'Aqui! Dá {price}.', en: "Here you go! That's {price}." },
      { pt: 'Saindo! {price}, por favor.', en: 'Coming right up! {price}, please.' }
    ]
  },
  TIRED: { pt: 'Tô sem energia… Preciso comer ou descansar.', en: "I've got no energy… I need to eat or rest.", chunk: 'Tô sem energia' },
  DEBT_PAID: { pt: 'Carimbado! Ainda faltam {left}.', en: 'Stamped! {left} still to go.' },
  DEBT_DONE: { pt: 'Carimbado! Tá tudo pago!', en: "Stamped! It's all paid!" },

  CHAPTERS: [
    {
      id: 'chegada', pt: 'Capítulo 1 · Dimensão B-17', en: 'Chapter 1 · Dimension B-17',
      intro: [
        { who: 'me', pt: 'Hã? Onde… onde eu tô? Minha nave? My ship?!', en: "Huh? Where… where am I? My ship? My ship?!", chunk: 'Onde eu tô?' },
        { who: 'me', pt: 'Uma… letter? Uma carta!', en: 'A… letter? A letter!' },
        { who: 'me', pt: 'A carta diz… "Alfân… Alfândega Interdimensional. Boas-vindas à Dimensão B-17. Taxa de travessia: cinco mil reais. Até pagar, você fica."', en: 'The letter says… "Cus… Interdimensional Customs. Welcome to Dimension B-17. Crossing fee: five thousand reais. Until you pay, you stay."' },
        { who: 'me', pt: 'Cinco mil?! Não, não, não… Não tenho dinheiro! Trabalho. Preciso de trabalho.', en: 'Five thousand?! No, no, no… I have no money! Work. I need work.' }
      ],
      goals: [
        { id: 'ivone', text: 'Meet your landlady, Dona Ivone (Casa)', when: { met: 'ivone' } },
        { id: 'ze', text: 'Find work: talk to Seu Zé (Padaria)', when: { met: 'ze' } },
        { id: 'shift', text: 'Work your first shift at the Padaria', when: { stat: 'shifts', n: 1 } },
        { id: 'rent', text: 'Pay a night\'s rent in full', when: { stat: 'rentPaid', n: 1 } }
      ],
      done: [{ who: 'me', pt: 'O aluguel tá pago. Tenho trabalho na padaria. Dimensão B-17… tudo bem!', en: 'The rent is paid. I have work at the padaria. Dimension B-17… all good!' }]
    },
    {
      id: 'cpf', pt: 'Capítulo 2 · O CPF', en: 'Chapter 2 · The CPF',
      intro: [
        { who: 'me', pt: 'Mais uma carta! "Compareça ao Centro para tirar o seu CPF interdimensional." CPF? O que é CPF?', en: 'One more letter! "Report to the Centro to get your interdimensional CPF (tax ID)." CPF? What is a CPF?', chunk: 'CPF' },
        { who: 'me', pt: 'Não entendo tudo… mas vou pro Centro.', en: "I don't understand everything… but I'm going to the Centro." }
      ],
      goals: [
        { id: 'alfandega', text: 'Go to the Alfândega in the Centro (morning or afternoon)', when: { flag: 'alfandega' } },
        { id: 'comprovante', text: 'Ask Dona Ivone for a proof of address', when: { flag: 'comprovante' } },
        { id: 'cpf', text: 'Get your CPF at the Alfândega', when: { flag: 'cpf' } }
      ],
      done: [
        { who: 'me', pt: 'Eu tenho um CPF! Seu Zé, olha o meu CPF!', en: 'I have a CPF! Seu Zé, look at my CPF!' },
        { who: 'ze', pt: 'É oficial! Agora você ganha dez reais a mais por turno.', en: "It's official! Now you get ten reais more a shift." }
      ],
      reward: 'wage'
    },
    {
      id: 'sarau', pt: 'Capítulo 3 · O sarau', en: 'Chapter 3 · The sarau',
      intro: [
        { who: 'me', pt: 'Todo mundo fala do sarau do Ibirapuera. Ler um poema em português… Será que eu consigo?', en: 'Everyone talks about the sarau in Ibirapuera. Reading a poem in Portuguese… I wonder if I can?', chunk: 'Será que…?' }
      ],
      goals: [
        { id: 'bia', text: 'Become good friends with Jú (❤️❤️❤️)', when: { hearts: { bia: 3 } } },
        { id: 'level', text: 'Reach Portuguese level 3', when: { level: 3 } },
        { id: 'convite', text: 'Get invited to read at the sarau', when: { flag: 'convite' } },
        { id: 'sarau', text: 'Read your poem at the sarau (Ibirapuera, evening)', when: { flag: 'sarau' } }
      ],
      done: [{ who: 'me', pt: 'Eu li um poema. Em português. Na frente de todo mundo!', en: 'I read a poem. In Portuguese. In front of everyone!' }]
    },
    {
      id: 'longe', pt: 'Capítulo 4 · De muito longe', en: 'Chapter 4 · From far away',
      intro: [{ who: 'me', pt: 'O Lucas tava no sarau. Ele me olhou de um jeito estranho…', en: 'Lucas was at the sarau. He looked at me in a strange way…' }],
      goals: [{ id: 'lucas', text: 'Talk to Lucas at the Escola (Paulista)', when: { flag: 'lucas' } }],
      done: [{ who: 'me', pt: 'Tem mais gente da minha dimensão aqui. Isso muda tudo… Continua!', en: 'There are more people from my dimension here. That changes everything… To be continued!' }]
    }
  ],
  END: { text: 'That\'s the story so far. Keep playing: work, make friends, and pay off the crossing fee at the Alfândega.' }
};
