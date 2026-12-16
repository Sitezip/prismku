// Prism Blink page (/blink/): home promo, look phase shows givens + countdown, Ready hides them (? tiles), hidden tiles
// can't be edited, clashes with hidden colors stay secret until a peek, peek penalty, solve with ✨, progress and the
// blink-out survive reload, sizes, hint, practice + new board, share text, auto blink after the countdown, SEO tags.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { blinkDaily, utcDay } from '../client/blink.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.blink-promo[href="./blink/"]'), 'home links Prism Blink');
await p.goto(BASE + '/blink/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { localStorage.removeItem('pk.blink'); localStorage.removeItem('pk.blink.best'); });
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
assert.match(await p.$eval('link[rel=canonical]', e => e.href), /\/blink\/$/);
assert.match(await p.$eval('meta[property="og:image"]', e => e.content), /og-blink\.png$/);
const V = () => p.$eval('#verdict', e => e.textContent);
const S = () => p.evaluate(() => { const s = window.__blink.S; return { set: s.set, key: s.key, grid: s.grid.slice(), done: s.done, hints: s.hints, peeks: s.peeks, phase: s.phase, elapsed: s.elapsed, puzzle: s.board.puzzle.slice(), solution: s.board.solution.slice() }; });
const day = await p.evaluate(() => window.__blink.day);
assert.equal(day, utcDay());
let st = await S();
assert.equal(st.key, 'easy'); assert.equal(st.phase, 'look');
assert.deepEqual(st.puzzle, blinkDaily(day, 'easy').puzzle, 'page board = shared daily board');
const nGiven = st.puzzle.filter(Boolean).length;
// Look phase: givens shown and glowing, countdown, Ready visible, no Peek, tapping is blocked.
assert.equal(await p.$$eval('#mboard .mcell.g.f', e => e.length), nGiven);
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), 0);
assert.ok(await p.$eval('#mboard', e => e.classList.contains('look')));
assert.equal(await p.$eval('#tlabel', e => e.textContent), 'Memorize');
assert.ok(!(await p.$eval('#ready', e => e.hidden))); assert.ok(await p.$eval('#peek', e => e.hidden));
assert.match(await V(), /Memorize/);
const empties = st.puzzle.map((v, i) => v ? -1 : i).filter(i => i >= 0);
await p.click(`#mboard [data-i="${empties[0]}"]`); assert.match(await V(), /Memorize first/);
// Ready: givens blink out into ? tiles, clock starts.
await p.click('#ready');
st = await S(); assert.equal(st.phase, 'play');
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), nGiven, 'all givens hidden');
assert.equal(await p.$$eval('#mboard .mcell.f', e => e.length), 0, 'no colors visible');
assert.equal(await p.$eval('#tlabel', e => e.textContent), 'Time');
assert.ok(await p.$eval('#ready', e => e.hidden)); assert.ok(!(await p.$eval('#peek', e => e.hidden)));
assert.match(await V(), /Blink!/);
const gi = st.puzzle.findIndex(Boolean);
await p.click(`#mboard [data-i="${gi}"]`); assert.match(await V(), /hidden starting color/);
// A clash with a hidden color is NOT shown...
const n = 4, row = Math.floor(gi / n), tgt = [0, 1, 2, 3].map(c => row * n + c).find(i => !st.puzzle[i]);
await p.click(`#mboard [data-i="${tgt}"]`); await p.click(`#mpal [data-c="${st.puzzle[gi]}"]`);
assert.ok(!(await p.$eval(`#mboard [data-i="${tgt}"]`, e => e.classList.contains('bad'))), 'hidden clash stays secret');
// ...until a peek, which shows the givens, pulses the clash and costs 10s.
await p.click('#peek');
st = await S(); assert.equal(st.peeks, 1); assert.ok(st.elapsed >= 10000);
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), 0, 'peek shows the givens');
assert.ok(await p.$eval(`#mboard [data-i="${tgt}"]`, e => e.classList.contains('bad')), 'peek reveals the clash');
assert.match(await V(), /Peek \(\+10s\) · 1 of your tiles? clash/);
assert.equal(await p.$eval('#peeks', e => e.textContent), '1');
await sleep(1800);
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), nGiven, 'hidden again after the peek');
await p.click(`#mboard [data-i="${tgt}"]`); await p.click('#mpal [data-c="0"]');
// Fill all but one tile, reload: progress kept and colors stay hidden (no second look).
for (const i of empties.slice(0, -1)) { await p.click(`#mboard [data-i="${i}"]`); await p.click(`#mpal [data-c="${st.solution[i]}"]`); }
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
st = await S();
assert.equal(st.phase, 'play', 'no second look after reload'); assert.equal(st.peeks, 1);
assert.equal(st.grid.filter(v => !v).length, 1, 'progress survived reload');
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), nGiven);
const last = empties.at(-1);
await p.click(`#mboard [data-i="${last}"]`); await p.click(`#mpal [data-c="${st.solution[last]}"]`);
st = await S(); assert.ok(st.done); assert.equal(st.phase, 'done');
assert.match(await V(), /Solved in \d+:\d\d 👁×1/); assert.match(await V(), /Next up: the 5×5/);
assert.equal(await p.$$eval('#mboard .mcell.h', e => e.length), 0, 'win reveals the board');
assert.match(await p.$eval('#daily-tab', e => e.textContent), /Today's Blink #\d+ · 1\/4/);
assert.match(await p.$eval('#stabs [data-m="easy"]', e => e.textContent), /✓/);
await p.click('#share');
let clip = await p.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /^Prism Blink #\d+ 👁️ 1\/4\n🟩 4×4 \d+:\d\d 👁×1\n⬜ 5×5\n⬜ 6×6\n⬜ 9×9\nhttp.*\/blink\/$/);
// 5×5: perfect recall (no peeks) earns ✨ and the tab shows it.
await p.click('#stabs [data-m="medium"]');
st = await S(); assert.equal(st.key, 'medium'); assert.equal(st.phase, 'look');
assert.equal(await p.$$eval('#mpal button', e => e.length), 6);
await p.keyboard.press('Enter'); st = await S(); assert.equal(st.phase, 'play', 'Enter = Ready');
await p.click('#hint'); st = await S(); assert.equal(st.hints, 1); assert.match(await V(), /\+15s/);
await p.evaluate(() => { const s = window.__blink.S; s.hints = 0; });
for (const i of st.puzzle.map((v, i) => v || st.grid[i] ? -1 : i).filter(i => i >= 0)) { await p.click(`#mboard [data-i="${i}"]`); await p.click(`#mpal [data-c="${st.solution[i]}"]`); }
st = await S(); assert.ok(st.done); assert.match(await V(), /✨/); assert.match(await V(), /Perfect recall/);
assert.match(await p.$eval('#stabs [data-m="medium"]', e => e.textContent), /✨/);
await p.click('#share'); clip = await p.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /\n🟨 5×5 \d+:\d\d ✨\n/);
// The countdown blinks out on its own (4×4 practice: 6s).
await p.click('#ptabs [data-p="practice"]'); await p.click('#stabs [data-m="easy"]');
st = await S(); assert.equal(st.set, 'practice'); assert.equal(st.phase, 'look');
assert.ok(!(await p.$eval('#next', e => e.hidden)));
await sleep(6600);
st = await S(); assert.equal(st.phase, 'play', 'auto blink after the countdown');
const pr = st.puzzle; await p.click('#next'); st = await S(); assert.notDeepEqual(st.puzzle, pr); assert.equal(st.phase, 'look');
// 9×9 has 9 colors and a longer look; back to daily keeps the solves.
await p.click('#stabs [data-m="expert"]');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 81); assert.equal(await p.$$eval('#mpal button', e => e.length), 10);
assert.match(await p.$eval('#time', e => e.textContent), /0:(29|30)/);
await p.click('#ptabs [data-p="daily"]'); await p.click('#stabs [data-m="easy"]');
assert.ok((await S()).done, 'daily solve kept');
// ?size=6 deep link.
await p.goto(BASE + '/blink/?size=6', { waitUntil: 'networkidle0' });
assert.equal((await S()).key, 'hard');
assert.deepEqual(errs, [], 'no page errors');
await b.close();
console.log('blink-ui ok');
