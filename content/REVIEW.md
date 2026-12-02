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
| `content/people.js` | Everyone in the bairro: their talks, small talk, what they teach, the side jobs (Ivone's shopping list, Bia's flyer offers and reactions) | ☐ |
| `content/day.js` | Clock words, place names, home lines, Dona Ivone's rent lines and replies, journal glosses | ☐ |
| `js/clock.js` | How times are said: "São oito e meia", "É uma hora", "É meio-dia e meia", "São sete horas da noite" | ☐ |
| `js/numbers.js` | How amounts are said out loud: "seis e cinquenta", "doze reais", "cinquenta centavos", "um real e cinco centavos" | ☐ |

Things a reviewer may want to decide:
- `numbers.js` uses **catorze** as the main spelling and accepts **quatorze** too. Which should the game say?
- Agreement: "Opa, ficou faltando duas manteigas" (chosen over "faltou duas manteigas").
- Clock: "São oito e quarenta e cinco" vs. "quinze pras nove"; when to add "da tarde / da noite".
- Flyers: "Bom dia! Quer um panfleto do sarau?" and the passers-by's reactions: natural on a São Paulo praça?
- Is "Me vê…" / "Quanto que tá…?" register right for each customer, or should older regulars be more formal?
- Lines that talk *about* the player assume a man ("o novo inquilino", "Você é novo aqui"). The game has an obrigado/obrigada setting; should these lines follow it too?
