/* Estelar Vida: the saved game (localStorage). One key, versioned.
   v1 (step 2: fixed morning/afternoon plan) → v2 (the bairro map: hearts, talks, side jobs, three slots)
   → v3 (stats and story: energy, Portuguese XP, story chapter and flags, the crossing-fee debt).
   A save with an unknown version is never thrown away: it is copied to a backup key first. */
'use strict';
const Save = (() => {
  const KEY = DEV ? 'estelar_vida_dev_save' : 'estelar_vida_save', VERSION = 3;
  const blankDay = money => ({ items: [], chunks: [], amounts: [], did: [], earned: 0, startMoney: money, rent: null });
  function fresh() {
    return {
      v: VERSION, day: 1, phase: 'wake', slot: 0, at: 'casa', money: C.day.startMoney, owed: 0, lateCount: 0,
      cards: {}, hearts: {}, done: {}, talked: {}, jobs: {}, jobsToday: {}, today: blankDay(C.day.startMoney), journal: [],
      ...storyFields()
    };
  }
  // v3: stats and story. A save from before the story starts chapter 1 (its intro plays at the next wake-up).
  function storyFields() {
    return { energy: C.story.STATS.energyMax, xp: 0, ch: 0, flags: {}, stats: { shifts: 0, rentPaid: 0, jobs: 0 }, debt: C.story.DEBT.start, intro: false };
  }
  function migrate(g) {
    if (g.v === 1) {
      // v1 had no map: restart the current day at the wake-up, keep money, rent owed, cards and the journal
      Object.assign(g, { v: 2, phase: 'wake', slot: 0, at: 'casa', hearts: {}, done: {}, talked: {}, jobs: {}, jobsToday: {} });
      g.today = blankDay(g.money);
      for (const id in g.cards) if (!C.school.CARDS.some(c => c.id === id)) delete g.cards[id];
    }
    if (g.v === 2) {
      Object.assign(g, storyFields(), { v: 3 });
      g.stats.rentPaid = g.journal.filter(j => j.rent === 'paid').length;
    }
    return g.v === VERSION ? g : null;
  }
  function backup(raw) { try { localStorage.setItem(KEY + '_backup_' + Date.now(), raw); } catch (e) { } }
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (!raw) return null;
    try {
      const g = JSON.parse(raw);
      if (g && g.v === VERSION) return g;
      if (g && g.v < VERSION) { backup(raw); const m = migrate(g); if (m) { save(m); return m; } }
      backup(raw);
    } catch (e) { backup(raw); }
    return null;
  }
  function save(g) { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { } }
  function clear() { try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '_old', raw); localStorage.removeItem(KEY); } catch (e) { } }
  return { load, save, clear, fresh, blankDay, migrate };
})();
