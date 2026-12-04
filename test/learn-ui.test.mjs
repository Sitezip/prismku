// Prism Academy page: lessons (wrong, clash glow, show me, proven placement, next), drills (proof streak, lucky guess,
// hint resets streak, clearing a board), progress across reload, share text, no page errors.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.learn-promo[href="./learn/"]'), 'home links Prism Academy');
await p.goto(BASE + '/learn/', { waitUntil: 'networkidle0' });
await p.evaluate(() => localStorage.removeItem('pk.learn'));
await p.reload({ waitUntil: 'networkidle0' });
const S = () => p.evaluate(() => { const s = window.__learn.S; return { tab: s.tab, sel: s.sel, streak: s.streak, solved: s.solved, grid: s.board.grid.slice(), mode: s.board.mode, progress: s.progress, solution: s.board.solution }; });
assert.equal((await S()).tab, 0, 'starts on lesson 1');
assert.equal(await p.$$eval('#lboard .lcell', e => e.length), 16);
assert.equal(await p.$$eval('#ltabs button', e => e.length), 5);
// Lesson 1: color before tile → nudge. Clash → glow the clashing tile. Right tile + color → proven, next appears.
await p.click('#lpal [data-c="4"]');
assert.match(await p.$eval('#coach', e => e.textContent), /First tap an empty tile/);
await p.click('#lboard [data-i="3"]');
assert.equal((await S()).sel, 3);
assert.ok(await p.$eval('#lboard [data-i="0"]', e => e.classList.contains('lane')), 'row/col/box lit');
assert.equal(await p.$eval('#lboard [data-i="0"]', e => getComputedStyle(e).backgroundColor), await p.$eval('#lpal [data-c="1"]', e => getComputedStyle(e).backgroundColor), 'a lit starting tile keeps its color');
await p.click('#lpal [data-c="1"]');
assert.ok(await p.$eval('#lboard [data-i="0"]', e => e.classList.contains('wit')), 'clashing Red glows');
assert.match(await p.$eval('#coach', e => e.textContent), /Red is already/);
assert.equal((await S()).grid[3], 0, 'wrong color does not land');
await p.click('#lpal [data-c="4"]');
let st = await S();
assert.equal(st.grid[3], 4); assert.ok(st.solved); assert.deepEqual(st.progress.done, ['last']);
assert.match(await p.$eval('#coach', e => e.textContent), /^✅ Proven! Green is the only color left/);
assert.ok(!(await p.$eval('#next', e => e.hidden)));
assert.ok(await p.$eval('#ltabs [data-t="0"]', e => e.classList.contains('done')));
// Lesson 2 (only spot): Show me selects the target and explains; then the color places it.
await p.click('#next');
st = await S(); assert.equal(st.tab, 1);
await p.click('#show');
assert.equal((await S()).sel, 5);
assert.match(await p.$eval('#coach', e => e.textContent), /^💡 This tile: Red has nowhere else to go in box 1\. Now tap Red\./);
await p.keyboard.press('1');
st = await S(); assert.equal(st.grid[5], 1); assert.deepEqual(st.progress.done, ['last', 'spot']);
// Lesson 3 (5×5) via keyboard, lesson 4 (6×6) via tap.
await p.click('#next');
assert.equal(await p.$$eval('#lboard .lcell', e => e.length), 25);
await p.click('#lboard [data-i="4"]'); await p.keyboard.press('1');
await p.click('#next');
assert.equal(await p.$$eval('#lboard .lcell', e => e.length), 36);
await p.click('#lboard [data-i="12"]'); await p.click('#lpal [data-c="3"]');
st = await S(); assert.equal(st.progress.done.length, 4);
assert.equal(await p.$eval('#next', e => e.textContent), 'Start the drills →');
assert.equal(await p.$eval('#lessons', e => e.textContent), '4/4');
// Drills: proofs grow the streak.
await p.click('#next');
st = await S(); assert.equal(st.tab, 'drill'); assert.ok(!(await p.$eval('#dtabs', e => e.hidden)));
assert.equal(st.mode, 'easy');
const proveOne = async () => {
  const t = await p.evaluate(async () => {
    const L = await import('/learn.js'); const s = window.__learn.S;
    const [i, x] = L.proofs(s.board.grid, s.board.mode).entries().next().value; return { i, v: x.v };
  });
  await p.click(`#lboard [data-i="${t.i}"]`); await p.click(`#lpal [data-c="${t.v}"]`);
};
const before = (await S()).streak; assert.equal(before, 4, 'four lesson proofs in a row');
await proveOne(); await proveOne();
st = await S(); assert.equal(st.streak, before + 2);
// Lucky guess on Hard: right color, not proven → doesn't land, streak resets.
await p.click('#dtabs [data-m="hard"]');
st = await S(); assert.equal(st.mode, 'hard'); assert.equal(await p.$$eval('#lboard .lcell', e => e.length), 36);
await proveOne();
assert.equal((await S()).streak, before + 3, 'streak carries across boards');
const guess = await p.evaluate(async () => {
  const L = await import('/learn.js'); const s = window.__learn.S, pr = L.proofs(s.board.grid, s.board.mode);
  const i = s.board.grid.findIndex((v, k) => !v && !pr.has(k)); return i < 0 ? null : { i, v: s.board.solution[i] };
});
if (guess) {
  await p.click(`#lboard [data-i="${guess.i}"]`); await p.click(`#lpal [data-c="${guess.v}"]`);
  st = await S(); assert.equal(st.grid[guess.i], 0); assert.equal(st.streak, 0);
  assert.match(await p.$eval('#coach', e => e.textContent), /^🍀 Lucky!/);
}
// Hint resets the streak; then clear the whole board by proofs.
await proveOne(); assert.equal((await S()).streak, 1);
await p.click('#show'); assert.equal((await S()).streak, 0);
const hinted = (await S()).sel; assert.ok(hinted >= 0);
await p.click(`#lpal [data-c="${(await S()).solution[hinted]}"]`);
for (let guard = 0; guard < 40 && !(await S()).solved; guard++) await proveOne();
st = await S(); assert.ok(st.solved); assert.ok(!st.grid.includes(0)); assert.equal(st.progress.boards, 1);
assert.match(await p.$eval('#coach', e => e.textContent), /Board cleared/);
const best = st.progress.best; assert.ok(best >= 20, 'long streak ' + best);
// New board; reload keeps progress and opens drills once all lessons are done.
await p.click('#newb'); st = await S(); assert.ok(!st.solved && st.grid.includes(0));
await p.goto(BASE + '/learn/', { waitUntil: 'networkidle0' });
st = await S(); assert.equal(st.tab, 'drill'); assert.equal(st.mode, 'hard'); assert.equal(st.progress.best, best);
assert.equal(await p.$eval('#best', e => e.textContent), String(best));
// Deep link to a lesson.
await p.goto(BASE + '/learn/?l=cross', { waitUntil: 'networkidle0' });
assert.equal((await S()).tab, 3);
// Share copies spoiler-free progress (no Web Share in headless → clipboard or coach text).
await p.evaluate(() => { delete navigator.share; navigator.clipboard.writeText = async (t) => { window.__copied = t; }; });
await p.click('#share');
const copied = await p.evaluate(() => window.__copied);
assert.match(copied, /^🎓 Prism Academy 🟩🟩🟩🟩 4\/4 lessons\n🔥 Best proof streak: \d+/); assert.ok(copied.endsWith('https://prismku.com/learn/'));
// Footer + sitemap.
assert.ok(await p.$('footer a[href="../#feedback"]'));
const sm = await (await fetch(BASE + '/sitemap.xml')).text(); assert.ok(sm.includes('https://prismku.com/learn/'));
const htp = await (await fetch(BASE + '/how-to-play/')).text(); assert.ok(htp.includes('href="/learn/"'));
assert.deepEqual(errs, []);
await b.close();
console.log('learn ui ok, best streak', best);
