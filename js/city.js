/* Estelar Vida: the moving city map.
   art/city/city-manha, -tarde and -noite.webp are one EMPTY city in three lights (1536×1024, no people or vehicles). Everything else is a separate piece placed on it here.
   All positions are pixels of that picture; y is where a piece touches the ground. Lower on the map = drawn in front (z-index = y),
   so FRONT (copies of trees, lampposts, the shelter…, cut from the picture) hides whatever passes behind it.
   Settings → Moving traffic stops everything. It ignores the device's reduced-motion setting on purpose (the owner's choice). */
'use strict';
const City = (() => {
  const W = 1536;
  // front objects: [x, y, w, h, ground y, then x and y in art/city/front.webp (SHEET)]
  const SHEET = [1024, 771];
  const FRONT = [[1146,668,175,262,926,0,0],[0,730,140,184,913,177,0],[994,313,189,168,477,319,0],[1392,721,144,163,881,510,0],[213,715,328,156,866,656,0],[918,846,156,134,977,0,264],[265,433,18,131,561,158,264],[1432,896,104,128,1024,178,264],[650,862,141,125,985,284,264],[278,432,96,122,552,427,264],[102,845,100,121,964,525,264],[876,428,92,120,547,627,264],[0,437,86,116,552,721,264],[1301,446,18,114,557,809,264],[251,334,103,114,446,829,264],[76,453,18,112,562,934,264],[1208,331,77,111,440,0,400],[1454,443,82,111,551,79,400],[464,615,83,111,724,163,400],[1228,441,82,110,550,248,400],[0,914,99,110,1040,332,400],[870,330,83,109,438,433,400],[71,324,183,109,545,518,400],[314,873,93,108,980,703,400],[907,619,90,107,723,798,400],[1275,616,92,106,720,890,400],[0,338,64,104,441,0,513],[5,624,98,103,726,66,513],[1265,810,109,103,911,166,513],[350,333,465,100,530,277,513],[642,196,18,99,292,744,513],[526,712,75,98,809,764,513],[96,199,18,96,292,841,513],[354,199,18,96,292,861,513],[1322,327,195,96,540,0,619],[129,711,79,95,804,197,619],[687,605,173,92,694,278,619],[1071,205,18,90,292,453,619],[1100,701,80,87,785,473,619],[1323,708,84,86,793,555,619],[1481,623,18,82,702,641,619],[1454,217,18,79,293,661,619],[214,924,70,73,995,681,619],[758,489,18,71,557,753,619],[1333,938,61,69,1006,773,619],[601,643,18,65,705,836,619],[1063,643,18,64,704,856,619],[1184,703,40,63,764,876,619],[963,499,20,61,557,918,619],[1002,714,44,59,770,940,619],[1220,970,97,54,1060,0,717],[426,937,64,49,985,99,717]];

  // vehicles, side view facing right: picture size, scale, round wheels [x, y, radius] that turn, or spokes drawn on top
  const CARS = {
    white: { w: 535, h: 286, s: .15, wheels: [[109, 247, 31], [439, 247, 31]] },
    red: { w: 498, h: 289, s: .15, wheels: [[97, 250, 31], [404, 250, 31]] },
    silver: { w: 588, h: 298, s: .15, wheels: [[130, 257, 31], [486, 257, 31]] },
    taxi: { w: 589, h: 280, s: .15, wheels: [[137, 240, 31], [479, 240, 31]] },
    bus: { w: 784, h: 327, s: .19, wheels: [[215, 286, 28], [581, 286, 28]] },
    van: { w: 594, h: 314, s: .155, wheels: [[137, 273, 28], [486, 273, 28]] },
    moto: { w: 379, h: 346, s: .128, spokes: [[80, 293, 34], [324, 293, 34]] },
    bike: { w: 350, h: 350, s: .128, spokes: [[74, 288, 55], [288, 288, 55]] }
  };
  // lanes: left to right (dir 1) or right to left (-1); y at the picture's left and right edge. Vehicles in a lane never overlap:
  // each keeps its distance from the one ahead. `small`: the upper street, where vehicles are a bit smaller.
  // cars = the afternoon; manha and noite = the calm morning and the evening rush (none there = the same as the afternoon)
  const LANES = [
    { dir: -1, y: [318, 318], v: 62, small: 1, cars: ['red', 'moto'], manha: ['red'], noite: ['red', 'white', 'taxi', 'silver', 'red', 'van'] },
    { dir: 1, y: [341, 340], v: 62, small: 1, cars: ['taxi', 'white'], manha: ['taxi'], noite: ['taxi', 'white', 'silver', 'red'] },
    { dir: -1, y: [583, 577], v: 84, cars: ['silver'], manha: [], noite: ['silver', 'taxi', 'white', 'red'] },
    { dir: -1, y: [605, 599], v: 98, cars: ['red', 'white', 'moto'], manha: ['white'], noite: ['red', 'white', 'van', 'silver', 'taxi', 'bus', 'white'] },
    { dir: 1, y: [630, 625], v: 98, cars: ['silver', 'moto', 'white'], manha: ['silver'], noite: ['silver', 'taxi', 'white', 'red', 'van', 'silver', 'taxi', 'red'] },
    { dir: 1, y: [653, 648], v: 80, cars: ['bus', 'taxi', 'van'], manha: ['bus'], noite: ['bus', 'taxi', 'van', 'white', 'red', 'bus'], stop: 785 },
    { dir: 1, y: [674, 669], v: 58, cars: ['bike'] },
    // the evening: motorbikes ride between the rows of waiting cars
    { dir: -1, y: [594, 588], v: 105, cars: [], noite: ['moto', 'moto'] },
    { dir: 1, y: [642, 637], v: 112, cars: [], noite: ['moto', 'moto'] }
  ];
  // the evening rush: cars go slowly and stop and go in waves that roll back along each lane (bikes and motorbikes don't)
  const RUSH = .55;
  const crawl = v => Math.sin(v.x * v.lane.dir / 170 + clock * .55 + LANES.indexOf(v.lane) * 2) > .25 ? 0 : RUSH;
  const ROAD = { x: 846, top: 340, bottom: 579 };            // the middle road: one vehicle at a time
  const TURNERS = ['white', 'moto', 'taxi', 'red'];          // these have -back and -front pictures

  // people who walk, facing right: [frame width, head's place across it]; 4 steps, 144 high. UPDOWN: 2 steps, from behind and in front
  const WALK = { mother: [81, .414], oldman: [86, .564], student: [90, .389], suit: [80, .406],
    woman: [78, .368], office: [81, .442], lady: [78, .418], teen: [80, .432], jogger: [105, .516], dogman: [116, .357] };
  const UPDOWN = { mae: [55, 59], vovo: [66, 68], aluno: [54, 54], exec: [59, 56] };
  // walks: who, height, speed, the way (there and back). Sidewalks and park paths only
  const WALKS = [
    { who: 'mother', h: 50, v: 24, way: [[-40, 288], [1580, 288]], at: .2 },
    { who: 'office', h: 51, v: 29, way: [[-40, 290], [1580, 290]], at: .62, back: 1 },
    { who: 'lady', h: 47, v: 20, way: [[-40, 287], [1580, 287]], at: .46 },
    { who: 'suit', h: 51, v: 27, way: [[-40, 555], [812, 555]], at: .3 },
    { who: 'student', h: 49, v: 26, way: [[-40, 557], [808, 557]], at: .8, back: 1 },
    { who: 'teen', h: 46, v: 25, way: [[886, 552], [1580, 552]], at: .25 },
    { who: 'woman', h: 49, v: 24, way: [[888, 556], [1580, 556]], at: .7, back: 1 },
    { who: 'oldman', h: 46, v: 15, way: [[-40, 699], [1580, 697]], at: .25 },
    { who: 'dogman', h: 50, v: 23, way: [[-40, 702], [1580, 700]], at: .78, back: 1 },
    { who: 'jogger', h: 50, v: 48, way: [[-40, 1001], [100, 999], [200, 1005], [320, 1010], [420, 1009], [540, 1004], [650, 1006], [760, 1008], [900, 1006], [1060, 996], [1180, 978], [1290, 956], [1370, 928], [1415, 892], [1425, 850], [1395, 815], [1330, 788], [1235, 771], [1130, 757], [1020, 745], [930, 742], [840, 737], [720, 738]], at: .3 }
  ];
  const UPWALKS = [
    { who: 'aluno', h: 48, v: 17, way: [[1086, 548], [1086, 492]], at: .3 },
    { who: 'mae', h: 48, v: 16, way: [[1316, 548], [1318, 492]], at: .1 },
    { who: 'exec', h: 50, v: 19, way: [[890, 545], [888, 390]], at: .5 },
    { who: 'vovo', h: 46, v: 13, way: [[572, 992], [562, 960], [545, 935], [515, 910]], at: .4 }
  ];
  // people who stay put: picture, x (centre), y, height, and the times of day they're there (default: always)
  const STILL = [
    ['sit-cafe2', 205, 287, 43, 'manha tarde'], ['sit-cafe1', 301, 286, 43, 'manha tarde'],
    ['sit-bus', 772, 696, 43], ['phone', 872, 691, 49],
    ['sit-park', 640, 980, 42, 'manha tarde'], ['sit-cart', 868, 990, 62],
    ['seller', 1018, 508, 48, 'tarde noite'], ['customer', 1146, 508, 48, 'tarde noite'],
    ['shopper', 1236, 283, 48, 'manha tarde']
  ];

  // art/city/s/ has small copies, sharper when the map shows pieces at about their own size or less
  let small = true;
  const art = n => `art/city/${small ? 's/' : ''}${rush ? 'noite/' : ''}${n}.webp`; // noite/: the same pieces, darker
  let box, acts, vehicles, turner, last, rush = false, clock = 0;

  function el(cls, html = '') { const d = document.createElement('div'); d.className = 'act ' + cls; d.innerHTML = html; box.append(d); return d; }
  const put = (d, x, y, flip) => { d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${flip ? ' scaleX(-1)' : ''}`; d.style.zIndex = Math.round(y); };

  // ---- vehicles ----
  function wheelHtml(n, c, s) {
    const at = ([x, y, r]) => `clip-path:circle(${r * s}px at ${x * s}px ${y * s}px);transform-origin:${x * s}px ${y * s}px`;
    if (c.wheels) return c.wheels.map(w => `<b class="wh" style="background-image:url(${art(n)});${at(w)}"></b>`).join('');
    const k = n === 'bike' ? 8 : 5, col = n === 'bike' ? '#cfd3da' : '#4a4450', sw = n === 'bike' ? 3 : 8;
    const spoke = (x, y, r, a) => `<path d="M${x} ${y}l${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}"/>`;
    return c.spokes.map(([x, y, r]) => `<svg class="wh" viewBox="0 0 ${c.w} ${c.h}" style="transform-origin:${x * s}px ${y * s}px"><g stroke="${col}" stroke-width="${sw}">${
      Array.from({ length: k }, (_, i) => spoke(x, y, r, i * 2 * Math.PI / k)).join('')}</g></svg>`).join('');
  }
  function car(n, lane, x) {
    const c = CARS[n], s = c.s * (lane.small ? .86 : 1), w = c.w * s, h = c.h * s;
    const d = el('car', `<i style="left:${-w / 2}px;top:${-h}px;width:${w}px;height:${h}px"><img src="${art(n)}" alt="" draggable="false">${wheelHtml(n, c, s)}</i>`);
    d.classList.add('lit'); d.style.setProperty('--w', w + 'px'); d.style.setProperty('--h', h + 'px'); // its lights, in the evening
    const v = { n, lane, x, len: w, r: ((c.wheels || c.spokes)[0][2] + 16) * s, d, wheels: [...d.querySelectorAll('.wh')], spin: 0, speed: lane.v, wait: 0, off: Math.random() };
    vehicles.push(v); return v;
  }
  const laneY = (l, x) => l.y[0] + (l.y[1] - l.y[0]) * x / W;
  const EDGE = 130;
  // the distance to the next vehicle ahead in the same lane (bumper to bumper)
  function gap(v) {
    let g = 1e9;
    for (const o of vehicles) if (o !== v && o.lane === v.lane && !o.hidden) {
      const ahead = (o.x - v.x) * v.lane.dir;
      if (ahead > 0 || (ahead === 0 && o.off > v.off)) g = Math.min(g, ahead - (o.len + v.len) / 2);
    }
    return g;
  }
  const laneFree = (lane, x, room) => !vehicles.some(o => o.lane === lane && !o.hidden && Math.abs(o.x - x) < room);
  function drive(v, dt) {
    const l = v.lane;
    if (v.hidden) { // off the map: come back at the other side when there is room
      v.wait -= dt;
      const x0 = l.dir > 0 ? -EDGE : W + EDGE;
      if (v.turning || v.wait > 0 || !laneFree(l, x0, v.len + 110)) return;
      v.hidden = false; v.x = x0; v.stopped = false; v.d.style.display = '';
    }
    const g = gap(v);
    let want = Math.min(l.v * (rush && !CARS[v.n].spokes && !v.turning ? crawl(v) : 1), Math.max(0, (g - 14) * 1.6));
    if (v.n === 'bus' && l.stop && !v.stopped) { // the bus stops at the shelter
      const to = (l.stop - v.x) * l.dir;
      if (to > 0) want = Math.min(want, Math.max(3, to * .9));
      if (Math.abs(to) < 4) { v.pause = (v.pause || 0) + dt; want = 0; if (v.pause > 4) { v.stopped = true; v.pause = 0; } }
    }
    v.speed = Math.max(0, v.speed + Math.max(-220 * dt, Math.min(60 * dt, want - v.speed)));
    const step = Math.min(v.speed * dt, Math.max(0, g - 6));
    v.x += step * l.dir; v.spin += step / v.r;
    if (l.dir > 0 ? v.x > W + EDGE : v.x < -EDGE) { v.hidden = true; v.wait = (rush ? .2 : 1) + Math.random() * (rush ? 1.5 : 6); v.d.style.display = 'none'; }
  }
  function showCar(v) {
    if (v.hidden) return;
    put(v.d, v.x, laneY(v.lane, v.x), v.lane.dir < 0);
    v.wheels.forEach(w => { w.style.transform = `rotate(${v.spin.toFixed(2)}rad)`; });
  }
  const drop = v => { v.d.remove(); vehicles.splice(vehicles.indexOf(v), 1); };
  // one vehicle at a time uses the middle road: up (avenue → upper street, to the right) or down (upper street → avenue, to the left)
  function turn(dt) {
    const t = turner;
    if (!t.v && !t.mid) {
      t.wait -= dt;
      if (t.wait > 0) return;
      const up = !t.up, lane = LANES[up ? 2 : 1], x0 = lane.dir > 0 ? -EDGE : W + EDGE;
      if (!laneFree(lane, x0, 200)) { t.wait = .5; return; }
      t.up = up; t.n = TURNERS[t.i++ % TURNERS.length];
      t.v = car(t.n, lane, x0); t.v.turning = true; t.turned = false; return;
    }
    if (t.v && !t.turned && (t.v.x - ROAD.x) * t.v.lane.dir >= 0) { // reached the corner
      t.y = laneY(t.v.lane, ROAD.x); drop(t.v); t.v = null;
      const w = t.n === 'moto' ? 25 : 37;
      t.mid = el('car', `<i style="left:${-w / 2}px;bottom:0;width:${w}px"><img src="${art(t.n + (t.up ? '-back' : '-front'))}" alt="" draggable="false"></i>`);
    }
    if (t.mid) {
      const end = t.up ? ROAD.top : ROAD.bottom, lane = LANES[t.up ? 1 : 2];
      const clear = laneFree(lane, ROAD.x, rush ? 115 : 170), left = Math.abs(end - t.y);
      t.y += Math.sign(end - t.y) * Math.min(left, (left < 24 && !clear ? 0 : 46) * dt);
      put(t.mid, ROAD.x + (t.up ? 4 : -2), t.y);
      if (left < 1 && clear) { t.mid.remove(); t.mid = null; t.v = car(t.n, lane, ROAD.x); t.v.speed = 20; t.turned = true; t.v.turning = true; }
    }
    if (t.v && t.v.hidden) { drop(t.v); t.v = null; t.wait = 4 + Math.random() * 5; }
  }

  // ---- people ----
  function path(way) {
    const seg = []; let total = 0;
    for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([total, len, a, b]); total += len; }
    return { total, at(s) { const q = seg.find(q => s <= q[0] + q[1]) || seg[seg.length - 1], k = (s - q[0]) / q[1]; return [q[2][0] + (q[3][0] - q[2][0]) * k, q[2][1] + (q[3][1] - q[2][1]) * k, q[3][0] - q[2][0]]; } };
  }
  function face(a) { // up and down walkers show their back going up and their front coming down
    const up = a.dir > 0, wide = a.w.h * UPDOWN[a.w.who][up ? 0 : 1] / 144;
    a.i.style.cssText = `left:${-wide / 2}px;top:${-a.w.h}px;width:${wide}px;height:${a.w.h}px;background-image:url(${art(a.w.who + (up ? '-up' : '-down'))});background-size:200% 100%`;
    a.f = -1;
  }
  function person(w, updown) {
    const p = path(w.way), d = el('man', '<i></i>'), i = d.firstChild;
    const a = { w, p, d, i, s: w.at * p.total, dir: w.back ? -1 : 1, go: 0, rest: 0, updown };
    if (updown) face(a);
    else {
      const [fw, head] = WALK[w.who], wide = w.h * fw / 144;
      i.style.cssText = `left:${-head * wide}px;top:${-w.h}px;width:${wide}px;height:${w.h}px;background-image:url(${art(w.who)});background-size:400% 100%`;
    }
    acts.push(a);
  }
  function walk(a, dt) {
    if (a.rest > 0) { a.rest -= dt; if (a.rest <= 0) { a.dir *= -1; if (a.updown) face(a); } return; }
    a.s += a.w.v * dt * a.dir; a.go += a.w.v * dt;
    if (a.s <= 0 || a.s >= a.p.total) { a.s = Math.max(0, Math.min(a.p.total, a.s)); a.rest = .8 + Math.random() * 2; }
  }
  function showMan(a) {
    const [x, y, dx] = a.p.at(a.s), n = a.updown ? 2 : 4;
    const f = a.rest > 0 ? (a.updown ? 0 : 1) : Math.floor(a.go / (a.w.h * .21)) % n;
    if (f !== a.f) { a.f = f; a.i.style.backgroundPosition = `${f * 100 / (n - 1)}% 0`; }
    put(a.d, x, y, !a.updown && dx * a.dir < 0);
  }

  function tick(dt) {
    clock += dt;
    vehicles.forEach(v => drive(v, dt)); turn(dt); vehicles.forEach(showCar);
    acts.forEach(a => { walk(a, dt); showMan(a); });
  }
  // board: the map's .board; slot: manha | tarde | noite
  function start(board, slot) {
    const mine = box = board.querySelector('.city');
    acts = []; vehicles = []; rush = slot === 'noite'; last = performance.now();
    small = board.clientWidth / W * (window.devicePixelRatio || 1) <= 1.15;
    const fit = () => { mine.style.transform = `scale(${board.clientWidth / W})`; };
    fit(); new ResizeObserver(fit).observe(board);
    FRONT.forEach(([x, y, w, h, z, sx, sy]) => {
      el('front').style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z};background-position:${-sx}px ${-sy}px;background-size:${SHEET[0]}px ${SHEET[1]}px`;
    });
    STILL.forEach(([n, x, y, h, when]) => {
      if (when && !when.includes(slot)) return;
      put(el('man still', `<img src="${art(n)}" alt="" draggable="false" style="height:${h}px">`), x, y);
    });
    LANES.forEach((l, k) => (l[slot] || l.cars).forEach((n, i, cars) => car(n, l, ((i + .3 + k * .37 % 1) / cars.length * W + 60) % W)));
    turner = { wait: 2, up: false, i: Math.floor(Math.random() * 4), v: null, mid: null };
    WALKS.forEach(w => person(w)); UPWALKS.forEach(w => person(w, true));
    tick(0);
    const frame = now => {
      if (box !== mine || !mine.isConnected) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!document.body.classList.contains('traffic-off')) tick(dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  return { start, tick: t => tick(t), get state() { return { vehicles, acts, turner }; } };
})();
