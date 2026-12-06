/* Grammar cards (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   There are no lesson pages: people in the bairro teach you (content/people.js, a { card: id } step).
   A card is provisional when someone teaches it, permanent after `uses` correct uses around town (plan §5.2).
   unlocks: what having the card opens up (provisional is enough). */
(window.VIDA = window.VIDA || { content: {} }).content.school = {
  CARDS: [
    { id: 'numeros', name: 'Numbers & prices', pt: 'Números e preços', uses: 8, from: 'Seu Zé',
      // where to practise it, shown in the learning card list while it is still being learned (VID-015)
      practice: 'Practice prices or totals on a Padaria shift, or practice prices with Seu Zé. Shift credit appears after completing the shift.',
      unlocks: ['Customers who pay cash (you tell them the total)', 'The goodbye "Deu…" (telling an order its total)'] },
    { id: 'horas', name: 'Telling the time', pt: 'As horas', uses: 3, from: 'Seu Antônio',
      practice: "Answer Seu Antônio's time questions.",
      unlocks: ['Seu Antônio asks you the time whenever you meet (friendship)'] }
  ]
};
