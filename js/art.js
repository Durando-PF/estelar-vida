/* Estelar Vida: placeholder art drawn in code (flat shapes, no text in images). */
'use strict';
// a person's portrait. mood: happy | neutral | sad
// the painted picture for a mood, if there is one
const faceOf = (p, mood) => (p.moods && p.moods[mood]) || p.img;
function portrait(p, mood) {
  if (p.img) return `<img class="pic" src="${faceOf(p, mood)}" alt="" draggable="false">`;   // a painted portrait (content/people.js look.img)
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
// the rented room: a painted picture (art/room.webp), dimmed to blue at night
function room(slot) {
  return `<div class="room-pic ${slot === 'noite' ? 'noite' : ''}"><img src="art/room.webp" alt="" aria-hidden="true" draggable="false"></div>`;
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
// the São Paulo map: a picture (art/map.webp, no text in it). The avenue's vehicles were cut out of the picture (art/traffic/)
// and drive along its lanes (css/vida.css); the bus stop and the trees are cut out too, so vehicles pass behind them.
// Place name tags are drawn on top by the game (content/day.js PLACES). The time of day is a CSS tint (.map.manha / .noite).
// sprite sizes are in pixels of the 1024×1536 picture
// each vehicle's picture size, then its wheels [centre x, centre y, half width, half height] in pixels of its own picture
const VEHICLES = {
  silver: [124, 65, [51, 54.5, 5.2, 6.6], [110, 42.5, 5, 6.6]], dark: [115, 59, [42.7, 49, 5.4, 6.4], [99.5, 38, 5, 6.2]],
  white: [118, 64, [49.5, 52, 5.4, 6.6], [103.5, 41, 5, 6.6]], red: [109, 56, [43, 46, 5.4, 6], [95, 36, 5, 6]],
  gray: [94, 48, [38.5, 39, 4.4, 5.4], [80, 31, 4.2, 5.4]], motored: [77, 82, [17.8, 69, 6, 7], [66, 62, 6, 7.4]],
  motoor: [62, 77, [12.5, 64, 5.4, 6.6], [50, 61, 5.4, 6.6]], bike: [78, 79, [15.5, 62.3, 10, 10.6], [62.5, 53, 10, 10.6]],
  bus: [242, 128, [85.3, 113.3, 6.4, 7.4], [202, 92.3, 6.4, 7.4]],
};
// walking people: art/walkers/*.webp, 4 frames in a row, facing right. [frame width, frame height, where the head is across the frame]
const WALKERS = { woman: [78, 144, .368], office: [81, 144, .442], lady: [78, 144, .418], teen: [80, 144, .432], jogger: [105, 144, .516], dogman: [116, 144, .357] };
function mapArt() {
  // turning spokes drawn over each painted wheel
  const wheel = (n, [x, y, a, b]) => {
    const spokes = n === 'bike' ? 10 : 5;
    return `<g transform="translate(${x} ${y}) scale(${a} ${b})"><g class="spin">${Array.from({ length: spokes }, (_, i) =>
      `<path d="M0 0V-.92" transform="rotate(${i * 360 / spokes})"/>`).join('')}</g></g>`;
  };
  const ride = (n, lane, secs) => {
    const [w, h, ...wheels] = VEHICLES[n];
    return `<div class="ride ${lane}" style="animation-delay:-${secs}s"><div class="veh ${n}" style="width:${(w / 10.24).toFixed(2)}%"><img src="art/traffic/${n}.webp" alt="" draggable="false"><svg viewBox="0 0 ${w} ${h}">${wheels.map(v => wheel(n, v)).join('')}</svg></div></div>`;
  };
  const still = (n, x, y, w) => `<img class="still" src="art/traffic/${n}.webp" alt="" draggable="false" style="left:${(x / 10.24).toFixed(3)}%;top:${(y / 15.36).toFixed(3)}%;width:${(w / 10.24).toFixed(3)}%">`;
  // tall: height in pixels of the 1024-wide picture; routes are in css/vida.css (there and back, except the jogger's)
  const walk = (n, route, tall, secs, start) => {
    const [w, h, head] = WALKERS[n], wide = tall * w / h, t = `animation-duration:${secs}s;animation-delay:-${start}s`;
    return `<div class="walk ${route}" style="${t}"><div class="walker ${n}" style="width:${(wide / 10.24).toFixed(2)}%;left:${(-head * wide / 10.24).toFixed(2)}%;aspect-ratio:${w}/${h};transform-origin:${head * 100}% 100%;${t}"><i style="background-image:url(art/walkers/${n}.webp)"></i></div></div>`;
  };
  return `<img class="map-img" src="art/map.webp" alt="" draggable="false">
    <div class="traffic" aria-hidden="true">
      ${walk('teen', 'market', 42, 13, 3)}${walk('dogman', 'padaria', 50, 19, 2)}${walk('lady', 'alf', 46, 41, 24)}
      ${walk('office', 'masp', 50, 62, 8)}${walk('woman', 'masp', 48, 68, 44)}
      ${ride('red', 'far', 13)}${ride('gray', 'far', 1)}${ride('motoor', 'busway', 20)}${ride('bus', 'busway', 7)}
      ${still('stop', 583, 891, 197)}
      ${ride('white', 'near', 12.5)}${ride('motored', 'near', 1.5)}${ride('silver', 'near', 7)}${ride('dark', 'near', 18)}
      ${ride('bike', 'cycle', 34)}${walk('jogger', 'run', 56, 52, 20)}
      ${still('trees', 0, 1015, 1024)}
    </div>`;
}
