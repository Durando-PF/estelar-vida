# Game plan: Estelar Vida — stranded in São Paulo

*Revision 4 (2026-12-02): matches the decisions the prototype (`estelar-vida`) made: people teach instead of classes, a São Paulo city map instead of one bairro, a R$ 5,000 crossing fee, the real cast, energy and Portuguese level, side jobs. Adds a status section.*

*Revision 3: space-rift story, one world for both courses, no backend or AI at launch. Revision 2: rent and bills, phrases before grammar, provisional cards, milestones reordered.*

---

## Status (2026-12-02)

The prototype lives in `estelar-vida` (GitHub `Durando-PF/estelar-vida`), plain HTML/JS, no build, no backend. The content validator passes.

**Playable now:** the padaria shift (customer types 1–3, politeness, a fixed wage), a full day with three slots, the Portuguese clock, energy, Portuguese level, two side jobs, nightly rent with late payment, teaching cards from people, the São Paulo map with 8 places, the ❔ Help button, the 📱 phone, the journal, saving, the rift story with 4 chapters, and painted portraits for 9 of 10 characters.

**Not yet:** spaced-repetition review, bills, the weekly rhythm, the feira livre and haggling, speech input, picture events, guided free-answer conversations, the English course, native-speaker review (0 of 11 content files).

**Next focus:** (1) playtest 3–4 in-game days, including one Brazilian player; no new features until then. (2) Spaced-repetition review. (3) Start the native-speaker review. (4) Dona Keiko's portrait; white taxi on the map.

---

## 0. Basics

| Question | Answer |
|---|---|
| Who plays? | Both Estelar courses. **Portuguese course:** English speakers at A1–A2 learning Portuguese. **English course:** Brazilians learning English. |
| Interface and lesson language | The player's own language for menus, Help and explanations; the course language for everything in the world. |
| Session length | One in-game day = about 15–20 real minutes in the prototype. One time slot = 3–6 minutes. |
| Platform priority | iPhone browser first (Home Screen app), desktop second. |
| Running costs | None. No backend, no paid tier, everything runs on the device (see §6). |
| Content review | A native speaker of each course language reviews every line before it ships. Tracked in `content/REVIEW.md`. |
| Connection to Estelar | Same profile, hangar and cadet-to-commander progress later. For now it's a separate repo; merge when it proves itself. |

---

## 1. The story

**The premise.** During a routine mission, a warp swallows your cadet's ship. An **alien council** fines you a **R$ 5,000** crossing fee, sends you to a random place on Earth ("Dimension B-17") to earn it and learn the language, and turns the translator off. You wake up in São Paulo. The fee is paid at the council's office, the **Interdimensional Customs Office (the Alfândega)**. So you do what everyone here does: get a job, take the bus, pay the rent.

**The joke.** Cosmic punishment is a normal working-class life in São Paulo: the early alarm, the boss, the line at the repartição, rent every week.

**Tone rule: the job is the punishment, not Brazil.** The jokes target the alarm clock, the bureaucracy, the commute and the bills. The city and its people are warm, and they're the reason the player ends up loving it.

### Chapters (in the prototype)
| Chapter | What happens |
|---|---|
| **1 · Dimensão B-17** | Wake up, meet Dona Ivone and Seu Zé, work your first shift, pay rent |
| **2 · O CPF** | The Alfândega: a numbered ticket, a proof of address from Dona Ivone, a stamp. With the CPF, Seu Zé pays R$ 10 more per shift. |
| **3 · O sarau** | Befriend Jú, reach Portuguese level 3, read your poem on stage in Ibirapuera at night |
| **4 · De muito longe** | Lucas has a secret: he came from another dimension too |
| Then | Free play |

### Two courses, one world
| | Portuguese course | English course |
|---|---|---|
| Who falls through the rift | A foreign cadet | A Brazilian cadet |
| The joke | You're a foreigner in São Paulo, and nobody speaks your language | You recognize everything (the padaria, the boleto, the bus) but for some reason **everybody speaks English** |
| Customs Office line | "Welcome to Dimension B-17." | "Dimension B-17. Language setting: English. Not our problem." |
| Opening scene | You wake up in a strange city | You wake up, recognize São Paulo, feel relieved to be home… then Seu Zé says "Good morning! What can I get you?" Title card. |

### The Alfândega
- A cosmic bureaucracy whose paperwork is suspiciously Brazilian: numbered tickets ("Pega uma senha"), proof of address, stamps, a document you need to get the document. Open only during the day ("Repartição, né?").
- The clerk is **Seu Osvaldo**, a recurring NPC for paperwork, fee payments and plot twists.

### The crossing fee
- Always visible as 🧾. You can pay any amount at the Alfândega whenever you like; it's never required.
- No interest, no deadline, no game over.
- Milestones on the fee can unlock story beats later (for example, a "faster form" that turns out to be a trap).
- R$ 5,000 is tuned for the prototype; the full game may raise it to match a longer story.

### The ending
- By the time the fee is paid, you don't really want to leave.
- Final choice: go back to the ship, or stay. Either way, the city stays open as a place you can visit from the Estelar hangar.

---

## 2. Principles

1. **Language is how you play.** You never hit a lesson wall. Grammar unlocks things you can do.
2. **People are the teachers.** There are no lesson pages. People around the city teach you phrases, and using them earns cards.
3. **Routine reinforces.** Daily repetition, like telling time, greetings, ordering and paying rent, builds fluency without drills.
4. **Phrases first, grammar second.** You use a phrase as a fixed chunk ("Me vê um…", "Posso pagar amanhã?") before anything explains why it works. The ❔ Help button gives the grammar when you want it.
5. **Speaking is central, but never required.** Every voice interaction has a typing or clicking fallback.
6. **Gentle feedback.** At most one correction at a time, always in character, never a red X. Nobody ever walks out.
7. **No running costs.** Everything runs on the device. Every line the game can say was written in advance.
8. **Estelar's focus rules apply.** One decision at a time, instant feedback, short sessions, frequent small rewards, the next goal always visible.

---

## 3. The core loop

```
WAKE UP (6:30) → MAP → MANHÃ → TARDE → NOITE → RENT → JOURNAL → SLEEP (save)
```

- **Three time slots:** manhã, tarde, noite. Walking and talking are free; working (a shift, a side job) or a nap uses a slot.
- **The clock is practice.** Always shown in Portuguese ("São seis e meia"); tap to hear it. Places have opening hours, and some people are only around at certain times.
- **Energy (⚡):** a shift uses 40, flyers 30, the errand 20. Food and naps bring some back; sleep fills it.
- **Portuguese level (🗣️):** XP from right answers, new phrases, cards and work. Levels unlock story steps (the sarau needs level 3).
- **The week (planned, not built):** the feira livre on Saturday, rent due on Sunday, events and festivals on Sunday. The prototype compresses rent to every night.

### The central choice: work or people?
- **Working** (a shift, a side job) pays the rent and the fee. That's a short-term gain.
- **Spending time with people** teaches you phrases, earns cards and friendship, raises your level and moves the story. That's a long-term gain, and it leads to better pay (the CPF raise).
- Tuning target: one shift alone doesn't cover the rent; a shift plus a side job does (the validator checks this). Never a game over.

---

## 4. Places

The game uses **one picture map of São Paulo** (not geographic) with a few places in real districts. Each place has a round marker; tap once to see its name, district and who's there, tap again to go in.

| Place | District | Open | What you do there |
|---|---|---|---|
| **Casa** (your rented room) | Bela Vista | always | Wake up, nap, journal, sleep, pay rent to Dona Ivone, her shopping errand |
| **Padaria** (your job) | Bela Vista | manhã, tarde | Shifts at the counter, food, Seu Zé teaches prices |
| **Mercadão** | Centro | manhã, tarde | Seu Wilson's mortadella sandwiches, food, talks |
| **Alfândega** | Centro | manhã, tarde | Paperwork quests, paying the crossing fee |
| **Feirinha da Liberdade** | Liberdade | tarde, noite | Dona Keiko's gyoza stall, food |
| **Beco do Batman** | Vila Madalena | always | Duda paints; talks |
| **Escola** | Av. Paulista | always | Lucas and Professora Helena; talks, not lessons |
| **Ibirapuera** | Ibirapuera | always | Seu Antônio teaches the time; Jú's flyer job; the sarau |

**Later:** the Saturday feira livre (haggling, pastel de feira), bus stop and Bilhete Único, pharmacy, lotérica, a weekend trip to the beach.

---

## 5. Systems

### 5.1 Talks
- Visual-novel style: painted portrait, speech bubble, one decision at a time.
- Every line is spoken by the browser's Brazilian voice, with replay, 🐢 slow mode and EN translation (6 per shift; free elsewhere).
- **❔ Help** on every answer shows the English under each choice and a short grammar tip. Free.
- **Talks unlock** by friendship hearts, chapter, flags, level or time of day.
- **Locked replies:** some replies show greyed out with a hint like *"(Requires: …)"*.
- **Greetings follow the clock** ("Bom dia" / "Boa tarde" / "Boa noite").
- **Planned:** dialogue templates with slots so spaced repetition can put your weak words into tomorrow's lines (start with padaria customers).

### 5.2 Teaching and grammar cards
- No classroom lessons. **People teach you** during talks:
  - **Seu Zé** teaches prices → card 📇 *Números e preços*
  - **Seu Antônio** teaches the time → card 📇 *As horas*, and then asks you the time whenever you meet
- A new card is **provisional**. Using it correctly at the counter or with people makes it **permanent ★**. This rewards real use.
- Cards unlock new customer types, replies and story steps.
- **Planned:** more teachers and cards following the learning path (§7), such as Professora Helena for the formal register and Jú for likes and dislikes.

### 5.3 The padaria shift (main gameplay)
- 5–8 customers per shift; a morning or afternoon shift pays a fixed R$ 55 (R$ 65 after the CPF), however it went. No tips: tipping is rare at a São Paulo padaria.
- **Customer types:**
  1. 🏷️ **Price:** points at an item → say the price (pick the words or type it)
  2. 🧺 **Order:** orders by name → tap items from the shelf into the tray; if something's wrong, they tell you once
  3. 💵 **Cash:** brings items to the till → say the total; the till works out the change and shows it
  4. *(Planned)* Talks fast or uses slang ("Quanto que tá?", "mano", "meu")
  5. *(Planned, after the conditional)* Complaint or special request → polite language
- **Politeness:** the right greeting for the time of day gets a warmer goodbye; "Boa noite" at 8 a.m. gets a friendly correction; "Fala." gets a look.
- **Speed:** a bar under the customer; fast answers cheer the customer up and count in Seu Zé's verdict. Nobody ever walks out.
- **Planned:** restocking as a small sorting game (laticínios, frios, limpeza…).

### 5.4 People
| NPC | Where | Role |
|---|---|---|
| **Seu Zé** | Padaria | Gruff and kind boss; teaches prices |
| **Dona Ivone** | Casa | Landlady; collects rent, gives the shopping errand and the proof of address |
| **Seu Antônio** | Ibirapuera | Older man, slow speech, lots of stories; teaches the time |
| **Jú** | Ibirapuera | Young paulistana poet; the flyer job and the sarau chapter |
| **Lucas** | Escola | Fellow learner; secretly another rift traveler (chapter 4) |
| **Professora Helena** | Escola | Teacher; formal register |
| **Seu Wilson** | Mercadão | Sells mortadella sandwiches; fast market talk |
| **Dona Keiko** | Feirinha da Liberdade | Gyoza stall owner (portrait not done yet) |
| **Duda** | Beco do Batman | Graffiti artist |
| **Seu Osvaldo** | Alfândega | The Customs clerk |

- **Friendship (♥)** rises with talks, side jobs and remembering details; hearts open later talks.
- The 📱 **phone** lists today's goals and every contact (where and when to find them).
- Personalities stay the same in both courses; only the language and slang change.
- Romance: optional and light, or left out. Decide later.

### 5.5 Journal and review
- **Built:** after the rent, **Hoje você aprendeu**: up to 6 of today's phrases, prices and orders (Portuguese, English below, tap to hear), one Continue, no typing or grading (VID-011, owner play test 2026-12-05: the typed quiz was confusing). The typed review with spaced repeats is built but turned off by one flag in `js/day.js`.
- **Built:** each night the journal shows your cards, friends, and every item, phrase and amount you met that day, with English. Tap to hear.
- **Next (the biggest missing piece):** a 2–3 minute nightly review with spaced repetition (FSRS). Phrases you're weak on come back on purpose in tomorrow's customers and talks.

### 5.6 Money

**Built in the prototype**
| | Amount |
|---|---|
| Starting money | R$ 40 |
| Rent (nightly in the prototype) | R$ 110 |
| Padaria shift | R$ 55 (R$ 65 after the CPF), fixed |
| Dona Ivone's shopping errand | R$ 15 (listen to her list, pick it from the shelf) |
| Jú's sarau flyers | R$ 10 + R$ 2 a flyer (greet each passer-by right for the time of day) |
| Food | "Me vê…" at the padaria, Mercadão and Feirinha; restores energy |
| The crossing fee | R$ 5,000, paid any amount at a time |

**Paying late is never game over.** Ask "Posso pagar amanhã?": Dona Ivone takes what you have, and only the rest plus a R$ 5 fee moves to tomorrow, so the debt can't spiral. A curt answer ("Agora não dá.") costs friendship.

**Planned for the real game:**
| Cost | Language it practices |
|---|---|
| Weekly rent instead of nightly | Numbers, planning the week |
| Power and water bills (paper; pay by Pix or at the lotérica) | Reading a bill: due date, amount, company name |
| Boleto (phone, course fees). English course: "the payment slip." | Reading dates and amounts |
| Recarga (phone credit) | Numbers; without credit, people can't text you |
| Bilhete Único (bus card) | Times and schedules; travel between districts |
| Gifts for NPCs, festival tickets, clothes | Shopping language |

**Brands:** all companies, banks and products are made up.

### 5.7 Voice
| Feature | Status |
|---|---|
| NPCs speak (browser Brazilian voice, replay, slow) | Built |
| You speak answers (Whisper in the browser; the phone's speech recognition as a fallback) | Planned |
| "Were you understood?" check (lenient match, **not** a pronunciation score) | Planned |
| Typing or tapping fallback for everything | Built |

### 5.8 Checking what the player says (no AI)
- **Built:** amounts read back from words ("seis e cinquenta") and typed numbers; greetings checked against the time of day.
- **Planned:** answer patterns ("Eu gosto de {food}" accepts any known food), accepted word forms (casa/casas, vermelho/vermelha), hand-written learner-error checks linked to cards ("sou cansado" → "estou cansado"), and "say it another way."

### 5.9 Picture events (planned)
Describe a scene (the feira, a rainy street, the bus terminal) by speaking or typing. The game checks which listed items you mentioned (with accepted forms), flags at most one error, and an NPC replies from pre-written templates with slots. Rewards: friendship, money, new words.

### 5.10 Guided conversations (planned)
Story conversations where you answer freely by typing or speaking, matched against patterns, and the NPC reacts to what you said ("Pastel de queijo? Eu também!").

### 5.11 Using AI while making the game (not in the game)
Claude drafts content during development: lines, customer variants, reply templates, answer patterns, word forms, bills. The prototype's map and portraits are AI-generated images, cleaned up and with no text in them. A native speaker reviews all Portuguese before it ships. Players never talk to an AI.

---

## 6. Technical setup

| Layer | Choice |
|---|---|
| Code | Plain HTML/CSS/JS like Estelar; open `index.html`, no build, no backend |
| Content | All text and numbers in `content/*.js`, one set per course later, sharing the same IDs |
| Content checks | `node tools/validate.js`: ids, translations, slots, genders, amounts read back from words, change is always possible, cards are taught, jobs are offered, a shift alone doesn't cover rent but a shift plus a side job does |
| Saving | localStorage (`estelar_vida_save`), versioned with upgrades; unknown versions are backed up, never deleted |
| Text-to-speech | Browser voices; Piper as a later upgrade |
| Speech-to-text | Planned: Whisper via Transformers.js, phone speech recognition as a fallback |
| Spaced repetition | Planned: FSRS |
| Art | `art/city/city.webp` (no text; place positions in `content/day.js`), `art/people/*.webp` portraits; shape drawings as fallback |
| Backend / AI at runtime | None. A cloud AI would need a small server to keep the API key private; only if ever worth paying for. |

---

## 7. Learning path (first 4 in-game weeks)

Each week starts with **phrases you use as chunks**, taught by people, with grammar in ❔ Help. Portuguese course shown; the English course mirrors it (based on `LEARNING_DESIGN_EN.md` in the Estelar repo).

Teachers for weeks 2–4 are a proposal; only week 1 is built.

| Week | Chunks you use first | Grammar behind them | Who teaches | Unlocks |
|---|---|---|---|---|
| 1 | "Bom dia", "Me vê um…", "Quanto é?", "São … horas", "Posso pagar amanhã?" | Numbers 0–100 and prices, telling time, greetings | Seu Zé, Seu Antônio *(built)* | Customer types 1–3, the CPF quest |
| 2 | "Eu trabalho na padaria", "Eu gosto de…" | Present tense of regular verbs, gender and agreement, articles | Professora Helena, Jú | Name-order customers with more items, the sarau |
| 3 | "Está chovendo", "Estou cansado" | Present continuous, gostar de, ser vs. estar | Seu Wilson, Duda | Picture events, guided conversations |
| 4 | "Ontem eu fui…", "Vou pagar amanhã" | Past tense (pretérito perfeito), ir + infinitive | Lucas, Dona Keiko | "What did you do yesterday?" talks, feira haggling |

Later: imperfect, conditional (complaint customers), subjunctive, slang, formal vs. informal.

---

## 8. Art and audio

- **Style:** a painted São Paulo map, painted character portraits with cut-out backgrounds, simple item icons. Evening tints the map to dusk; buses and motoboys drive along the avenue (off with reduced motion).
- **No text baked into art.** Signs, name tags, prices, bills and menus are drawn by the game, so the art works for both courses.
- **Shared assets:** art, music and sound effects are the same for both courses. Only text and voice differ.
- **To do:** Dona Keiko's portrait; São Paulo taxis are white, not yellow; check that the map reads as São Paulo to a paulistano.
- **Audio:** simple sound effects now; music for each place later.

---

## 9. Milestones

| Phase | Goal | Status |
|---|---|---|
| **0: Prototype** | Is it fun? | **Built** (and more): shift, day, map, people teaching, side jobs, rent, story chapters. **Playtest still needed.** |
| **1: Week one** | Does the loop hold up for a week? | **About half.** Done: rent and late payment, CPF quest, crossing fee, 10 NPCs, energy and level. To do: spaced-repetition review, weekly rhythm, bills, the feira livre. |
| **2: Voice and checking** | Does speaking feel good? | **Partly.** NPC voices done. To do: speech input, "understood?" check, answer patterns, learner-error checks, first picture event. |
| **3: English course** | Does the same world work in English? | Not started |
| **4: Month one** | Is there enough to keep playing? | Not started: 4-week path, all teachers and cards, guided conversations, promotions |
| **5: Release** | Can people play it? | Not started: native review complete, music, offline mode, accessibility, link from the Estelar hangar |
| **Later, optional** | Does AI add something templates can't? | Only with a small server and a reason to pay for it |

The test at each phase: does it still feel like a game and not homework?

---

## 10. Risks

| Risk | How to handle it |
|---|---|
| Building ahead of the playtest | Prototype grew fast in one day; stop adding features until 3–4 in-game days are played by two people |
| Writing all the content, twice | Draft with Claude, native review, shared IDs across courses, templates with slots, validator |
| Native review piling up | Start reviewing now, file by file, while the text is still small |
| Correct but unexpected answers get rejected | Generous patterns, accepted word forms, "say it another way," log rejected answers in playtests |
| The joke reads as mocking Brazil | Jokes target the job, bureaucracy and commute; people are warm; Brazilian playtesters check the tone |
| AI-generated art looks inconsistent | Treat it as placeholder quality until the game proves fun; one art pass before release |
| Speech recognition too forgiving or fails on accents | Present it as "understood," never as a pronunciation grade; always allow typing |
| Players grind for cards | Cards stay provisional until used correctly in the world |
| Rent or fee feels stressful | Late payment is a conversation; no interest, no deadline, no game over |
| Text baked into art blocks the second course | No-baked-text rule; the validator and reviews check every asset |
| The routine gets boring | Chapters, Alfândega twists, side jobs, customer variety, weekly events |
