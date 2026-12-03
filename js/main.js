/* Estelar Vida: title screen and settings. Starts the day (step 2) or a single test shift (step 1). */
'use strict';
const SET_KEY = 'estelar_vida_settings';
const SET = Object.assign({ sound: true, voice: true, playerG: 'm', slot: 'manha', motion: 'full', traffic: true, city: true }, JSON.parse(localStorage.getItem(SET_KEY) || '{}'));
if (SET.motion === 'auto') SET.motion = 'full'; // older saves: Full is the normal intro, whatever the device asks for (the owner's choice)
function applySettings() { SFX.on = SET.sound; TTS.on = SET.voice; document.body.classList.toggle('traffic-off', !SET.traffic); localStorage.setItem(SET_KEY, JSON.stringify(SET)); }
applySettings();

// load the main character's faces ahead of time, so changing face never blinks
const FACES = Object.values(C.day.PEOPLE.me.moods).map(src => { const i = new Image(); i.src = src; return i; });
// and the places, so a place is already painted when you walk in
const SCENES = C.day.PLACES.flatMap(p => p.pics ? [...Object.values(p.pics), ...(Object.keys(p.pics).length < 3 ? [p.pic] : [])] : [p.pic]).filter(Boolean).map(src => { const i = new Image(); i.src = src; return i; });

function settings() {
  const s = $('#settings');
  const row = (label, key, opts) => `<div class="set-row"><span>${label}</span><div class="seg">${opts.map(([v, t]) =>
    `<button data-k="${key}" data-v="${v}" class="${String(SET[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
  s.innerHTML = `<div class="sheet-card"><h3>Settings</h3>
    ${row('Sound effects', 'sound', [[true, 'On'], [false, 'Off']])}
    ${row('Voices', 'voice', [[true, 'On'], [false, 'Off']])}
    ${row('I say “thank you” as', 'playerG', [['m', 'obrigado'], ['f', 'obrigada']])}
    ${row('Intro animation', 'motion', [['full', 'Full'], ['calm', 'Calm']])}
    ${row('City sounds on the map', 'city', [[true, 'On'], [false, 'Off']])}
    ${row('Moving traffic', 'traffic', [[true, 'On'], [false, 'Off']])}
    ${row('Test shift time of day', 'slot', [['manha', 'Morning'], ['tarde', 'Afternoon'], ['noite', 'Evening']])}
    <p class="hint">${TTS.ok ? (TTS.voice ? 'Voice: ' + esc(TTS.voice.name) : 'No Portuguese voice found on this device.') : 'This browser has no text-to-speech.'}</p>
    ${Review.unknown.list().length ? `<div class="set-row"><span>Night answers not understood (${Review.unknown.list().length})<small class="hint">Only on this device</small></span><div class="seg"><button id="unk-copy">Copy</button><button id="unk-clear">Clear</button></div></div>` : ''}
    <button class="primary wide" id="set-close">Done</button></div>`;
  s.hidden = false;
  s.querySelectorAll('.seg button[data-k]').forEach(b => b.onclick = () => {
    const v = b.dataset.v; SET[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; applySettings(); settings();
  });
  $('#set-close').onclick = () => { s.hidden = true; };
  if ($('#unk-copy')) {
    $('#unk-copy').onclick = async () => { try { await navigator.clipboard.writeText(Review.unknown.text()); $('#unk-copy').textContent = 'Copied'; } catch (e) { $('#unk-copy').textContent = "Can't copy"; } };
    $('#unk-clear').onclick = () => { Review.unknown.clear(); settings(); };
  }
}
$('#gear').onclick = settings;

function title() {
  hush(); U.keys = {}; U.skip = null;
  $('#hud-shift').innerHTML = ''; $('#hud-day').innerHTML = ''; $('#hud-day').hidden = false; $('#clock').textContent = ''; $('#phone').hidden = true;
  const g = Save.load();
  const T = C.intro.title, still = SET.motion === 'calm';
  $('#sign').textContent = '';
  $('#screen').innerHTML = `<div class="title${still ? ' still' : ''}">
    <div class="title-art" aria-hidden="true"><img class="t-warp" src="art/intro/warp.webp" alt=""><img class="t-ship" src="art/intro/ship.webp" alt=""></div>
    <div class="title-text"><h1>${esc(T.name)}</h1><p class="lead">${esc(T.lead)}</p>
    ${g ? `<button class="primary wide" id="cont">Continue · day ${g.day}</button><button class="ghost wide" id="newg">New game</button>`
      : '<button class="primary wide" id="newg">Start day 1</button>'}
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
  let armed = false;
  $('#newg').onclick = () => {
    if (g && !armed) { armed = true; $('#newg').textContent = 'Tap again to start over (your save is kept as a backup)'; return; }
    // the old save is only put aside once the intro is over, so closing the page during it loses nothing
    Intro.play(() => { if (g) Save.clear(); Day.resume(Save.fresh(), title); });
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
  Shift.start({ slot: SET.slot, types: [1, 2, 3], cards: { numeros: true }, playerG: SET.playerG, doneLabel: 'Back to the title screen', done: () => title() });
}
title();
