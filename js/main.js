/* Estelar Vida: title screen and settings. Starts the day (step 2) or a single test shift (step 1). */
'use strict';
const SET_KEY = 'estelar_vida_settings';
const SET = Object.assign({ sound: true, voice: true, playerG: 'm', slot: 'manha', motion: 'auto', traffic: true }, JSON.parse(localStorage.getItem(SET_KEY) || '{}'));
function applySettings() { SFX.on = SET.sound; TTS.on = SET.voice; document.body.classList.toggle('traffic-off', !SET.traffic); localStorage.setItem(SET_KEY, JSON.stringify(SET)); }
applySettings();

function settings() {
  const s = $('#settings');
  const row = (label, key, opts) => `<div class="set-row"><span>${label}</span><div class="seg">${opts.map(([v, t]) =>
    `<button data-k="${key}" data-v="${v}" class="${String(SET[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
  s.innerHTML = `<div class="sheet-card"><h3>Settings</h3>
    ${row('Sound effects', 'sound', [[true, 'On'], [false, 'Off']])}
    ${row('Voices', 'voice', [[true, 'On'], [false, 'Off']])}
    ${row('I say “thank you” as', 'playerG', [['m', 'obrigado'], ['f', 'obrigada']])}
    ${row('Intro animation', 'motion', [['auto', 'Auto'], ['full', 'Full'], ['calm', 'Calm']])}
    ${row('Moving traffic', 'traffic', [[true, 'On'], [false, 'Off']])}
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
  $('#hud-shift').innerHTML = ''; $('#hud-day').innerHTML = ''; $('#hud-day').hidden = false; $('#clock').textContent = ''; $('#sign').textContent = 'Estelar Vida'; $('#phone').hidden = true;
  const g = Save.load();
  $('#screen').innerHTML = `<div class="title">
    <div class="title-art">${backdrop('manha')}</div>
    <h1>Um dia no bairro</h1>
    <p class="lead">Gameplay prototype: a new life in São Paulo.</p>
    <ul class="howto">
      <li>🌀 Your ship hit a rift. You're in São Paulo now, and Customs wants R$ 5.000 before you can leave.</li>
      <li>🗺️ Walk around São Paulo: your room in Bela Vista, the padaria, Ibirapuera Park, Avenida Paulista, Liberdade, the Mercadão…</li><li>❔ Stuck on an answer? Tap Help for the English and a grammar tip. 📱 Your phone shows what to do next.</li>
      <li>💬 Talk to people. They teach you phrases and offer side jobs.</li>
      <li>🥖 A shift, a side job or a nap uses the morning, afternoon or evening, and ⚡ energy. Food gives energy back.</li>
      <li>🏠 Rent at night: R$ ${C.day.rent}. You start with R$ ${C.day.startMoney}.</li>
    </ul>
    ${g ? `<button class="primary wide" id="cont">Continue · day ${g.day}</button><button class="ghost wide" id="newg">New game</button>`
      : '<button class="primary wide" id="newg">Start day 1</button>'}
    <button class="linkbtn" id="quick">Just play one shift (test)</button>
    <a class="linkbtn backlink" href="https://patrickcharlesflynn.com/estelar-pt/">◂ Back to Estelar: Português</a></div>`;
  let armed = false;
  $('#newg').onclick = () => {
    if (g && !armed) { armed = true; $('#newg').textContent = 'Tap again to start over (your save is kept as a backup)'; return; }
    // the old save is only put aside once the intro is over, so closing the page during it loses nothing
    Intro.play(() => { if (g) Save.clear(); Day.resume(Save.fresh(), title); });
  };
  if (g) $('#cont').onclick = () => { Day.resume(g, title); };
  $('#quick').onclick = () => { quickShift(); };
}
function quickShift() {
  Shift.start({ slot: SET.slot, types: [1, 2, 3], cards: { numeros: true }, playerG: SET.playerG, doneLabel: 'Back to the title screen', done: () => title() });
}
title();
