/* Estelar Vida: placeholder art drawn in code (flat shapes, no text in images). */
'use strict';
// a person's portrait. mood: happy | neutral | sad
function portrait(p, mood) {
  const s = p.skin || '#c58c5c', hc = p.hairColor || '#222', sh = p.shirt || '#888';
  const hair = {
    short: `<path d="M58 62 Q60 30 100 30 Q140 30 142 62 Q130 46 100 46 Q70 46 58 62Z" fill="${hc}"/>`,
    long: `<path d="M56 70 Q54 28 100 28 Q146 28 144 70 L148 128 Q140 104 136 72 Q120 48 100 48 Q80 48 64 72 Q60 104 52 128Z" fill="${hc}"/>`,
    bun: `<circle cx="100" cy="24" r="16" fill="${hc}"/><path d="M58 64 Q60 32 100 32 Q140 32 142 64 Q128 46 100 46 Q72 46 58 64Z" fill="${hc}"/>`,
    curly: `<g fill="${hc}">${[[64, 52], [76, 38], [92, 32], [108, 32], [124, 38], [136, 52], [60, 70], [140, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join('')}</g>`,
    cap: `<path d="M58 60 Q60 28 100 28 Q140 28 142 60Z" fill="${p.shirt ? shade(sh, -40) : '#333'}"/><path d="M128 58 L166 62 Q150 70 128 66Z" fill="${p.shirt ? shade(sh, -40) : '#333'}"/>`,
    bald: `<path d="M60 74 Q60 64 66 60 L66 80Z M140 74 Q140 64 134 60 L134 80Z" fill="${hc}"/>`
  }[p.hair || 'short'] || '';
  const mouth = mood === 'happy' ? '<path d="M86 96 Q100 110 114 96" stroke="#3a2418" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'sad' ? '<path d="M88 104 Q100 94 112 104" stroke="#3a2418" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<path d="M88 100 L112 100" stroke="#3a2418" stroke-width="4" stroke-linecap="round"/>';
  const brows = mood === 'sad' ? '<path d="M76 66 L90 70 M124 66 L110 70" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>' : '';
  return `<svg viewBox="0 0 200 200" class="portrait-svg" aria-hidden="true">
    <path d="M30 200 Q30 140 100 136 Q170 140 170 200Z" fill="${sh}"/>
    <rect x="88" y="112" width="24" height="28" fill="${shade(s, -15)}"/>
    <ellipse cx="100" cy="76" rx="42" ry="48" fill="${s}"/>
    ${hair}
    <circle cx="84" cy="76" r="5" fill="#2a1a10"/><circle cx="116" cy="76" r="5" fill="#2a1a10"/>
    ${brows}${mouth}
  </svg>`;
}
function shade(hex, amt) {
  if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(c => c + c).join('');
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
}
// the bairro seen through the padaria's open front, plus the counter. slot tints the sky.
function backdrop(slot) {
  const sky = { manha: ['#ffd9a8', '#9fd3f0'], tarde: ['#8ec9ef', '#5aa7de'], noite: ['#1d2a4a', '#3a3f6b'] }[slot || 'manha'];
  const lit = slot === 'noite';
  const bld = [[0, 60, 70, '#d98c6a'], [72, 40, 56, '#e8c170'], [130, 74, 64, '#9bb0a5'], [196, 50, 60, '#c97b8e'], [258, 30, 70, '#b9a48a'], [330, 64, 70, '#8fa3c4']];
  const win = (x, y, w, h) => { let s = ''; for (let i = x + 8; i < x + w - 10; i += 16) for (let j = y + 10; j < 150; j += 22) s += `<rect x="${i}" y="${j}" width="9" height="12" fill="${lit ? (Math.random() < .6 ? '#ffe08a' : '#2b2f4a') : '#cfe6f5'}" opacity=".9"/>`; return s; };
  return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" class="backdrop-svg" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs>
    <rect width="400" height="200" fill="url(#sky)"/>
    ${slot === 'noite' ? '<circle cx="340" cy="34" r="14" fill="#f5f0d0"/>' : `<circle cx="60" cy="${slot === 'tarde' ? 30 : 50}" r="18" fill="#fff3b0"/>`}
    ${bld.map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" fill="${c}"/>${win(x, y, w)}`).join('')}
    <path d="M300 200 L300 60 M300 60 Q320 50 340 60" stroke="#333" stroke-width="3" fill="none"/>
    <rect x="0" y="150" width="400" height="50" fill="#8a8f96"/>
    <rect x="0" y="146" width="400" height="6" fill="#bfc3c8"/>
    <!-- padaria frame: tiles and awning -->
    <rect x="0" y="0" width="400" height="16" fill="#c0392b"/>
    ${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 20}" y="0" width="10" height="16" fill="#f4f1ea"/>`).join('')}
    <rect x="0" y="0" width="14" height="200" fill="#e9e2d0"/><rect x="386" y="0" width="14" height="200" fill="#e9e2d0"/>
  </svg>`;
}
