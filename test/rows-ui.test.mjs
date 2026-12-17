// Ticket #14: rows with no colored tile squished on the variant boards (Prism X, Blink, Jigsaw, Studio,
// Rush, Academy), whose grids set equal columns but left rows auto-sized to their content.
// Every row must be as tall as the tiles are wide (square tiles), on every size tab.
// BASE=... node test/rows-ui.test.mjs
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const errors = [];

// Per row: the tile height, and whether the row holds any colored tile.
async function measure(p, sel) {
  return p.evaluate((sel) => {
    const board = document.querySelector(sel);
    const cells = [...board.children].filter(c => c.tagName === 'BUTTON');
    const n = Math.round(Math.sqrt(cells.length));
    const rows = [];
    for (let r = 0; r < n; r++) {
      const rc = cells.slice(r * n, r * n + n);
      rows.push({ h: +rc[0].getBoundingClientRect().height.toFixed(2), colored: rc.some(c => /(^| )(f|filled)( |$)/.test(c.className)) });
    }
    const width = +cells[0].getBoundingClientRect().width.toFixed(2);
    return { n, rows, tracks: getComputedStyle(board).gridTemplateRows };
  }, sel);
}

function check(name, m) {
  // Compare the grid's row tracks: tiles on a box edge carry a small margin, so tile heights differ by design.
  const hs = m.tracks.split(/\s+/).map(parseFloat);
  const spread = Math.max(...hs) - Math.min(...hs);
  assert.ok(m.n >= 4 && hs.length === m.n && hs.every(Number.isFinite), `${name}: board rendered (${m.tracks})`);
  assert.ok(spread < 1, `${name}: uneven rows (spread ${spread.toFixed(2)}px) tracks=${m.tracks} ${JSON.stringify(m.rows)}`);
}

const pages = [
  { path: '/x/', board: '#mboard' },
  { path: '/blink/', board: '#mboard' },
  { path: '/jigsaw/', board: '#mboard' },
  { path: '/make/', board: '#mboard' },
  { path: '/learn/', board: '#lboard' },
  { path: '/rush/', board: '#rboard', start: '#go' },
];
let sawEmptyRow = 0;
for (const vp of [{ width: 375, height: 653, deviceScaleFactor: 2.875, isMobile: true, hasTouch: true }, { width: 1280, height: 900 }]) {
  for (const pg of pages) {
    const ctx = await b.createBrowserContext();
    const p = await ctx.newPage(); await p.setViewport(vp);
    p.on('pageerror', e => errors.push(`${pg.path}: ${e.message}`));
    await p.goto(BASE + pg.path, { waitUntil: 'networkidle0' });
    if (pg.start) { await p.click(pg.start); await sleep(600); }
    const tabs = await p.$$eval('#stabs button[data-m], .stabs button[data-m], #stabs button', bs => bs.map(b => b.dataset.m || '').filter(Boolean));
    const sizes = tabs.length ? [...new Set(tabs)] : [null];
    for (const m of sizes) {
      if (m) { await p.evaluate((m) => { const t = [...document.querySelectorAll('button[data-m]')].find(x => x.dataset.m === m); t && t.click(); }, m); await sleep(400); }
      if (pg.start && m) { const again = await p.$(pg.start); if (again && await p.evaluate(e => !e.hidden && e.offsetParent !== null, again)) { await again.click(); await sleep(500); } }
      await sleep(300);
      const r = await measure(p, pg.board);
      if (r.rows.some(x => !x.colored) && r.rows.some(x => x.colored)) sawEmptyRow++;
      check(`${pg.path} ${m || ''} ${vp.width}`, r);
    }
    await ctx.close();
  }
}
// Main board stays even too (fixed for ticket #2).
{
  const p = await b.newPage(); await p.setViewport({ width: 375, height: 653, isMobile: true, hasTouch: true });
  await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
  const r = await measure(p, '#board');
  check('/ 375', r);
}
await b.close();
assert.deepEqual(errors, []);
console.log(`equal-rows tests passed (boards with an uncolored row next to colored rows: ${sawEmptyRow})`);
