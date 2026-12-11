// Prism X: diagonal peers, unique daily boards whose solutions satisfy the X rule, determinism, clashes, share text.
import assert from 'node:assert/strict';
import { MODES, XMODES, peers, countSolutions, generate, diagOf } from '../client/puzzle.js';
import { X_KEYS, xDaily, xBoard, xSeed, xNumber, diagonals, finishedDiagonals, diagonalClash, conflicts, isSolved, shareText } from '../client/xmode.js';

// Classic modes are untouched: no diagonal peers.
assert.equal(peers('easy')[0].length, 7);
assert.equal(peers('x-easy')[0].length, 9, 'corner of 4×4 X also sees the 2 other main-diagonal tiles outside its box');
assert.equal(diagOf(12, 5), 3, 'center of 5×5 is on both diagonals');
assert.deepEqual(diagonals(4), [[0, 5, 10, 15], [3, 6, 9, 12]]);
assert.equal(xNumber('2026-12-11'), 42);
assert.throws(() => xBoard('easy', 1), /bad mode/);
assert.throws(() => generate('nope', 1), /bad mode/);

const days = ['2026-12-11', '2026-12-12', '2026-12-13', '2027-01-01'];
for (const key of X_KEYS) {
  const m = XMODES[key], n = m.size;
  let worst = 0;
  for (const day of days) {
    const t0 = Date.now(), b = xDaily(day, key); worst = Math.max(worst, Date.now() - t0);
    assert.equal(b.puzzle.length, n * n);
    assert.equal(countSolutions(b.puzzle, key, 2), 1, `${key} ${day} unique`);
    assert.ok(isSolved(b.solution, b.puzzle, key), 'solution solves it');
    for (const d of diagonals(n)) assert.equal(new Set(d.map(i => b.solution[i])).size, n, `${key} diagonal has every color`);
    assert.deepEqual(finishedDiagonals(b.solution, n), [0, 1]);
    assert.ok(b.puzzle.filter(Boolean).length < n * n * 0.6, 'a real puzzle');
    assert.deepEqual(xDaily(day, key).puzzle, b.puzzle, 'deterministic');
    // Not just a classic board with the same seed.
    assert.notDeepEqual(b.puzzle, generate(m.base, xSeed(day, key)).puzzle);
  }
  assert.ok(worst < 4000, `${key} generates fast (${worst} ms)`);
  console.log(`  ${key}: ${n}×${n}, ~${xDaily(days[0], key).puzzle.filter(Boolean).length} clues, worst ${worst} ms`);
}
assert.notDeepEqual(xDaily('2026-12-11', 'x-hard').puzzle, xDaily('2026-12-12', 'x-hard').puzzle, 'new board each day');

// Diagonal clash is a conflict in X but not in the classic mode.
const g = new Array(16).fill(0); g[0] = 1; g[15] = 1; // same color in opposite corners = same main diagonal, different row/col/box
assert.ok(conflicts(g, 'x-easy').has(15)); assert.equal(conflicts(g, 'easy').size, 0);
assert.ok(diagonalClash(g, 4, 0)); assert.ok(!diagonalClash(g, 4, 1));
// A classic solution with a broken diagonal is not an X solution.
const b = xDaily('2026-12-11', 'x-easy'), bad = b.solution.slice();
assert.ok(!isSolved([2, 1, 4, 3, 4, 3, 2, 1, 1, 2, 3, 4, 3, 4, 1, 2], new Array(16).fill(0), 'x-easy'), 'latin+box but diagonal repeats');
assert.ok(isSolved([2, 1, 4, 3, 4, 3, 2, 1, 1, 2, 3, 4, 3, 4, 1, 2], new Array(16).fill(0), 'easy'));
assert.ok(isSolved(bad, b.puzzle, 'x-easy'));

// Share text.
const s = shareText({ day: '2026-12-11', times: { 'x-easy': 31000, 'x-hard': 125000 }, site: 'https://prismku.com' });
assert.match(s, /^Prism X #42 ✖️ 2\/4\n🟩 4×4 0:31\n⬜ 5×5\n🟧 6×6 2:05\n⬜ 9×9\nhttps:\/\/prismku\.com\/x\/$/);
const full = shareText({ day: '2026-12-11', times: { 'x-easy': 1, 'x-medium': 1, 'x-hard': 1, 'x-expert': 1 } });
assert.match(full, /4\/4 🌈 Full X!/);
assert.match(shareText({ day: '2026-12-11', practice: { key: 'x-medium', ms: 65000 } }), /5×5 practice in 1:05/);
assert.ok(MODES.easy && !MODES['x-easy'], 'X modes are not classic modes');
console.log('xmode tests ok');
// Wiring: sitemap, offline cache, footers, home promo, how-to-play, OG image.
import { readFileSync, existsSync } from 'node:fs';
assert.ok(readFileSync('scripts/build.mjs', 'utf8').includes('/x/</loc>'), 'sitemap');
assert.ok(readFileSync('client/sw.js', 'utf8').includes("'/x/xp.js'") && readFileSync('client/sw.js', 'utf8').includes("'/xmode.js'"), 'offline cache');
assert.ok(readFileSync('scripts/site-footer.mjs', 'utf8').includes("'/x/'"), 'site footer');
assert.ok(readFileSync('client/index.html', 'utf8').includes('class="qd-promo x-promo" href="./x/"'), 'home promo');
assert.ok(readFileSync('pages/how-to-play.html', 'utf8').includes('href="/x/"'), 'how to play');
assert.ok(existsSync('client/img/og-x.png') && readFileSync('client/x/index.html', 'utf8').includes('og-x.png'), 'og image');
console.log('xmode wiring ok');
