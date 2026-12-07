// Prism Studio page (/make/): paint, clash/none/many/unique verdicts, make-unique, trim, surprise, size tabs,
// draft survives reload, play a shared link to a solve, share text, broken links, no page errors.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { generate } from '../client/puzzle.js';
import { encodePuzzle } from '../client/studio.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.make-promo[href="./make/"]'), 'home links Prism Studio');
await p.goto(BASE + '/make/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { localStorage.removeItem('pk.studio'); localStorage.removeItem('pk.studio.solved'); });
await p.reload({ waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
const S = () => p.evaluate(() => { const s = window.__studio.S; return { view: s.view, mode: s.mode, grid: s.grid.slice(), brush: s.brush, done: s.done, fresh: [...s.fresh], puzzle: s.puzzle && s.puzzle.slice() }; });
const V = () => p.$eval('#verdict', e => e.textContent);
const dis = (id) => p.$eval(id, e => e.disabled);
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 16, 'Easy 4×4 by default');
assert.equal(await p.$$eval('#mpal button', e => e.length), 5, '4 colors + eraser');
assert.match(await V(), /Pick a color/);
assert.ok(await dis('#play') && await dis('#share') && await dis('#trim'));
// Paint Red at 0 and Red at 1 → clash.
await p.click('#mpal [data-c="1"]');
await p.click('#mboard [data-i="0"]'); await p.click('#mboard [data-i="1"]');
assert.deepEqual((await S()).grid.slice(0, 2), [1, 1]);
assert.match(await V(), /Clash/);
assert.ok(await p.$eval('#mboard [data-i="1"]', e => e.classList.contains('bad')));
// Same color again clears it.
await p.click('#mboard [data-i="1"]');
assert.equal((await S()).grid[1], 0);
assert.match(await V(), /1 clue, many solutions/);
assert.ok(!(await dis('#unique')));
// Make it unique → yellow pinned tiles, keeps Red at 0, verdict unique, play/share enabled.
await p.click('#unique');
let st = await S();
assert.equal(st.grid[0], 1); assert.ok(st.fresh.length > 0);
assert.match(await V(), /Pinned \d+ tile/); assert.match(await V(), /Exactly one solution/);
assert.ok(await p.$eval(`#mboard [data-i="${st.fresh[0]}"]`, e => e.classList.contains('new')));
assert.ok(!(await dis('#play')) && !(await dis('#share')) && !(await dis('#trim')));
// Trim keeps it unique.
await p.click('#trim');
assert.match(await V(), /(Removed \d+ of \d+ clues|Already minimal)/); assert.match(await V(), /Exactly one solution/);
// Eraser.
await p.click('#mpal [data-c="0"]'); assert.equal((await S()).brush, 0);
await p.click('#mboard [data-i="0"]'); assert.equal((await S()).grid[0], 0);
// Share puzzle copies a play link.
await p.click('#clear'); await p.click('#surprise');
assert.match(await V(), /Exactly one solution/);
await p.click('#share');
const clip = await p.evaluate(() => navigator.clipboard.readText());
assert.match(clip, /I made a 4×4 Rainbow Sudoku with \d+ clues/); assert.match(clip, /\/make\/\?p=e[1-9a-z]+&play=1$/);
assert.match(await V(), /Link copied/);
// Draft survives reload.
const before = (await S()).grid;
await p.reload({ waitUntil: 'networkidle0' });
assert.deepEqual((await S()).grid, before, 'draft kept');
// Size tabs: Expert 9×9 board + 9 colors; Medium has no boxes, dead board → no solution.
await p.click('#stabs [data-m="expert"]');
assert.equal(await p.$$eval('#mboard .mcell', e => e.length), 81); assert.equal(await p.$$eval('#mpal button', e => e.length), 10);
await p.click('#surprise'); assert.match(await V(), /Exactly one solution/);
await p.click('#stabs [data-m="medium"]');
for (const [i, c] of [[1, 2], [2, 3], [3, 4], [4, 5], [5, 1]]) { await p.click(`#mpal [data-c="${c}"]`); await p.click(`#mboard [data-i="${i}"]`); }
assert.match(await V(), /No solution/);
// Play a shared link to a solve.
const g = generate('easy', 4242), code = encodePuzzle('easy', g.puzzle);
await p.goto(`${BASE}/make/?p=${code}&play=1`, { waitUntil: 'networkidle0' });
await p.evaluate(() => { navigator.share = undefined; });
st = await S(); assert.equal(st.view, 'play'); assert.deepEqual(st.puzzle, g.puzzle);
assert.ok(await p.$eval('#stabs', e => e.hidden)); assert.ok(!(await p.$eval('#play-row', e => e.hidden)));
const given = g.puzzle.findIndex(v => v);
await p.click(`#mboard [data-i="${given}"]`); assert.match(await V(), /starting color/);
const empties = g.puzzle.flatMap((v, i) => v ? [] : [i]);
// A wrong color first (clash), then fill the solution.
const wrong = g.solution[empties[0]] % 4 + 1;
await p.click(`#mboard [data-i="${empties[0]}"]`); await p.click(`#mpal [data-c="${wrong}"]`);
assert.equal((await S()).grid[empties[0]], wrong);
for (const i of empties) { await p.click(`#mboard [data-i="${i}"]`); if ((await S()).grid[i] !== g.solution[i]) await p.click(`#mpal [data-c="${g.solution[i]}"]`); }
st = await S(); assert.ok(st.done, 'solved'); assert.match(await V(), /Solved in \d+:\d\d/);
assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('pk.studio.solved')).length), 1);
await p.click('#pshare');
assert.match(await p.evaluate(() => navigator.clipboard.readText()), new RegExp(`cracked a custom 4×4 Rainbow Sudoku in \\d+:\\d\\d![\\s\\S]*\\?p=${code}&play=1$`));
// Remix → build mode with the same givens, URL cleaned.
await p.click('#remix');
st = await S(); assert.equal(st.view, 'build'); assert.deepEqual(st.grid, g.puzzle); assert.equal(await p.evaluate(() => location.search), '');
// ?p= without play opens the editor; a broken link shows a friendly note.
await p.goto(`${BASE}/make/?p=${encodePuzzle('hard', generate('hard', 7).puzzle)}`, { waitUntil: 'networkidle0' });
st = await S(); assert.equal(st.view, 'build'); assert.equal(st.mode, 'hard');
await p.goto(`${BASE}/make/?p=e11n<script>`, { waitUntil: 'networkidle0' });
assert.match(await V(), /broken or incomplete/);
// SEO basics.
assert.equal(await p.$eval('link[rel=canonical]', e => e.href), 'https://prismku.com/make/');
assert.equal(await p.$eval('meta[property="og:image"]', e => e.content), 'https://prismku.com/img/og-make.png');
const og = await fetch(BASE + '/img/og-make.png'); assert.equal(og.status, 200);
const sm = await (await fetch(BASE + '/sitemap.xml')).text(); assert.ok(sm.includes('https://prismku.com/make/'));
assert.deepEqual(errs, [], 'no page errors');
await b.close();
console.log('studio ui tests ok');
