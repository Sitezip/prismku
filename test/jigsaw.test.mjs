// Prism Jigsaw: valid puzzle-piece layouts, unique deterministic daily boards whose answers fill every piece,
// piece clashes, walls, tints, share text, and the wiring (sitemap, offline cache, footers, home promo, OG image).
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MODES, peers, countSolutions, regionOf, mulberry32 } from '../client/puzzle.js';
import { JMODES, J_KEYS, jDaily, jBoard, jSeed, jNumber, makeRegions, validRegions, connected, modeFor, finishedRegions, pieceClash, walls, tints, conflicts, isSolved, shareText } from '../client/jigsaw.js';

// Classic modes are untouched.
assert.equal(peers('easy')[0].length, 7); assert.equal(regionOf(5, 'easy'), 0); assert.equal(regionOf(3, 'medium'), -1);
assert.equal(jNumber('2026-12-14'), 45);
assert.throws(() => jBoard('easy', 1), /bad mode/);

// Layouts: n connected pieces of n tiles, never a plain row/column, deterministic per seed, varied.
for (const n of [5, 6, 7, 9]) {
  const seen = new Set();
  for (let s = 1; s <= 25; s++) {
    const r = makeRegions(n, mulberry32(s));
    assert.equal(r.length, n * n);
    for (let id = 0; id < n; id++) { assert.equal(r.filter(v => v === id).length, n, 'piece size'); assert.ok(connected(r, n, id), 'piece is one piece'); }
    assert.deepEqual(makeRegions(n, mulberry32(s)), r, 'deterministic');
    seen.add(r.join(','));
  }
  assert.ok(seen.size >= 24, `${n}×${n} layouts vary`);
}
const rows = Array.from({ length: 25 }, (_, i) => Math.floor(i / 5));
assert.ok(!validRegions(rows, 5), 'rows are not jigsaw pieces');
const split = rows.slice(); split[0] = 1; split[5] = 0; // piece 0 now in two parts
assert.ok(!connected(split, 5, 0) && !validRegions(split, 5));
assert.ok(!validRegions([1, 2, 3], 5));

const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2027-01-01', '2027-06-30'];
for (const key of J_KEYS) {
  const n = JMODES[key].size; let worst = 0;
  for (const day of days) {
    const t0 = Date.now(), b = jDaily(day, key); worst = Math.max(worst, Date.now() - t0);
    assert.equal(b.size, n); assert.equal(b.puzzle.length, n * n);
    assert.ok(validRegions(b.regions, n), `${key} ${day} layout valid`);
    assert.equal(countSolutions(b.puzzle, b.mode, 2), 1, `${key} ${day} unique`);
    assert.ok(isSolved(b.solution, b.puzzle, b.mode), 'solution solves it');
    for (let id = 0; id < n; id++) assert.equal(new Set(b.solution.filter((_, i) => b.regions[i] === id)).size, n, 'every piece holds every color');
    for (let r = 0; r < n; r++) assert.equal(new Set(b.solution.slice(r * n, r * n + n)).size, n, 'rows');
    assert.equal(finishedRegions(b.solution, b.regions, n).length, n);
    assert.ok(b.puzzle.filter(Boolean).length < n * n * 0.5, 'a real puzzle');
    assert.ok(b.puzzle.every((v, i) => !v || v === b.solution[i]), 'givens match the answer');
    const again = jDaily(day, key); assert.deepEqual(again.puzzle, b.puzzle); assert.deepEqual(again.regions, b.regions, 'deterministic');
  }
  assert.ok(worst < 4000, `${key} generates fast (${worst} ms)`);
  console.log(`  ${key}: ${n}×${n}, ${jDaily(days[0], key).puzzle.filter(Boolean).length} clues, worst ${worst} ms`);
}
assert.notDeepEqual(jDaily('2026-12-14', 'j-7').regions, jDaily('2026-12-15', 'j-7').regions, 'new shapes each day');
assert.notEqual(jSeed('2026-12-14', 'j-5'), jSeed('2026-12-14', 'j-6'));

// A repeat inside a piece (not in its row/column) is a clash only under the jigsaw rule; the page says "piece".
const b = jDaily('2026-12-14', 'j-5'), R = b.regions, n = 5;
let a = -1, t = -1;
for (let i = 0; i < 25 && a < 0; i++) for (let j = 0; j < 25; j++) if (i !== j && R[i] === R[j] && Math.floor(i / n) !== Math.floor(j / n) && i % n !== j % n) { a = i; t = j; break; }
const g = new Array(25).fill(0); g[a] = 3; g[t] = 3;
assert.ok(conflicts(g, b.mode).has(t)); assert.equal(conflicts(g, 'medium').size, 0);
assert.ok(pieceClash(g, R, n, t));
assert.ok(!pieceClash(new Array(25).fill(0), R, n, 0));
// Walls follow the piece borders; tints differ between touching pieces.
for (let i = 0; i < 25; i++) { const w = walls(i, R, n); if (i % n < n - 1) assert.equal(w.right, R[i] !== R[i + 1]); else assert.equal(w.right, false); }
const tt = tints(R, n);
for (let i = 0; i < 25; i++) { if (i % n < n - 1 && R[i] !== R[i + 1]) assert.notEqual(tt[R[i]], tt[R[i + 1]]); if (i + n < 25 && R[i] !== R[i + n]) assert.notEqual(tt[R[i]], tt[R[i + n]]); }
assert.equal(modeFor(5, R).key, modeFor(5, R.slice()).key, 'one peer-cache key per layout');

// Share text: never contains the board.
const s = shareText({ day: '2026-12-14', times: { 'j-5': 31000, 'j-7': 125000 }, site: 'https://prismku.com' });
assert.equal(s, 'Prism Jigsaw #45 🧩 2/4\n🟩 5×5 0:31\n⬜ 6×6\n🟧 7×7 2:05\n⬜ 9×9\nhttps://prismku.com/jigsaw/');
assert.match(shareText({ day: '2026-12-14', times: { 'j-5': 1, 'j-6': 1, 'j-7': 1, 'j-9': 1 } }), /4\/4 🌈 Full Jigsaw!/);
assert.match(shareText({ day: '2026-12-14', practice: { key: 'j-6', ms: 65000 } }), /6×6 practice in 1:05/);
assert.ok(s.length < 280);
assert.ok(MODES.easy && !MODES['j-5'], 'jigsaw modes are not classic modes (the Worker never scores them)');
console.log('jigsaw tests ok');

// Wiring.
assert.ok(readFileSync('scripts/build.mjs', 'utf8').includes('/jigsaw/</loc>'), 'sitemap');
const sw = readFileSync('client/sw.js', 'utf8');
assert.ok(sw.includes("'/jigsaw/jp.js'") && sw.includes("'/jigsaw.js'") && sw.includes("'/jigsaw/'"), 'offline cache');
assert.ok(readFileSync('scripts/site-footer.mjs', 'utf8').includes("'/jigsaw/'"), 'site footer');
assert.ok(readFileSync('client/index.html', 'utf8').includes('class="qd-promo jigsaw-promo" href="./jigsaw/"'), 'home promo');
assert.ok(readFileSync('pages/how-to-play.html', 'utf8').includes('href="/jigsaw/"'), 'how to play');
const page = readFileSync('client/jigsaw/index.html', 'utf8');
assert.ok(existsSync('client/img/og-jigsaw.png') && page.includes('og-jigsaw.png'), 'og image');
assert.ok(page.includes('<link rel="canonical" href="https://prismku.com/jigsaw/">') && page.includes('"FAQPage"'), 'SEO tags');
assert.ok(readFileSync('README.md', 'utf8').includes('/jigsaw/'), 'README');
console.log('jigsaw wiring ok');
