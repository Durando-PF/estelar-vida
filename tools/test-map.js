#!/usr/bin/env node
/* Tests that the map waits for its picture (VID-009). Run: node tools/test-map.js
   Part 1 runs js/art.js's waitMapArt with pretend pictures: load, fail then the plain city picture, both fail, already loaded,
   and pictures that load but can't be decoded (same fallback and failure path).
   Part 2 checks js/day.js and css/vida.css: walkers start only once the picture is ready, nothing of the map shows before it,
   no green, and an old map's picture can't change the current one. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const box = { console, Promise }; box.window = box; box.globalThis = box; vm.createContext(box);
vm.runInContext(read('js/art.js') + '\n;globalThis.T = { waitMapArt, mapArt, mapSrc, MAP_READY };', box, { filename: 'js/art.js' });
const { waitMapArt, mapArt, mapSrc, MAP_READY } = box.T;
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const tick = () => new Promise(r => setImmediate(r));

// a pretend <img>: setting src starts a "load"; the test says how it ends with img.end(true|false)
function fakeImg(src, { complete = false, width = 0, decode = 'ok' } = {}) {
  const img = {
    attrs: { src }, complete, naturalWidth: width, onload: null, onerror: null, sets: [],
    getAttribute(k) { return this.attrs[k]; },
    set src(v) { this.attrs.src = v; this.sets.push(v); this.complete = false; this.naturalWidth = 0; },
    get src() { return this.attrs.src; },
    decodes: 0,
    // decode: 'ok', 'no', or a list with one answer per decode() call
    decode() { const d = Array.isArray(decode) ? decode[this.decodes++] : decode; return d === 'ok' ? Promise.resolve() : Promise.reject(new Error('no decode')); },
    end(good) { this.complete = true; this.naturalWidth = good ? 1536 : 0; (good ? this.onload : this.onerror) && (good ? this.onload : this.onerror)(); }
  };
  return img;
}
const run = async (img, steps) => {
  const got = [];
  waitMapArt(img, r => got.push(r));
  for (const s of steps) { await tick(); s(); }
  await tick(); await tick();
  return got;
};

(async () => {
  // the markup: no inline onerror (the code chooses the fallback), Retry asks again
  ok(!/onerror/.test(mapArt('manha')), 'mapArt has no inline onerror');
  ok(mapArt('noite').includes('src="art/city/city-noite.webp"'), 'mapArt uses the time-of-day picture');
  ok(mapSrc('tarde', 2) === 'art/city/city-tarde.webp?r=2', 'Retry adds ?r= to the picture');
  ok(mapSrc('tarde', 0) === 'art/city/city-tarde.webp', 'first try has no ?r=');

  // 1. the time-of-day picture loads
  let img = fakeImg('art/city/city-manha.webp');
  let got = await run(img, [() => img.end(true)]);
  ok(got.join() === 'ok', `slot picture loads → ok (got ${got})`);
  ok(MAP_READY.has('art/city/city-manha.webp'), 'a loaded picture is remembered as ready');
  ok(img.onload === null && img.onerror === null, 'handlers are removed once done');

  // 2. it fails: the plain city picture is tried, and loads
  img = fakeImg('art/city/city-tarde.webp');
  got = await run(img, [() => img.end(false), () => img.end(true)]);
  ok(img.sets.join() === 'art/city/city.webp', `fallback tried once (sets: ${img.sets})`);
  ok(got.join() === 'ok', `fallback loads → ok (got ${got})`);
  ok(MAP_READY.has('art/city/city.webp') && !MAP_READY.has('art/city/city-tarde.webp'), 'only the picture that loaded is ready');

  // 3. both fail: done once with 'failed'
  img = fakeImg('art/city/city-noite.webp');
  got = await run(img, [() => img.end(false), () => img.end(false)]);
  ok(got.join() === 'failed', `both fail → failed (got ${got})`);
  ok(img.sets.length === 1, 'no endless retry loop');

  // 4. already loaded when the map is drawn (warm): ok without any load event
  img = fakeImg('art/city/city-manha.webp?r=1', { complete: true, width: 1536 });
  got = await run(img, []);
  ok(got.join() === 'ok', `already loaded → ok (got ${got})`);

  // 5. already broken when the map is drawn: goes straight to the fallback
  img = fakeImg('art/city/city-tarde.webp?r=3', { complete: true, width: 0 });
  got = await run(img, [() => img.end(true)]);
  ok(img.sets.join() === 'art/city/city.webp' && got.join() === 'ok', `already broken → fallback → ok (got ${got}, sets ${img.sets})`);

  // 6. the slot picture loads but can't be decoded: treated like a load error, the plain city picture is tried
  img = fakeImg('art/city/city-noite.webp?r=4', { decode: ['no', 'ok'] });
  got = await run(img, [() => img.end(true), () => img.end(true)]);
  ok(img.sets.join() === 'art/city/city.webp', `decode rejects → fallback tried (sets: ${img.sets})`);
  ok(got.join() === 'ok', `decode rejects, fallback decodes → ok (got ${got})`);
  ok(!MAP_READY.has('art/city/city-noite.webp?r=4'), 'a picture that failed to decode is not remembered as ready');

  // 6b. neither picture decodes: the failure screen, never 'ok'
  img = fakeImg('art/city/city-noite.webp?r=6', { decode: 'no' });
  got = await run(img, [() => img.end(true), () => img.end(true)]);
  ok(got.join() === 'failed', `both decodes reject → failed (got ${got})`);
  ok(img.sets.length === 1, 'no endless retry loop after decode failures');
  ok(!MAP_READY.has('art/city/city-noite.webp?r=6'), 'nothing is marked ready when decoding fails');

  // 6c. load and decode fail mixed: slot picture errors, fallback loads but can't decode → failed
  img = fakeImg('art/city/city-tarde.webp?r=7', { decode: 'no' });
  got = await run(img, [() => img.end(false), () => img.end(true)]);
  ok(got.join() === 'failed', `load error then decode reject → failed (got ${got})`);

  // 7. extra events after the end change nothing
  img = fakeImg('art/city/city-manha.webp?r=5');
  const got7 = [];
  waitMapArt(img, r => got7.push(r));
  const onload = img.onload, onerror = img.onerror;
  img.end(true); await tick(); await tick();
  onload(); onerror(); await tick(); await tick();
  ok(got7.join() === 'ok', `done is called once (got ${got7})`);

  // part 2: the map code and its style
  const day = read('js/day.js'), css = read('css/vida.css');
  const mapFn = day.slice(day.indexOf('function map()'), day.indexOf('/* ---------- a place'));
  ok(mapFn.length > 200, 'found map() in js/day.js');
  const starts = mapFn.match(/City\.start\(/g) || [];
  ok(starts.length === 1, `City.start is called once in map() (found ${starts.length})`);
  const reveal = mapFn.slice(mapFn.indexOf('const reveal'), mapFn.indexOf('const offerList'));
  ok(/City\.start\(/.test(reveal), 'walkers start only in reveal(), after the picture is ready');
  ok(/current\(\)/.test(reveal) && /gen === mapGen/.test(mapFn), 'reveal() ignores a picture from an older map');
  ok(/class="map \$\{s\.id\} loading"/.test(mapFn), 'the map is drawn in its loading state');
  ok(/role="status"[^>]*>[^<]*<p[^>]*>Loading São Paulo…/.test(mapFn), 'a "Loading São Paulo…" status shows meanwhile');
  ok(/waitMapArt\(/.test(mapFn) && /MAP_WAIT/.test(mapFn), 'waits for the picture, with a time limit');
  ok(/data-retry/.test(mapFn) && /mapTry\+\+/.test(mapFn), 'Retry is offered and asks for the picture again');
  ok(/maplist[\s\S]*data-id[\s\S]*go\(b\.dataset\.id\)/.test(mapFn), 'a list of places still lets you go in when there is no picture');
  ok(/\.map\.loading \.board \{ display: none; \}/.test(css), 'nothing of the board (art, pins, people) shows while loading');
  ok(/\.map\.loading::before \{ display: none; \}/.test(css), 'no blurred backdrop while loading');
  ok(!/#6f8f5a/i.test(css.slice(css.indexOf('.map {'), css.indexOf('.map {') + 400)), 'the map frame is not green');
  const loadingRule = (css.match(/\.mapscreen \.map\.loading \{[^}]*\}/) || [''])[0];
  ok(!/\.map\.\w+ \.map\.loading|\.map\.loading\.\w+/.test(css), 'no slot rule outranks the loading frame');
  ok(/background: var\(--bg\);/.test(loadingRule) && !/url\(/.test(loadingRule), 'the loading frame is plain, with no picture');

  console.log(bad ? `\n${bad} of ${n} map checks FAILED` : `\nMap OK: ${n} checks`);
  process.exit(bad ? 1 : 0);
})();
