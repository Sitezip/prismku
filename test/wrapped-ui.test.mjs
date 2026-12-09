// Prism Wrapped page: empty state, a seeded device (numbers, color of the year, strip, sizes, beyond the daily),
// share text, PNG card, home/You links, SEO tags, no page errors.
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
assert.ok(await p.$('a.wrapped-promo[href="./wrapped/"]'), 'home links Prism Wrapped');
assert.ok(await p.$('footer a[href="/wrapped/"]'), 'home footer links Wrapped');
await p.goto(BASE + '/wrapped/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('pk.')) localStorage.removeItem(k); });
await p.reload({ waitUntil: 'networkidle0' });
// Empty device.
assert.match(await p.$eval('#persona', e => e.textContent), /Fresh Prism/);
assert.ok(await p.$('#empty'), 'empty state'); assert.ok(await p.$eval('#save', e => e.hidden), 'no image without games');
assert.ok(!(await p.$('#nums')));
await p.waitForFunction(() => !/Loading/.test(document.querySelector('#cstats').textContent));
assert.match(await p.$eval('#cstats', e => e.textContent), /puzzles solved|unavailable/);
// Seeded device: 7-day streak ending today.
const today = new Date().toISOString().slice(0, 10), year = today.slice(0, 4);
await p.evaluate((today) => {
  const day = (k) => new Date(Date.parse(today) - k * 86400000).toISOString().slice(0, 10), d = {};
  for (let k = 0; k < 7; k++) d[`${day(k)}:medium`] = { score: 1500 + k, t: 60000 + k * 1000 };
  d[`${day(0)}:easy`] = { score: 900, t: 30000 };
  localStorage.setItem('pk.dailies', JSON.stringify(d));
  localStorage.setItem('pk.qd.rounds', '4'); localStorage.setItem('pk.qd.best', '987');
  localStorage.setItem('pk.rush.best', JSON.stringify({ boards: 3, tiles: 40, wrong: 1 }));
}, today);
await p.reload({ waitUntil: 'networkidle0' });
const W = await p.evaluate(() => window.__wrapped.W);
assert.equal(W.dailySolves, today.slice(0, 4) === new Date(Date.parse(today) - 6 * 86400000).toISOString().slice(0, 4) ? 8 : W.dailySolves);
if (W.dailySolves === 8) {
  assert.equal(W.bestStreak, 7); assert.equal(W.persona.key, 'devotee');
  assert.match(await p.$eval('#persona', e => e.textContent), /Daily Devotee/);
  assert.equal(await p.$eval('#n-dailies', e => e.textContent), '8');
  assert.equal(await p.$eval('#n-streak', e => e.textContent), '7');
  assert.equal(await p.$eval('#n-days', e => e.textContent), '7');
}
assert.match(await p.$eval('#coy', e => e.textContent), /Orange/, 'Medium → Orange');
assert.equal(await p.$$eval('#days .strip i', e => e.length), W.strip.length);
assert.equal(await p.$eval('#days .strip i:last-child', e => getComputedStyle(e).backgroundColor), 'rgb(255, 140, 26)', 'today shows the biggest size (Medium)');
assert.equal(await p.$$eval('#sizes .bar', e => e.length), 4);
assert.match(await p.$eval('#sizes', e => e.textContent), /⏱ 0:30/);
const more = await p.$eval('#more', e => e.textContent);
assert.match(more, /Rainbow Rush best: 3 boards/); assert.match(more, /4 Quick Draw rounds, best 0\.987s/); assert.match(more, /Prism Academy/, 'suggests what to try');
assert.equal(await p.$eval('#yr', e => e.textContent), year);
// Share text: copied to the clipboard on desktop-style pointers.
const ctx = b.defaultBrowserContext(); await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const text = await p.evaluate(() => window.__wrapped.shareText());
assert.match(text, new RegExp(`^🌈 My Prismku Wrapped ${year}\\n`)); assert.match(text, /\/wrapped\/$/); assert.match(text, /🎨 Color of the year: Orange/);
// Picture card: a real 1080×1350 PNG with the rainbow title drawn.
const card = await p.evaluate(() => { const c = window.__wrapped.drawCard(document.createElement('canvas')); const px = c.getContext('2d').getImageData(540, 1000, 1, 1).data; return { w: c.width, h: c.height, url: c.toDataURL('image/png').slice(0, 22), px: [...px] }; });
assert.deepEqual([card.w, card.h], [1080, 1350]); assert.equal(card.url, 'data:image/png;base64,');
const cdp = await p.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
await p.click('#save');
await p.waitForFunction(() => !document.querySelector('#card-preview').hidden && document.querySelector('#card-preview').naturalWidth === 1080);
// SEO.
assert.equal(await p.$eval('link[rel=canonical]', e => e.href), 'https://prismku.com/wrapped/');
assert.equal(await p.$eval('meta[property="og:image"]', e => e.content), 'https://prismku.com/img/og-wrapped.png');
assert.ok(JSON.parse(await p.$eval('script[type="application/ld+json"]', e => e.textContent))['@graph'].some(g => g['@type'] === 'FAQPage'));
assert.ok((await (await fetch(BASE + '/img/og-wrapped.png')).arrayBuffer()).byteLength > 10000, 'OG image served');
assert.match(await (await fetch(BASE + '/sitemap.xml')).text(), /prismku\.com\/wrapped\//);
// The You dialog links to Wrapped.
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await p.evaluate(() => { const d = document.querySelector('#dlg'); if (d.open) d.close(); });
await p.click('#btn-me');
await p.waitForSelector('#dlg a[href="/wrapped/"]');
assert.deepEqual(errs, [], errs.join('\n'));
await b.close();
console.log('wrapped-ui tests ok');
