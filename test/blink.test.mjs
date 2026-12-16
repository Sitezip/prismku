// Prism Blink: daily memory boards (unique, deterministic, distinct from the classic daily), visible-only clashes,
// hidden clashes, board status, ratings, share text, wiring.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MODES, countSolutions, dailySeed, generate, conflicts } from '../client/puzzle.js';
import { BLINK_KEYS, LOOK_MS, PEEK_PENALTY, blinkDaily, blinkBoard, blinkSeed, blinkNumber, visibleConflicts, hiddenClashes, boardStatus, rating, clean, shareText } from '../client/blink.js';

assert.deepEqual(BLINK_KEYS, ['easy', 'medium', 'hard', 'expert']);
assert.equal(blinkNumber('2026-12-16'), 47, 'numbered like the daily');
assert.throws(() => blinkBoard('x-easy', 1), /bad mode/);
assert.ok(BLINK_KEYS.every(k => LOOK_MS[k] >= 5000) && LOOK_MS.expert > LOOK_MS.hard && LOOK_MS.hard > LOOK_MS.easy, 'look time grows with size');
assert.equal(PEEK_PENALTY, 10000);

const days = ['2026-12-16', '2026-12-17', '2027-01-01'];
for (const key of BLINK_KEYS) {
  const n = MODES[key].size;
  for (const day of days) {
    const b = blinkDaily(day, key);
    assert.equal(b.puzzle.length, n * n);
    assert.equal(countSolutions(b.puzzle, key, 2), 1, `${key} ${day} unique`);
    assert.equal(boardStatus(b.solution, b.puzzle, key), 'solved');
    assert.equal(boardStatus(b.puzzle, b.puzzle, key), 'open');
    assert.deepEqual(blinkDaily(day, key).puzzle, b.puzzle, 'deterministic');
    assert.notDeepEqual(b.puzzle, generate(key, dailySeed(day, key)).puzzle, 'not the classic daily board');
  }
}
assert.notDeepEqual(blinkDaily('2026-12-16', 'hard').puzzle, blinkDaily('2026-12-17', 'hard').puzzle, 'new board each day');
assert.equal(blinkSeed('2026-12-16', 'easy'), blinkSeed('2026-12-16', 'easy'));

// Visible clashes ignore the (hidden) givens; hidden clashes find player tiles that fight a given.
const b = blinkDaily('2026-12-16', 'easy'), P = b.puzzle;
const givenIdx = P.findIndex(Boolean), n = 4, row = Math.floor(givenIdx / n);
const emptyInRow = [...Array(n).keys()].map(c => row * n + c).filter(i => !P[i]);
assert.ok(emptyInRow.length >= 1, 'a row with a given and an empty tile');
const g = P.slice(); g[emptyInRow[0]] = P[givenIdx];
assert.ok(conflicts(g, 'easy').has(emptyInRow[0]), 'classic rules see it');
assert.equal(visibleConflicts(g, P, 'easy').size, 0, 'clash with a hidden color stays secret');
assert.deepEqual([...hiddenClashes(g, P, 'easy')], [emptyInRow[0]]);
// Two player tiles clashing is visible.
const empties = P.map((v, i) => v ? -1 : i).filter(i => i >= 0);
let pair = null;
for (const i of empties) for (const j of empties) if (i < j && Math.floor(i / n) === Math.floor(j / n)) pair = pair || [i, j];
const g2 = P.slice(); g2[pair[0]] = 1; g2[pair[1]] = 1;
assert.deepEqual([...visibleConflicts(g2, P, 'easy')].sort((a, c) => a - c), pair);
// Full but wrong board.
const g3 = b.solution.slice(); const [x, y] = pair; [g3[x], g3[y]] = [g3[y], g3[x]];
if (g3[x] !== b.solution[x]) assert.equal(boardStatus(g3, P, 'easy'), 'full');

// Ratings and share text.
assert.equal(rating({}), '✨'); assert.equal(rating({ peeks: 2 }), '👁×2'); assert.equal(rating({ peeks: 0, hints: 1 }), '👁×0 💡×1');
assert.ok(clean({ peeks: 0, hints: 0 })); assert.ok(!clean({ peeks: 1 })); assert.ok(!clean(null));
const s = shareText({ day: '2026-12-16', boards: { easy: { done: true, ms: 31000 }, hard: { done: true, ms: 125000, peeks: 2 } }, site: 'https://prismku.com' });
assert.match(s, /^Prism Blink #47 👁️ 2\/4\n🟩 4×4 0:31 ✨\n⬜ 5×5\n🟧 6×6 2:05 👁×2\n⬜ 9×9\nhttps:\/\/prismku\.com\/blink\/$/);
const all = Object.fromEntries(BLINK_KEYS.map(k => [k, { done: true, ms: 1000 }]));
assert.match(shareText({ day: '2026-12-16', boards: all }), /4\/4 🌈 Total Recall!/);
assert.match(shareText({ day: '2026-12-16', boards: { ...all, expert: { done: true, ms: 1, peeks: 1 } } }), /4\/4 🌈 Full Blink!/);
assert.match(shareText({ day: '2026-12-16', practice: { key: 'medium', ms: 65000 } }), /5×5 practice in 1:05 ✨/);
console.log('blink tests ok');

// Wiring: sitemap, offline cache, footers, home promo, how-to-play, OG image, README.
assert.ok(readFileSync('scripts/build.mjs', 'utf8').includes('/blink/</loc>'), 'sitemap');
const sw = readFileSync('client/sw.js', 'utf8'); assert.ok(sw.includes("'/blink/bp.js'") && sw.includes("'/blink.js'"), 'offline cache');
assert.ok(readFileSync('scripts/site-footer.mjs', 'utf8').includes("'/blink/'"), 'site footer');
assert.ok(readFileSync('client/index.html', 'utf8').includes('class="qd-promo blink-promo" href="./blink/"'), 'home promo');
assert.ok(readFileSync('pages/how-to-play.html', 'utf8').includes('href="/blink/"'), 'how to play');
assert.ok(readFileSync('README.md', 'utf8').includes('/blink/'), 'readme');
assert.ok(existsSync('client/img/og-blink.png') && readFileSync('client/blink/index.html', 'utf8').includes('og-blink.png'), 'og image');
console.log('blink wiring ok');
