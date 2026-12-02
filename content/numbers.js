/* Number and money words (pure data). NEEDS NATIVE REVIEW: see content/REVIEW.md.
   js/numbers.js turns amounts into words and reads typed answers with these tables.
   Typed answers are compared without accents, so "tres" counts as "três". */
(window.VIDA = window.VIDA || { content: {} }).content.numbers = {
  // value -> canonical word (masculine; reais is masculine)
  SAY: {
    0: 'zero', 1: 'um', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove',
    10: 'dez', 11: 'onze', 12: 'doze', 13: 'treze', 14: 'catorze', 15: 'quinze', 16: 'dezesseis', 17: 'dezessete', 18: 'dezoito', 19: 'dezenove',
    20: 'vinte', 30: 'trinta', 40: 'quarenta', 50: 'cinquenta', 60: 'sessenta', 70: 'setenta', 80: 'oitenta', 90: 'noventa',
    100: 'cem', 200: 'duzentos', 300: 'trezentos', 400: 'quatrocentos', 500: 'quinhentos',
    600: 'seiscentos', 700: 'setecentos', 800: 'oitocentos', 900: 'novecentos', 1000: 'mil'
  },
  HUNDRED_PREFIX: 'cento', // 101-199: "cento e …"
  // feminine forms, for counting feminine things (uma coxinha, duas esfihas)
  FEM: { 1: 'uma', 2: 'duas' },
  // extra spellings a learner may type; every value here is accepted when reading answers
  ALSO: { quatorze: 14, uma: 1, duas: 2, cento: 100, duzentas: 200, trezentas: 300, quatrocentas: 400, quinhentas: 500, seiscentas: 600, setecentas: 700, oitocentas: 800, novecentas: 900 },
  JOIN: 'e',
  // money words
  REAL: 'real', REAIS: 'reais', CENTAVO: 'centavo', CENTAVOS: 'centavos',
  REAIS_WORDS: ['real', 'reais', 'conto', 'contos', 'pau', 'paus'], // conto / pau: São Paulo slang for reais
  CENTS_WORDS: ['centavo', 'centavos'],
  // words around a number that a typed answer may include ("são seis e cinquenta", "fica doze reais")
  FILLER: ['r$', 'rs', 'é', 'são', 'sao', 'deu', 'da', 'dá', 'fica', 'ficou', 'custa', 'tá', 'ta', 'o', 'a', 'só', 'so', 'senhor', 'senhora', 'por favor', 'aqui', 'troco', 'seu', 'sua'],
  // pairs learners mix up: used to build wrong answer choices that sound close to the right one
  CONFUSABLE: [
    ['seis', 'sete'], ['sessenta', 'setenta'], ['três', 'treze'], ['dois', 'doze'], ['quinze', 'cinquenta'],
    ['dezesseis', 'dezessete'], ['quatro', 'catorze'], ['vinte', 'trinta'], ['oito', 'oitenta'], ['cinco', 'quinze'],
    ['nove', 'noventa'], ['dez', 'doze'], ['quarenta', 'catorze']
  ]
};
