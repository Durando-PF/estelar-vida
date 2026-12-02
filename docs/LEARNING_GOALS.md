# Learning goals and gaps (first pass, 2026-12-02)

The owner asked for "learning exceptions". I read this as **learning expectations**: what a player should be able to do after each part.
Important exceptions to rules are listed too, in [LANGUAGE_REVIEW.md](LANGUAGE_REVIEW.md) section 6.

Line numbers are for commit `f9db2c9`. This was found by reading the code and content; no player was tested.

**Status:** F1, F2, F3, F4, F7 and F14 are applied (2026-12-02), and Lucas's line no longer reads his price aloud. The tables below describe the game before that. F5, F6, F8–F13, F15 and F16 are not done.

## In short
The game **shows** a lot of good Portuguese. It **tests** very little of it. In most questions the answer is on screen,
any answer works, or the friendly choice is obvious. Nothing comes back for review after the day ends.
**No goal below is fully covered today.**

---

## 1. Goals and coverage

- **Taught**: someone explains it. **Practiced**: the player uses it. **Tested**: can't be passed from English, digits or copying.
- **Comes back**: the game brings it back on a later day.
- ✅ yes · ◐ partly · ❌ no

### Cards
| # | The player can… | Taught | Practiced | Tested | Comes back |
|---|---|---|---|---|---|
| N1 | say any price up to R$ 50 when looking at it | ✅ Zé `people.js:40` | ✅ shift price, total | ◐ from digits; but digits can be typed and Help shows them | ✅ shifts |
| N2 | understand a price up to R$ 50 when only heard | ❌ | ❌ | ❌ | ❌ |
| N3 | count change and say it ("dois e cinquenta") | ✅ `people.js:42` | ◐ one spoken answer; later only tapping coins | ❌ Zé says the answer first | ◐ tapping only |
| N4 | tell apart sete/seis, três/treze, quinze/cinquenta, oito/oitenta | ❌ | ◐ as wrong choices | ◐ reading only | ◐ by luck |
| N5 | tell a customer the total: "Deu…" | ✅ `people.js:44` | ◐ pick the highlighted reply | ❌ game fills in the amount | ✅ shifts |
| H1 | read a whole or half hour aloud, with é / são | ✅ `people.js:85` | ✅ 2 questions | ◐ no Help answer, 1 in 3 guess | ❌ |
| H2 | answer "Que horas são?" | ✅ `people.js:90` | ◐ | ❌ the words are in the header | ◐ only 8:00 and 13:30 |
| H3 | understand a time when only heard | ❌ | ❌ | ❌ | ❌ |
| H4 | say other minutes (nove e quinze, quinze pras nove) | ❌ | ❌ | ❌ | ❌ |

### Padaria shift
| # | The player can… | Taught | Practiced | Tested | Comes back |
|---|---|---|---|---|---|
| P1 | greet someone for the time of day | ◐ Help note | ✅ | ❌ customer says it first | ✅ |
| P2 | understand a spoken order of 1–3 items, with quantities | ❌ | ✅ | ❌ order and shelf labels can be matched by sight | ✅ shifts, random items |
| P3 | understand 4 ways to ask a price and 3 to ask a total | ❌ | ◐ | ❌ same button whatever they ask | ✅ |
| P4 | order for yourself: "Me vê um… por favor" | ❌ | ❌ player taps "Buy a cheese bread" | ❌ | ◐ heard only |
| P5 | understand a customer pointing out an error | ❌ | ✅ fix the tray | ◐ tray also shows the items | by chance |
| P6 | choose warm, not rude, replies | ✅ Help | ✅ | ◐ only very rude wrong choices | ✅ |

### Story
| # | Chapter: the player can… | Taught | Practiced | Tested | Comes back |
|---|---|---|---|---|---|
| S1 | **1** say who they are meeting and introduce themselves ("Prazer!") | ◐ Help | ◐ once | ❌ only other choice is "Tá." | ❌ |
| S2 | **1** ask to pay later: "Posso pagar amanhã?" | ◐ Help | ◐ if short of money | ❌ button is recognizable | ◐ |
| S3 | **2** take a ticket and know their number when called | ◐ Help | ✅ once | ❌ prompt prints 47 and 74 | ❌ |
| S4 | **2** ask for a proof of address | ❌ | ❌ Ivone answers a request never made, `people.js:58` | ❌ | ❌ |
| S5 | **2** give their name: "Meu nome é…" | ◐ Help | ◐ optional | ❌ | ❌ |
| S6 | **3** accept or turn down an invitation | ◐ Help | ◐ once | ❌ any reply works | ❌ |
| S7 | **3** say what happened with *caí, acordei* | ◐ Help | ◐ pick a line | ❌ any line works | ❌ |
| S8 | **4** follow a secret and react ("Sério?!") | ❌ | ◐ once | ❌ any reply works | ❌ |

### People
Except where shown, people's talks happen once and their phrases have no later test.

| # | Person: the player can… | Taught | Practiced | Tested | Comes back |
|---|---|---|---|---|---|
| ZE | **Zé** say how they like a place: "Tô adorando", "É legal, mas…" | ◐ Help | ◐ | ❌ | ❌ |
| IV | **Ivone** thank her properly and pay rent | ◐ Help | ✅ | ❌ | ✅ rent nightly |
| AN | **Antônio** ask to be taught ("Me ensina?") and tell the time | ✅ time | ✅ | see H1, H2 | ◐ |
| JU | **Jú** ask "O que é…?"; answer "De onde você é?" | ◐ Help | ◐ "Sou de…" is never an answer | ❌ | ❌ |
| LU | **Lucas** say "eu também"; say R$ 15,50 | ◐ Help | ✅ | ◐ voice reads the price in full first | ❌ |
| HE | **Helena** agree politely ("Pode deixar") | ◐ Help | ◐ | ❌ | ❌ |
| WI | **Wilson** ask a price, react ("Que delícia!"), say a dislike | ◐ Help | ◐ | ❌ R$ 32 may be said just before | ❌ |
| KE | **Keiko** accept or refuse food; total two portions | ◐ Help | ✅ | ◐ 15 + 15 from the prompt | ❌ |
| DU | **Duda** recognize *da hora, mano, curtir* | ✅ | ◐ | ❌ | ❌ |
| OS | **Osvaldo** follow counter instructions | ❌ | ◐ | ❌ | ◐ fee talk |

### Side jobs
| # | Job: the player can… | Taught | Practiced | Tested | Comes back |
|---|---|---|---|---|---|
| J1 | **Errand** understand a shopping list by ear | ❌ | ✅ | ❌ list stays on screen | ✅ |
| J2 | **Flyers** greet by time and offer something: "Quer um…?" | ◐ Help | ✅ 6 times | ◐ clock visible, same 3 patterns; wrong time still earns the R$ 2 | ✅ |

## 2. Where learning leaks

| # | Gap | Evidence | Why it matters |
|---|---|---|---|
| G1 | **Help shows the answer and stays open** | `ui.js:105` prints R$ 2,15 under each choice; `ui.js:73` never closes Help between questions | Player matches digits, reads no words. Same credit as without Help |
| G2 | **"Type it" accepts digits** | `js/numbers.js:57` reads "8,50" | The one recall task can be skipped by copying the tag |
| G3 | **Answers are said just before** | Zé, `people.js:42` then `:43`; Wilson `:177` then `:181` | Tests memory of five seconds ago |
| G4 | **The clock question is printed in the header** | `day.js:17`, `talk.js:52-60`; Antônio only sees 8:00 and 13:30 | Card ★ after 3 matches, only two times ever |
| G5 | **No listening-only task** | `ui.js:41-47` always shows the text | Player may read Portuguese and not understand it |
| G6 | **Orders are word matching** | `shift.js:68-69` shows names on the shelf; Portuguese order above | Passed with no meaning at all |
| G7 | **★ can be clicked** | `shift.js:217` counts picking "Deu…"; `:190` counts coins; cards are given after wrong answers (`people.js:45`) | Permanent does not mean known |
| G8 | **Nothing returns** | journal is a list; no review | Forgetting is certain. Already the plan's biggest missing piece |
| G9 | **A cold reply can close content forever** | Lucas "Legal.", Duda "Hmm.", Keiko "Não", a wrong change answer to Zé: no other hearts there, so the next talk never unlocks | The weakest player gets the least practice |
| G10 | **Level counts exposure** | `story.js:25`, `day.js:47`: XP for each phrase shown, each day, and for work | Level 3 for the sarau is mostly time played |
| G11 | **Greeting echo** | customer greets first, `shift.js:137` | "Bom dia!" → pick "Bom dia!" |
| G12 | **Player rarely produces** | food, proof of address, job offers, story lines | Goals say "can say"; player taps English |
| G13 | **Taught rules not reused** | é/são with minutes, *Sou de…*, past tense | One sighting is not learning |

### The change question, step by step
1. Zé says "Dois e cinquenta" in the line before. 2. The bubble stays on screen. 3. Help may already be open from an earlier question.
4. It prints R$ 2,50 and R$ 2,15. 5. So the player can match the words, match the digits, or do the sum; none shows they can say it.

## 3. Small fixes
No backend and no AI. Size: **S** = text or a few lines, **M** = about a day or less of code. All are estimates.

| Fix | Closes | Size |
|---|---|---|
| F1 Zé teaches with one sum (4,00 from 5,00) and asks another (7,50 from 10). Same for Wilson: don't say the price, or ask a different one | G3 | S |
| F2 In price questions Help shows the rule only, not digits under each answer; Help closes on each new question | G1 | S |
| F3 Typing accepts words only (hint: "Write it in words"). Prices only; the rest stays easy | G2 | S |
| F4 When Antônio asks, show only the digits in the header; give him more times, such as 9:15 and 11:30 | G4 | S–M |
| F5 **Listen question:** the customer says a price with the text hidden; pick the digits. `amountPanel` already has an unused `digits` mode. 🔊 and 🐢 stay free; "show text" always available, without card credit | G5, N2, N4 | M |
| F6 Orders from the second shift on: hide either the shelf names or the bubble text until tapped | G6, J1 | M |
| F7 Count card uses only for a right answer made without Help; not for choosing "Deu…" or counting coins | G7 | S–M |
| F8 "Deu…": choose the right total from three, before goodbye | N5 | M |
| F9 Every talk step offers another chance: a cold reply means a shorter chat tomorrow, not a lock | G9 | S–M |
| F10 Antônio and Zé have repeat talks with random times and prices, with no printed answer | G8, G13 | M |
| F11 Night journal: 5 quick questions from the player's own phrases, 2 from earlier days. Wrong ones return tomorrow. A simple first step before FSRS | G8 | M |
| F12 Food and the proof of address: choose the Portuguese from 3 lines ("Me vê um…", "Preciso de um comprovante de residência") | G12, P4, S4 | S–M |
| F13 Ticket scene: only "47" is printed; the called number is heard | S3 | S after F5 |
| F14 Flyers: the wrong time earns the R$ 10 but not the R$ 2 | J2 | S |
| F15 Add a reply "Sou de…" to Jú | JU | S |
| F16 XP for right answers made without Help; less for exposure | G10 | S |

**Keep it playful:** 🐢, EN and Help stay free. Using them should never cost money or friendship; it just doesn't count toward ★.

**Recommended first batch:** F1, F2, F3, F4, F7, F14 (small leaks), then F5 and F11 (listening and review: the biggest gains).

## 4. How to tell if it works
After three in-game days, with Help off, ask the player to:
1. hear five prices and write the digits (goal: 4 of 5);
2. say five prices from digits (4 of 5);
3. say three times they have not seen in the game (2 of 3);
4. hear a two-item order and say it in English (4 of 5 orders);
5. order something, unprompted, in Portuguese.

Try it again a day later. That second result is the one that shows learning.
