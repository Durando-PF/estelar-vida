# Native review list

Every Portuguese line in this prototype was drafted by Claude and **needs review by a native speaker
of São Paulo Brazilian Portuguese** before it ships (plan §0, §5.11). Tick a file when it has been reviewed.

| File | What to check | Reviewed |
|---|---|---|
| `content/items.js` | Item names, plurals and genders as a paulistano padaria says them; prices plausible for 2026 | ☐ |
| `content/numbers.js` | Number words, money words, slang (conto, pau), filler words, the confusable pairs | ☐ |
| `content/customers.js` | Customer greetings, requests, payments and reactions; natural, warm, not mocking | ☐ |
| `content/replies.js` | The player's greetings and goodbyes; which ones count as polite or curt | ☐ |
| `content/shift.js` | The boss's intro and end-of-shift verdicts | ☐ |
| `content/school.js` | Card names and what each card teaches | ☐ |
| `content/review.js` | The night review: phrases, accepted answers and known mistakes | ☐ |
| `content/story.js` | The story: the intro letter, chapter lines, food names, buying lines ("Me vê…"), the crossing-fee lines | ☐ |
| `content/help.js` | The ❔ Help grammar notes: correct, short, and the way a teacher would put it | ☐ |
| `content/people.js` | Everyone in the city (incl. Seu Wilson at the Mercadão, Dona Keiko in Liberdade, Duda at the Beco do Batman, and the grammar `note`s on answers): their talks, small talk, what they teach, the side jobs (Ivone's shopping list, Jú's flyer offers and reactions) | ☐ |
| `content/day.js` | Clock words, district and place names, closed-place lines, home lines, Dona Ivone's rent lines and replies, journal glosses | ☐ |
| `js/clock.js` | How times are said: "São oito e meia", "É uma hora", "É meio-dia e meia", "São sete horas da noite" | ☐ |
| `js/numbers.js` | How amounts are said out loud: "seis e cinquenta", "doze reais", "cinquenta centavos", "um real e cinco centavos" | ☐ |

The main character's story lines in `content/story.js` were rewritten: beginner Portuguese that grows with each chapter, simple but **never wrong**.
Please check that they sound like a beginner and contain no mistakes. New since the council scene: the three wake-up lines in chapter 1,
"Uma carta da Alfândega!" in chapter 2, and Lucas's "O Conselho me mandou pra cá" in `content/people.js`.

`content/intro.js` (the opening intro) is English, except for "Boa sorte!".

Things a reviewer may want to decide:
- `numbers.js` uses **catorze** as the main spelling and accepts **quatorze** too. Which should the game say?
- Agreement: "Opa, ficou faltando duas manteigas" (chosen over "faltou duas manteigas").
- Clock: "São oito e quarenta e cinco" vs. "quinze pras nove"; when to add "da tarde / da noite".
- Flyers: "Bom dia! Quer um panfleto do sarau?" and the passers-by's reactions: natural on a São Paulo praça?
- Is "Me vê…" / "Quanto que tá…?" register right for each customer, or should older regulars be more formal?
- Lines that talk *about* the player assume a man ("o novo inquilino", "Você é novo aqui"). The game has an obrigado/obrigada setting; should these lines follow it too?
- Slang: is "da hora", "mano", "Ibira" (for Ibirapuera) and "Cê acostuma" natural for a young paulistana, and not dated?
- The Alfândega scenes (Seu Osvaldo: "Pega uma senha", "comprovante de residência", "carimbo") and the sarau poem lines: natural and funny, not mocking?
- The map picture (`art/city/city.webp`, not text, but worth a look): does it read as São Paulo to a paulistano? Known nitpick: the yellow taxi (SP taxis are white).

**Night review: answers newly accepted as right (please check each one):**
- Asking the price of one thing, pointing at it: "Quanto é?", "Quanto custa?", "Quanto tá?", "Quanto que é?", "Quanto que tá?", "Quanto é isso?", "Quanto custa isso?", "Quanto tá isso?"
- Change: "(Você / Cê) tem troco pra cinquenta?", "(Você / Cê) tem troco pra cinquenta reais?", "Só tenho cinquenta reais, tem troco?" (the same with "cem")
- Takeaway: "Vou levar pra viagem"
- Trying a shirt on: "Posso provar / experimentar esta camisa?", "Posso provar / experimentar esta?". Trying a pastry: "Posso provar este?"
- Time: "É quinze pra uma", "É quinze pro meio-dia", "É quinze pra meia-noite" (with "é" only before uma, meio-dia and meia-noite; "É quinze pras nove" is not decided, so it is neither right nor wrong). "São faltam quinze…" is no longer right.
- "para" and "pra" count as the same word everywhere, so "para as nove" = "pra as nove"

**VID-005, pending: the player's new Padaria replies (VID-017, `content/replies.js`).** Please ask a São Paulo native speaker to check
each reply pair (what the customer says, what the player answers), and that the polite and curt ones are right:
- Customer says "Obrigado/a" → player: "De nada! Bom dia!" / "De nada! Boa tarde!" / "De nada! Boa noite!" (polite)
- Goodbye → player: "Obrigado, até mais!" (polite) or "Tchau." (curt)
- Greeting → player: "Que foi?" (curt, now glossed "What is it?")
- The ❔ goodbye help now models "Até mais!" (see you) as what a shop says, with "Volte sempre!"
