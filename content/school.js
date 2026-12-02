/* School: grammar cards and lessons (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   A card is provisional after its quiz, permanent after `uses` correct uses around town (plan §5.2).
   unlocks: what having the card (provisional is enough) opens up; shown in the lesson and on the card. */
(window.VIDA = window.VIDA || { content: {} }).content.school = {
  CARDS: [
    { id: 'numeros', name: 'Numbers & prices', pt: 'Números e preços', uses: 5,
      unlocks: ['Customers who pay cash (you make change)', 'The reply "Deu {total}." for a bigger tip'] }
  ],
  LESSONS: []
};
