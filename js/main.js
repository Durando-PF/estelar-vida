/* Estelar Vida: start screen and settings. Step 1 of the prototype: one padaria shift. */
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
    ${row('Time of day (test)', 'slot', [['manha', 'Morning'], ['tarde', 'Afternoon'], ['noite', 'Evening']])}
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
  $('#hud-shift').innerHTML = ''; $('#clock').textContent = ''; $('#sign').textContent = 'Estelar Vida';
  $('#screen').innerHTML = `<div class="title">
    <div class="title-art">${backdrop(SET.slot)}</div>
    <h1>Padaria</h1>
    <p class="lead">Prototype, step 1: one shift at the counter.</p>
    <ul class="howto">
      <li>🏷️ Someone points at an item: <b>say the price</b>.</li>
      <li>🧺 Someone orders: <b>pick it from the shelf</b>.</li>
      <li>💵 Someone pays cash: <b>say the total, make change</b>.</li>
      <li>🙂 Greet and say goodbye <b>politely</b> for bigger tips.</li>
    </ul>
    <p class="hint">🔊 hear again · 🐢 slowly · EN translate (limited) · keys 1–4 and Enter work on desktop</p>
    <button class="primary wide" id="go">Start the shift</button></div>`;
  $('#go').onclick = () => { primeSpeech(); startShift(); };
}
function primeSpeech() { try { if (TTS.ok) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } }
function startShift() {
  Shift.start({
    slot: SET.slot, types: [1, 2, 3], cards: { numeros: true }, playerG: SET.playerG,
    doneLabel: 'Back to the start', done: () => title()
  });
}
title();
