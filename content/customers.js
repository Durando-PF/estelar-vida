/* Padaria customers: who comes in and what they say (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.

   Lines are templates with {slots}; every line has pt (spoken, shown) and en (tap-to-translate).
   Slots the game fills in (agreement is done for you):
     {o_item}  the item with its article: "o pão de queijo", "a coxinha"
     {esse}    esse / essa, agreeing with the item
     {item}    the item's name alone
     {order}   the whole order: "um pingado e duas coxinhas"
     {total}   the bill in words ("doze e cinquenta")
     {paid}    the note the customer hands over, in words ("vinte reais")
     {said}    what the player answered, in words
     {right}   the right answer, in words
     {missing} {extra}  one item with its number: "um pão de queijo"
     {obrigado}  obrigado / obrigada, agreeing with whoever speaks
     {hello}   bom dia / boa tarde / boa noite, by the time of day
   casual: true = slang that older customers don't use; thanks: true = it says thank you (so "De nada" can answer it).
   chunk: a phrase worth learning as a block; it goes in the evening journal.

   TYPES: 1 = asks the price of an item they point at, 2 = orders by name, 3 = asks the total and pays cash (the till gives the change). */
(window.VIDA = window.VIDA || { content: {} }).content.customers = {
  PEOPLE: [
    // look: skin, hair (short|long|bun|curly|cap|bald), hairColor, shirt; rate/pitch: speech; g: m|f (agreement)
    { id: 'antonio', name: 'Seu Antônio', g: 'm', skin: '#c58c5c', hair: 'bald', hairColor: '#ddd', shirt: '#4a6fa5', rate: 0.85, pitch: 0.8, regular: true, older: true },
    { id: 'cida', name: 'Dona Cida', g: 'f', skin: '#8d5a3b', hair: 'bun', hairColor: '#bbb', shirt: '#b5527a', rate: 0.9, pitch: 1.1, regular: true, older: true },
    { id: 'bruno', name: 'Bruno', g: 'm', skin: '#e0b089', hair: 'cap', hairColor: '#2b1d14', shirt: '#e2683c', rate: 1.1, pitch: 1.0 },
    { id: 'julia', name: 'Júlia', g: 'f', skin: '#f1c9a5', hair: 'long', hairColor: '#4a2c1a', shirt: '#3fa37a', rate: 1.0, pitch: 1.2 },
    { id: 'neide', name: 'Neide', g: 'f', skin: '#6b4226', hair: 'curly', hairColor: '#1b1b1b', shirt: '#e3b23c', rate: 1.0, pitch: 1.0 },
    { id: 'rafael', name: 'Rafael', g: 'm', skin: '#a8714a', hair: 'short', hairColor: '#1b1b1b', shirt: '#6a4c93', rate: 1.05, pitch: 0.95 },
    { id: 'lurdes', name: 'Dona Lurdes', g: 'f', skin: '#d9a07a', hair: 'short', hairColor: '#e8e8e8', shirt: '#7a9e3d', rate: 0.85, pitch: 1.15, older: true },
    { id: 'marcao', name: 'Marcão', g: 'm', skin: '#5a3825', hair: 'short', hairColor: '#111', shirt: '#c0392b', rate: 1.0, pitch: 0.75 },
    { id: 'camila', name: 'Camila', g: 'f', skin: '#e8b48f', hair: 'curly', hairColor: '#7a3b1e', shirt: '#2d8fb8', rate: 1.05, pitch: 1.25 },
    { id: 'thiago', name: 'Thiago', g: 'm', skin: '#f0c8a0', hair: 'curly', hairColor: '#3b2a1a', shirt: '#555c66', rate: 1.1, pitch: 1.05 }
  ],

  // what a customer says when they walk in, by time of day
  HELLO: {
    manha: [{ pt: 'Bom dia!', en: 'Good morning!' }, { pt: 'Bom dia, tudo bem?', en: 'Good morning, how are you?' }, { pt: 'Opa, bom dia!', en: 'Hey, good morning!' }, { pt: 'Bom dia! Hoje tá fresquinho, né?', en: "Good morning! It's cool out today, isn't it?" }],
    tarde: [{ pt: 'Boa tarde!', en: 'Good afternoon!' }, { pt: 'Boa tarde, tudo bom?', en: 'Good afternoon, all good?' }, { pt: 'Boa tarde! Passei aqui rapidinho.', en: 'Good afternoon! I just popped in.' }, { pt: 'Olá, boa tarde! Como vai?', en: 'Hello, good afternoon! How are you?' }],
    noite: [{ pt: 'Boa noite!', en: 'Good evening!' }, { pt: 'Boa noite, ainda tá aberto?', en: 'Good evening, still open?' }, { pt: 'Boa noite! Tudo bem por aí?', en: "Good evening! How's it going?" }, { pt: 'Olá! Boa noite.', en: 'Hello! Good evening.' }]
  },

  // type 1: points at an item and asks the price
  PRICE: [
    { pt: 'Quanto é {o_item}?', en: 'How much is the {item}?', chunk: 'Quanto é…?' },
    { pt: 'Por favor, quanto custa {o_item}?', en: 'Excuse me, how much does the {item} cost?', chunk: 'Quanto custa…?' },
    { pt: 'Quanto que tá {esse} aqui?', en: 'How much is this one?', chunk: 'Quanto que tá…?' },
    { pt: 'E {esse} aqui, é quanto?', en: 'And this one here, how much is it?' },
    { pt: 'Só pra saber, quanto custa {o_item}?', en: 'Just checking, how much does the {item} cost?' }
  ],

  // type 2: orders by name
  ORDER: [
    { pt: 'Me vê {order}, por favor.', en: 'Can I get {order}, please?', chunk: 'Me vê…' },
    { pt: 'Vou querer {order}.', en: "I'll have {order}.", chunk: 'Vou querer…' },
    { pt: 'Me dá {order}, por favor.', en: 'Give me {order}, please.', chunk: 'Me dá…' },
    { pt: 'Queria {order}, por favor.', en: "I'd like {order}, please.", chunk: 'Queria…' },
    { pt: 'Me vê {order} pra viagem, por favor.', en: 'Can I get {order} to go, please?', chunk: 'pra viagem' },
    { pt: 'Me vê {order}, por favor?', en: 'Can I get {order}, please?' }
  ],

  // type 3: brings items to the till, asks the total, then pays cash
  TOTAL: [
    { pt: 'Quanto deu?', en: 'How much is it?', chunk: 'Quanto deu?' },
    { pt: 'Quanto ficou?', en: 'How much did it come to?', chunk: 'Quanto ficou?' },
    { pt: 'Quanto é tudo?', en: 'How much is everything?' },
    { pt: 'Quanto deu no total?', en: 'How much did it come to altogether?' }
  ],
  PAY: [
    { pt: 'Tá aqui, {paid}.', en: 'Here you go, {paid}.' },
    { pt: 'Só tenho {paid}. Tem troco?', en: 'I only have {paid}. Do you have change?', chunk: 'Tem troco?', change: true }, // change: only when they need change back
    { pt: 'Vou pagar em dinheiro. Tá aqui: {paid}.', en: "I'll pay in cash. Here you go: {paid}." },
    { pt: 'Em dinheiro: {paid}.', en: 'In cash: {paid}.' }
  ],

  // what customers say back. One correction at most, always in character.
  REACT: {
    wrongTime: {
      manha: [{ pt: '{said}? Ainda é de manhã! Bom dia!', en: "{said}? It's still morning! Good morning!" }, { pt: '{said}? Ainda é cedo. Bom dia!', en: "{said}? It's still early. Good morning!" }, { pt: '{said}? Por aqui ainda é de manhã. Bom dia!', en: "{said}? It's still morning here. Good morning!" }],
      tarde: [{ pt: '{said}? Já é de tarde. Boa tarde!', en: "{said}? It's already afternoon. Good afternoon!" }, { pt: '{said}? Já passou do meio-dia. Boa tarde!', en: "{said}? It's past noon. Good afternoon!" }, { pt: '{said}? A essa hora, é boa tarde!', en: "{said}? At this hour, it's good afternoon!" }],
      noite: [{ pt: '{said}? Já é de noite! Boa noite!', en: "{said}? It's already evening! Good evening!" }, { pt: '{said}? A essa hora, é boa noite!', en: "{said}? At this hour, it's good evening!" }, { pt: '{said}? Já escureceu. Boa noite!', en: "{said}? It's already dark. Good evening!" }]
    },
    curt: [{ pt: 'Opa, {hello}! Tudo bem?', en: 'Hey, {hello}! How are you?' }, { pt: 'Que tal dizer {hello}?', en: 'How about saying {hello}?' }, { pt: 'Ah, {hello}! Como vai?', en: 'Ah, {hello}! How are you?' }],
    priceRight: [{ pt: 'Ah, tá bom. {obrigado}!', en: 'Ah, OK. Thanks!' }, { pt: 'Beleza, valeu.', en: 'Cool, thanks.', casual: true }, { pt: 'Hmm, tá caro… mas tudo bem.', en: "Hmm, that's pricey… but fine." }],
    priceWrong: [{ pt: '{said}? Mas a etiqueta diz {right}, né?', en: '{said}? But the tag says {right}, right?' }, { pt: 'Hã? Aqui tá escrito {right}.', en: 'Huh? It says {right} here.' }],
    orderRight: [{ pt: 'Isso mesmo, {obrigado}!', en: "That's it, thanks!" }, { pt: 'Perfeito!', en: 'Perfect!' }, { pt: 'Show, valeu!', en: 'Great, thanks!', casual: true }],
    orderMissing: [{ pt: 'Opa, acho que você esqueceu {missing}.', en: "Oops, I think you forgot {missing}." }],
    orderExtra: [{ pt: 'Opa, tem {extra} a mais aqui.', en: "Oops, that's {extra} too many." }],
    orderGiveUp: [{ pt: 'Deixa, tá bom assim.', en: "Never mind, that's fine." }],
    totalRight: [{ pt: 'Isso, {right}.', en: 'Right, {right}.' }, { pt: 'Ah, tá.', en: 'Ah, OK.' }],
    totalWrong: [{ pt: '{said}? Na máquina tá {right}.', en: '{said}? The till says {right}.' }],
    bye: [{ pt: '{obrigado}! Tchau!', en: 'Thanks! Bye!', thanks: true }, { pt: 'Valeu, até amanhã!', en: 'Thanks, see you tomorrow!', thanks: true, casual: true }, { pt: 'Tchau, bom trabalho!', en: 'Bye, have a good shift!' }, { pt: '{obrigado} pela ajuda. Até logo!', en: 'Thanks for your help. See you!', thanks: true }, { pt: 'Valeu pela ajuda! Tchau!', en: 'Thanks for the help! Bye!', thanks: true, casual: true }],
    // a great customer (right, fast and polite): a warmer goodbye, nothing more
    byeHappy: [{ pt: 'Que atendimento! {obrigado}!', en: 'What service! Thanks!', thanks: true }, { pt: 'Nossa, foi rapidinho, hein! Valeu!', en: 'Wow, that was quick! Thanks!', thanks: true, casual: true }, { pt: 'Foi rápido, hein? {obrigado}! Até mais!', en: 'That was quick! Thanks! See you!', thanks: true }, { pt: 'Que bom! Valeu pelo atendimento. Tchau!', en: 'Great! Thanks for helping me. Bye!', thanks: true, casual: true }],
    byeCurt: [{ pt: 'Tá… tchau.', en: 'OK… bye.' }, { pt: 'Ah, tá. Até mais.', en: 'Ah, okay. See you.' }, { pt: 'Certo. Tchau.', en: 'All right. Bye.' }]
  }
};
