# Estelar Vida: gameplay prototype

A test of one question: **is working the padaria counter fun?** Portuguese course only, placeholder-quality art.
The full design and current status are in [docs/GAME_PLAN.md](docs/GAME_PLAN.md).

## Run it

Double-click `index.html` (Chrome or Edge). No install, no build, no server, no internet needed after the page opens.
On a phone, serve the folder (for example `python -m http.server`) and open it in Safari or Chrome.

Voices use the browser's own Portuguese (Brazil) text-to-speech. If you hear nothing, check ⚙ Settings:
it says which voice it found. On Windows, add one under Settings → Time & language → Speech.

## What to test

### São Paulo: one day on the map (the main test)

Tap **Start day 1** (or **Continue**). One day takes about 15–20 minutes:

0. **The intro** (about a minute, only on a new game; Skip or Esc ends it). Your ship flies, a warp swallows it, the alien council
   sends you to Earth (its lines wait for a tap), and you open your eyes in the room. The ship and the council speak English, so the first Portuguese is the translator's "Boa sorte!". The full version plays
   on every device; ⚙ Settings → Intro animation → Calm gives a slow warp and a gliding ship.
   **The story.** The council sent you back to Earth ("Dimension B-17") and you wake up in São Paulo. Earn the R$ 5.000 crossing fee,
   paid at the council's office (the Alfândega), and learn the language: until then, you stay. Four short chapters, each with ⭐ goals
   on the map and phone: **1 · Dimensão B-17** (meet Dona Ivone and Seu Zé, work, pay rent), **2 · O CPF** (a numbered ticket,
   a proof of address from Dona Ivone, a stamp; Seu Zé then pays R$ 10 more a shift), **3 · O sarau** (befriend Jú, reach
   Portuguese level 3, read your poem on stage in Ibirapuera at night), **4 · De muito longe** (Lucas has a secret). Then free play.
   **Stats:** ⚡ energy (a shift uses 40, flyers 30, the errand 20; food and naps bring it back, sleep fills it), 🗣️ Portuguese
   level (XP from right answers, new phrases, cards and work), and 🧾 the crossing fee (pay any amount at the Alfândega, never required).
1. **Casa, 6:30.** The alarm rings; the clock in the header is always in Portuguese ("São seis e meia"). Tap it to hear it.
2. **The map of São Paulo**: one empty city picture (`art/city/city.webp`) with a building for each place and moving people and vehicles on top; not geographic, so each name tag says
   the district on hover and on the place screen. Cars, a bus, motoboys and a cyclist use the streets and people walk and sit around (⚙ Moving traffic stops everything): few cars in the morning, more in the afternoon, a rush hour in the evening (`manha` and `noite` in `LANES`, `js/city.js`); each time of day has its own picture, and cars have lights in the evening. Your room and the padaria are in
   **Bela Vista**; the language school is on **Avenida Paulista**; Seu Antônio and Jú are in **Ibirapuera** park; Seu Wilson sells
   mortadella sandwiches at the **Mercadão** (Centro); Dona Keiko has a gyoza stall at the **Liberdade** street market (afternoon and
   evening); Duda paints at the **Beco do Batman** (Vila Madalena). Each place is a small round marker (dots = who is there, orange dot = something new). Point at it (desktop) or tap it once
   (phone) to see its name, district and who's there, with the rest of the map dimmed; click or tap again to go in. Keys 1–8.
   📱 **The phone** (top right) lists today's goals and your contacts (where and when to find them). The top goals are under the map.
   📇 **Learning cards:** tap a 📇 chip in the top bar, or Phone → 📇 Learning cards, for the list of your cards: each one's name,
   progress (e.g. 3/8 correct uses, or ★ Permanent) and where to practise it. With no cards yet it says where to start.
   ⏳ **Loading screen:** the map shows "Loading São Paulo…" until its picture is ready, so no people or plain green appear first; if the picture is slow or fails, a list of the places and ↻ Retry show instead.
   🧭 **Map bar guide:** the first time the map opens, a short guide points at each symbol of the top bar in turn (💰 money, ⚡ energy, 🗣️ level, 📇 3/8 cards, 📱 phone) with an outline and an arrow; Next goes on, Skip, Esc or Done closes it, and 🧭 Map bar guide on the phone shows it again from the start. A symbol that isn't on the screen (e.g. no 📇 card yet) shows as a labelled example in the card instead, with the arrow pointing at it. The whole top bar stays bright; only the screen under it dims, and the card stays inside the iPhone safe area. Each step is read out by screen readers.
   ❔ **Help** on every answer shows the English under each answer and a short grammar tip (for prices, only the rule).
   It's free, but an answer given with Help doesn't count toward a card's ★.
3. **Three slots: manhã, tarde, noite.** Walking and talking are free. Working uses the slot:
   a padaria shift (morning or afternoon, R$ 55; R$ 65 after the CPF), a side job, or a nap at home.
4. **People teach you.** No classes. Seu Zé (padaria) teaches you to say prices and gives you the 📇 card
   *Números e preços*; Seu Antônio (praça) teaches you to tell the time (📇 *As horas*), then asks you the time
   whenever you meet. Using a card at the counter or with people makes it permanent ★. Talks build friendship ♥.
5. **Side jobs (bicos).** Dona Ivone asks you to fetch her shopping (listen to her list, pick it from the shelf, R$ 15).
   Jú at the praça pays you to hand out sarau flyers to passers-by, greeting each one right for the time of day (R$ 10 + R$ 2 for each right greeting).
6. **Night.** Dona Ivone knocks for the rent: R$ 110. You start with R$ 40. A shift alone isn't enough; a shift plus a side job is.
   Or ask "Posso pagar amanhã?": she takes what you have and the rest, plus a R$ 5 fee, goes onto tomorrow (never a game over).
   Then **Hoje você aprendeu** (today you learned): up to 6 things you met today, one per row, Portuguese on top and English
   below: phrases, prices (in words, R$ below) and the orders you heard. Tap a row to hear it, then one Continuar opens the journal.
   No typing, no grading. A day with nothing met goes straight to the journal; after Continue a reload doesn't show it again.
   The older typed review (Antes de dormir: answers from memory, spaced repeats) is turned off, not deleted: `const QUIZ` in
   `js/day.js` (set `VIDA.nightQuiz = true` before it loads) brings it back. Neither changes money, XP, hearts, energy or sleep.
7. **Journal.** Cards, friends, and every item, phrase and amount you met today, with English. Tap to hear. **Dormir** saves and starts the next day.

The question to feel: **does the bairro make you want to come back tomorrow?**

### Step 1: one shift on its own

"Just play one shift" on the title screen plays a single shift with everything unlocked:

- 🏷️ **Price:** a customer points at an item. Say the price: pick the right words, or tap "Type it instead".
- 🧺 **Order:** a customer orders by name. Tap the items on the shelf into the tray, then hand it over.
  If something's wrong, the customer tells you once and you can fix it.
- 💵 **Cash:** a customer brings items to the till. Say the total; they pay, and the till shows the change ("Troco · Change: R$ 9,50").
- 🙂 **Politeness:** greet them and say goodbye. The right time of day ("Bom dia" in the morning) gets a warmer goodbye;
  "Boa noite" at 8 a.m. gets a friendly correction; "Fala." gets a look.
- Speed: the bar under the customer. Fast answers cheer the customer up. Nobody ever walks out.
- 💰 **Pay:** a fixed wage for each finished shift, however it went (no tips). Leaving in the middle pays nothing.
- 🔊 hear the line again, 🐢 slowly, **EN** translates (6 per shift; free at home and in class).
- Desktop: keys 1–4 pick a choice, Enter hands over the order, Space skips a pause.
- ⚙ Settings: sound, voices, and the time of day for the test shift.

Questions for the playtest: Did you want to play day 2? Was there always something you wanted to do next?
Which customer type was most fun, which a chore? Was anything confusing, too slow or too fast?

Tuning lives in the content files: rent, starting money and the map in `content/day.js`; people, talks and side jobs in `content/people.js`; wage and speed in `content/shift.js`.

The save is in the browser's localStorage (`estelar_vida_save`). "New game" first keeps a dated copy of the old save;
⚙ Settings → Older saves → Restore brings one back (it asks first, and copies the game you have now). The newest 8 copies and the one that got furthest are kept.
A save that can't be read is never replaced before it is copied. If storage is full or blocked, the game says so.
A shift or side job is saved when it is finished: closing the page in the middle costs nothing, and you start it again.

**Browser Back** (VID-016): going into a place from the map is one step in the browser's history, so Back (or an iPhone edge swipe)
from a place menu returns to the map where it was, and Forward reopens that place's menu. **Back to the map** uses the same step.
Back during a talk, a purchase or a shift waits until it has finished and saved, then goes to the map: nothing is ever repeated
or half done. After a reload in a place, Back to the map goes straight to the map. A Home Screen app has no browser Back:
use **Back to the map**.

## Files

| Path | What it is |
|---|---|
| `index.html` | the page; loads the content files, then the code |
| `content/*.js` | **all** game text and numbers (items, prices, customer lines, replies, shift rules, cards, people and their talks, side jobs, the map, rent, clock words). Edit these, not the code |
| `content/story.js` | the story chapters and goals, stats (energy costs, levels, XP), food, the crossing fee |
| `content/intro.js` | the title screen's text and How to play; the opening intro: the ship computer's lines (English) and the length of each scene |
| `content/help.js` | the ❔ Help grammar notes (talk answers can carry their own `note`) |
| `content/REVIEW.md` | which content files still need a native speaker's review |
| `js/numbers.js` | amounts ↔ Portuguese words ("seis e cinquenta"), reading typed answers; shared with the validator |
| `js/core.js` | helpers, templates, agreement (o/a, um/uma, dois/duas), sound effects, text-to-speech |
| `js/art.js` | placeholder portraits and drawn backdrops; `placePic` puts a place's painted picture over them |
| `art/people/*.webp` | painted portraits (AI-generated, background cut out), set as `look.img` in `content/people.js`. Every character has one; without `img` a character falls back to the shape portrait |
| `art/city/city-manha/-tarde/-noite.webp` | the map picture by time of day (AI-generated by the owner, 1536×1024; same layout in all three; `city.webp` is the old one, used if one cannot load): an empty city, no people, vehicles or text. Each place's `x`/`y` in `content/day.js` is its marker, in % of this picture |
| `art/city/*.webp` | the pieces on the map (`noite/` = darker evening copies): vehicles (side view facing right; `-back`/`-front` for the middle road), walkers (4 steps facing right; `-up`/`-down` have 2), seated and standing people. `s/` has small copies, so they stay sharp on ordinary screens |
| `art/city/front-manha/-tarde/-noite.webp` (`front.webp` has the shared cut-out shape) | copies of trees, lampposts, the bus shelter and so on, cut from the city picture, so pieces can pass behind them. A new city picture needs new cut-outs (`FRONT` in `js/city.js`) |
| `js/city.js` | the moving map: lanes, walks, who sits where and when, and the layering (lower on the map = in front). Positions are pixels of the city picture |
| `js/cityaudio.js` | the city sounds on the map, different by time of day, made in code (no sound files); off in Settings → City sounds on the map |
| `?dev` in the address | development mode, with its own save (your real game is not touched): a "Skip ahead" button on the map goes to the next time of day, and the DEV bar moves the real date (+1 day, +7, Reset) to test when review questions come back |
| `art/places/*.webp` | the painted places (AI-generated, supplied by the owner): `pic`, `pics` (by time of day) and `focus` in `content/day.js`; without an evening picture, dimmed in the evening in `css/vida.css`; the drawn backdrop shows if one can't load |
| `art/room.webp` | the player's room (the first picture; now only a backup for `art/places/casa-*.webp`) |
| `art/intro/*.webp` | the intro's ship (copied from Estelar: Português, `art/hub/rocket.webp`) and warp (AI-generated, supplied by the owner) |
| `js/intro.js` | plays the opening intro: stars, ship, warp, eyes opening, sounds |
| `art/intro/council.webp`, `art/people/me-suit.webp` | the council, and the main character in a space suit (AI-generated, supplied by the owner) |
| `art/people/suit/*.webp` | the 12 faces put onto the space suit (made from `me-suit.webp` and `art/people/me/`), used in the council |
| `art/people/me/*.webp` | the main character's 12 faces (`moods` in `content/day.js`; a story line picks one with `mood`) |
| `js/clock.js` | the time in Portuguese ("São oito e meia"); shared with the validator |
| `js/ui.js` | the talk screen shared by every place: portrait, speech bubble, one-decision panel, amount picker |
| `js/shift.js` | the padaria shift |
| `js/talk.js` | a conversation with someone in the bairro: lines, replies, practice, cards, job offers |
| `js/jobs.js` | the side jobs: Dona Ivone's shopping, Jú's flyers |
| `js/day.js` | the day: wake, the map, places, three slots, rent, journal, sleep |
| `content/review.js` | the typed night review (off for now): phrases, situations, accepted answers and known mistakes |
| `js/check.js` | reads a typed answer: right, a known mistake, digits, or not understood |
| `js/reviewpick.js` | the typed review: picks tonight's questions and when each comes back; leaves out saved questions that are gone from the game |
| `js/recap.js` | the night recap's rows: today's phrases, prices and orders, one of each in turn, 6 at most, no repeats |
| `js/review.js` | the night screen: the recap (Hoje você aprendeu), and the typed review behind its flag |
| `js/save.js` | the versioned save, its dated copies and Restore (unknown versions are copied, never deleted) |
| `js/main.js` | title screen and settings |
| `css/vida.css` | styles, phone-first |
| `tools/validate.js` | content validator |
| `tools/test-review.js` | tests the typed review's answers and its picking, and that its flag is off |
| `tools/test-recap.js` | tests the night recap: rows, repeats, an empty day, Continue saved once, reloads, the quiz flag |
| `tools/test-save.js` | tests saving, copies, old saves, full storage, and closing the page at any moment |
| `tools/test-cards.js` | tests the learning card list: its rows, order and words, the empty state, and how the 📇 chips and the phone open and close it |
| `tools/test-guide.js` | tests the map bar guide: its five steps, where the card and arrow go (phone upright and sideways, PC), hidden symbols, the iPhone safe area, the "seen" setting, and the real guide run on a pretend page |
| `tools/test-padaria-replies.js` | tests the player's Padaria counter replies: the VID-017 lines, every score, slot and flag kept, the journal glosses, the goodbye help, and the warm/curt goodbye draw in each time of day |
| `tools/test-history.js` | tests browser Back/Forward between the map and a place: one step per visit, none for redraws, Back during a talk, purchase or shift waits, a reloaded place goes straight to the map, and Back/Forward never repeat an action |
| `tools/test-help-notes.js` | tests the ❔ Help notes: every note is one rule per line with examples on their own lines, drawn as separate lines, text kept escaped |
| `tools/test-journal-enter.js` | tests the keys from the night recap to the journal and sleep: a quick double Enter on the recap does not skip the journal, and Enter on the journal sleeps once only |
| `tools/test-keepsake.js` | tests the Bread basket card on the end-of-shift screen (NAV-REWARD-02): only after the first finished shift, its two lines and picture, no button, never after a hung shift, and nothing written to the ship's save |

## Check the content

```
node tools/validate.js
node tools/test-review.js
node tools/test-recap.js
node tools/test-save.js
node tools/test-guide.js
node tools/test-padaria-replies.js
node tools/test-cards.js
node tools/test-history.js
node tools/test-help-notes.js
node tools/test-journal-enter.js
node tools/test-keepsake.js
```

The validator loads the content like the browser does and checks ids, translations, template slots, genders, prices,
that every amount from R$ 0,05 to R$ 9.999 reads back from its own words, that the shift pays a fixed wage with no tips,
that every reply's required card exists, that the clock has words for every time, that every journal phrase
has an English gloss, that places, people, talks and side jobs fit together (every card is taught by someone,
every job is offered in a talk), and that one shift alone doesn't cover the rent but a shift plus a side job can. It must print `Content OK`.
