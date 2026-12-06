/* The bairro's people: where they are, what they say, what they teach, and their side jobs (pure data).
   NEEDS NATIVE REVIEW: see content/REVIEW.md.

   WHO: id → name, look (portrait colours), g (m|f agreement), place, when (time slots they're there), rate/pitch (voice).
   TALKS: id → the conversations a person has, in order. In each time slot you can have one with each person (talking is free:
   it never uses a time slot). A talk is a list of steps, run one at a time:
     { say: {pt, en, chunk?} }                         they say a line ({hello}: Bom dia / Boa tarde / Boa noite, by the clock)
     { ask: 'prompt', replies: [{pt, en, hearts, then?: [steps], requires?: card}] }   you answer; hearts = friendship
     { amount: cents, prompt, right: {pt,en}, wrong: {pt,en} }    you say an amount (practice; {right} = the answer)
     { pick: 'prompt', options: [...], answer, right: {pt,en}, wrong: {pt,en} }  you pick one (e.g. the right time)
     { clockNow: true, prompt, right, wrong }          they ask the time; you read the clock (counts for the "horas" card)
     { card: 'id' }                                    they give you a provisional grammar card
     { flag: 'id' }                                    a story step happened (content/story.js goals)
     { payDebt: true }                                 you can pay some of the crossing fee (the Alfândega)
     { job: 'id' }                                     they offer a side job (it then shows up at their place)
   A talk may have need: { hearts: n } (friendship first), { card: 'id' }, { chapter: 'id' } (that story chapter or later),
   { flag: 'id' }, { level: n } (Portuguese level) and { slot: 'noite' } (only at that time); all must hold.
   repeat: true talks come back every day once the others are done; SMALL lines fill the gaps.

   JOBS: side jobs ("bicos"). Each uses one time slot. kind: errand (listen to a list, pick it from the shelf)
   or flyers (greet passers-by politely for the time of day). */
(window.VIDA = window.VIDA || { content: {} }).content.people = {
  WHO: {
    ze: { name: 'Seu Zé', g: 'm', place: 'padaria', when: ['manha', 'tarde'], look: { img: 'art/people/ze.webp', skin: '#b07a50', hair: 'bald', hairColor: '#555', shirt: '#f4f1ea' }, rate: 0.95, pitch: 0.85 },
    ivone: { name: 'Dona Ivone', g: 'f', place: 'casa', when: ['manha', 'noite'], look: { img: 'art/people/ivone.webp', skin: '#a8714a', hair: 'bun', hairColor: '#cfcfcf', shirt: '#9c4f8a' }, rate: 0.9, pitch: 1.1 },
    antonio: { name: 'Seu Antônio', g: 'm', place: 'praca', when: ['manha', 'tarde'], look: { img: 'art/people/antonio.webp', skin: '#c58c5c', hair: 'bald', hairColor: '#ddd', shirt: '#4a6fa5' }, rate: 0.8, pitch: 0.8 },
    bia: { name: 'Jú', g: 'f', place: 'praca', when: ['tarde', 'noite'], look: { img: 'art/people/bia.webp', skin: '#7a4a2c', hair: 'curly', hairColor: '#3a2418', shirt: '#e2683c' }, rate: 1.1, pitch: 1.2 },
    lucas: { name: 'Lucas', g: 'm', place: 'escola', when: ['manha', 'tarde'], look: { img: 'art/people/lucas.webp', skin: '#f0d4b8', hair: 'short', hairColor: '#c9b8e8', shirt: '#3a3f6b' }, rate: 1.0, pitch: 1.05 },
    helena: { name: 'Professora Helena', g: 'f', place: 'escola', when: ['manha'], look: { img: 'art/people/helena.webp', skin: '#e0b089', hair: 'long', hairColor: '#6b3a1e', shirt: '#2f7d6d' }, rate: 0.9, pitch: 1.05 },
    wilson: { name: 'Seu Wilson', g: 'm', place: 'mercadao', when: ['manha', 'tarde'], look: { img: 'art/people/wilson.webp', skin: '#d9a77c', hair: 'short', hairColor: '#9a9a9a', shirt: '#b8322a' }, rate: 0.95, pitch: 0.8 },
    keiko: { name: 'Dona Keiko', g: 'f', place: 'feira', when: ['tarde', 'noite'], look: { img: 'art/people/keiko.webp', skin: '#eac7a3', hair: 'bun', hairColor: '#3a3a3a', shirt: '#d9822b' }, rate: 0.9, pitch: 1.15 },
    duda: { name: 'Duda', g: 'f', place: 'beco', when: ['manha', 'tarde', 'noite'], look: { img: 'art/people/duda.webp', skin: '#9c6644', hair: 'short', hairColor: '#7b3fa0', shirt: '#1aa68f' }, rate: 1.1, pitch: 1.2 },
    osvaldo: { name: 'Seu Osvaldo', g: 'm', place: 'alfandega', when: ['manha', 'tarde'], look: { img: 'art/people/osvaldo.webp', skin: '#c99a76', hair: 'bald', hairColor: '#777', shirt: '#5d6d7e' }, rate: 0.85, pitch: 0.75 }
  },

  TALKS: {
    ze: [
      { id: 'ze-troco', steps: [
        { say: { pt: 'Ô, você que chegou agora! Antes de abrir o balcão, deixa eu te ensinar uma coisa.', en: "Hey, you, the new arrival! Before you open the counter, let me teach you something." } },
        { say: { pt: 'Aqui no balcão, dá pra falar "seis e cinquenta" em vez de "seis reais e cinquenta centavos".', en: 'Here at the counter, you can say "six fifty" instead of "six reais and fifty centavos".', chunk: 'seis e cinquenta' } },
        { amount: 850, prompt: 'Seu Zé taps a price tag: R$ 8,50. Say it his way.', right: { pt: 'Isso! Simples assim.', en: 'That\'s it! Simple as that.' }, wrong: { pt: 'Quase. É {right}.', en: 'Almost. It\'s {right}.' } },
        { say: { pt: 'Agora o troco. Deu três e cinquenta e o cliente te dá cinco. Faltam cinquenta centavos pra chegar a quatro e mais um real pra chegar a cinco. O troco é um e cinquenta.', en: 'Now change. It came to 3.50 and the customer gives you 5. Fifty centavos gets you to 4, and one more real gets you to 5. The change is one fifty.', chunk: 'troco' } },
        { amount: 250, prompt: 'The bill is R$ 7,50 and they hand you R$ 10. What\'s the change?', note: 'Count up from the bill to what they gave you.\n- From 3,50 to 4: "cinquenta centavos".\n- From 4 to 5: "mais um real".\n- Total: "um e cinquenta".', right: { pt: 'Mandou bem!', en: 'Nicely done!' }, wrong: { pt: 'Calma. Oito, nove, dez… {right}.', en: 'Easy. Eight, nine, ten… {right}.' }, hearts: 1 },
        { say: { pt: 'Pronto. Agora você pode atender quem paga em dinheiro. Pra dizer o total, começa com "Deu…".', en: 'There. Now you can serve customers who pay in cash. To tell them the total, start with "Deu…" (that comes to…).', chunk: 'Deu…' } },
        { card: 'numeros' }
      ] },
      { id: 'ze-bairro', need: { hearts: 1 }, steps: [
        { say: { pt: 'E aí, tá gostando do bairro?', en: 'So, are you liking the neighbourhood?' } },
        { ask: 'Answer Seu Zé', note: '"Tô" is how everyone says "estou" (I am) out loud:\n- "Tô adorando" = I\'m loving it.\n"Gente boa" = nice, easy to like (one person or many).', replies: [
          { pt: 'Tô adorando! O pessoal é muito gente boa.', en: "I love it! People are really nice.", hearts: 1, then: [{ say: { pt: 'É isso aí. Aqui todo mundo se conhece.', en: 'That\'s right. Everyone knows each other here.', chunk: 'gente boa' } }] },
          { pt: 'É legal, mas o aluguel é caro…', en: "It's nice, but the rent is expensive…", hearts: 1, then: [{ say: { pt: 'Rá! São Paulo é assim mesmo!', en: 'Ha! That\'s São Paulo for you!' } }] },
          { pt: 'Mais ou menos.', en: 'So-so.', hearts: 0, then: [{ say: { pt: 'Calma, com o tempo você acostuma.', en: 'Easy, with time you\'ll get used to it.' } }] }
        ] }
      ] }
    ],
    ivone: [
      { id: 'ivone-comprovante', need: { flag: 'alfandega' }, steps: [
        { say: { pt: 'Comprovante de residência? Claro! Tá aqui: uma conta de luz no seu nome.', en: 'Proof of address? Of course! Here: an electricity bill in your name.', chunk: 'conta de luz' } },
        { ask: 'Answer Dona Ivone', note: '"Muito obrigado/obrigada" = thank you very much.\n"Valeu" is casual, fine with friends, a bit short with your landlady.', replies: [
          { pt: 'Muito obrigado, Dona Ivone!', en: 'Thank you so much, Dona Ivone!', hearts: 1, then: [{ say: { pt: 'Imagina! Boa sorte lá na repartição.', en: 'Not at all! Good luck at the office.', chunk: 'Imagina!' } }] },
          { pt: 'Valeu.', en: 'Thanks.', hearts: 0 }
        ] },
        { flag: 'comprovante' }
      ] },
      { id: 'ivone-oi', steps: [
        { say: { pt: 'Ah, foi você que alugou o quarto! Eu sou a Ivone. Qualquer coisa, é só bater na minha porta.', en: "Ah, you're the one who rented the room! I'm Ivone. Anything you need, just knock on my door.", chunk: 'Qualquer coisa' } },
        { ask: 'Answer Dona Ivone', note: '"Prazer!" (short for "muito prazer") = nice to meet you.\nA bare "Tá." sounds cold.', replies: [
          { pt: 'Prazer, Dona Ivone!', en: 'Nice to meet you, Dona Ivone!', hearts: 1, then: [{ say: { pt: 'Que simpatia! O prazer é meu.', en: 'How sweet of you! The pleasure is mine.', chunk: 'Prazer!' } }] },
          { pt: 'Tá.', en: 'OK.', hearts: 0, then: [{ say: { pt: 'Hmm… tá bom, então.', en: 'Hmm… alright then.' } }] }
        ] }
      ] },
      { id: 'ivone-favor', need: { hearts: 1 }, steps: [
        { say: { pt: 'Escuta, você me faria um favor? Preciso de umas coisas da padaria. Eu te pago, claro.', en: "Listen, would you do me a favour? I need a few things from the padaria. I'll pay you, of course.", chunk: 'Você me faria um favor?' } },
        { job: 'mercado' },
        { say: { pt: 'É só passar aqui quando tiver um tempinho.', en: 'Just come by when you have a little time.' } }
      ] }
    ],
    antonio: [
      { id: 'antonio-horas', steps: [
        { say: { pt: '{hello}, jovem! Senta aqui. Você sabe dizer as horas em português?', en: '{helloEn}, young one! Sit here. Can you tell the time in Portuguese?' } },
        { ask: 'Answer Seu Antônio', note: '"Me ensina?" = will you teach me?\nIn Brazil "me" usually comes before the verb when you talk.', replies: [
          { pt: 'Me ensina?', en: 'Will you teach me?', hearts: 1 },
          { pt: 'Mais ou menos…', en: 'Sort of…', hearts: 0 }
        ] },
        { say: { pt: 'É fácil. "São oito horas", "São oito e meia". Mas uma hora é diferente: "É uma hora". E ao meio-dia: "É meio-dia".', en: 'It\'s easy. "It\'s eight o\'clock", "It\'s half past eight". But one o\'clock is different: "É uma hora". And at noon: "É meio-dia".', chunk: 'São … horas' } },
        { pick: 'His watch says 09:30. What time is it?', options: ['São nove e meia', 'É nove e meia', 'São nove e quinze'], answer: 'São nove e meia',
          right: { pt: 'Isso mesmo!', en: 'Exactly!' }, wrong: { pt: 'Quase. "{right}".', en: 'Almost. "{right}".' } },
        { pick: 'Now it says 13:00. What time is it?', options: ['É uma hora', 'São uma hora', 'São um hora'], answer: 'É uma hora',
          right: { pt: 'Muito bem! Uma hora é com "é".', en: 'Very good! One o\'clock takes "é".' }, wrong: { pt: 'Essa engana mesmo. A gente diz: "{right}".', en: 'That one\'s tricky. We say: "{right}".' } },
        { say: { pt: 'Viu? Agora, quando alguém perguntar "Que horas são?", você já sabe.', en: 'See? Now when someone asks "What time is it?", you know.', chunk: 'Que horas são?' } },
        { card: 'horas' }
      ] },
      { id: 'antonio-relogio', repeat: true, need: { card: 'horas' }, steps: [
        { say: { pt: 'Que horas são, jovem? Esqueci meu relógio em casa.', en: 'What time is it, young one? I left my watch at home.', chunk: 'Que horas são?' } },
        { clockNow: true, prompt: 'Look at the clock at the top: time has passed. Tell him', right: { pt: 'Ah! {right}. {obrigado}!', en: 'Ah! {right}. Thank you!' }, wrong: { pt: 'Hmm? Olha ali o relógio do parque! {right}.', en: 'Hmm? Look at the park clock: {right}.' }, hearts: 1 }
      ] }
    ],
    bia: [
      { id: 'bia-convite', need: { chapter: 'sarau', hearts: 2 }, steps: [
        { say: { pt: 'Ei! Hoje à noite tem sarau aqui no Ibira. Quer ler alguma coisa no palco?', en: "Hey! There's a sarau here in Ibira tonight. Want to read something on stage?" } },
        { ask: 'Answer Jú', note: '"Topo!" = I\'m in! (from "topar", to agree to do something).\n"Tô com vergonha" = I\'m shy / embarrassed.', replies: [
          { pt: 'Eu? Em português? Topo!', en: "Me? In Portuguese? I'm in!", hearts: 1, then: [{ say: { pt: 'Isso! Quando quiser, me procura aqui de noite.', en: 'Yes! Whenever you like, find me here in the evening.', chunk: 'Topo!' } }] },
          { pt: 'Tô com vergonha…', en: "I'm shy…", hearts: 1, then: [{ say: { pt: 'Relaxa, todo mundo fica. Me procura aqui de noite quando quiser.', en: 'Relax, everyone is. Find me here in the evening whenever you want.', chunk: 'Tô com vergonha' } }] }
        ] },
        { flag: 'convite' }
      ] },
      { id: 'bia-palco', need: { flag: 'convite', level: 3, slot: 'noite' }, steps: [
        { say: { pt: 'Chegou a hora! Gente, uma salva de palmas pra quem chegou agora no bairro!', en: "It's time! Everyone, a round of applause for the newcomer!" } },
        { ask: 'Your poem, line 1', note: 'Poems love "eu" + a past verb:\n- "caí" (I fell)\n- "acordei" (I woke up)\nBoth are the pretérito perfeito, for things that happened once.', replies: [
          { pt: 'Eu caí do céu numa segunda-feira,', en: 'I fell from the sky on a Monday,', hearts: 1 },
          { pt: 'Eu acordei numa cidade sem fim,', en: 'I woke up in a city without end,', hearts: 1 }
        ] },
        { ask: 'Line 2', replies: [
          { pt: 'o ônibus lotado, o café na padaria,', en: 'the packed bus, coffee at the padaria,', hearts: 1 },
          { pt: 'o aluguel, a senha, o pão de queijo,', en: 'the rent, the ticket number, the cheese bread,', hearts: 1 }
        ] },
        { ask: 'Line 3', note: '"Fica" = stay (an invitation).\n"Daqui" = de + aqui, from here.', replies: [
          { pt: 'e São Paulo me disse: fica.', en: 'and São Paulo told me: stay.', hearts: 1 },
          { pt: 'e agora eu sou daqui também.', en: "and now I'm from here too.", hearts: 1 }
        ] },
        { say: { pt: 'Uhuuu! Da hora! Arrasou! Viu? Você já fala português.', en: 'Woohoo! So cool! You nailed it! See? You already speak Portuguese.', chunk: 'Arrasou!' } },
        { flag: 'sarau' }
      ] },
      { id: 'bia-sarau', steps: [
        { say: { pt: 'Oi! Você chegou agora, né? Eu sou a Jú. Tô distribuindo panfleto do sarau do Ibira.', en: "Hi! You just got here, right? I'm Jú. I'm handing out flyers for the sarau in Ibirapuera Park (the Ibira)." } },
        { ask: 'Answer Jú', note: '"O que é…?" = what is…?\nAsking a question back shows interest.', replies: [
          { pt: 'Que legal! O que é um sarau?', en: "Cool! What's a sarau?", hearts: 1, then: [{ say: { pt: 'É uma noite de poesia e música. Todo mundo pode participar!', en: "It's a night of poetry and music. Anyone can join in!", chunk: 'sarau' } }] },
          { pt: 'Hmm, tá.', en: 'Hmm, OK.', hearts: 0 }
        ] },
        { say: { pt: 'Quer ganhar um dinheirinho? Me ajuda a distribuir os panfletos.', en: 'Want to make a bit of money? Help me hand out the flyers.', chunk: 'um dinheirinho' } },
        { job: 'panfleto' }
      ] },
      { id: 'bia-papo', need: { hearts: 1 }, steps: [
        { say: { pt: 'E aí, de onde você é?', en: 'So, where are you from?', chunk: 'De onde você é?' } },
        { ask: 'Answer Jú', note: '"De onde você é?" = where are you from?\nAnswer with "Sou de…" (I\'m from…), or keep it vague.', replies: [
          { pt: 'É complicado… de muito longe.', en: "It's complicated… from very far away.", hearts: 1, then: [{ say: { pt: 'Misterioso, hein? Gostei.', en: 'Mysterious, huh? I like it.' } }] },
          { pt: 'Prefiro não falar.', en: "I'd rather not say.", hearts: 0, then: [{ say: { pt: 'Tranquilo, sem problema.', en: 'No worries, no problem.' } }] }
        ] }
      ] }
    ],
    lucas: [
      { id: 'lucas-segredo', need: { flag: 'sarau' }, steps: [
        { say: { pt: 'Eu tava no sarau. Ouvi o seu poema… Foi só um poema?', en: 'I was at the sarau. I heard your poem… Was it just a poem?' } },
        { say: { pt: 'Posso te contar um segredo? Eu também caí aqui. De outra dimensão. O Conselho me mandou pra cá.', en: 'Can I tell you a secret? I fell here too. From another dimension. The Council sent me here.', chunk: 'Posso te contar um segredo?' } },
        { ask: 'Answer Lucas', replies: [
          { pt: 'Sério?! Você também?', en: 'Seriously?! You too?', hearts: 1 },
          { pt: 'Eu sabia!', en: 'I knew it!', hearts: 1 }
        ] },
        { say: { pt: 'Acho que tem mais gente como a gente aqui. A gente precisa descobrir quem.', en: 'I think there are more people like us here. We need to find out who.' } },
        { flag: 'lucas' }
      ] },
      { id: 'lucas-oi', steps: [
        { say: { pt: 'Ei! Você também é da turma de português? Eu sou o Lucas. Cheguei aqui faz pouco tempo… de muito longe.', en: "Hey! Are you in the Portuguese class too? I'm Lucas. I got here not long ago… from very far away." } },
        { ask: 'Answer Lucas', note: '"Eu também!" = me too!\n"Também" goes after the person:\n- "eu também"\n- "ela também"', replies: [
          { pt: 'Eu também! De muito, muito longe.', en: 'Me too! From very, very far away.', hearts: 1, then: [{ say: { pt: 'Sério? Que coincidência… A gente conversa depois.', en: "Really? What a coincidence… We'll talk later." } }] },
          { pt: 'Legal.', en: 'Cool.', hearts: 0 }
        ] }
      ] },
      { id: 'lucas-numeros', need: { hearts: 1 }, steps: [
        { say: { pt: 'Tô perdido com os números. Na padaria, como se diz este preço aqui?', en: "I'm lost with numbers. At the padaria, how do you say this price here?" } },
        { amount: 1550, prompt: 'Lucas shows you R$ 15,50. Say it', right: { pt: 'Valeu! Você explica muito bem.', en: "Thanks! You explain things really well." }, wrong: { pt: 'Hmm, a professora disse que é {right}…', en: 'Hmm, the teacher said it\'s {right}…' }, hearts: 1 }
      ] }
    ],
    helena: [
      { id: 'helena-oi', steps: [
        { say: { pt: '{hello}! As aulas ainda não começaram. Mas a gente aprende muito na rua, viu? Conversa com o pessoal do bairro!', en: '{helloEn}! Classes haven\'t started yet. But you learn a lot out on the street, you know? Talk to the people in the neighbourhood!' } },
        { ask: 'Answer the teacher', note: '"Pode deixar!" = leave it to me / will do.\nTeachers are often called "professora" / "professor" directly.', replies: [
          { pt: 'Pode deixar, professora!', en: 'Will do, teacher!', hearts: 1, then: [{ say: { pt: 'Isso! Ah, o Seu Antônio do Ibirapuera adora ensinar as horas.', en: 'Great! Oh, Seu Antônio in Ibirapuera Park loves teaching how to tell the time.' } }] },
          { pt: 'Tá bom.', en: 'OK.', hearts: 0 }
        ] }
      ] }
    ],
    wilson: [
      { id: 'wilson-mortadela', steps: [
        { say: { pt: '{hello}! Primeira vez no Mercadão? Aqui o sanduíche de mortadela é famoso.', en: '{helloEn}! First time at the Mercadão? The mortadella sandwich here is famous.', chunk: 'Primeira vez?' } },
        { ask: 'Answer Seu Wilson', note: '"Quanto custa?" and "Quanto é?" both ask the price.\n"Nossa!" = wow.', replies: [
          { pt: 'Quanto custa?', en: 'How much is it?', hearts: 1, then: [{ say: { pt: 'Trinta e dois reais. Mas dá pra dois, viu?', en: 'Thirty-two reais. But it feeds two, you know?', chunk: 'dá pra dois' } }] },
          { pt: 'Nossa, que enorme!', en: "Wow, it's huge!", hearts: 1, then: [{ say: { pt: 'É muita mortadela! Ninguém sai com fome daqui.', en: 'Loads of mortadella! Nobody leaves here hungry.' } }] },
          { pt: 'Não gosto de mortadela.', en: "I don't like mortadella.", hearts: 0, then: [{ say: { pt: 'Não? Então prova o pastel de bacalhau.', en: 'No? Then try the salt-cod pastel.' } }] }
        ] },
        { amount: 1200, prompt: 'Seu Wilson points at the pastel: R$ 12,00. Say it', right: { pt: 'Isso aí! Aprende rápido, hein?', en: 'That\'s it! You learn fast, huh?' }, wrong: { pt: 'Quase! É {right}.', en: 'Almost! It\'s {right}.' }, hearts: 1 }
      ] },
      { id: 'wilson-fruta', need: { hearts: 2 }, steps: [
        { say: { pt: 'Ó, prova essa fruta. É caqui. Tá docinho!', en: "Here, try this fruit. It's a persimmon. Nice and sweet!", chunk: 'Prova!' } },
        { ask: 'Answer Seu Wilson', note: '"Que delícia!" = delicious!\n"Que…!" + a noun or adjective = what a…! / how…!:\n- "Que legal!"\n- "Que estranho!"', replies: [
          { pt: 'Que delícia!', en: 'Delicious!', hearts: 1, then: [{ say: { pt: 'Falei! Aqui só tem coisa boa.', en: 'Told you! Only good stuff here.' } }] },
          { pt: 'Hmm, não curti muito.', en: "Hmm, I didn't really like it.", hearts: 0, then: [{ say: { pt: 'Cada um, cada um!', en: 'To each their own!' } }] }
        ] }
      ] }
    ],
    keiko: [
      { id: 'keiko-guioza', steps: [
        { say: { pt: '{hello}! Guioza fresquinho! Quer provar?', en: '{helloEn}! Fresh gyoza! Want to try some?', chunk: 'Quer provar?' } },
        { ask: 'Answer Dona Keiko', note: '"Posso…?" + a verb = "Can I…?":\n- "Posso provar?" (can I try?)\n- "Posso pagar amanhã?" (can I pay tomorrow?)', replies: [
          { pt: 'Posso mesmo? Quero!', en: 'Can I really? Yes, please!', hearts: 1, then: [{ say: { pt: 'Pode, pode! Experimenta.', en: 'Go ahead! Try it.', chunk: 'Posso…?' } }] },
          { pt: 'Quanto é?', en: 'How much is it?', hearts: 1, then: [{ say: { pt: 'A porção é quinze reais.', en: 'A portion is fifteen reais.' } }] },
          { pt: 'Não, obrigado.', en: 'No, thank you.', hearts: 0, then: [{ say: { pt: 'Tudo bem! Volta depois.', en: 'No problem! Come back later.' } }] }
        ] },
        { say: { pt: 'A Liberdade é o bairro japonês de São Paulo. Tem muita coisa gostosa aqui.', en: "Liberdade is São Paulo's Japanese neighbourhood. Lots of tasty things here." } }
      ] },
      { id: 'keiko-conta', need: { hearts: 1 }, steps: [
        { say: { pt: 'Me ajuda aqui? O moço levou duas porções de quinze. Quanto deu?', en: 'Help me out? The young man took two portions at fifteen. How much is that?', chunk: 'Quanto deu?' } },
        { amount: 3000, prompt: 'Two portions at R$ 15. Say the total', right: { pt: 'Isso! Trinta. Muito {obrigado}!', en: 'Yes! Thirty. Thank you so much!' }, wrong: { pt: 'Hmm… quinze mais quinze, {right}.', en: 'Hmm… fifteen plus fifteen, {right}.' }, hearts: 1 }
      ] }
    ],
    duda: [
      { id: 'duda-grafite', steps: [
        { say: { pt: 'E aí! Curtiu o grafite?', en: 'Hey! Like the graffiti?', chunk: 'E aí!' } },
        { ask: 'Answer Duda', note: '"Da hora" is São Paulo slang for "really cool".\n"Curtir" = to like / enjoy.', replies: [
          { pt: 'Que da hora!', en: "That's so cool!", hearts: 1, then: [{ say: { pt: 'Né? "Da hora" é bem paulistano. Quer dizer "muito legal".', en: 'Right? "Da hora" is very São Paulo. It means "really cool".', chunk: 'da hora' } }] },
          { pt: 'É bonito.', en: "It's pretty.", hearts: 1, then: [{ say: { pt: 'Valeu! Fui eu que pintei aquele ali.', en: 'Thanks! I painted that one.' } }] },
          { pt: 'Hmm.', en: 'Hmm.', hearts: 0 }
        ] }
      ] },
      { id: 'duda-mano', need: { hearts: 1 }, steps: [
        { say: { pt: 'Mano, sabia que aqui em São Paulo a gente fala "mano" pra tudo?', en: 'Dude, did you know here in São Paulo we say "mano" (bro) for everything?', chunk: 'mano' } },
        { ask: 'Answer Duda', note: '"Mano" = bro, very São Paulo; people use it for anyone.\n"Sério?" = seriously?', replies: [
          { pt: 'Sério, mano?', en: 'Seriously, bro?', hearts: 1, then: [{ say: { pt: 'Rá! Já tá falando que nem a gente!', en: "Ha! You already talk like us!" } }] },
          { pt: 'Que estranho.', en: "That's weird.", hearts: 0, then: [{ say: { pt: 'Cê acostuma.', en: "You'll get used to it." } }] }
        ] }
      ] }
    ],
    osvaldo: [
      { id: 'osvaldo-senha', need: { chapter: 'cpf' }, steps: [
        { say: { pt: '{hello}. Pega uma senha ali na maquininha e aguarda.', en: '{helloEn}. Take a ticket from the machine over there and wait.', chunk: 'senha' } },
        { say: { pt: 'Senha setenta e quatro! Setenta e quatro!', en: 'Ticket seventy-four! Seventy-four!' } },
        { pick: 'Your ticket says 47. He called 74. What do you say?', note: 'Listen to the order:\n- "setenta e quatro" = 70 + 4 = 74\n- "Quarenta e sete" = 40 + 7 = 47\nTens first, then "e", then the units.', options: ['Não é a minha. A minha é quarenta e sete.', 'É a minha!'], answer: 'Não é a minha. A minha é quarenta e sete.', show: 'quarenta e sete',
          right: { pt: 'Ah, é verdade. Senha quarenta e sete! Agora sim.', en: "Ah, that's right. Ticket forty-seven! Now it's you." }, wrong: { pt: 'Hmm, não. Confere o seu papel: {right}.', en: 'Hmm, no. Check your ticket: {right}.' }, hearts: 1 },
        { say: { pt: 'Pois não? Ah, CPF interdimensional. Preciso de um comprovante de residência.', en: 'Yes? Ah, an interdimensional CPF. I need a proof of address.', chunk: 'comprovante de residência' } },
        { say: { pt: 'Sem comprovante, sem CPF. Volta quando tiver.', en: 'No proof, no CPF. Come back when you have it.' } },
        { flag: 'alfandega' }
      ] },
      { id: 'osvaldo-cpf', need: { flag: 'comprovante' }, steps: [
        { say: { pt: 'Voltou! Comprovante… conta de luz… carimbo, carimbo, carimbo. Qual é o seu nome completo?', en: "You're back! Proof… electricity bill… stamp, stamp, stamp. What's your full name?", chunk: 'Qual é o seu nome?' } },
        { ask: 'Answer Seu Osvaldo', note: '"Meu nome é…" = my name is…\n"Pode…" + a verb = you can… / please…:\n- "Pode escrever" = you can write.', replies: [
          { pt: 'Meu nome é… complicado. Pode escrever "Cadete".', en: 'My name is… complicated. You can write "Cadet".', hearts: 1, then: [{ say: { pt: 'Cadete. Já vi de tudo nessa repartição.', en: "Cadet. I've seen everything in this office." } }] },
          { pt: 'Precisa mesmo?', en: 'Do you really need it?', hearts: 0, then: [{ say: { pt: 'Precisa. Tudo aqui precisa.', en: 'Yes. Everything here needs it.' } }] }
        ] },
        { say: { pt: 'Pronto: CPF interdimensional. Agora você pode trabalhar com carteira assinada e pagar a taxa de travessia aqui.', en: 'Done: interdimensional CPF. Now you can work on the books and pay the crossing fee here.', chunk: 'carteira assinada' } },
        { flag: 'cpf' }
      ] },
      { id: 'osvaldo-taxa', repeat: true, need: { flag: 'cpf' }, steps: [
        { say: { pt: 'Veio pagar a taxa de travessia?', en: 'Here to pay the crossing fee?' } },
        { payDebt: true }
      ] }
    ]
  },

  // what a person says when they have nothing new today
  SMALL: {
    ze: [{ pt: 'Café tá fresquinho, viu?', en: "Coffee's fresh, you know." }, { pt: 'Hoje tá corrido!', en: "It's busy today!" }, { pt: 'O pão acabou de sair do forno.', en: 'The bread just came out of the oven.' }, { pt: 'Hoje o café tá saindo sem parar.', en: "The coffee's been going nonstop today." }],
    ivone: [{ pt: 'Tudo certo no quarto?', en: 'All good with the room?' }, { pt: 'Não esquece do aluguel, hein!', en: "Don't forget the rent, eh!" }],
    antonio: [{ pt: 'Antigamente isso aqui era tudo mato.', en: 'Back in the day this was all fields.' }],
    bia: [{ pt: 'Aparece no sarau!', en: 'Come to the sarau!' }],
    lucas: [{ pt: 'A gente se vê na aula.', en: 'See you in class.' }],
    helena: [{ pt: 'Bons estudos!', en: 'Happy studying!' }],
    wilson: [{ pt: 'Vai um pastel hoje?', en: 'Fancy a pastel today?' }, { pt: 'O Mercadão tá cheio hoje!', en: 'The Mercadão is packed today!' }],
    keiko: [{ pt: 'Volta sempre, viu?', en: 'Come back anytime, OK?' }],
    osvaldo: [{ pt: 'Próximo!', en: 'Next!' }, { pt: 'Aguarda a sua senha, por favor.', en: 'Wait for your number, please.' }],
    duda: [{ pt: 'Tô pintando um mural novo.', en: "I'm painting a new mural." }, { pt: 'Passa aqui de noite, tem música.', en: 'Come by at night, there\'s music.' }]
  },

  JOBS: {
    mercado: {
      who: 'ivone', place: 'casa', kind: 'errand', when: ['manha', 'tarde', 'noite'], pay: 15, hearts: 1,
      title: 'Errand for Dona Ivone', sub: 'Listen to her list, bring it from the padaria',
      cats: ['mercado', 'salgado'], items: { min: 2, max: 3, maxQty: 2 },
      ask: [{ pt: 'Me traz {order}, por favor?', en: 'Bring me {order}, please?', chunk: 'Me traz…' }],
      right: { pt: 'Isso mesmo! Muito {obrigado}. Toma.', en: "That's right! Thank you so much. Here you go." },
      missing: { pt: 'Ih, acho que você esqueceu {missing}.', en: "Oh, I think you forgot {missing}." },
      extra: { pt: 'Ué, tem {extra} a mais aqui.', en: "Huh, that's {extra} too many." },
      giveUp: { pt: 'Tudo bem, já ajudou muito.', en: "That's fine, you've helped a lot." }
    },
    panfleto: {
      who: 'bia', place: 'praca', kind: 'flyers', when: ['tarde', 'noite'], pay: 10, perFlyer: 2, people: 6, hearts: 1,
      title: 'Hand out flyers with Jú', sub: 'Greet passers-by politely: R$ 10 + R$ 2 for each right greeting',
      greetings: { manha: { pt: 'Bom dia!', en: 'Good morning!', part: 'de manhã', partEn: 'morning' }, tarde: { pt: 'Boa tarde!', en: 'Good afternoon!', part: 'de tarde', partEn: 'afternoon' }, noite: { pt: 'Boa noite!', en: 'Good evening!', part: 'de noite', partEn: 'evening' } },
      offer: [{ pt: '{greet} Quer um panfleto do sarau?', en: '{greetEn} Would you like a flyer for the sarau?', polite: 2 }],
      curt: [{ pt: 'Ei, pega aí.', en: 'Hey, take this.', polite: 0 }, { pt: 'Toma.', en: 'Here.', polite: 0 }],
      took: [{ pt: 'Opa, valeu!', en: 'Oh, thanks!' }, { pt: 'Sarau? Que legal!', en: 'A sarau? How cool!' }, { pt: '{obrigado}!', en: 'Thanks!' }],
      wrongTime: [{ pt: '{said}? Mas é {right}! Tá bom, me dá um.', en: '{said}? But it\'s {right}! OK, give me one.' }],
      refused: [{ pt: 'Não, {obrigado}.', en: 'No, thanks.' }, { pt: 'Agora não.', en: 'Not now.' }],
      done: { pt: 'Arrasou! Toma sua parte.', en: 'You rocked it! Here\'s your share.' }
    }
  }
};
