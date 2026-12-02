/* Estelar Vida: the opening intro (new games only). The ship flies, a warp swallows it, the council gives you your task,
   you open your eyes in the room.
   It covers the page, then calls done(), which starts the day underneath while the cover fades away.
   Calm version (reduced motion, or Settings → Intro animation): the warp turns slowly and the ship glides in; no shake, zoom, spin, flash or blinking. */
'use strict';
const Intro = (() => {
  const ART = { ship: 'art/intro/ship.webp', warp: 'art/intro/warp.webp', room: 'art/room.webp', council: 'art/intro/council.webp' };

  function play(done) {
    const T = C.intro, calm = SET.motion === 'calm' || (SET.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const root = el('div', 'intro' + (calm ? ' calm' : ''));
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Intro');
    root.innerHTML = `<div class="in-space"><canvas></canvas><img class="in-warp" src="${ART.warp}" alt=""><div class="in-ship"><img src="${ART.ship}" alt=""></div></div>
      <div class="in-flash"></div>
      <div class="in-council" hidden><div class="in-hall"><img src="${ART.council}" alt=""><img class="in-suit" src="${T.council.faces[T.council.lines[0].mood]}" alt="">
        <div class="in-bubble" aria-live="polite"><small></small><p></p></div></div>
        <div class="in-talk"><button class="primary wide">${esc(T.council.next)} ▸</button></div></div>
      <div class="in-wake"><div class="in-room"><img src="${ART.room}" alt=""></div></div>
      <div class="in-cap" aria-live="polite"></div><button class="in-skip">${esc(T.skip)} ›</button>`;
    document.body.append(root);
    const q = s => root.querySelector(s), space = q('.in-space'), ship = q('.in-ship'), warp = q('.in-warp'), cap = q('.in-cap');
    let over = false, raf = 0;
    const timers = [], anims = [];
    const later = (ms, f) => timers.push(setTimeout(() => { if (!over) f(); }, ms));
    const anim = (e, frames, o) => { const a = e.animate(frames, Object.assign({ fill: 'both', easing: 'ease-in-out' }, o)); anims.push(a); return a; };
    let sound = audio();
    // load every council face ahead of time, so changing face never blinks
    const faces = Object.values(T.council.faces).map(src => { const i = new Image(); i.src = src; return i; });

    function end(skipped) {
      if (over) return;
      over = true;
      timers.forEach(clearTimeout); removeEventListener('keydown', keys, true); sound.stop();
      const out = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: skipped ? 250 : 700, fill: 'forwards' });
      root.style.pointerEvents = 'none';
      q('.in-skip').blur();
      done();
      out.onfinish = () => { cancelAnimationFrame(raf); anims.forEach(a => a.cancel()); root.remove(); };
    }
    // keys belong to the intro while it plays; Esc skips (Enter and Space press the focused Skip button)
    const keys = e => { e.stopPropagation(); if (e.key === 'Escape') end(true); };
    addEventListener('keydown', keys, true);
    q('.in-skip').onclick = () => end(true);
    q('.in-skip').focus({ preventScroll: true });

    function say(l) {
      cap.className = 'in-cap on' + (l.alarm ? ' alarm' : '');
      cap.innerHTML = `<small>${esc(T.who)}</small><span>${esc(l.text)}</span>`;
      if (l.alarm) sound.alarm(); else sound.blip();
    }
    const quiet = () => { cap.className = 'in-cap'; };

    /* ---------- stars: stream down past the ship, then get pulled into the warp ---------- */
    const cv = q('canvas'), cx = cv.getContext('2d');
    const stars = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75 }));
    let W, H, pull = 0, warpAt = 0, last = 0;
    function size() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    }
    function draw(now) {
      if (W !== innerWidth || H !== innerHeight) size();
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (warpAt) pull = Math.min(1, (now - warpAt) / 4000);
      cx.clearRect(0, 0, W, H); cx.lineCap = 'round';
      for (const s of stars) {
        const x = s.x * W, y = s.y * H, px = W / 2 - x, py = H * .38 - y, far = Math.hypot(px, py) || 1;
        const fall = 150 * s.z * (1 - pull), suck = pull * pull * (120 + 420 * s.z);
        // inward with a little swirl, clockwise like the picture
        const vx = calm ? 0 : suck * (px + py * .6) / far, vy = calm ? 0 : fall + suck * (py - px * .6) / far;
        const len = .05 + pull * .06;
        cx.globalAlpha = .25 + .7 * s.z; cx.strokeStyle = '#e8e4ff'; cx.lineWidth = .8 + s.z * 1.4;
        cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - vx * len + .01, y - vy * len + .01); cx.stroke();
        s.x += vx * dt / W; s.y += vy * dt / H;
        if (s.y > 1.05) { s.y = -.05; s.x = Math.random(); }
        else if (pull > .2 && far < 26) { const a = Math.random() * 6.28; s.x = .5 + Math.cos(a) * .6; s.y = .38 + Math.sin(a) * .65; }
      }
      raf = requestAnimationFrame(draw);
    }

    /* ---------- the scenes ---------- */
    function run() {
      raf = requestAnimationFrame(draw);
      const t1 = T.fly.ms, t2 = t1 + T.warp.ms;
      anim(space, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
      sound.engine();
      T.fly.lines.forEach(l => later(l.at, () => say(l)));
      if (!calm) {
        anim(ship, [{ transform: 'translate(-50%, 70vh)' }, { transform: 'translate(-50%, -50%)' }], { duration: t1 * .6, easing: 'cubic-bezier(.2,.7,.3,1)' });
        anim(ship.firstChild, [{ transform: 'translate(-5px, 5px) rotate(-2deg)' }, { transform: 'translate(5px, -5px) rotate(2deg)' }], { duration: 1700, direction: 'alternate', iterations: Infinity });
      }
      later(t1 - 700, quiet);

      later(t1, () => {
        warpAt = performance.now();
        sound.warp(T.warp.ms / 1000);
        if (calm) {
          anim(warp, [{ opacity: 0 }, { opacity: 1 }], { duration: 1800 });
          anim(warp, [{ transform: 'translate(-50%,-50%) scale(.8) rotate(0deg)' }, { transform: 'translate(-50%,-50%) scale(.8) rotate(130deg)' }], { duration: T.warp.ms + 300, easing: 'linear' });
          return;
        }
        anim(warp, [
          { opacity: 0, transform: 'translate(-50%,-50%) scale(.04) rotate(0deg)' },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(.35) rotate(150deg)', offset: .3 },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(.8) rotate(420deg)', offset: .68, easing: 'ease-in' },
          { opacity: 1, transform: 'translate(-50%,-50%) scale(3.6) rotate(820deg)' }], { duration: T.warp.ms, easing: 'linear' });
      });
      T.warp.lines.forEach(l => later(t1 + l.at, () => say(l)));
      later(t1 + T.warp.ms * .68, quiet);
      if (!calm) {
        // the ship fights it: a shake that gets stronger…
        later(t1 + 900, () => anim(space, Array.from({ length: 24 }, (_, i) => {
          const k = i === 23 ? 0 : 1 + i * .28; return { transform: `translate(${(Math.random() - .5) * 2 * k}px, ${(Math.random() - .5) * 2 * k}px)` };
        }), { duration: T.warp.ms * .5, easing: 'linear' }));
        // …then spins into the middle
        later(t1 + T.warp.ms * .35, () => anim(ship, [
          { transform: 'translate(-50%, -50%)' },
          { transform: 'translate(-32%, calc(-50% - 10vh)) rotate(130deg) scale(.6)', offset: .45 },
          { transform: 'translate(-50%, calc(-50% - 27vh)) rotate(660deg) scale(0)' }], { duration: T.warp.ms * .55, easing: 'ease-in' }));
        later(t2 - 450, () => anim(q('.in-flash'), [{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 1300 }));
        later(t2, () => { space.hidden = true; sound.stop(); });
      } else {
        // the ship glides slowly into the middle
        later(t1 + T.warp.ms * .3, () => anim(ship, [
          { transform: 'translate(-50%, -50%)' },
          { transform: 'translate(-50%, calc(-50% - 27vh)) scale(0)' }], { duration: T.warp.ms * .5 }));
        later(t2 - 1400, () => { anim(space, [{ opacity: 1 }, { opacity: 0 }], { duration: 1300 }); sound.stop(); });
      }

      later(t2 + 500, council);
    }

    /* ---------- the council: each line waits for Continue, a tap on the picture, Enter or Space ---------- */
    function council() {
      const K = T.council, box = q('.in-council'), suit = q('.in-suit'), bubble = q('.in-bubble'), btn = q('.in-talk button');
      space.hidden = true; cancelAnimationFrame(raf);
      sound.stop(); sound = audio();
      box.hidden = false; anim(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 1000 });
      let i = -1, gone = false;
      const next = () => {
        if (gone || over) return;
        if (++i >= K.lines.length) return fall();
        const l = K.lines[i], w = K.who[l.who];
        // the bubble points at the speaker: up to the council, down to the main character
        q('.in-bubble small').textContent = w.name; q('.in-bubble p').textContent = l.text;
        bubble.classList.toggle('mine', l.who === 'me'); bubble.style.setProperty('--at', w.at + '%');
        if (!calm) bubble.animate([{ opacity: .3, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 180 });
        if (l.mood) suit.src = K.faces[l.mood];
        sound.blip();
      };
      function fall() {
        gone = true; btn.disabled = true; bubble.style.opacity = 0;
        if (!calm) { sound.fall(); anim(suit, [{ transform: 'none' }, { transform: 'translateY(-6%)', offset: .2 }, { transform: 'translateY(115%)' }], { duration: 900, easing: 'ease-in' }); }
        later(calm ? 0 : 700, () => anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 900 }));
        later(calm ? 1100 : 1900, () => { box.hidden = true; waking(); });
      }
      btn.onclick = next; q('.in-hall').onclick = next;
      btn.focus({ preventScroll: true });
      next();
    }

    function waking() {
      // two blinks, blurred, then the room comes clear
      later(0, () => {
        const wake = q('.in-wake'), img = q('.in-room img'), ms = T.wake.ms;
        if (calm) { anim(wake, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500 }); return; }
        const eye = (h, w) => `ellipse(${w}% ${h}% at 50% 50%)`;
        wake.style.opacity = 1;
        anim(q('.in-room'), [
          { clipPath: eye(0, 75) }, { clipPath: eye(9, 75), offset: .16 }, { clipPath: eye(0, 75), offset: .29 }, { clipPath: eye(0, 75), offset: .36 },
          { clipPath: eye(24, 85), offset: .55 }, { clipPath: eye(3, 80), offset: .65 }, { clipPath: eye(100, 130), offset: .92 }, { clipPath: eye(100, 130) }], { duration: ms });
        anim(img, [{ filter: 'blur(16px) brightness(.8)' }, { filter: 'blur(11px) brightness(1.25)', offset: .55 }, { filter: 'blur(0px) brightness(1)', offset: .92 }, { filter: 'blur(0px) brightness(1)' }], { duration: ms });
      });
      later(T.wake.ms, () => end(false));
    }
    // start when the pictures are ready (or after a moment on a slow connection)
    Promise.race([Promise.all([...root.querySelectorAll('img'), ...faces].map(i => i.decode().catch(() => 0))), wait(4000)]).then(() => { if (!over) run(); });
  }

  /* ---------- sounds: made in code, silent when Sound effects is off ---------- */
  function audio() {
    const none = () => { };
    const off = { engine: none, warp: none, alarm: none, blip: none, fall: none, stop: none };
    if (!SFX.on) return off;
    try {
      SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const a = SFX.ctx; if (a.state === 'suspended') a.resume();
      const out = a.createGain(); out.connect(a.destination);
      const nodes = [];
      const osc = (type, f, vol, t0, d) => {
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0);
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.6, (d || 9) / 4));
        if (d) { g.gain.setValueAtTime(vol, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); }
        o.connect(g); g.connect(out); o.start(t); if (d) o.stop(t + d + .05); nodes.push(o); return o;
      };
      return {
        engine() { osc('sine', 55, .07); osc('triangle', 82.5, .03); },
        blip() { osc('sine', 880, .05, 0, .12); },
        fall() { const o = osc('triangle', 700, .06, 0, 1); o.frequency.setValueAtTime(700, a.currentTime); o.frequency.exponentialRampToValueAtTime(70, a.currentTime + 1); },
        alarm() { [0, .3].forEach(t => { osc('square', 740, .025, t, .14); osc('square', 590, .025, t + .14, .14); }); },
        warp(d) {
          const o = osc('sawtooth', 45, .03, 0, d), p = osc('sine', 110, .07, 0, d);
          [[o, 260], [p, 900]].forEach(([x, f]) => { x.frequency.setValueAtTime(x.frequency.value, a.currentTime); x.frequency.exponentialRampToValueAtTime(f, a.currentTime + d); });
        },
        stop() {
          out.gain.setTargetAtTime(0, a.currentTime, .08);
          setTimeout(() => { nodes.forEach(o => { try { o.stop(); } catch (e) { } }); out.disconnect(); }, 700);
        }
      };
    } catch (e) { return off; }
  }
  return { play };
})();
