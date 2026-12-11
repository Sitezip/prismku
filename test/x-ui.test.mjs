// Prism X page (/x/): home promo, diagonal tiles marked, diagonal clash message, solve via solution, progress
// survives reload, size tabs (5×5 has no boxes, 9×9 has 9 colors), hint, practice + new board, share text, no page errors.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { xDaily, utcDay } from '../client/xmode.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.x-promo[href="./x/"]'), 'home links Prism X');
await p.goto(BASE + '/x/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { localStorage.removeItem('pk.x'); localStorage.removeItem('pk.x.best'); });
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
const V = () => p.$eval('#verdict', e => e.textContent);
const S = () => p.evaluate(() => { const s = window.__x.S; return { set: s.set, key: s.key, grid: s.grid.slice(), done: s.done, hints: s.hints, puzzle: s.board.puzzle.slice(), solution: s.board.solution.slice() }; });
const day = await p.evaluate(() => window.__x.day);
assert.equal(day, utcDay());
let st = await S();
assert.equal(st.key, 'x-easy'); assert.equal(st.set, 'daily');
assert.deepEqual(st.puzzle, xDaily(day, 'x-easy').puzzle, 'page board = shared daily board');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 16);
assert.equal(await p.$$eval('#mboard .mcell.d', e => e.length), 8, '4×4 has 8 diagonal tiles');
assert.equal(await p.$$eval('#mpal button', e => e.length), 5);
assert.match(await p.$eval('#daily-tab', e => e.textContent), /Today's X #\d+ · 0\/4/);
// Diagonal clash: put a main-diagonal given's color onto another empty main-diagonal tile outside its row/col/box.
const n = 4, diag = [0, 5, 10, 15];
let a = -1, t = -1;
for (const i of diag) for (const j of diag) if (st.puzzle[i] && !st.puzzle[j] && Math.floor(i / 8) !== Math.floor(j / 8)) { a = i; t = j; }
if (a >= 0) {
  await p.click(`#mboard [data-i="${t}"]`); await p.click(`#mpal [data-c="${st.puzzle[a]}"]`);
  assert.match(await V(), /diagonal/i, 'diagonal clash explained');
  assert.ok(await p.$eval(`#mboard [data-i="${t}"]`, e => e.classList.contains('bad')));
  await p.click(`#mpal [data-c="0"]`);
}
// Fill all but one tile with the solution, reload: progress kept.
const empties = st.puzzle.map((v, i) => v ? -1 : i).filter(i => i >= 0);
for (const i of empties.slice(0, -1)) { await p.click(`#mboard [data-i="${i}"]`); await p.click(`#mpal [data-c="${st.solution[i]}"]`); }
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
st = await S();
assert.equal(st.key, 'x-easy'); assert.equal(st.grid.filter(v => !v).length, 1, 'progress survived reload');
const last = empties.at(-1);
await p.click(`#mboard [data-i="${last}"]`); await p.click(`#mpal [data-c="${st.solution[last]}"]`);
st = await S(); assert.ok(st.done); assert.match(await V(), /Solved in \d+:\d\d/); assert.match(await V(), /Next up: the 5×5/);
assert.match(await p.$eval('#daily-tab', e => e.textContent), /1\/4/);
assert.match(await p.$eval('#stabs [data-m="x-easy"]', e => e.textContent), /✓/);
// Share copies the day card.
await p.click('#share');
const clip = await p.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /^Prism X #\d+ ✖️ 1\/4\n🟩 4×4 \d+:\d\d\n⬜ 5×5\n⬜ 6×6\n⬜ 9×9\nhttp/);
assert.match(clip, /\/x\/$/);
// 5×5: no boxes, center tile on both diagonals; hint fills a correct tile.
await p.click('#stabs [data-m="x-medium"]');
st = await S(); assert.equal(st.key, 'x-medium');
assert.equal(await p.$$eval('#mboard .mcell.d', e => e.length), 9);
assert.equal(await p.$$eval('#mboard .mcell.er', e => e.length), 0, 'no box edges on 5×5');
await p.click('#hint'); const st2 = await S();
assert.equal(st2.hints, 1); assert.equal(st2.grid.filter(Boolean).length, st.grid.filter(Boolean).length + 1);
assert.match(await V(), /\+15s/);
// 9×9 has 9 colors; practice deals a different board and New board another.
await p.click('#stabs [data-m="x-expert"]');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 81); assert.equal(await p.$$eval('#mpal button', e => e.length), 10);
await p.click('#ptabs [data-p="practice"]');
const pr = await S(); assert.equal(pr.set, 'practice'); assert.notDeepEqual(pr.puzzle, xDaily(day, 'x-expert').puzzle);
assert.ok(!(await p.$eval('#next', e => e.hidden)));
await p.click('#next'); assert.notDeepEqual((await S()).puzzle, pr.puzzle);
// Back to daily: the solved 4×4 is still solved.
await p.click('#ptabs [data-p="daily"]'); await p.click('#stabs [data-m="x-easy"]');
assert.ok((await S()).done, 'daily solve kept');
// ?size=6 deep link.
await p.goto(BASE + '/x/?size=6', { waitUntil: 'networkidle0' });
assert.equal((await S()).key, 'x-hard');
assert.deepEqual(errs, [], 'no page errors');
await b.close();
console.log('x-ui ok');
