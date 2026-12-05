#!/usr/bin/env node
/* Tests the ❔ Help notes (VID-014): every note is easy to scan (one rule per line, examples on their own lines),
   UI.helpNote draws each line as its own block, keeps text escaped, and the notes js/shift.js joins still break.
   The real screen is checked in a browser at 390×844 (see README). Run: node tools/test-help-notes.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };

const box = { console, addEventListener() { }, localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, getComputedStyle: () => ({}) };
box.window = box; box.globalThis = box; vm.createContext(box);
for (const f of ['content/help.js', 'content/people.js', 'content/day.js']) vm.runInContext(read(f), box, { filename: f });
// the real esc() from js/core.js (the rest of core.js needs a full page)
vm.runInContext(read('js/core.js').match(/^const esc = .*$/m)[0].replace('const esc', 'globalThis.esc'), box);
vm.runInContext(read('js/ui.js') + '\n;globalThis.T = { UI };', box, { filename: 'js/ui.js' });
const C = box.VIDA.content, UI = box.T.UI;
const lines = html => [...html.matchAll(/<span class="help-(line|ex)">(.*?)<\/span>/g)].map(m => ({ kind: m[1], text: m[2] }));

/* ---------- every note: shared ones and each talk step's own ---------- */
const notes = [];
for (const [k, v] of Object.entries(C.help)) {
  if (typeof v === 'string') notes.push(['help.' + k, v]);
  else for (const [t, s] of Object.entries(v)) notes.push([`help.${k}.${t}`, s]);
}
const walk = (o, at) => {
  if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${at}[${i}]`));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'note' && typeof v === 'string') notes.push([at, v]); else walk(v, `${at}.${k}`); }
};
walk(C.people, 'people');
ok(notes.length >= 25, `found the help notes (${notes.length})`);

for (const [where, note] of notes) {
  const html = UI.helpNote({ note }), ls = lines(html);
  ok(html.startsWith('<div class="help-note">'), `${where}: drawn as a help-note box`);
  ok(ls.length >= 1 && ls[0].kind === 'line' && ls[0].text.startsWith('💡 '), `${where}: starts with 💡 on a rule line`);
  // a wall of text: two or more sentences, or 3+ quoted examples, squeezed onto one line
  ls.forEach(l => {
    const plain = l.text.replace(/&quot;|&#39;|&amp;/g, 'x');
    ok(plain.length <= 95, `${where}: line too long to scan (${plain.length}): ${l.text}`);
    ok(!/[.!?]["”]?\s+[A-Z"“]/.test(plain.replace(/"[^"]*"/g, '"q"')), `${where}: two sentences on one line: ${l.text}`);
    ok((l.text.match(/&quot;/g) || []).length <= 4, `${where}: too many examples on one line: ${l.text}`);
  });
  if (note.replace(/\s/g, '').length > 60) ok(ls.length >= 2, `${where}: a long note is split into lines`);
}

/* ---------- the time help (owner 10:33 "Needs better formatting") ---------- */
{
  const ls = lines(UI.helpNote({ note: C.help.clock }));
  ok(ls.length >= 6, `time help has several lines (${ls.length})`);
  ['São dez horas', 'São três e meia', 'É uma hora', 'É meio-dia', 'É meia-noite'].forEach(e =>
    ok(ls.some(l => l.kind === 'ex' && l.text === `&quot;${e}&quot;`), `time help: "${e}" is an example on its own line`));
  ok(ls.some(l => l.kind === 'line' && /Half past/.test(l.text)), 'time help: "Half past" is its own line');
}

/* ---------- drawing: lines, examples, empty and unsafe notes ---------- */
{
  ok(UI.helpNote(null) === '' && UI.helpNote({}) === '' && UI.helpNote({ note: '\n  \n' }) === '', 'no note draws nothing');
  const ls = lines(UI.helpNote({ note: 'Rule one.\n- example\nRule two.' }));
  ok(JSON.stringify(ls) === JSON.stringify([{ kind: 'line', text: '💡 Rule one.' }, { kind: 'ex', text: 'example' }, { kind: 'line', text: 'Rule two.' }]), 'rule, example, rule');
  const evil = UI.helpNote({ note: '<img src=x onerror=alert(1)>\n- <script>x</script>' });
  ok(!/<img|<script/.test(evil) && /&lt;img/.test(evil) && /&lt;script/.test(evil), 'note text stays escaped');
  // js/shift.js joins two shared notes with a line break: the second starts its own line, with no empty line
  for (const k of ['greetAll', 'bye']) {
    const ls2 = lines(UI.helpNote({ note: C.help[k] + '\n' + C.help.polite }));
    ok(ls2.some(l => l.kind === 'line' && l.text.startsWith('&quot;Obrigado&quot;')), `${k} + polite: "Obrigado…" starts a new line`);
  }
}

/* ---------- the page: lines are blocks, examples indented ---------- */
{
  const css = read('css/vida.css');
  ok(/\.help-note \.help-line, \.help-note \.help-ex \{ display: block; \}/.test(css), 'css: each line is a block');
  ok(/\.help-note \.help-ex \{[^}]*padding-left/.test(css), 'css: examples are indented');
}

console.log(bad ? `${bad} of ${n} checks FAILED` : `All ${n} checks pass`);
process.exit(bad ? 1 : 0);
