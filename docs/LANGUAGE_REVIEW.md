# Language review: first pass (2026-12-02)

Reviewer: Claude. **This does not replace the native-speaker review**, and no Reviewed box in `content/REVIEW.md` was ticked.
Nothing in the game was changed. Line numbers are for commit `f9db2c9`.

**Status:** approved by the owner and applied on 2026-12-02: all of section 1, and section 2 except the lines marked [N] (with the grocery rows that say "same" as one), the *conta de luz* joke and the unused *Aonde eu vou* line. Section 3 is not applied. Line numbers below are from before the fixes.

**What was read:** every Portuguese line, its English, the help notes and the wrong answers in all ten `content/*.js` files; Portuguese
hardcoded in `js/*.js`; and the output of `js/clock.js` and `js/numbers.js`, run on sample times and amounts.

**Overall:** the Portuguese is good. Most lines sound spoken (*tô, tá, pra, a gente, me vê, viu?*). The problems cluster in
five places: lines that assume a man, customer replies that don't fit the situation, a few idioms, item plurals, and number limits.

**Severity**
- **Wrong**: incorrect, false in that situation, or teaches the wrong meaning. Fix.
- **Unnatural**: understandable, but a paulistano would probably say it another way.
- **Optional**: fine as is; a polish or a choice.

**Basis:** items marked [S] were checked against a source (list at the end). Items marked [N] are my judgement and need a native speaker.
Unmarked items are ordinary grammar or follow from how the code uses the line.

---

## 1. Wrong

### 1a. Lines that assume a man
Update (VID-013): the player is always a man now, so masculine lines about the player are right as they are. The table below is kept as a record.

| Where | Now | Suggested | Reason |
|---|---|---|---|
| `content/people.js:39` | Ô, novato! Antes de abrir o balcão… | Ô, você que chegou agora! Antes de abrir o balcão… | novata for a woman |
| `content/people.js:51` | Ha! Bem-vindo a São Paulo! | Rá! São Paulo é assim mesmo! (EN: Ha! That's São Paulo for you!) | bem-vinda; "Ha" is English spelling |
| `content/people.js:66` | Ah, você que é o novo inquilino! | Ah, foi você que alugou o quarto! | a nova inquilina |
| `content/people.js:125` | Oi! Você é novo aqui, né? | Oi! Você chegou agora, né? | nova |
| `content/people.js:161` | Valeu! Você é um ótimo professor. | Valeu! Você explica muito bem. | uma ótima professora |
| `content/people.js:218` | Já virou paulistano! | Já tá falando que nem a gente! | paulistana |
| `content/people.js:239` | …você pode trabalhar registrado… | …você pode trabalhar com carteira assinada… (chunk and glossary: "carteira assinada") | registrada. Also update `content/day.js:83` |
| `content/story.js:51` | Bem-vindo à Dimensão B-17. | Boas-vindas à Dimensão B-17. | bem-vinda; also suits an official letter |
| `content/customers.js:89` | Você é rapidinho, hein! Fica com o troco. | Nossa, foi rapidinho, hein! | rapidinha. The change part is also wrong, see 1b |

Passers-by have the same problem: `content/people.js:280` "Brigado!" and `:282` "Não, obrigado." are said by women too
(Dona Cida, Júlia…). Use `{obrigado}`. `js/jobs.js:51` and `:55` must pass `thanks(p.g)`; today they pass nothing.

### 1b. The reply does not fit what just happened

| Where | Now | Suggested | Reason |
|---|---|---|---|
| `content/customers.js:81` | Eu não pedi {extra}, não. | Opa, tem {extra} a mais aqui. (EN: There's {extra} too many here.) | `{extra}` is only the difference. Order 1 coffee, get 2, and the customer says "I didn't order a coffee": false. *Tem* never changes for plural |
| `content/people.js:271` | Ué, eu não pedi {extra}. | Ué, tem {extra} a mais aqui. | same |
| `content/customers.js:73` | {said}? Já passou do meio-dia! Boa tarde! | {said}? Agora é boa tarde, né? (EN: {said}? It's "good afternoon" now!) | nonsense if the player said "Boa noite" at 13:30 |
| `content/people.js:281` | {said}? Já é {right}! Mas tá, me dá um. | {said}? Mas é {right}! Tá bom, me dá um. | same: "Boa noite? Já é de tarde!" is backwards |
| `content/customers.js:89` | Fica com o troco. | (remove) | said after the player has counted exact change, or after a customer who only asked a price |
| `content/replies.js:21-23` with `customers.js:88-89` | De nada! … | Offer only after a customer who thanked: needs a small code check. Or: "Tchau! Bom dia pra você!" | answers "Tchau, bom trabalho!" with "You're welcome" |
| `content/people.js:228` | Hmm, não. Confere o papel: "{right}" | Hmm, confere o seu papel: {right} with `{right}` = "quarenta e sete" (needs code), or make the options just the numbers | today it prints: Confere o papel: "Não é a minha. A minha é quarenta e sete." |
| `content/people.js:143` | "Eu caí do céu"… Foi só um poema? | Ouvi o seu poema… Foi só um poema? | quotes a line the player may not have picked. In line 144 "Eu também caí" → "Eu também caí aqui." |
| `content/story.js:43` | Ainda faltam {left}. (last payment) | When nothing is left: "Carimbado! Tá tudo pago!" | would say "Ainda faltam R$ 0,00" (`js/day.js:293`) |

### 1c. Wrong meaning

| Where | Now | Suggested | Reason |
|---|---|---|---|
| `content/people.js:52` | Dá um tempo, você acostuma. | Calma, com o tempo você acostuma. | "Dá um tempo" is usually "give me a break" or "take a break", not "give it time" [S, N] |
| `content/people.js:41` | Curto e grosso. / "Short and sweet" | Isso! Simples assim. / "That's it! Simple as that." | *Curto e grosso* is blunt, often rude; not "sweet" [S, N] |
| `content/day.js:95` | gente boa: 'nice people' | 'nice, easy to like (one person or many)' | *Ele é gente boa* = he's nice [S]. Same in the note at `people.js:49` ("good people") |
| `content/day.js:94` + `people.js:40` | chunk "reais e centavos" | chunk "seis e cinquenta" ('R$ 6,50, said the short way') | journals the form he says *not* to use |
| `content/replies.js:21` | Bom dia pra você! / "Have a good morning!" | EN: "Have a good day!" | as a goodbye, *bom dia* covers the day |
| `content/items.js:27` | bolo de fubá / slice of cornmeal cake | fatia de bolo de fubá, fatias de bolo de fubá, gender f | *dois bolos de fubá* = two whole cakes |
| `content/items.js:18` | capuccino(s) | cappuccino(s) | dictionary spelling; "capuccino" has no entry there [S]. Keep the id |

### 1d. Generated numbers
| Where | Problem | Suggested |
|---|---|---|
| `content/numbers.js:10` + `js/numbers.js:10-23` | Amounts of R$ 600 or more break: R$ 999 says " e noventa e nove reais", R$ 1.000 says "null reais". Skipped rent reaches this in about 5 days | Add seiscentos … novecentos, mil; support up to 9.999; extend the validator |
| `content/help.js:5` | 'In a shop nobody adds "reais" or "centavos"' is not true | 'In a shop people usually drop "reais" and "centavos".' Full forms are also normal [N] |
| `content/story.js:23-24` vs `items.js:16,21` | Same padaria, two prices: pão de queijo 5 / 4,50; pingado 4 / 5,50 | Use one price: confuses a player learning prices |

## 2. Unnatural

| Where | Now | Suggested | Reason |
|---|---|---|---|
| `content/customers.js:80` | Opa, ficou faltando {missing}. | Opa, acho que você esqueceu {missing}. | Standard needs *ficaram faltando duas…*; singular is very common in speech but is not what a learner should copy in writing [S]. This avoids the question |
| `content/people.js:270` | Ih, ficou faltando {missing}. | Ih, acho que você esqueceu {missing}. | same |
| `content/customers.js:76` | Nossa… pra você também, né? | Nossa… bom dia pra você também, né? (one per time of day) | the idiom needs the greeting in it |
| `content/customers.js:87` | Opa, você me deu demais! … Toma de volta. | Opa, veio troco a mais! O troco é {right}. Toma. | *a mais* is the normal phrase for extra change [N] |
| `content/customers.js:84` | Na máquina tá {right}. | Ali no caixa tá dando {right}. | *máquina* suggests the card machine [N] |
| `content/customers.js:77,79,88` | Beleza, valeu / Show, valeu! / Valeu… from anyone | Let a line name who may say it | *Show!* is odd from Dona Lurdes or Seu Antônio |
| `content/replies.js:15` + `help.js:14` | "Fala." counts as rude | Replace with "Diz." or note: 'friendly between friends ("Fala, mano!"), too short here' | warm *Fala!* is a normal casual greeting [N] |
| `js/shift.js:209-216` + `replies.js:28` | Customer says "Obrigado! Tchau!", then you say "Deu doze e cinquenta" | Say the total before the goodbye | nobody announces the bill after goodbye; breaks the meaning of *Deu…* |
| `content/people.js:95` | Ali no relógio do parque diz: {right}. | Olha ali o relógio do parque: {right}. | sentence has no clear subject |
| `content/people.js:187` | Cada um, cada um! | Cada um é cada um! | fuller form is safer to learn [N] |
| `content/people.js:195` | (Quer provar?) Posso provar? | Posso mesmo? Quero! | she already offered; *Quero!* is the normal yes |
| `content/people.js:178` | Nossa, que enorme! | Nossa, é enorme! | [N] |
| `content/story.js:75` | Seu turno passa a pagar mais dez reais. | Agora você ganha dez reais a mais por turno. | too written for Seu Zé |
| `content/story.js:52` | Preciso de um trabalho. | Preciso arrumar um emprego. | more usual for finding a job [N] |
| `content/day.js:57` | Aonde eu vou agora? | Pra onde eu vou agora? | more usual in speech; line is not used by the game now |
| `content/items.js:33` | dois leites | caixa / caixas de leite (f) | Groceries are counted by pack, especially in Dona Ivone's list [N] |
| `content/items.js:34` | duas manteigas | pote / potes de manteiga (m) | same |
| `content/items.js:35` | dois requeijões | copo / copos de requeijão (m) | same |
| `content/items.js:36` | dois pães de forma | pacote / pacotes de pão de forma (m) | same |
| `content/items.js:37` | bisnaguinha(s), "pack of mini rolls" | pacote / pacotes de bisnaguinha (m) | *uma bisnaguinha* is one little roll |
| `content/items.js:39` | dois cafés em pó | pacote / pacotes de café (m) | same |
| `content/items.js:40` | dois açúcares | pacote / pacotes de açúcar (m) | least natural of the list |
| `content/items.js:16` | pingado: coffee with a splash of milk | "hot milk with coffee (the mix varies by padaria)" | Dicio gives milk with drops of coffee [S]. Use the same English in `story.js:24` ("a coffee with milk") [N] |
| `content/people.js:58` | conta de luz no seu nome | A conta tá no meu nome, mas eu assino uma declaração. | a new lodger would not have one. Keep if it is meant as a joke |
| `content/people.js:166` | As aulas começam semana que vem | As aulas ainda não começaram. | can be heard on any day |

## 3. Optional

| Where | Now | Suggested | Reason |
|---|---|---|---|
| `content/items.js:22` | misto quente | misto-quente | dictionary headword has a hyphen; everyday writing often drops it [S] |
| `content/items.js:24` | esfiha | keep | Dicio prefers *esfirra*, but *esfiha* is a listed spelling and familiar in SP [S, N] |
| `content/numbers.js:8` | catorze | quatorze on screen, accept both | both correct; *quatorze* called more used in Brazil [S]. Also line 28, 29 pairs |
| `content/customers.js:61` | Quanto é tudo? | Quanto deu tudo? | [N] |
| `content/story.js:38` | Aqui! Dá {price}. | Tá aqui! Deu {price}. | matches the *Deu…* Seu Zé teaches |
| `content/story.js:43` | R$ 4.990,00 in the speech line | say the amount in words once 1d is done | game text should show the form to learn |
| `content/day.js:68` | Aqui está: {rent}. | Tá aqui: {rent}. | *Aqui está* is fine, just more formal |
| `content/day.js:44` | Feirinha "only opens in the afternoon" | "opens in the afternoon" | it also opens evenings |
| `content/people.js:73` | Você me faria um favor? | Você me faz um favor? | both fine; conditional has not been taught |
| `content/people.js:100` | Ei! Hoje à noite tem sarau… | E aí! Hoje de noite tem sarau… | warmer [N] |
| `content/people.js:125,130` | distribuindo / distribuir panfleto | entregando / entregar | everyday verb [N] |
| `content/people.js:161` | a professora disse | a professora falou | everyday verb |
| `content/people.js:254` | Aparece no sarau! | Aparece lá no sarau! | [N] |
| `content/people.js:253` | EN: all fields | EN: all bush | *mato* |
| `content/help.js:15` | come back soon | literally "come back always" | keep "come back soon" as the meaning |
| `js/clock.js:19` | 01:00 "da manhã"; 18:00 "da noite" | 0:00–5:59 "da madrugada"; 18:00 "da tarde" also heard | neither time occurs in the game now |
| `content/people.js:41` etc. | É {right} (É oito e cinquenta) | keep | singular *é* for a price is natural speech; compare *São cento e dez reais* at the rent |

## 4. Files checked with nothing else to report
- `content/school.js`: names are fine. `content/shift.js`: boss lines and verdicts are natural.
- `content/numbers.js`: number words, *conto*, *pau*, fillers and confusable pairs are correct.
- `js/clock.js`: all times the game uses are correct (*São seis e meia, São oito horas, É uma e meia, São sete horas da noite*).
- `js/numbers.js`: prices up to R$ 599,95 read correctly; "vinte e dez" for R$ 20,10 is the natural short form.
- Interface words in `js/day.js`, `js/jobs.js`, `js/main.js` (*Levantar, Agora não, Diário, Coisas, Frases, Valores, Energia, Nível, Dormir, bico, Um dia no bairro*): correct.
- **Wrong answers:** price choices never match the right amount (200 tries per item). Clock choices at 8:00 and 13:30 are clean.
  "É nove e meia" is rightly wrong as standard Portuguese, but people do say it: see section 6.

## 5. Open questions in `content/REVIEW.md`

| Question | Recommendation |
|---|---|
| catorze / quatorze | Show **quatorze**, accept both. Native speaker: which would you *say*? |
| "ficou faltando duas manteigas" | Don't choose; use "acho que você esqueceu duas manteigas" |
| oito e quarenta e cinco / quinze pras nove | Keep the first for speaking; teach *quinze pras nove* for listening (Seu Antônio, a second talk) |
| da tarde / da noite | Add only where the hour could be mistaken, as now. People also drop *horas*: "sete da noite" |
| Flyer line | Fine. A livelier option: "Bom dia! Vai ter sarau no Ibira, quer um?" [N] |
| Me vê / Quanto que tá | Keep for every age; "por favor" does the politeness. Limit *Show* and *Beleza* by speaker instead |
| Lines that assume a man | Yes, fix: neutral wording in 1a |
| da hora, mano, Ibira, Cê acostuma | Keep. Guides still list *da hora* and *mano* [S], but they give no data on young speakers. Native speaker, ideally under 30, to confirm. Keep *mano* from Duda, not adults |
| Alfândega and sarau tone | Good. The jokes hit paperwork, not people. *Aguarda* and *Pega uma senha* suit a clerk |
| Prices for 2026 | Procon-SP, Sept 2026: pão na chapa about R$ 7,48 (low 6,65), so 6,50 is a little cheap; pão francês R$ 24,69/kg, so about R$ 1,23 for 50 g [S]. Pão francês must be sold by weight [S]: accept R$ 1 each as game fiction, or remove it from price questions. Other prices unverified |
| Map and taxis | Not a language question; not checked |

## 6. Exceptions learners will meet
Worth a short Help note the first time each appears.

| Exception | Example | In the game? |
|---|---|---|
| One o'clock, noon, midnight are singular | É uma hora · É meio-dia | Yes, taught |
| Half past noon | meio-dia e **meia** (hora), though many say *meio* | Not used |
| Speech often uses *é* for any hour | "É nove e meia": heard, avoid in writing | Only as a wrong answer: add a note |
| Prices: *é* or *são* | É quinze reais · São cento e dez reais | Both appear, not explained |
| Dropped *reais / centavos* | oito e cinquenta | Yes, taught |
| cem / cento; real / reais | cem reais · cento e dez | Not explained |
| um/uma, dois/duas agree; other numbers under 200 don't | duas coxinhas, três coxinhas | Yes, not explained |
| *dia* is masculine though it ends in -a | bom dia / boa tarde | Help covers *bom/boa* only |
| Plurals -ão, -el | pães, requeijões, pastéis | Yes, not explained |
| Short spoken forms | tô, tá, tava, pra, pro, cê, né | Only *tô* |
| *Me* starts the sentence | Me vê, Me dá, Me traz (textbook: Dê-me) | One note |
| Commands follow the *tu* form with *você* | Fala, Conta, Prova, Volta | Often, never explained |
| *a gente* = we, verb like *ela* | a gente conversa | Not explained |
| *Pois não?* means yes | "How can I help?" [S] | Yes, not explained |
| Yes = repeat the verb | Precisa? Precisa. · Pode? Pode. | Yes, not explained |
| *Queria* (past form) = polite "I'd like" | Queria um pingado | Not explained |
| *Deu / ficou* (past) for a total now | Quanto deu? | Meaning only |
| Plural verb after *falta* often dropped in speech | falta(m) dois | Avoided by the fix above |
| *Valeu* vs *obrigado/a* | register | One note |

## 7. What still needs a native speaker
1. Everything marked [N], first the grocery plurals, *Curto e grosso*, *Dá um tempo*, and *Fala*.
2. Is *guioza* masculine to you ("guioza fresquinho")? I found no dictionary gender; only a masculine plural caption.
3. What is a *pingado* in São Paulo?
4. Slang check with someone under 30; tone check of the Alfândega and the poem.
5. Listen to the browser voices on *São … horas*, *R$ 15,50*, *Jú* and *Trrrim*.

## Sources
- [Dicio: catorze ou quatorze](https://www.dicio.com.br/catorze-ou-quatorze/), [Estratégia: catorze ou quatorze](https://portal.estrategia.com/materias/portugues/catorze-ou-quatorze-entenda-a-diferenca-e-o-uso-correto)
- [Dicio: misto-quente](https://www.dicio.com.br/misto-quente/), [cappuccino](https://www.dicio.com.br/cappuccino/), [pingado](https://www.dicio.com.br/pingado/), [esfiha](https://www.dicio.com.br/esfiha/)
- [Wikipédia: Guioza](https://pt.wikipedia.org/wiki/Gyoza) (caption only)
- [Dicio: falta ou faltam](https://www.dicio.com.br/falta-ou-faltam/); speech studies of verbs before plural subjects: [Diadorim, UFRJ](https://revistas.ufrj.br/index.php/diadorim/article/view/7971/15701) (search summary only)
- [Correio Braziliense: as horas](https://www.correiobraziliense.com.br/cbradar/o-jeito-certo-de-explicar-as-horas-de-acordo-com-a-lingua-portuguesa/), [pois não](https://www.correiobraziliense.com.br/cbradar/origem-da-expressao-pois-nao-significado/) (search summaries)
- Dar um tempo: [Sublearn](https://sublearn.com/learn/pt/phrases/pt-dar-um-tempo); curto e grosso: [Auditório Ibirapuera](https://www.auditorioibirapuera.com.br/qual-e-o-significado-da-palavra-grossa/) (weak sources, search summaries only; the first page later failed to open)
- Gente boa: [forum answer](https://redlib.hyperreal.coffee/r/Portuguese/comments/1j7tkyh/what_does_gente_mean) (weak)
- [Guia de gírias de SP](https://blog.blablacar.com.br/dicas/girias-de-sp) (search summary)
- [Procon-SP padaria report 2026](https://www.procon.sp.gov.br/wp-content/uploads/2026/10/Relatorio-Padaria-2026-NP.pdf), [Procon-SP news](https://www.procon.sp.gov.br/?p=64914), [pão francês by weight](https://www.migalhas.com.br/quentes/344335/preco-do-pao-frances-devera-ser-fixado-proximo-ao-balcao-de-venda) (search summaries)

Michaelis could not be opened, and VOLP and *meio-dia e meia* were not confirmed.
