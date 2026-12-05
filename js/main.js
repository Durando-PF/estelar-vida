/* Estelar Vida: title screen and settings. Starts the day (step 2) or a single test shift (step 1). */
'use strict';
const SET_KEY = 'estelar_vida_settings';
// damaged or blocked settings: play with the normal ones
function readSettings() { try { const x = JSON.parse(localStorage.getItem(SET_KEY)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
const SET = Object.assign({ sound: true, voice: true, slot: 'manha', motion: 'full', traffic: true, city: true }, readSettings());
// older saves: the "I say thank you as" setting is gone (the player is always a man, VID-013); its stored value is dropped
delete SET.playerG;
if (SET.motion === 'auto') SET.motion = 'full'; // older saves: Full is the normal intro, whatever the device asks for (the owner's choice)
// returns false when the settings couldn't be saved (they still work until the page closes)
function applySettings() {
  SFX.on = SET.sound; TTS.on = SET.voice; document.body.classList.toggle('traffic-off', !SET.traffic);
  try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); return true; } catch (e) { return false; }
}
applySettings();

// load the main character's faces ahead of time, so changing face never blinks
const FACES = Object.values(C.day.PEOPLE.me.moods).map(src => { const i = new Image(); i.src = src; return i; });
// the places for this time of day are loaded when the map opens, so a place is already painted when you walk in (and your morning room, for waking up)
const SCENES = {};
const loadPlaces = slot => [...C.day.PLACES.map(p => (p.pics && p.pics[slot]) || p.pic), C.day.PLACES.find(p => p.id === 'casa').pics.manha].forEach(src => { if (src && !SCENES[src]) { SCENES[src] = new Image(); SCENES[src].src = src; } });

const NOT_KEPT = 'The storage on this device is full or blocked.';
function settings(note) {
  const s = $('#settings');
  const row = (label, key, opts) => `<div class="set-row"><span>${label}</span><div class="seg">${opts.map(([v, t]) =>
    `<button data-k="${key}" data-v="${v}" class="${String(SET[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
  s.innerHTML = `<div class="sheet-card"><h3>Settings</h3>
    ${row('Sound effects', 'sound', [[true, 'On'], [false, 'Off']])}
    ${row('Voices', 'voice', [[true, 'On'], [false, 'Off']])}
    ${row('Intro animation', 'motion', [['full', 'Full'], ['calm', 'Calm']])}
    ${row('City sounds on the map', 'city', [[true, 'On'], [false, 'Off']])}
    ${row('Moving traffic', 'traffic', [[true, 'On'], [false, 'Off']])}
    ${row('Test shift time of day', 'slot', [['manha', 'Morning'], ['tarde', 'Afternoon'], ['noite', 'Evening']])}
    <p class="hint">${TTS.ok ? (TTS.voice ? 'Voice: ' + esc(TTS.voice.name) : 'No Portuguese voice found on this device.') : 'This browser has no text-to-speech.'}</p>
    ${Review.unknown.list().length ? `<div class="set-row"><span>Night answers not understood (${Review.unknown.list().length})<small class="hint">Only on this device</small></span><div class="seg"><button id="unk-copy">Copy</button><button id="unk-clear">Clear</button></div></div>` : ''}
    ${!Save.isReadOnly() && Save.copies().length ? '<div class="set-row"><span>Older saves</span><div class="seg"><button id="set-restore">Restore…</button></div></div>' : ''}
    ${typeof note === 'string' ? `<p class="set-warn">⚠️ ${esc(note)}</p>` : ''}
    <button class="primary wide" id="set-close">Done</button></div>`;
  s.hidden = false;
  if ($('#set-restore')) $('#set-restore').onclick = restoreSheet;
  s.querySelectorAll('.seg button[data-k]').forEach(b => b.onclick = () => {
    const v = b.dataset.v; SET[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; settings(applySettings() ? null : 'This setting works now, but could not be saved. ' + NOT_KEPT);
  });
  $('#set-close').onclick = () => { s.hidden = true; };
  if ($('#unk-copy')) {
    $('#unk-copy').onclick = async () => { try { await navigator.clipboard.writeText(Review.unknown.text()); $('#unk-copy').textContent = 'Copied'; } catch (e) { $('#unk-copy').textContent = "Can't copy"; } };
    $('#unk-clear').onclick = () => { Review.unknown.clear(); settings(); };
  }
}
$('#gear').onclick = () => settings();
// older saves: pick one, confirm, and it becomes the game (the game now is kept as a copy first)
function restoreSheet() {
  const s = $('#settings'), list = Save.copies();
  const when = c => c.time ? new Date(c.time).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'older copy';
  const what = c => c.g ? `Day ${c.g.day} · ${reais(c.g.money)}` : c.kind === 'newer' ? 'From a newer version of the game' : 'Damaged, cannot be read';
  const show = (html, back) => { s.innerHTML = `<div class="sheet-card">${html}</div>`; s.hidden = false; s.querySelector('.back').onclick = back; };
  show(`<h3>Older saves</h3>${list.map((c, i) => `<button class="choice${c.g ? '' : ' locked'}" data-i="${i}"${c.g ? '' : ' disabled'}><span class="t">${esc(what(c))}<small>Copied: ${esc(when(c))}</small></span></button>`).join('')}
    <button class="ghost wide back">Back</button>`, () => settings());
  s.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    const c = list[+b.dataset.i];
    show(`<h3>Restore this save?</h3><p>${esc(what(c))}<br><small>Copied: ${esc(when(c))}</small></p>
      <p>It replaces your game. Your game as last saved is kept as a copy first, so you can go back.</p>
      <p class="set-warn" id="rs-bad" hidden></p><button class="primary wide" id="rs-yes">Restore</button><button class="ghost wide back">Cancel</button>`, restoreSheet);
    $('#rs-yes').onclick = () => {
      if (Save.restore(c.key)) return location.reload();
      $('#rs-bad').hidden = false; $('#rs-bad').textContent = '⚠️ Not restored. Nothing was changed. ' + NOT_KEPT;
    };
  });
}

// what to say on the title screen when the save can't be used
function saveNote() {
  return { unreadable: 'Your save is damaged and cannot be opened.', newer: 'Your save is from a newer version of the game. Try reloading this page.',
    blocked: 'This browser is blocking storage, so your game cannot be saved here.' }[Save.status()] || '';
}
function title() {
  hush(); U.keys = {}; U.skip = null;
  $('#hud-shift').innerHTML = ''; $('#hud-day').innerHTML = ''; $('#hud-day').hidden = false; $('#clock').textContent = ''; $('#phone').hidden = true;
  const g = Save.load();
  const held = Save.status() === 'unreadable' || Save.status() === 'newer'; // a save is there, but it can't be opened
  const T = C.intro.title, still = SET.motion === 'calm';
  $('#sign').textContent = '';
  $('#screen').innerHTML = `<div class="title${still ? ' still' : ''}">
    <div class="title-art" aria-hidden="true"><img class="t-warp" src="art/intro/warp.webp" alt=""><img class="t-ship" src="art/intro/ship.webp" alt=""></div>
    <div class="title-text"><h1>${esc(T.name)}</h1><p class="lead">${esc(T.lead)}</p>
    ${saveNote() ? `<p class="set-warn">⚠️ ${saveNote()}</p>` : ''}<p class="set-warn" id="t-bad" hidden></p>
    ${g ? `<button class="primary wide" id="cont">Continue · day ${g.day}</button><button class="ghost wide" id="newg">New game</button>`
      : '<button class="primary wide" id="newg">Start day 1</button>'}
    ${!g && !Save.isReadOnly() && Save.copies().some(c => c.g) ? '<button class="ghost wide" id="t-restore">Restore an older save</button>' : ''}
    <div class="title-links"><button class="linkbtn" id="how">${esc(T.howBtn)}</button><button class="linkbtn" id="quick">Just play one shift</button>
    <a class="linkbtn" href="https://patrickcharlesflynn.com/estelar-pt/">◂ Estelar: Português</a></div></div></div>`;
  $('#how').onclick = () => {
    const sh = $('#settings');
    sh.innerHTML = `<div class="sheet-card"><h3>${esc(T.howBtn)}</h3><ul class="howto">${T.how.map(h =>
      `<li><span>${h.icon}</span><span>${esc(fill(h.text, { rent: reais(C.day.rent), money: reais(C.day.startMoney) }))}</span></li>`).join('')}</ul>
      <button class="primary wide" id="how-close">${esc(T.close)}</button></div>`;
    sh.hidden = false;
    $('#how-close').onclick = () => { sh.hidden = true; };
  };
  if ($('#t-restore')) $('#t-restore').onclick = restoreSheet;
  let armed = false;
  $('#newg').onclick = () => {
    if ((g || held) && !armed) { armed = true; $('#newg').textContent = 'Tap again to start over (your save is kept as a backup)'; return; }
    // no copy, no new game: the save is never replaced without one. (Storage that can't be read at all: play without saving.)
    const bad = () => { const p = $('#t-bad'); p.hidden = false; p.textContent = '⚠️ New game not started: your save could not be copied first. ' + NOT_KEPT; };
    if (!Save.isReadOnly() && Save.status() !== 'blocked' && !Save.keep()) return bad();
    // the old save is only put aside once the intro is over, so closing the page during it loses nothing
    Intro.play(() => {
      if (!Save.clear() && Save.status() !== 'blocked') { title(); return bad(); }
      Day.resume(Save.fresh(), title);
    });
  };
  if (g) $('#cont').onclick = () => { Day.resume(g, title); };
  $('#quick').onclick = () => { quickShift(); };
}
// development mode: a bar to skip real days (only the date: the game day, money and story don't move)
if (DEV) {
  const bar = el('div', 'devbar'); $('#top').after(bar);
  const draw = () => {
    const n = DevDays.get();
    bar.innerHTML = `<b>DEV</b><span>${today().toDateString()}${n ? ` (+${n})` : ''}</span><button data-n="1">+1 day</button><button data-n="7">+7</button><button data-n="0"${n ? '' : ' disabled'}>Reset</button>`;
    bar.querySelectorAll('button').forEach(b => b.onclick = () => { const k = +b.dataset.n; DevDays.set(k ? DevDays.get() + k : 0); draw(); });
  };
  draw();
}
function quickShift() {
  Shift.start({ slot: SET.slot, types: [1, 2, 3], cards: { numeros: true }, doneLabel: 'Back to the title screen', done: () => title() });
}
title();
