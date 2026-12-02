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

   TYPES: 1 = asks the price of an item they point at, 2 = orders by name, 3 = pays cash, you make change. */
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
    manha: [{ pt: 'Bom dia!', en: 'Good morning!' }, { pt: 'Bom dia, tudo bem?', en: 'Good morning, how are you?' }, { pt: 'Opa, bom dia!', en: 'Hey, good morning!' }],
    tarde: [{ pt: 'Boa tarde!', en: 'Good afternoon!' }, { pt: 'Boa tarde, tudo bom?', en: 'Good afternoon, all good?' }],
    noite: [{ pt: 'Boa noite!', en: 'Good evening!' }, { pt: 'Boa noite, ainda tá aberto?', en: 'Good evening, still open?' }]
  },

  // type 1: points at an item and asks the price
  PRICE: [
    { pt: 'Quanto é {o_item}?', en: 'How much is the {item}?', chunk: 'Quanto é…?' },
    { pt: 'Por favor, quanto custa {o_item}?', en: 'Excuse me, how much does the {item} cost?', chunk: 'Quanto custa…?' },
    { pt: 'Quanto que tá {esse} aqui?', en: 'How much is this one?', chunk: 'Quanto que tá…?' },
    { pt: 'E {esse} aqui, é quanto?', en: 'And this one here, how much is it?' }
  ],

  // type 2: orders by name
  ORDER: [
    { pt: 'Me vê {order}, por favor.', en: 'Can I get {order}, please?', chunk: 'Me vê…' },
    { pt: 'Vou querer {order}.', en: "I'll have {order}.", chunk: 'Vou querer…' },
    { pt: 'Me dá {order}, por favor.', en: 'Give me {order}, please.', chunk: 'Me dá…' },
    { pt: 'Queria {order}, por favor.', en: "I'd like {order}, please.", chunk: 'Queria…' },
    { pt: 'Me vê {order}? É pra viagem.', en: "Can I get {order}? It's to go.", chunk: 'pra viagem' }
  ],

  // type 3: brings items to the till, asks the total, then pays cash
  TOTAL: [
    { pt: 'Quanto deu?', en: 'How much is it?', chunk: 'Quanto deu?' },
    { pt: 'Quanto ficou?', en: 'How much did it come to?', chunk: 'Quanto ficou?' },
    { pt: 'Quanto é tudo?', en: 'How much is everything?' }
  ],
  PAY: [
    { pt: 'Toma, {paid}.', en: 'Here you go, {paid}.' },
    { pt: 'Tá aqui, {paid}.', en: "Here's {paid}." },
    { pt: 'Só tenho {paid}. Tem troco?', en: 'I only have {paid}. Do you have change?', chunk: 'Tem troco?' }
  ],

  // what customers say back. One correction at most, always in character.
  REACT: {
    wrongTime: {
      manha: [{ pt: '{said}? Ainda é de manhã! Bom dia!', en: "{said}? It's still morning! Good morning!" }],
      tarde: [{ pt: '{said}? Agora é boa tarde, né?', en: "{said}? It's good afternoon now, right?" }],
      noite: [{ pt: '{said}? Já é de noite! Boa noite!', en: "{said}? It's already evening! Good evening!" }]
    },
    curt: [{ pt: 'Nossa… {hello} pra você também, né?', en: 'Wow… {hello} to you too, huh?' }, { pt: 'Hmm. Acordou de mau humor, é?', en: 'Hmm. Woke up grumpy, did we?' }],
    priceRight: [{ pt: 'Ah, tá bom. {obrigado}!', en: 'Ah, OK. Thanks!' }, { pt: 'Beleza, valeu.', en: 'Cool, thanks.', casual: true }, { pt: 'Hmm, tá caro… mas tudo bem.', en: "Hmm, that's pricey… but fine." }],
    priceWrong: [{ pt: '{said}? Mas a etiqueta diz {right}, né?', en: '{said}? But the tag says {right}, right?' }, { pt: 'Hã? Aqui tá escrito {right}.', en: 'Huh? It says {right} here.' }],
    orderRight: [{ pt: 'Isso mesmo, {obrigado}!', en: "That's it, thanks!" }, { pt: 'Perfeito!', en: 'Perfect!' }, { pt: 'Show, valeu!', en: 'Great, thanks!', casual: true }],
    orderMissing: [{ pt: 'Opa, acho que você esqueceu {missing}.', en: "Oops, I think you forgot {missing}." }],
    orderExtra: [{ pt: 'Opa, tem {extra} a mais aqui.', en: "Oops, that's {extra} too many." }],
    orderGiveUp: [{ pt: 'Deixa, tá bom assim.', en: "Never mind, that's fine." }],
    totalRight: [{ pt: 'Isso, {right}.', en: 'Right, {right}.' }, { pt: 'Ah, tá.', en: 'Ah, OK.' }],
    totalWrong: [{ pt: '{said}? Na máquina tá {right}.', en: '{said}? The till says {right}.' }],
    changeRight: [{ pt: 'Certinho, valeu!', en: 'Spot on, thanks!' }, { pt: 'Isso aí, {obrigado}!', en: "That's it, thanks!" }],
    changeShort: [{ pt: 'Hmm, acho que tá faltando. O troco é {right}.', en: "Hmm, I think that's short. The change is {right}." }],
    changeOver: [{ pt: 'Opa, você me deu demais! O troco é {right}. Toma de volta.', en: 'Whoa, you gave me too much! The change is {right}. Here, take it back.' }],
    bye: [{ pt: '{obrigado}! Tchau!', en: 'Thanks! Bye!', thanks: true }, { pt: 'Valeu, até amanhã!', en: 'Thanks, see you tomorrow!', thanks: true, casual: true }, { pt: 'Tchau, bom trabalho!', en: 'Bye, have a good shift!' }],
    byeHappy: [{ pt: 'Que atendimento! Toma, uma gorjeta.', en: 'What service! Here, a tip.' }, { pt: 'Nossa, foi rapidinho, hein! Toma, uma gorjeta.', en: "Wow, that was quick! Here, a tip." }],
    byeCurt: [{ pt: 'Tá… tchau.', en: 'OK… bye.' }]
  }
};
