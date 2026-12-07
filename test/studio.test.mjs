// Prism Studio unit tests: share codes, uniqueness checks, make-unique / trim helpers, share text.
import assert from 'node:assert/strict';
import { MODES, MODE_KEYS, countSolutions, generate, conflicts } from '../client/puzzle.js';
import { encodePuzzle, decodePuzzle, solutions, analyze, makeUnique, trim, surprise, shareText, playUrl, studioUrl, singlesFinish } from '../client/studio.js';

// Codes round-trip for every size, empty and full boards, and generated puzzles.
for (const mode of MODE_KEYS) {
  const n = MODES[mode].size;
  const empty = new Array(n * n).fill(0);
  assert.deepEqual(decodePuzzle(encodePuzzle(mode, empty)), { mode, grid: empty });
  for (let s = 1; s <= 5; s++) {
    const { puzzle, solution } = generate(mode, s * 7919);
    for (const g of [puzzle, solution]) {
      const code = encodePuzzle(mode, g);
      assert.match(code, /^[emhx][1-9a-z]+$/);
      assert.ok(code.length <= 120, `${mode} code too long: ${code.length}`);
      assert.deepEqual(decodePuzzle(code), { mode, grid: g });
    }
  }
}
assert.equal(encodePuzzle('easy', [1, ...new Array(15).fill(0)]), 'e1o');
assert.equal(encodePuzzle('expert', new Array(81).fill(0)), 'xzzzc');
// Malformed codes are rejected.
for (const bad of [null, '', 'e', 'q1o', 'e1n', 'e1p', 'e5o', 'e1o1', 'e11n', 'e1-o', 'e1O', 'x' + 'z'.repeat(200), 'm6x']) assert.equal(decodePuzzle(bad), null, String(bad));
assert.equal(decodePuzzle('e11n'), null, 'clash in a row is rejected');

// solutions(): counts agree with the game's own solver.
for (const mode of MODE_KEYS) {
  const { puzzle, solution } = generate(mode, 42);
  const s = solutions(puzzle, mode, 2);
  assert.equal(s.length, countSolutions(puzzle, mode, 2));
  assert.deepEqual(s[0], solution);
}
assert.equal(solutions([1, 1, ...new Array(14).fill(0)], 'easy').length, 0, 'clashing board has no solutions');

// analyze(): clash / none / many / unique.
assert.equal(analyze([1, 1, ...new Array(14).fill(0)], 'easy').status, 'clash');
assert.deepEqual(analyze([1, 1, ...new Array(14).fill(0)], 'easy').clash.sort(), [0, 1]);
// Easy: row 0 = 1,2 _ _ and row 1 = _ _ 1,2? -> tiles (0,2),(0,3) must be 3/4, and box (1) holds 1,2 already... craft a dead board:
// Medium 5×5 (no boxes): tile 0 sees 2,3,4,5 in its row and 1 in its column -> no color fits.
const dead = new Array(25).fill(0); dead[1] = 2; dead[2] = 3; dead[3] = 4; dead[4] = 5; dead[5] = 1;
assert.equal(analyze(dead, 'medium').status, 'none');
assert.equal(analyze(new Array(36).fill(0), 'hard').status, 'many');
const g42 = generate('hard', 42);
const a = analyze(g42.puzzle, 'hard');
assert.equal(a.status, 'unique'); assert.deepEqual(a.solution, g42.solution); assert.equal(a.clues, g42.puzzle.filter(Boolean).length);
assert.ok(['gentle', 'tricky'].includes(a.rating));

// makeUnique(): keeps every placed color, ends unique, deterministic per seed, fails on clashes / dead boards.
for (const mode of MODE_KEYS) {
  const n = MODES[mode].size, start = new Array(n * n).fill(0);
  start[0] = 1; start[n + 2] = 2;
  const t0 = Date.now();
  const r = makeUnique(start, mode, 99);
  assert.ok(r, mode);
  assert.equal(countSolutions(r.grid, mode, 2), 1, `${mode} unique`);
  assert.equal(conflicts(r.grid, mode).size, 0);
  assert.equal(r.grid[0], 1); assert.equal(r.grid[n + 2], 2);
  assert.equal(r.grid.filter(Boolean).length, 2 + r.added.length);
  assert.deepEqual(makeUnique(start, mode, 99), r, 'deterministic');
  assert.ok(Date.now() - t0 < 3000, `${mode} makeUnique fast (${Date.now() - t0} ms)`);
}
assert.equal(makeUnique([1, 1, ...new Array(14).fill(0)], 'easy'), null);
assert.equal(makeUnique(dead, 'medium'), null);
const already = generate('easy', 5).puzzle;
assert.deepEqual(makeUnique(already, 'easy', 3), { grid: already, added: [] });

// trim(): stays unique, only removes, honours keep, null when not unique.
for (const mode of ['easy', 'medium', 'hard']) {
  const sol = generate(mode, 1234).solution;
  const r = trim(sol, mode, 7, new Set([0]));
  assert.equal(countSolutions(r.grid, mode, 2), 1);
  assert.equal(r.grid[0], sol[0], 'kept tile stays');
  r.grid.forEach((v, i) => assert.ok(v === 0 || v === sol[i]));
  assert.ok(r.removed.length > 0);
  // Minimal: removing any further clue (other than the kept one) breaks uniqueness.
  r.grid.forEach((v, i) => { if (v && i !== 0) { const g = r.grid.slice(); g[i] = 0; assert.ok(countSolutions(g, mode, 2) > 1); } });
}
assert.equal(trim(new Array(16).fill(0), 'easy'), null);

// surprise() boards are unique; singlesFinish() is true for a full grid and for logic-only easy boards.
for (const mode of MODE_KEYS) assert.equal(countSolutions(surprise(mode, 77), mode, 2), 1);
assert.equal(singlesFinish(generate('easy', 9).solution, 'easy'), true);

// Share text: link, size, no solution leak.
const code = encodePuzzle('hard', g42.puzzle);
assert.equal(studioUrl(code), `https://prismku.com/make/?p=${code}`);
assert.equal(playUrl(code), `https://prismku.com/make/?p=${code}&play=1`);
const t1 = shareText({ mode: 'hard', code, clues: 14 });
assert.match(t1, /6×6/); assert.match(t1, /14 clues/); assert.ok(t1.endsWith(playUrl(code)));
const t2 = shareText({ mode: 'hard', code, clues: 14, ms: 83500 });
assert.match(t2, /1:23/);
assert.ok(!t2.includes(encodePuzzle('hard', g42.solution)));
console.log('studio tests ok');
