/* School: grammar cards and lessons (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   A card is provisional after its quiz, permanent after `uses` correct uses around town (plan §5.2).
   unlocks: what having the card (provisional is enough) opens up; shown in the lesson and on the card.
   Lessons: pages (explanation in English, examples in Portuguese with English), then a short quiz.
   Quiz kinds: read = see a price in digits, pick the words · hear = hear a price, pick the digits ·
   change = the bill and the note, pick the change in words · phrase = pick the meaning (options + answer). */
(window.VIDA = window.VIDA || { content: {} }).content.school = {
  CARDS: [
    { id: 'numeros', name: 'Numbers & prices', pt: 'Números e preços', uses: 8,
      unlocks: ['Customers who pay cash (you make change)', 'The goodbye "Deu…" (telling an order its total) for a bigger tip'] }
  ],
  TEACHER: { name: 'Professora Helena', g: 'f', skin: '#e0b089', hair: 'long', hairColor: '#6b3a1e', shirt: '#2f7d6d', rate: 0.9, pitch: 1.05 },
  LESSONS: [
    {
      id: 'l-numeros', card: 'numeros', pt: 'Números e preços', en: 'Numbers and prices', pass: 4,
      hello: {
        manha: { pt: 'Bom dia, turma! Hoje: números e preços. Vamos lá?', en: 'Good morning, class! Today: numbers and prices. Shall we?', chunk: 'reais e centavos' },
        tarde: { pt: 'Boa tarde, turma! Hoje: números e preços. Vamos lá?', en: 'Good afternoon, class! Today: numbers and prices. Shall we?', chunk: 'reais e centavos' }
      },
      pages: [
        {
          title: 'Saying a price',
          body: 'At the counter, people drop "reais" and "centavos" when there are both: R$ 6,50 is just "seis e cinquenta". A round price keeps "reais": R$ 12,00 is "doze reais". One real is "um real".',
          examples: [
            { pt: 'Seis e cinquenta.', en: 'R$ 6,50' }, { pt: 'Doze reais.', en: 'R$ 12,00' },
            { pt: 'Um real.', en: 'R$ 1,00' }, { pt: 'Cinquenta centavos.', en: 'R$ 0,50' }
          ]
        },
        {
          title: 'Numbers that sound alike',
          body: 'These pairs trip everyone up. Listen for the ending: -ze is 11–15 (doze, treze, quinze), -enta is a ten (quarenta, cinquenta, sessenta, setenta).',
          examples: [
            { pt: 'seis, sete', en: '6, 7' }, { pt: 'três, treze', en: '3, 13' },
            { pt: 'quinze, cinquenta', en: '15, 50' }, { pt: 'sessenta, setenta', en: '60, 70' }
          ]
        },
        {
          title: 'Making change',
          body: 'Count up from the bill to the note: the bill is 7,50, they hand you 10, so the change ("o troco") is 2,50. Tell the customer the total with "Deu…" and they\'ll like you.',
          examples: [
            { pt: 'Quanto deu?', en: 'How much did it come to?' }, { pt: 'Deu sete e cinquenta.', en: 'That comes to 7,50.' },
            { pt: 'Tem troco pra dez?', en: 'Do you have change for 10?' }, { pt: 'Seu troco: dois e cinquenta.', en: 'Your change: 2,50.' }
          ]
        }
      ],
      quiz: [
        { kind: 'read', q: 'How do you say this price?', cents: 650 },
        { kind: 'hear', q: 'Listen. Which price is it?', cents: 1350 },
        { kind: 'read', q: 'How do you say this price?', cents: 1200 },
        { kind: 'phrase', q: '"Tem troco?" means…', options: ['Do you have change?', 'Is it cheap?', 'Can I pay later?'], answer: 'Do you have change?' },
        { kind: 'hear', q: 'Listen. Which price is it?', cents: 1550 },
        { kind: 'change', q: 'The bill is {total}. They hand you {paid}. What is the change?', total: 750, paid: 1000, cents: 250 }
      ],
      right: [{ pt: 'Isso!', en: "That's it!" }, { pt: 'Muito bem!', en: 'Very good!' }, { pt: 'Perfeito!', en: 'Perfect!' }],
      wrong: [{ pt: 'Quase! É {right}.', en: 'Almost! It is {right}.' }],
      passed: { pt: 'Parabéns! Toma seu cartão. Agora usa lá na padaria, tá?', en: 'Congratulations! Here is your card. Now use it at the padaria, OK?' },
      failed: { pt: 'Foi por pouco! Quer tentar o quiz de novo?', en: 'So close! Want to try the quiz again?' }
    }
  ]
};
