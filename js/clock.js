/* Estelar Vida: the clock in Portuguese ("São oito e meia"), from the words in content/day.js.
   Shared by the game and tools/validate.js. */
'use strict';
(function (root) {
  const V = root.VIDA = root.VIDA || { content: {} };
  // h 0–23, m 0–59 → "São oito e meia". period: add "da manhã / da tarde / da noite" for whole and half hours
  function clockWords(h, m, period) {
    const K = V.content.day.clock;
    let head, verb;
    if (h === 12) { head = K.MIDDAY; verb = K.ONE; }
    else if (h === 0) { head = K.MIDNIGHT; verb = K.ONE; }
    else { const h12 = h % 12 || 12; head = K.HOURS[h12]; verb = h12 === 1 ? K.ONE : K.MANY; }
    let s = verb + ' ' + head;
    const named = h === 12 || h === 0;
    if (m === 0) { if (!named) s += ' ' + (h % 12 === 1 ? K.HOUR : K.HOURS_WORD); }
    else if (m === 30) s += ' e ' + K.HALF;
    else s += ' e ' + V.num.intWords(m);
    if (period && !named && (m === 0 || m === 30)) {
      const p = h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite';
      s += ' ' + K.PERIOD[p];
    }
    return s;
  }
  const clockDigits = (h, m) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  V.clockWords = clockWords; V.clockDigits = clockDigits;
})(typeof window !== 'undefined' ? window : globalThis);
