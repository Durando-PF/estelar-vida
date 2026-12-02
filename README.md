# Estelar Vida: gameplay prototype

A test of one question: **is working the padaria counter fun?** Gameplay only: no story, no rift intro,
no Customs Office, placeholder art. Portuguese course only. The full design is in `../life-sim-game-plan.md`.

## Run it

Double-click `index.html` (Chrome or Edge). No install, no build, no server, no internet needed after the page opens.
On a phone, serve the folder (for example `python -m http.server`) and open it in Safari or Chrome.

Voices use the browser's own Portuguese (Brazil) text-to-speech. If you hear nothing, check ⚙ Settings:
it says which voice it found. On Windows, add one under Settings → Time & language → Speech.

## What to test (step 1: one shift)

Play one shift of 6 customers and notice how it feels:

- 🏷️ **Price:** a customer points at an item. Say the price: pick the right words, or tap "Type it instead".
- 🧺 **Order:** a customer orders by name. Tap the items on the shelf into the tray, then hand it over.
  If something's wrong, the customer tells you once and you can fix it.
- 💵 **Cash:** a customer brings items to the till. Say the total, then count out the change from the drawer.
- 🙂 **Politeness:** greet them and say goodbye. The right time of day ("Bom dia" in the morning) earns tips;
  "Boa noite" at 8 a.m. gets a friendly correction; "Fala." gets a look.
- Speed: the bar under the customer. Fast answers earn a tip. Nobody ever walks out.
- 🔊 hear the line again, 🐢 slowly, **EN** translates (6 per shift).
- Desktop: keys 1–4 pick a choice, Enter hands over or gives change, Space skips a pause.
- ⚙ Settings: sound, voices, obrigado / obrigada, and the time of day (to try afternoon and evening).

Questions for the playtest: Did you want to play a second shift? Which customer type was most fun, which a chore?
Was anything confusing, too slow or too fast?

## Files

| Path | What it is |
|---|---|
| `index.html` | the page; loads the content files, then the code |
| `content/*.js` | **all** game text and numbers (items, prices, customer lines, replies, shift rules, cards). Edit these, not the code |
| `content/REVIEW.md` | which content files still need a native speaker's review |
| `js/numbers.js` | amounts ↔ Portuguese words ("seis e cinquenta"), reading typed answers; shared with the validator |
| `js/core.js` | helpers, templates, agreement (o/a, um/uma, dois/duas), sound effects, text-to-speech |
| `js/art.js` | placeholder portraits and the bairro backdrop, drawn as shapes (no text in images) |
| `js/shift.js` | the padaria shift |
| `js/main.js` | start screen and settings |
| `css/vida.css` | styles, phone-first |
| `tools/validate.js` | content validator |

## Check the content

```
node tools/validate.js
```

It loads the content like the browser does and checks ids, translations, template slots, genders, prices,
that every amount from R$ 0,05 to R$ 500 reads back from its own words, that the drawer can make any change,
and that every reply's required card exists. It must print `Content OK`.
