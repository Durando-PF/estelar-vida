/* The night review: phrases to say from memory (pure data). NOT CHECKED YET BY A NATIVE SPEAKER: see content/REVIEW.md.
   chunks: the journal phrases that count as having met this one; start: true = met from day 1.
   Each situation: en (what to do, never the Portuguese), best (the usual answer), accept, mistakes [what they wrote, why].
   Accents, capitals, punctuation, "eu", "oi" and "por favor" don't matter, and "para" = "pra". Numbers in digits get a hint to write them in words. item: {x} in the answers becomes that item.
   Not here on purpose (the rent scene shows them every night): Posso pagar amanhã, Aqui está, boa noite, obrigado. */
(window.VIDA = window.VIDA || { content: {} }).content.review = (() => {
  const all = (accept, best, mistakes, ens) => ens.map(en => ({ en, best, accept, mistakes }));
  const price = (en, item) => ({
    en, item, best: 'Quanto é {x}?',
    accept: ['quanto é {x}', 'quanto custa {x}', 'quanto tá {x}', 'quanto que tá {x}', 'quanto que é {x}', 'quanto fica {x}', 'quanto sai {x}', '{x} é quanto', '{x} tá quanto', '{x} custa quanto', 'quanto {x} custa', 'quanto {x} tá',
      'quanto é', 'quanto custa', 'quanto tá', 'quanto que é', 'quanto que tá', 'quanto é isso', 'quanto custa isso', 'quanto tá isso'], // pointing at it
    mistakes: [['quanto são {x}', 'One thing: "quanto é".'], ['quando é {x}', '"Quando" means when. "Quanto" means how much.'], ['como custa {x}', '"Quanto" means how much.']]
  });
  const change = (en, w) => ({
    en, best: 'Tem troco?',
    accept: [...['tem troco', 'você tem troco', 'cê tem troco'].flatMap(t => [t, `${t} pra ${w}`, `${t} pra ${w} reais`]), 'tem como trocar', 'consegue trocar', `só tenho ${w} tem troco`, `só tenho ${w} reais tem troco`],
    mistakes: [['tem mudança', 'Money back is "troco". "Mudança" is a change or a move.'], ['tem câmbio', '"Câmbio" is foreign money. Money back is "troco".']]
  });
  const tryIt = (en, extra) => ({
    en, best: 'Posso provar?',
    accept: ['posso provar', 'posso experimentar', 'dá pra provar', 'dá pra experimentar', ...extra],
    mistakes: [['posso tentar', '"Tentar" is to try to do something.'], ['pode provar', 'You are asking for yourself: "posso".']]
  });
  const greet = (en, right, wrong, why) => ({
    en, best: right[0].toUpperCase() + right.slice(1) + '!',
    accept: [right, right + ' tudo bem', right + ' tudo bom', 'opa ' + right],
    mistakes: [['boa dia', '"Dia" is masculine: "bom dia".'], ['bom tarde', '"Tarde" is feminine: "boa tarde".'], [wrong, why], ['boa noite', 'That is for after dark.']]
  });
  return {
    COPY: {
      title: 'Antes de dormir', sub: 'Before bed: say it in Portuguese, from memory.',
      price: 'Say this price, in words.', time: 'What time is it? Say it in words.',
      digits: 'Write it in words, not numbers.', huh: 'Hmm, não entendi. Try it another way.',
      unknown: 'Hmm, não entendi. Your answer may be fine: the game just doesn\'t know it. Here is a usual way to say it:',
      retype: 'Type it once, or just go on.'
    },
    GAPS: [1, 3, 7, 14, 30], // real days after a right answer
    PHRASES: [
      { id: 'quanto-e', chunks: ['Quanto é…?', 'Quanto custa…?', 'Quanto que tá…?'], situations: [price('You want a chicken croquette, but there is no price on it. Ask.', 'coxinha'), price('You want to know the price of the orange juice. Ask.', 'suco-de-laranja')] },
      { id: 'quanto-deu', chunks: ['Quanto deu?', 'Quanto ficou?'], situations: all(
        ['quanto deu', 'quanto ficou', 'quanto deu tudo', 'quanto é tudo', 'quanto é', 'quanto fica', 'deu quanto', 'ficou quanto', 'quanto ficou tudo', 'quanto deu no total'], 'Quanto deu?',
        [['quando deu', '"Quando" means when. "Quanto" means how much.']], ['You have three things at the till. Ask what you owe.', 'You finished eating. Ask what it all came to.']) },
      { id: 'pra-viagem', chunks: ['pra viagem'], situations: all(
        ['pra viagem', 'é pra viagem', 'para viagem', 'é para viagem', 'pra levar', 'é pra levar', 'vou levar', 'para levar', 'é para levar', 'quero pra viagem', 'quero para viagem', 'quero pra levar', 'vou levar pra viagem'], 'É pra viagem.',
        [['para ir', 'Not word for word: "pra viagem".'], ['pra ir', 'Not word for word: "pra viagem".'], ['pra viajar', '"Viajar" is to travel. Say "pra viagem".']],
        ['They are putting your food on a plate, but you are leaving. Say so.', 'Eat here, or take it away? You want to take it away.']) },
      { id: 'troco', chunks: ['Tem troco?'], situations: [change('You only have a R$ 50 note. Ask if they have change.', 'cinquenta'), change('You pay for a coffee with R$ 100. Ask about change.', 'cem')] },
      { id: 'posso', chunks: ['Posso…?', 'Quer provar?'], situations: [tryIt('Dona Keiko has a new pastry. Ask if you can try it.', ['posso provar um', 'posso provar esse', 'posso provar este', 'posso experimentar um']), tryIt('You see a shirt you like. Ask if you can try it on.', ['posso provar essa camisa', 'posso experimentar essa camisa', 'posso provar essa', 'posso experimentar essa', 'posso provar esta camisa', 'posso experimentar esta camisa', 'posso provar esta', 'posso experimentar esta'])] },
      { id: 'que-horas', chunks: ['Que horas são?'], situations: all(
        ['que horas são', 'que hora são', 'que horas é', 'que hora é', 'que horas tem', 'tem horas', 'você tem horas', 'sabe que horas são', 'você sabe que horas são', 'me diz que horas são'], 'Que horas são?',
        [['que tempo é', '"Tempo" is time in general, or the weather.'], ['quantas horas são', 'Say "que horas são".']],
        ['Your phone is dead. Ask the time.', 'You may be late for class. Ask a stranger the time.']) },
      { id: 'nome', chunks: ['Qual é o seu nome?'], situations: all(
        ['qual é o seu nome', 'qual é seu nome', 'qual o seu nome', 'qual seu nome', 'qual é o teu nome', 'qual teu nome', 'como você se chama', 'como cê chama', 'como você chama', 'como é seu nome', 'como é o seu nome', 'seu nome', 'como se chama', 'qual o nome', 'qual é o nome'], 'Qual é o seu nome?',
        [['o que é seu nome', 'Use "qual" to ask a name.'], ['que é seu nome', 'Use "qual" to ask a name.']],
        ['You meet a new neighbour. Ask their name.', 'You are writing a name on a cup. Ask the customer.']) },
      { id: 'de-onde', chunks: ['De onde você é?'], situations: all(
        ['de onde você é', 'de onde cê é', 'você é de onde', 'cê é de onde', 'da onde você é', 'de que cidade você é', 'você vem de onde'], 'De onde você é?',
        [['onde você é', 'Add "de": from where.'], ['de onde você está', 'Use "é" for where you come from.']],
        ['You hear an accent. Ask where the person is from.', 'A new student sits by you. Ask where they come from.']) },
      { id: 'prazer', chunks: ['Prazer!'], tail: '(sou( [oa])?|me chamo|meu nome e) .+', // a name after it is fine
         situations: all(
        ['prazer', 'muito prazer', 'prazer em conhecer', 'prazer em te conhecer', 'prazer em conhecer você', 'prazer te conhecer', 'é um prazer'], 'Prazer!',
        [['bom conhecer você', 'Not word for word: "prazer".']],
        ['Someone just told you their name. Say nice to meet you.', 'A friend introduces you to someone. Be friendly.']) },
      { id: 'de-nada', chunks: ['De nada', 'Imagina!'], situations: all(
        ['de nada', 'imagina', 'magina', 'por nada', 'não há de quê', 'que isso', 'foi nada', 'não foi nada', 'disponha', 'nada'], 'De nada!',
        [['bem-vindo', '"Bem-vindo" greets someone who arrives.'], ['para nada', 'Say "de nada" or "por nada".']],
        ['A customer thanks you. Answer.', 'You helped a stranger, and they thank you. Answer.']) },
      { id: 'ate-amanha', chunks: ['Até amanhã!'], situations: all(
        ['até amanhã', 'tchau até amanhã', 'até amanhã então', 'valeu até amanhã', 'falou até amanhã', 'a gente se vê amanhã', 'te vejo amanhã'], 'Até amanhã!',
        [['vejo você para amanhã', 'Say "até amanhã".'], ['até de manhã', '"Amanhã" is tomorrow. "De manhã" is in the morning.']],
        ['You leave work. You are back tomorrow. Say goodbye.', 'Class is over. You see the teacher again tomorrow. Say goodbye.']) },
      { id: 'bom-dia', start: true, situations: [
        greet('It is 9 in the morning. Greet the baker.', 'bom dia', 'boa tarde', 'It is morning: "bom dia".'),
        greet('It is 3 in the afternoon. Greet Dona Keiko.', 'boa tarde', 'bom dia', 'It is afternoon: "boa tarde".')] }
    ],
    // ways to start an order; the food alone is fine too, so this tests the food, number and gender, not "me vê"
    ORDER_STARTS: ['pode me ver', 'você pode me ver', 'me vê', 'me dá', 'me traz', 'queria', 'quero', 'vou querer', 'gostaria de', 'você me vê'],
    // polite words around an answer, ignored (as are the names of people in the game, with or without seu / dona)
    POLITE_STARTS: ['com licença', 'licença', 'desculpa', 'desculpe', 'por gentileza', 'moço', 'moça', 'opa', 'olá', 'amigo', 'amiga', 'bom dia', 'boa tarde', 'boa noite', 'então', 'ah', 'e aí', 'tudo bem'],
    POLITE_ENDS: ['obrigado', 'obrigada', 'valeu', 'por gentileza', 'moço', 'moça', 'amigo', 'amiga', 'viu', 'tá', 'senhor', 'senhora', 'tudo bem', 'tudo bom'],
    NAMES: ['Zé', 'Ivone', 'Antônio', 'Jú', 'Lucas', 'Helena', 'Wilson', 'Keiko', 'Duda', 'Osvaldo'],
    // order cues: the plain English name, where the shop's own name has a container that the Portuguese answer doesn't
    CUES: { agua: ['water', 'waters'], leite: ['milk', 'milks'], manteiga: ['butter', 'butters'], 'cafe-em-po': ['ground coffee', 'ground coffees'] },
    ORDER_ENDS: ['pra viagem', 'para viagem', 'é pra viagem']
  };
})();
