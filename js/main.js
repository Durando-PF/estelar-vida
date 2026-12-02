/* Estelar Vida: title screen and settings. Starts the day (step 2) or a single test shift (step 1). */
'use strict';
const SET_KEY = 'estelar_vida_settings';
const SET = Object.assign({ sound: true, voice: true, playerG: 'm', slot: 'manha' }, JSON.parse(localStorage.getItem(SET_KEY) || '{}'));
function applySettings() { SFX.on = SET.sound; TTS.on = SET.voice; localStorage.setItem(SET_KEY, JSON.stringify(SET)); }
applySettings();

function settings() {
  const s = $('#settings');
  const row = (label, key, opts) => `<div class="set-row"><span>${label}</span><div class="seg">${opts.map(([v, t]) =>
    `<button data-k="${key}" data-v="${v}" class="${String(SET[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
  s.innerHTML = `<div class="sheet-card"><h3>Settings</h3>
    ${row('Sound effects', 'sound', [[true, 'On'], [false, 'Off']])}
    ${row('Voices', 'voice', [[true, 'On'], [false, 'Off']])}
    ${row('I say “thank you” as', 'playerG', [['m', 'obrigado'], ['f', 'obrigada']])}
    ${row('Test shift time of day', 'slot', [['manha', 'Morning'], ['tarde', 'Afternoon'], ['noite', 'Evening']])}
    <p class="hint">${TTS.ok ? (TTS.voice ? 'Voice: ' + esc(TTS.voice.name) : 'No Portuguese voice found on this device.') : 'This browser has no text-to-speech.'}</p>
    <button class="primary wide" id="set-close">Done</button></div>`;
  s.hidden = false;
  s.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
    const v = b.dataset.v; SET[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; applySettings(); settings();
  });
  $('#set-close').onclick = () => { s.hidden = true; };
}
$('#gear').onclick = settings;

function title() {
  hush(); U.keys = {}; U.skip = null;
  $('#hud-shift').innerHTML = ''; $('#hud-day').innerHTML = ''; $('#hud-day').hidden = false; $('#clock').textContent = ''; $('#sign').textContent = 'Estelar Vida';
  const g = Save.load();
  $('#screen').innerHTML = `<div class="title">
    <div class="title-art">${backdrop('manha')}</div>
    <h1>Um dia no bairro</h1>
    <p class="lead">Gameplay prototype: one day of work, school and rent in São Paulo.</p>
    <ul class="howto">
      <li>☀️ Two slots a day: work a <b>padaria shift</b> or take a <b>class</b>.</li>
      <li>📚 The class unlocks cash customers and a new reply.</li>
      <li>🏠 Rent is due in the evening: R$ ${C.day.rent}. You start with R$ ${C.day.startMoney}.</li>
      <li>📔 The journal lists the words you met. Sleeping saves.</li>
    </ul>
    ${g ? `<button class="primary wide" id="cont">Continue · day ${g.day}</button><button class="ghost wide" id="newg">New game</button>`
      : '<button class="primary wide" id="newg">Start day 1</button>'}
    <button class="linkbtn" id="quick">Just play one shift (test)</button></div>`;
  let armed = false;
  $('#newg').onclick = () => {
    if (g && !armed) { armed = true; $('#newg').textContent = 'Tap again to start over (your save is kept as a backup)'; return; }
    primeSpeech(); if (g) Save.clear(); Day.resume(Save.fresh(), title);
  };
  if (g) $('#cont').onclick = () => { primeSpeech(); Day.resume(g, title); };
  $('#quick').onclick = () => { primeSpeech(); quickShift(); };
}
function primeSpeech() { try { if (TTS.ok) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } }
function quickShift() {
  Shift.start({ slot: SET.slot, types: [1, 2, 3], cards: { numeros: true }, playerG: SET.playerG, doneLabel: 'Back to the title screen', done: () => title() });
}
title();
