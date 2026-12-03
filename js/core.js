/* Estelar Vida: small helpers, text templates, sound effects and browser text-to-speech.
   The voice picking is adapted from Estelar's js/game/audio.js (skips joke voices, prefers natural / Google voices). */
'use strict';
const VIDA = window.VIDA;
const C = VIDA.content;
// development mode (add ?dev to the address): its own save, a skip button on the map, and pretend dates. The real game's save is never read or changed
const DEV = new URLSearchParams(location.search).has('dev');
// today's real date, for everything that waits real days. Development mode can move it forward; without ?dev it is always the true date
const DevDays = {
  KEY: 'estelar_vida_dev_days',
  get() { try { return DEV ? Math.max(0, parseInt(localStorage.getItem(this.KEY), 10) || 0) : 0; } catch (e) { return 0; } },
  set(n) { if (DEV) try { localStorage.setItem(this.KEY, String(n)); } catch (e) { } }
};
function today() { const d = new Date(); d.setDate(d.getDate() + DevDays.get()); return d; }
const $ = (s, el) => (el || document).querySelector(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const reais = r => { const [i, c] = r.toFixed(2).split('.'); return 'R$ ' + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + c; };

/* ---------- templates ---------- */
// fill "{slot}" from an object; a slot that starts a sentence gets a capital letter
function fill(tpl, slots) {
  return tpl.replace(/\{(\w+)\}/g, (m, k, i, all) => {
    const v = slots[k];
    if (v == null) return m;
    return i === 0 || /[.!?]\s+$/.test(all.slice(0, i)) ? cap(String(v)) : String(v);
  });
}
// {pt, en} line + slots → {pt, en}
const line = (l, ptSlots, enSlots) => ({ pt: fill(l.pt, ptSlots), en: fill(l.en, enSlots || ptSlots), chunk: l.chunk });

/* ---------- items and agreement ---------- */
const ITEM = {};
C.items.ITEMS.forEach(it => { ITEM[it.id] = it; });
const art = it => it.gender === 'f' ? 'a' : 'o';
const esse = it => it.gender === 'f' ? 'essa' : 'esse';
const qtyPt = (it, q) => VIDA.num.intWords(q, it.gender === 'f') + ' ' + (q > 1 ? it.plural : it.pt);
const qtyEn = (it, q) => q > 1 ? q + ' ' + it.enPlural : (/^[aeiou]/i.test(it.en) ? 'an ' : 'a ') + it.en;
const listPt = parts => parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' e ' + parts[parts.length - 1];
const listEn = parts => parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
const thanks = g => g === 'f' ? 'obrigada' : 'obrigado';

/* ---------- sound effects (WebAudio blips, no files) ---------- */
const SFX = { ctx: null, on: true };
function sfx(kind) {
  if (!SFX.on) return;
  try {
    SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const a = SFX.ctx, t = a.currentTime;
    const tone = (f, t0, d, type, vol) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + t0); g.gain.linearRampToValueAtTime(vol || 0.12, t + t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + t0 + d);
      o.connect(g); g.connect(a.destination); o.start(t + t0); o.stop(t + t0 + d + 0.05);
    };
    if (kind === 'bell') { tone(1320, 0, 0.6, 'sine', 0.08); tone(1760, 0.08, 0.6, 'sine', 0.06); }
    else if (kind === 'alarm') [0, .12, .24, .36].forEach(t => tone(2000, t, 0.09, 'square', 0.04));
    else if (kind === 'coin') { tone(988, 0, 0.12, 'square', 0.05); tone(1319, 0.08, 0.3, 'square', 0.05); }
    else if (kind === 'tap') tone(660, 0, 0.06, 'triangle', 0.06);
    else if (kind === 'soft') tone(392, 0, 0.25, 'sine', 0.08);
    else if (kind === 'done') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.35, 'triangle', 0.07)); }
  } catch (e) { }
}

/* ---------- text to speech (pt-BR) ---------- */
const TTS = { ok: 'speechSynthesis' in window, voice: null, on: true, rate: 1 };
const JOKE_VOICE = /eloquence|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b|vov[óô]/i;
function voiceScore(v) {
  const id = v.name + ' ' + (v.voiceURI || ''); let s = /pt[-_]BR/i.test(v.lang) ? 100 : 0;
  if (JOKE_VOICE.test(id)) s -= 80;
  if (/premium/i.test(id)) s += 40; else if (/enhanced|aprimorad|natural|neural/i.test(id)) s += 30; else if (/google/i.test(id)) s += 15;
  if (/francisca|luciana|thalita|antonio|felipe/i.test(id)) s += 3;
  return s;
}
function loadVoices() {
  if (!TTS.ok) return;
  const vs = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
  TTS.voice = vs[0] || null;
}
if (TTS.ok) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// say a Portuguese line. who: a person ({rate, pitch}) to vary the voice a little.
// TTS.done resolves when the voice has finished (or at once with voices off), so pauses can wait for it.
TTS.done = Promise.resolve();
function say(text, who, slow) {
  if (!TTS.ok || !TTS.on || !text) { TTS.done = Promise.resolve(); return; }
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = TTS.voice ? TTS.voice.lang : 'pt-BR'; if (TTS.voice) u.voice = TTS.voice;
    u.rate = TTS.rate * ((who && who.rate) || 1) * (slow ? 0.7 : 1);
    u.pitch = (who && who.pitch) || 1;
    TTS.done = new Promise(res => { u.onend = u.onerror = res; setTimeout(res, 12000); });
    // Chrome often clips or drops a line spoken straight after cancel(), so leave a short gap after interrupting
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(() => speechSynthesis.speak(u), 80); }
    else speechSynthesis.speak(u);
  } catch (e) { TTS.done = Promise.resolve(); }
}
const hush = () => { try { if (TTS.ok) speechSynthesis.cancel(); } catch (e) { } };
