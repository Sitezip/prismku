// Prism Jigsaw page (/jigsaw/): home promo, piece walls drawn, piece clash message, solve, progress survives reload,
// size tabs (7×7 has 7 colors, 9×9 has 9), hint, practice + new board, share text, deep link, no page errors.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { jDaily, utcDay, walls } from '../client/jigsaw.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.jigsaw-promo[href="./jigsaw/"]'), 'home links Prism Jigsaw');
await p.goto(BASE + '/jigsaw/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { localStorage.removeItem('pk.jig'); localStorage.removeItem('pk.jig.best'); });
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
const V = () => p.$eval('#verdict', e => e.textContent);
const S = () => p.evaluate(() => { const s = window.__jig.S; return { set: s.set, key: s.key, grid: s.grid.slice(), done: s.done, hints: s.hints, puzzle: s.board.puzzle.slice(), solution: s.board.solution.slice(), regions: s.board.regions.slice() }; });
const day = await p.evaluate(() => window.__jig.day);
assert.equal(day, utcDay());
let st = await S();
assert.equal(st.key, 'j-5'); assert.equal(st.set, 'daily');
const daily = jDaily(day, 'j-5');
assert.deepEqual(st.puzzle, daily.puzzle, 'page board = shared daily board'); assert.deepEqual(st.regions, daily.regions, 'same pieces');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 25);
assert.equal(await p.$$eval('#mpal button', e => e.length), 6);
const wr = daily.regions.map((_, i) => walls(i, daily.regions, 5).right).filter(Boolean).length;
assert.equal(await p.$$eval('#mboard .mcell.wr', e => e.length), wr, 'piece walls drawn');
assert.ok(wr > 0);
assert.match(await p.$eval('#daily-tab', e => e.textContent), /Today's Jigsaw #\d+ · 0\/4/);
assert.match(await p.$eval('#sub', e => e.textContent), /Prism Jigsaw #\d+ · Easy 5×5/);
// Piece clash: put a given's color on an empty tile of the same piece outside its row and column.
const n = 5, R = st.regions; let a = -1, t = -1;
for (let i = 0; i < 25; i++) for (let j = 0; j < 25; j++) if (st.puzzle[i] && !st.puzzle[j] && R[i] === R[j] && Math.floor(i / n) !== Math.floor(j / n) && i % n !== j % n) { a = i; t = j; }
assert.ok(a >= 0, 'found a piece-only pair');
await p.click(`#mboard [data-i="${t}"]`); await p.click(`#mpal [data-c="${st.puzzle[a]}"]`);
assert.match(await V(), /puzzle piece/i, 'piece clash explained');
assert.ok(await p.$eval(`#mboard [data-i="${t}"]`, e => e.classList.contains('bad')));
await p.click(`#mpal [data-c="0"]`);
// Fill all but one tile, reload: progress kept.
const empties = st.puzzle.map((v, i) => v ? -1 : i).filter(i => i >= 0);
for (const i of empties.slice(0, -1)) { await p.click(`#mboard [data-i="${i}"]`); await p.click(`#mpal [data-c="${st.solution[i]}"]`); }
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
st = await S();
assert.equal(st.key, 'j-5'); assert.equal(st.grid.filter(v => !v).length, 1, 'progress survived reload');
const last = empties.at(-1);
await p.click(`#mboard [data-i="${last}"]`); await p.click(`#mpal [data-c="${st.solution[last]}"]`);
st = await S(); assert.ok(st.done); assert.match(await V(), /Solved in \d+:\d\d/); assert.match(await V(), /Next up: the 6×6/);
assert.match(await p.$eval('#daily-tab', e => e.textContent), /1\/4/);
assert.match(await p.$eval('#stabs [data-m="j-5"]', e => e.textContent), /✓/);
await p.click('#share');
const clip = await p.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /^Prism Jigsaw #\d+ 🧩 1\/4\n🟩 5×5 \d+:\d\d\n⬜ 6×6\n⬜ 7×7\n⬜ 9×9\nhttp\S+\/jigsaw\/$/);
// 7×7: 7 colors; hint fills a correct tile.
await p.click('#stabs [data-m="j-7"]');
st = await S(); assert.equal(st.key, 'j-7');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 49); assert.equal(await p.$$eval('#mpal button', e => e.length), 8);
await p.click('#hint'); const st2 = await S();
assert.equal(st2.hints, 1); assert.equal(st2.grid.filter(Boolean).length, st.grid.filter(Boolean).length + 1);
assert.ok(st2.grid.every((v, i) => !v || v === st2.solution[i]));
assert.match(await V(), /\+15s/);
// 9×9 + practice: different board, New board another.
await p.click('#stabs [data-m="j-9"]');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 81); assert.equal(await p.$$eval('#mpal button', e => e.length), 10);
await p.click('#ptabs [data-p="practice"]');
const pr = await S(); assert.equal(pr.set, 'practice'); assert.notDeepEqual(pr.regions, jDaily(day, 'j-9').regions);
assert.ok(!(await p.$eval('#next', e => e.hidden)));
await p.click('#next'); assert.notDeepEqual((await S()).puzzle, pr.puzzle);
await p.click('#ptabs [data-p="daily"]'); await p.click('#stabs [data-m="j-5"]');
assert.ok((await S()).done, 'daily solve kept');
await p.goto(BASE + '/jigsaw/?size=7', { waitUntil: 'networkidle0' });
assert.equal((await S()).key, 'j-7');
assert.equal(await p.$eval('link[rel=canonical]', e => e.href), 'https://prismku.com/jigsaw/');
assert.ok(await p.$('footer a[href="../x/"]'));
assert.deepEqual(errs, [], 'no page errors');
await b.close();
console.log('jigsaw-ui ok');
