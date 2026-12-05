/* Estelar Vida: the saved game (localStorage). One key, versioned.
   v1 (step 2: fixed morning/afternoon plan) → v2 (the bairro map: hearts, talks, side jobs, three slots)
   → v3 (stats and story: energy, Portuguese XP, story chapter and flags, the crossing-fee debt).
   A save that can't be read, or is from a newer version, is never overwritten before a copy of it is safely stored.
   Copies: KEY_backup_<time> (older games: KEY_old). New game and Restore make one first. */
'use strict';
const Save = (() => {
  const KEY = DEV ? 'estelar_vida_dev_save' : 'estelar_vida_save', VERSION = 3;
  // orders: the order lines met today, {pt, en}, for the night recap (VID-011; older saves get an empty list)
  const blankDay = money => ({ items: [], chunks: [], amounts: [], orders: [], did: [], earned: 0, startMoney: money, rent: null });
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
  /* ---------- copies ---------- */
  const COPY = KEY + '_backup_', OLD = KEY + '_old', KEEP = 8;
  let frozen = false;     // nothing is written any more (development mode, or a restore is about to reload the page)
  let status = 'none';    // the last load: none | ok | unreadable | newer | blocked (the storage can't be read)
  let guard = null;       // a save that must be copied before anything may overwrite it
  let failed = false;     // the last save didn't work
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // the parts a game can't do without; small parts an early save may not have are filled in
  const sound = g => Number.isFinite(g.day) && Number.isFinite(g.money) && isObj(g.today) && Array.isArray(g.journal);
  function fillIn(g) {
    for (const k of ['cards', 'hearts', 'done', 'talked', 'jobs', 'jobsToday', 'flags', 'stats']) if (!isObj(g[k])) g[k] = {};
    for (const k of ['items', 'chunks', 'amounts', 'orders', 'did']) if (!Array.isArray(g.today[k])) g.today[k] = [];
    return g;
  }
  // raw text → { kind: ok | old | newer | unreadable, g }
  function read(raw) {
    try {
      const g = JSON.parse(raw);
      if (!isObj(g) || !Number.isFinite(g.v)) return { kind: 'unreadable' };
      if (g.v > VERSION) return { kind: 'newer' };
      if (g.v === VERSION) return sound(g) ? { kind: 'ok', g: fillIn(g) } : { kind: 'unreadable' };
      const m = migrate(g);
      return m && sound(m) ? { kind: 'old', g: fillIn(m) } : { kind: 'unreadable' };
    } catch (e) { return { kind: 'unreadable' }; }
  }
  // every copy, newest first: { key, raw, time (0 = not known), kind, g }
  function copies() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key !== OLD && !key.startsWith(COPY)) continue;
        const raw = get(key);
        if (raw) out.push({ key, raw, time: key === OLD ? 0 : Number(key.slice(COPY.length)) || 0, ...read(raw) });
      }
    } catch (e) { }
    return out.sort((a, b) => b.time - a.time);
  }
  const drop = key => { try { localStorage.removeItem(key); } catch (e) { } };
  // copies that are exactly the same: keep the newest one
  function dropSame() { const seen = new Set(); copies().forEach(c => { if (c.key !== OLD && seen.has(c.raw)) drop(c.key); else seen.add(c.raw); }); }
  // keep the newest KEEP readable copies and the one that got furthest. Unreadable or newer ones and KEY_old are never removed
  function prune() {
    dropSame();
    const list = copies().filter(c => c.key !== OLD && c.g);
    const furthest = list.reduce((a, c) => !a || c.g.day > a.g.day ? c : a, null);
    list.slice(KEEP).forEach(c => { if (c !== furthest) drop(c.key); });
  }
  // true when a copy of this save is safely stored (one is enough: the same save is never copied twice)
  function backup(raw) {
    if (copies().some(c => c.raw === raw)) return true;
    let t = Date.now();
    while (get(COPY + t) != null) t++;
    const write = () => { try { localStorage.setItem(COPY + t, raw); return get(COPY + t) === raw; } catch (e) { return false; } };
    if (!write()) { dropSame(); if (!write()) return false; }
    prune();
    return true;
  }

  /* ---------- load and save ---------- */
  function load() {
    let raw = null;
    guard = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { status = 'blocked'; return null; }
    if (!raw) { status = 'none'; return null; }
    const r = read(raw);
    if (r.kind === 'ok') { status = 'ok'; return r.g; }
    if (!frozen && !backup(raw)) guard = raw;
    if (r.kind === 'old') { status = 'ok'; save(r.g); return r.g; }
    status = r.kind;
    return null;
  }
  // puts the current save aside as a copy; false = it couldn't be copied, so it must not be replaced
  function keep() {
    let raw;
    try { raw = localStorage.getItem(KEY); } catch (e) { return false; }
    return !raw || backup(raw);
  }
  // true = saved
  function save(g) {
    if (frozen) return true;
    failed = !put(g);
    return !failed;
  }
  function put(g) {
    if (status === 'blocked') { // what is in the storage was never seen: copy it before writing over it
      if (!keep()) return false;
      status = 'ok';
    }
    if (guard != null) { if (!backup(guard)) return false; guard = null; }
    try { const raw = JSON.stringify(g); localStorage.setItem(KEY, raw); return get(KEY) === raw; } catch (e) { return false; }
  }
  // for a new game: copy the save, then take it away. false = it couldn't be copied, and nothing changed
  function clear() {
    if (frozen) return true;
    if (!keep()) return false;
    try { localStorage.removeItem(KEY); } catch (e) { return false; }
    guard = null; status = 'none';
    return true;
  }
  // puts a copy back as the save (the save now is copied first). The page must reload after this: nothing is saved any more
  function restore(key) {
    if (frozen) return false;
    const raw = get(key);
    if (!raw || !read(raw).g || !keep()) return false;
    try { localStorage.setItem(KEY, raw); } catch (e) { return false; }
    if (get(KEY) !== raw) return false;
    frozen = true;
    return true;
  }
  return { load, save, clear, keep, restore, copies, fresh, blankDay, migrate, status: () => status, failed: () => failed, readOnly: () => { frozen = true; }, isReadOnly: () => frozen };
})();
