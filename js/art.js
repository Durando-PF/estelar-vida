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
// the rented room: wall, window onto the bairro sky, bed, little table
function room(slot) {
  const sky = { manha: '#ffd9a8', tarde: '#8ec9ef', noite: '#1d2a4a' }[slot || 'manha'];
  return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" class="backdrop-svg" aria-hidden="true">
    <rect width="400" height="200" fill="#e8d9b5"/>
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 40 + 18}" y="0" width="4" height="150" fill="#dccba2"/>`).join('')}
    <rect x="240" y="26" width="120" height="84" fill="${sky}" stroke="#7a5a3a" stroke-width="6"/>
    <path d="M300 26 V110 M240 68 H360" stroke="#7a5a3a" stroke-width="4"/>
    ${slot === 'noite' ? '<circle cx="330" cy="48" r="9" fill="#f5f0d0"/>' : '<rect x="252" y="80" width="30" height="30" fill="#c97b8e"/><rect x="286" y="70" width="40" height="40" fill="#9bb0a5"/>'}
    <rect x="0" y="150" width="400" height="50" fill="#a8744a"/>
    <rect x="190" y="118" width="190" height="40" rx="6" fill="#5b7fb8"/><rect x="190" y="110" width="50" height="16" rx="6" fill="#f4f1ea"/>
    <rect x="30" y="112" width="60" height="8" fill="#7a5a3a"/><rect x="36" y="120" width="6" height="34" fill="#7a5a3a"/><rect x="78" y="120" width="6" height="34" fill="#7a5a3a"/>
    <circle cx="60" cy="104" r="7" fill="#e07a3c"/>
  </svg>`;
}
// the classroom: chalkboard (nothing written on it: the game draws any text), desks
function classroom() {
  return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" class="backdrop-svg" aria-hidden="true">
    <rect width="400" height="200" fill="#d8e4d0"/>
    <rect x="150" y="20" width="230" height="100" rx="4" fill="#2f5d46" stroke="#8a5a3b" stroke-width="8"/>
    <path d="M180 60 q20 -12 40 0 t40 0" stroke="#e8f0e8" stroke-width="2" fill="none" opacity=".5"/>
    <rect x="0" y="150" width="400" height="50" fill="#b08a62"/>
    <rect x="20" y="40" width="70" height="60" fill="#9fd3f0" stroke="#fff" stroke-width="5"/>
    <rect x="200" y="140" width="80" height="10" fill="#8a5a3b"/><rect x="300" y="140" width="80" height="10" fill="#8a5a3b"/>
  </svg>`;
}
// the praça: trees, benches, a path, sky by time of day
function park(slot) {
  const sky = { manha: ['#ffd9a8', '#9fd3f0'], tarde: ['#8ec9ef', '#5aa7de'], noite: ['#1d2a4a', '#3a3f6b'] }[slot || 'manha'];
  const tree = (x, s) => `<rect x="${x - 4}" y="${110 - 10 * s}" width="8" height="${50 + 10 * s}" fill="#6d4329"/><circle cx="${x}" cy="${100 - 12 * s}" r="${26 + 6 * s}" fill="${slot === 'noite' ? '#2f5a3a' : '#4f9a5a'}"/><circle cx="${x + 16}" cy="${110 - 12 * s}" r="${18 + 4 * s}" fill="${slot === 'noite' ? '#284d32' : '#5fae66'}"/>`;
  return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" class="backdrop-svg" aria-hidden="true">
    <defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs>
    <rect width="400" height="200" fill="url(#psky)"/>
    ${slot === 'noite' ? '<circle cx="330" cy="30" r="12" fill="#f5f0d0"/>' : ''}
    <rect x="0" y="120" width="400" height="80" fill="${slot === 'noite' ? '#35593c' : '#7cc07a'}"/>
    <path d="M150 200 Q200 140 260 120 L300 120 Q240 150 230 200Z" fill="#e2cfa3"/>
    ${tree(40, 1)}${tree(120, 0)}${tree(330, 1)}
    <rect x="250" y="130" width="70" height="8" fill="#8a5a3b"/><rect x="256" y="138" width="5" height="16" fill="#555"/><rect x="310" y="138" width="5" height="16" fill="#555"/>
    <rect x="196" y="60" width="5" height="90" fill="#444"/><circle cx="198" cy="58" r="8" fill="${slot === 'noite' ? '#ffe08a' : '#ddd'}"/>
  </svg>`;
}
// the São Paulo map (simplified, north up): the Tietê and Pinheiros rivers, the districts, Avenida Paulista, Ibirapuera Park.
// No text here: district and place names are drawn on top by the game (content/day.js DISTRICTS, PLACES).
function mapArt(slot) {
  const night = slot === 'noite';
  const c = night
    ? { land: '#3a3550', grid: '#4a4566', river: '#3f6f9c', centro: '#5a4a5e', bela: '#5e4658', lib: '#663f4f', vila: '#4f4568', paul: '#55586e', road: '#8a8fa8', park: '#2d4a36', tree: '#24402c', lake: '#36608a' }
    : { land: '#ede6d6', grid: '#e0d7c3', river: '#7fb3db', centro: '#f2d3a6', bela: '#f4c6b4', lib: '#efb3b3', vila: '#dcc8ee', paul: '#d9dde8', road: '#9aa0b4', park: '#a7d695', tree: '#6fb26a', lake: '#8cc3e6' };
  const ns = 'vector-effect="non-scaling-stroke"';
  const grid = [];
  for (let i = 8; i < 100; i += 9) grid.push(`M${i} 0 V100`, `M0 ${i} H100`);
  const trees = [[44, 76], [50, 90], [78, 74], [84, 86], [58, 72], [40, 84], [74, 93]];
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="map-svg" aria-hidden="true">
    <rect width="100" height="100" fill="${c.land}"/>
    <path d="${grid.join(' ')}" stroke="${c.grid}" stroke-width="1" ${ns} fill="none"/>
    <polygon points="46,11 94,11 92,27 70,31 50,27" fill="${c.centro}"/>
    <polygon points="28,29 68,31 72,57 50,61 27,49" fill="${c.bela}"/>
    <polygon points="72,29 99,27 99,51 76,53" fill="${c.lib}"/>
    <polygon points="11,24 30,27 29,53 15,57 11,40" fill="${c.vila}"/>
    <polygon points="4,60 60,47 64,58 6,73" fill="${c.paul}"/>
    <path d="M5 66 L62 52" stroke="${c.road}" stroke-width="9" ${ns} stroke-linecap="round"/>
    <path d="M5 66 L62 52" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="6 6" ${ns}/>
    <polygon points="34,70 88,66 94,88 72,99 38,94" fill="${c.park}"/>
    <ellipse cx="64" cy="84" rx="9" ry="4" fill="${c.lake}"/>
    ${trees.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.6" fill="${c.tree}"/>`).join('')}
    <path d="M0 9 C18 5, 36 12, 56 8 S86 4, 100 8" stroke="${c.river}" stroke-width="8" ${ns} fill="none" stroke-linecap="round"/>
    <path d="M5 13 C8 30, 2 46, 7 62 S14 86, 24 100" stroke="${c.river}" stroke-width="8" ${ns} fill="none" stroke-linecap="round"/>
  </svg>`;
}
