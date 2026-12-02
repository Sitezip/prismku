// Rainbow Rush page: start, wrong-color penalty, clearing boards, time-out result, bests, share text, reload.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.rush-promo[href="./rush/"]'), 'home links Rainbow Rush');
await p.goto(BASE + '/rush/', { waitUntil: 'networkidle0' });
// Idle: boards are hidden until the clock starts.
assert.equal(await p.$$eval('#rboard .rcell.f', e => e.length), 0, 'no preview before start');
assert.equal(await p.$eval('#clock', e => e.textContent), '2:00');
await p.click('#go');
assert.equal(await p.evaluate(() => window.__rush.S.phase), 'live');
assert.ok(await p.$eval('#msg', e => e.hidden));
assert.equal(await p.$$eval('#rboard .rcell', e => e.length), 16, 'starts on a 4×4');
// Wrong color: costs 3 seconds, nothing lands.
const wrongC = await p.evaluate(() => { const { run, sel } = window.__rush.S; return (run.board.solution[sel] % 4) + 1; });
await p.click(`#rpal [data-c="${wrongC}"]`);
assert.equal(await p.evaluate(() => window.__rush.S.run.wrong), 1);
assert.ok((await p.$eval('#note', e => e.textContent)).startsWith('−3s'));
const clock = await p.$eval('#clock', e => e.textContent);
assert.ok(['1:57', '1:56'].includes(clock), clock);
// Tapping a tile selects it; tapping colors fills it right.
const tileIdx = await p.evaluate(() => { const g = window.__rush.S.run.board.grid; return g.lastIndexOf(0); });
await p.click(`#rboard [data-i="${tileIdx}"]`);
assert.equal(await p.evaluate(() => window.__rush.S.sel), tileIdx);
const right = await p.evaluate((i) => window.__rush.S.run.board.solution[i], tileIdx);
await p.click(`#rpal [data-c="${right}"]`);
assert.equal(await p.evaluate((i) => window.__rush.S.run.board.grid[i], tileIdx), right);
// Clear three boards by tapping palette colors (keyboard for some), then we should be on a 5×5.
async function clearBoard(useKeys) {
  for (let guard = 0; guard < 40; guard++) {
    const st = await p.evaluate(() => { const { run, sel } = window.__rush.S; return { boards: run.boards, c: run.board.solution[sel] }; });
    if (useKeys) await p.keyboard.press(String(st.c)); else await p.click(`#rpal [data-c="${st.c}"]`);
    if (await p.evaluate((n) => window.__rush.S.run.boards > n, st.boards)) return;
  }
  throw new Error('board did not clear');
}
await clearBoard(false); await clearBoard(true); await clearBoard(false);
assert.equal(await p.evaluate(() => window.__rush.S.run.boards), 3);
assert.equal(await p.$$eval('#rboard .rcell', e => e.length), 25, 'board 4 is 5×5');
assert.equal(await p.$eval('#level', e => e.textContent), '5×5');
assert.ok((await p.$eval('#note', e => e.textContent)).includes('Up to 5×5'));
// End the run (as the clock would) and check the result screen.
await p.evaluate(() => window.__rush.finish());
assert.equal(await p.$eval('#msg-title', e => e.textContent), '⏱ 3 boards · ' + await p.evaluate(() => window.__rush.S.run.tiles) + ' tiles');
assert.ok(!(await p.$eval('#share', e => e.hidden)));
assert.ok((await p.$eval('#best-day', e => e.textContent)).startsWith('3 boards'));
assert.ok((await p.$eval('#best-all', e => e.textContent)).startsWith('3 boards'));
assert.equal(await p.evaluate(() => window.__rush.choose(1)), undefined);
assert.equal(await p.evaluate(() => window.__rush.S.run.wrong), 1, 'no moves after time');
// Share: capture the copied text (no native share sheet in the test).
await p.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true }); });
await p.$eval('#share', e => e.click());
await p.waitForFunction(() => window.__copied, { timeout: 2000 });
const shared = await p.evaluate(() => window.__copied);
assert.ok(shared.startsWith('Prismku Rainbow Rush 20'), shared); assert.ok(shared.includes('🟥🟥🟥') && shared.endsWith('/rush/'), shared);
assert.equal(await p.$eval('#share', e => e.textContent), 'Copied!');
await p.screenshot({ path: '/tmp/rush.png' });
// Reload keeps bests; practice deals different boards from today's.
await p.reload({ waitUntil: 'networkidle0' });
assert.ok((await p.$eval('#best-all', e => e.textContent)).startsWith('3 boards'));
const dailySeed = await p.evaluate(() => window.__rush.S.run.seed);
await p.click('.rtabs [data-kind="practice"]');
assert.notEqual(await p.evaluate(() => window.__rush.S.run.seed), dailySeed);
await p.click('#go'); assert.equal(await p.evaluate(() => window.__rush.S.run.daily), false);
// The clock really runs out on its own.
await p.evaluate(() => { window.__rush.S.run.startedAt -= 119800; });
await p.waitForFunction(() => window.__rush.S.phase === 'over', { timeout: 3000 });
assert.equal(await p.$eval('#clock', e => e.textContent), '0:00');
// Rush Leaderboard: the first (unregistered) daily run asked for a nickname; join, play a short honest run, get ranked.
assert.ok(await p.$('#lb-card #nick'), 'nickname box shown');
await p.click('.rtabs [data-kind="daily"]');
await p.type('#nick', 'Rush' + Math.floor(Math.random() * 9999)); await p.click('#save-nick');
await p.waitForFunction(() => window.__rush.player.registered, { timeout: 5000 });
await p.click('#go'); await new Promise(r => setTimeout(r, 800));
for (let k = 0; k < 6; k++) { const c = await p.evaluate(() => { const { run, sel } = window.__rush.S; return run.board.solution[sel]; }); await p.click(`#rpal [data-c="${c}"]`); await new Promise(r => setTimeout(r, 320)); }
assert.equal(await p.evaluate(() => window.__rush.S.log.length), 6, 'moves are logged');
await new Promise(r => setTimeout(r, 1500));
await p.evaluate(() => window.__rush.finish());
await p.waitForFunction(() => /#\d+ of \d+ today/.test(document.querySelector('#rank').textContent), { timeout: 8000 });
await p.waitForFunction(() => document.querySelector('#lb tr.me'), { timeout: 5000 });
assert.ok((await p.$eval('#lb tr.me', e => e.textContent)).includes('6 ▪'), 'my row shows tiles');
await p.evaluate(() => { window.__copied = null; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true }); });
await p.$eval('#share', e => e.click());
await p.waitForFunction(() => window.__copied, { timeout: 2000 });
assert.ok(/\n(🏆|🏅) #\d+ of \d+ today\n/.test(await p.evaluate(() => window.__copied)), 'share shows the rank');
await p.screenshot({ path: '/tmp/rush-lb.png', fullPage: true });
assert.deepEqual(errs, []);
console.log('rush ui ok', shared.split('\n')[1] || '');
await b.close();
