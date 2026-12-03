/* Estelar Vida: the map's city sounds, made with WebAudio (no files): a low traffic hum, cars passing,
   and by time of day: a calm morning (birds, a bus now and then),
   a busier afternoon, and the evening rush (engines waiting, horns, motorbikes, a far-off siren, crickets). They fade in on the map, fade out when
   you leave it or hide the page, and follow Settings → City sounds. Quiet on purpose. */
'use strict';
const CityAudio = (() => {
  const VOLUME = 1;
  let out = null, screen = null, slot = 'manha', timer = 0, noise = null, next = {};
  const ctx = () => SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)();
  const rnd = (a, b) => a + Math.random() * (b - a);
  function loop(a, type, freq, vol, q) { // endless filtered noise
    if (!noise) {
      noise = a.createBuffer(1, a.sampleRate * 4, a.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 0.5; g.gain.value = vol;
    s.connect(f); f.connect(g); s.start(0, Math.random() * 4);
    return { s, f, g };
  }
  function pan(a, v) { const p = a.createStereoPanner ? a.createStereoPanner() : a.createGain(); if (p.pan) p.pan.value = v; p.connect(out.gain); return p; }
  function tone(a, dest, type, f0, f1, t, d, vol) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, d / 3)); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05);
  }
  const SOUNDS = {
    car(a, t) { // a soft whoosh from one side to the other
      const d = rnd(3, 5), side = Math.random() < .5 ? -1 : 1, n = loop(a, 'bandpass', 300, 0, .7), p = pan(a, -.8 * side);
      n.g.gain.setValueAtTime(0, t); n.g.gain.linearRampToValueAtTime(rnd(.07, .13), t + d / 2); n.g.gain.linearRampToValueAtTime(0, t + d);
      n.f.frequency.setValueAtTime(260, t); n.f.frequency.linearRampToValueAtTime(620, t + d / 2); n.f.frequency.linearRampToValueAtTime(220, t + d);
      if (p.pan) p.pan.linearRampToValueAtTime(.8 * side, t + d);
      n.g.connect(p); n.s.stop(t + d + .1);
    },
    horn(a, t) { // short and far away
      const p = pan(a, rnd(-.7, .7)), f = a.createBiquadFilter(), n = Math.random() < .5 ? 2 : 1;
      f.type = 'lowpass'; f.frequency.value = 900; f.connect(p);
      for (let i = 0; i < n; i++) [392, 494].forEach(h => tone(a, f, 'sawtooth', h, h * .995, t + i * .28, .18, .014));
    },
    bus(a, t) { // a low engine, then the hiss of its brakes
      const d = 4.5, n = loop(a, 'lowpass', 220, 0), p = pan(a, rnd(-.5, .5)), h = loop(a, 'highpass', 2500, 0);
      n.g.gain.setValueAtTime(0, t); n.g.gain.linearRampToValueAtTime(.3, t + 2); n.g.gain.linearRampToValueAtTime(0, t + d);
      h.g.gain.setValueAtTime(0, t + 3.2); h.g.gain.linearRampToValueAtTime(.02, t + 3.3); h.g.gain.linearRampToValueAtTime(0, t + 4.1);
      n.g.connect(p); h.g.connect(p); n.s.stop(t + d + .1); h.s.stop(t + d + .1);
    },
    moto(a, t) { // buzzes past, lower as it goes away
      const side = Math.random() < .5 ? -1 : 1, p = pan(a, -.9 * side), f = a.createBiquadFilter(), o = a.createOscillator(), g = a.createGain(), d = 2.6;
      f.type = 'lowpass'; f.frequency.value = 700; o.type = 'sawtooth';
      o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(185, t + d * .45); o.frequency.linearRampToValueAtTime(115, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + d * .5); g.gain.linearRampToValueAtTime(0, t + d);
      if (p.pan) { p.pan.setValueAtTime(-.9 * side, t); p.pan.linearRampToValueAtTime(.9 * side, t + d); }
      o.connect(f); f.connect(g); g.connect(p); o.start(t); o.stop(t + d + .1);
    },
    siren(a, t) { // very far away
      const p = pan(a, rnd(-.8, .8)), f = a.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 900; f.connect(p);
      for (let i = 0; i < 5; i++) { const v = .009 * [.4, .8, 1, .8, .4][i]; tone(a, f, 'triangle', 560, 880, t + i * 1.3, .65, v); tone(a, f, 'triangle', 880, 560, t + i * 1.3 + .65, .65, v); }
    },
    bird(a, t) {
      const p = pan(a, rnd(-.9, .9)), base = rnd(2300, 3200), n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(a, p, 'sine', base * rnd(.95, 1.1), base * rnd(1.1, 1.3), t + i * rnd(.13, .17), .09, .016);
    },
    cricket(a, t) {
      const p = pan(a, rnd(-.8, .8));
      for (let i = 0; i < 4; i++) tone(a, p, 'sine', 4300, 4250, t + i * .07, .045, .007);
    }
  };
  // how many seconds between sounds, by time of day
  const EVERY = {
    manha: { car: [8, 16], bus: [15, 30], bird: [1.5, 4], horn: [60, 120] },
    tarde: { car: [3, 7], bus: [18, 35], horn: [14, 30], bird: [8, 16] },
    noite: { car: [5, 10], bus: [12, 25], horn: [2.5, 7], moto: [5, 11], siren: [35, 70], cricket: [4, 8] }
  };
  // the steady sound under everything: street hum, air, and waiting engines
  const BED = { manha: [.15, .025, 0], tarde: [.3, .045, 0], noite: [.36, .05, .03] };
  const HORNS_CALM = 30; // after this many seconds in the evening the horns come less often

  function stop() {
    if (!out) return;
    const o = out, a = SFX.ctx; out = null;
    o.gain.gain.cancelScheduledValues(a.currentTime); o.gain.gain.setTargetAtTime(0, a.currentTime, .15);
    setTimeout(() => { o.hum.s.stop(); o.hiss.s.stop(); o.idle.forEach(x => x.stop()); o.gain.disconnect(); }, 1200);
  }
  function play() {
    const a = ctx();
    if (a.state !== 'running') { a.resume().catch(() => { }); return; } // the browser allows sound after the first tap
    const gain = a.createGain(), [b0, b1, b2] = BED[slot], hum = loop(a, 'lowpass', 180, b0), hiss = loop(a, 'bandpass', 480, b1);
    gain.gain.value = 0; gain.gain.setTargetAtTime(VOLUME, a.currentTime, .8); gain.connect(a.destination);
    hum.g.connect(gain); hiss.g.connect(gain);
    const low = a.createBiquadFilter(), ig = a.createGain();
    low.type = 'lowpass'; low.frequency.value = 260; ig.gain.value = b2; low.connect(ig); ig.connect(gain);
    const idle = b2 ? [58, 63, 71].map(f => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(low); o.start(); return o; }) : [];
    out = { gain, hum, hiss, idle, since: a.currentTime }; next = {};
    for (const k in EVERY[slot]) next[k] = a.currentTime + rnd(.5, EVERY[slot][k][1] / 2);
  }
  function check() {
    const here = screen && screen.isConnected;
    if (!here || SET.city === false || document.hidden) stop(); else if (!out) play();
    if (!here) { clearInterval(timer); timer = 0; return; }
    if (!out) return;
    const t = SFX.ctx.currentTime;
    for (const k in next) if (t >= next[k]) { SOUNDS[k](SFX.ctx, t + .02); next[k] = t + rnd(...EVERY[slot][k]) * (k === 'horn' && slot === 'noite' && t - out.since > HORNS_CALM ? 5 : 1); }
  }
  function start(el, s) {
    if (out && slot !== s) stop();
    screen = el; slot = EVERY[s] ? s : 'manha';
    if (!timer) timer = setInterval(check, 200);
    try { check(); } catch (e) { clearInterval(timer); timer = 0; }
  }
  return { start, get out() { return out && out.gain; } };
})();
document.addEventListener('visibilitychange', () => { if (document.hidden && CityAudio.out) CityAudio.out.gain.setTargetAtTime(0, SFX.ctx.currentTime, .05); });
