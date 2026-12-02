# Estelar Vida: gameplay prototype

A test of one question: **is working the padaria counter fun?** Gameplay only: no story, no rift intro,
no Customs Office, placeholder art. Portuguese course only. The full design is in `../life-sim-game-plan.md`.

## Run it

Double-click `index.html` (Chrome or Edge). No install, no build, no server, no internet needed after the page opens.
On a phone, serve the folder (for example `python -m http.server`) and open it in Safari or Chrome.

Voices use the browser's own Portuguese (Brazil) text-to-speech. If you hear nothing, check ⚙ Settings:
it says which voice it found. On Windows, add one under Settings → Time & language → Speech.

## What to test

### Step 2: one day (the main test)

Tap **Start day 1** (or **Continue**). One day takes about 10–15 minutes:

1. **Casa, 6:30.** The alarm rings; the clock in the header is always in Portuguese ("São seis e meia"). Tap it to hear it.
2. **Morning and afternoon.** Each slot, choose one: 🥖 **Padaria** (a shift: R$ 45 + tips) or 📚 **Escola** (a 3-minute
   class on numbers and prices with a 6-question quiz). The planner shows how much you still need for tonight's rent.
3. **Passing the class** gives a provisional grammar card 📇. With it, the padaria sends cash customers (you make change),
   and the goodbye "Deu…" (telling an ordering customer their total, bigger tip) is no longer greyed out as
   "(Requires: Números e preços)". 8 correct uses at the counter make the card permanent ★.
4. **Evening, 19:00.** Dona Ivone knocks for the rent: R$ 95. You start with R$ 40. Pay, or ask "Posso pagar amanhã?"
   (a small fee goes onto tomorrow's rent; never a game over).
5. **Journal.** Every item, phrase and amount you met today, with English. Tap to hear. **Dormir** saves and starts day 2.

The question to feel: **class or shift?** Two shifts pay the rent easily. Class + one shift pays it only if the shift goes well.

### Step 1: one shift on its own

"Just play one shift (test)" on the title screen plays a single shift with everything unlocked:

- 🏷️ **Price:** a customer points at an item. Say the price: pick the right words, or tap "Type it instead".
- 🧺 **Order:** a customer orders by name. Tap the items on the shelf into the tray, then hand it over.
  If something's wrong, the customer tells you once and you can fix it.
- 💵 **Cash:** a customer brings items to the till. Say the total, then count out the change from the drawer.
- 🙂 **Politeness:** greet them and say goodbye. The right time of day ("Bom dia" in the morning) earns tips;
  "Boa noite" at 8 a.m. gets a friendly correction; "Fala." gets a look.
- Speed: the bar under the customer. Fast answers earn a tip. Nobody ever walks out.
- 🔊 hear the line again, 🐢 slowly, **EN** translates (6 per shift; free at home and in class).
- Desktop: keys 1–4 pick a choice, Enter hands over or gives change, Space skips a pause.
- ⚙ Settings: sound, voices, obrigado / obrigada, and the time of day for the test shift.

Questions for the playtest: Did you want to play day 2? Did "class or shift?" feel like a real choice?
Which customer type was most fun, which a chore? Was anything confusing, too slow or too fast?

Tuning lives in the content files: rent and starting money in `content/day.js`, wage, tips and speed in `content/shift.js`.

The save is in the browser's localStorage (`estelar_vida_save`). "New game" keeps the old save as a backup key.

## Files

| Path | What it is |
|---|---|
| `index.html` | the page; loads the content files, then the code |
| `content/*.js` | **all** game text and numbers (items, prices, customer lines, replies, shift rules, cards, the lesson, the day, rent, clock words). Edit these, not the code |
| `content/REVIEW.md` | which content files still need a native speaker's review |
| `js/numbers.js` | amounts ↔ Portuguese words ("seis e cinquenta"), reading typed answers; shared with the validator |
| `js/core.js` | helpers, templates, agreement (o/a, um/uma, dois/duas), sound effects, text-to-speech |
| `js/art.js` | placeholder portraits and the bairro backdrop, drawn as shapes (no text in images) |
| `js/clock.js` | the time in Portuguese ("São oito e meia"); shared with the validator |
| `js/ui.js` | the talk screen shared by every place: portrait, speech bubble, one-decision panel, amount picker |
| `js/shift.js` | the padaria shift |
| `js/lesson.js` | a class: pages, quiz, the provisional card |
| `js/day.js` | the day: wake, two slots, rent, journal, sleep |
| `js/save.js` | the versioned save (unknown versions are backed up, never deleted) |
| `js/main.js` | title screen and settings |
| `css/vida.css` | styles, phone-first |
| `tools/validate.js` | content validator |

## Check the content

```
node tools/validate.js
```

It loads the content like the browser does and checks ids, translations, template slots, genders, prices,
that every amount from R$ 0,05 to R$ 500 reads back from its own words, that the drawer can make any change,
that every reply's required card exists, that the clock has words for every time, that every journal phrase
has an English gloss, and that rent vs. one shift still makes "class or shift?" a choice. It must print `Content OK`.
