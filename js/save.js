/* Estelar Vida: the saved game (localStorage). One key, versioned.
   A save with an unknown version is never thrown away: it is copied to a backup key first. */
'use strict';
const Save = (() => {
  const KEY = 'estelar_vida_save', VERSION = 1;
  function fresh() {
    const D = C.day;
    return {
      v: VERSION, day: 1, phase: 'wake', slot: 0, money: D.startMoney, owed: 0, lateCount: 0, cards: {},
      today: blankDay(D.startMoney), journal: []
    };
  }
  const blankDay = money => ({ items: [], chunks: [], amounts: [], did: [], earned: 0, startMoney: money, rent: null });
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (!raw) return null;
    try {
      const g = JSON.parse(raw);
      if (g && g.v === VERSION) return g;
      localStorage.setItem(KEY + '_backup_' + Date.now(), raw);
    } catch (e) { try { localStorage.setItem(KEY + '_backup_' + Date.now(), raw); } catch (e2) { } }
    return null;
  }
  function save(g) { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { } }
  function clear() { try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '_old', raw); localStorage.removeItem(KEY); } catch (e) { } }
  return { load, save, clear, fresh, blankDay };
})();
