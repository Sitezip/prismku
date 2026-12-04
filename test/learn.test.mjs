// Prism Academy (/learn/): lessons have exactly one provable tile, judging is sound, drill boards finish by proofs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conflicts, countSolutions, generate, MODES } from '../client/puzzle.js';
import { LESSONS, DRILL_MODES, proofs, judge, say, drillBoard, singlesSolvable, lessonGrid, record, blankProgress, shareText } from '../client/learn.js';

const NAMES = ['', 'Red', 'Blue', 'Yellow', 'Green', 'Cream', 'Orange', 'Purple', 'Pink', 'Teal'];
assert.equal(LESSONS.length, 4);
assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length, 'lesson ids unique');
for (const l of LESSONS) {
  const g = lessonGrid(l), n = MODES[l.mode].size;
  assert.equal(g.length, n * n, `${l.id} grid size`);
  assert.equal(conflicts(g, l.mode).size, 0, `${l.id} has no clashes`);
  assert.ok(countSolutions(g, l.mode, 1) >= 1, `${l.id} can be completed`);
  const pr = proofs(g, l.mode);
  assert.deepEqual([...pr.keys()], [l.target], `${l.id}: the target is the only provable tile`);
  assert.equal(pr.get(l.target).v, l.v); assert.equal(pr.get(l.target).kind, l.kind, `${l.id} teaches ${l.kind}`);
  const ok = judge(g, l.mode, l.target, l.v);
  assert.ok(ok.ok && ok.kind === l.kind);
  assert.ok(say(ok, l.v, NAMES, l.mode).startsWith('✅ Proven!'));
  // Every other color on the target is a clash or an unproven guess, never accepted.
  for (let v = 1; v <= n; v++) if (v !== l.v) assert.equal(judge(g, l.mode, l.target, v).ok, false, `${l.id} rejects ${v}`);
  // A filled tile is refused.
  const filled = g.findIndex(x => x);
  assert.equal(judge(g, l.mode, filled, 1).reason, 'filled');
}
// Clash: lesson 1 row already has Red (1) at tile 0.
const g1 = lessonGrid(LESSONS[0]);
const clash = judge(g1, 'easy', 3, 1);
assert.equal(clash.reason, 'clash'); assert.equal(clash.peer, 0);
assert.match(say(clash, 1, NAMES, 'easy'), /Red is already in that tile's row, column or box/);
assert.match(say(clash, 1, NAMES, 'medium'), /row, column \(/, 'no "box" wording on 5×5');
// Guess: an open tile with several options; with a solution we can tell a lucky guess from a wrong one.
const b = generate('hard', 12345);
const pr0 = proofs(b.puzzle, 'hard');
const open = b.puzzle.findIndex((v, i) => !v && !pr0.has(i));
assert.ok(open >= 0, 'a hard board has an unproven open tile at the start');
const lucky = judge(b.puzzle, 'hard', open, b.solution[open], b.solution);
assert.equal(lucky.reason, 'guess'); assert.equal(lucky.right, true); assert.ok(lucky.options.length > 1);
assert.match(say(lucky, b.solution[open], NAMES, 'hard'), /^🍀 Lucky!.*It could still be/);
const other = lucky.options.find(o => o !== b.solution[open]);
const wrongGuess = judge(b.puzzle, 'hard', open, other, b.solution);
assert.equal(wrongGuess.right, false); assert.match(say(wrongGuess, other, NAMES, 'hard'), /^🤔 Not proven\./);
// Soundness: on many boards, every proof matches the unique solution, and drill boards finish by proofs alone.
for (const m of DRILL_MODES) {
  for (let s = 1; s <= 40; s++) {
    const d = drillBoard(m, s * 2654435761);
    assert.ok(singlesSolvable(d.puzzle, m), `${m} seed ${s} solvable by proofs`);
    assert.deepEqual(drillBoard(m, s * 2654435761).puzzle, d.puzzle, 'deterministic');
    const g = d.grid;
    for (let guard = 0; g.includes(0); guard++) {
      assert.ok(guard < 100);
      const pr = proofs(g, m); assert.ok(pr.size, 'always a provable tile');
      for (const [i, x] of pr) { assert.equal(x.v, d.solution[i], 'proof is right'); assert.ok(judge(g, m, i, x.v, d.solution).ok); }
      const [i, x] = pr.entries().next().value; g[i] = x.v;
    }
    assert.deepEqual(g, d.solution);
  }
}
// The rare seed that needs deeper logic is skipped (found by scanning hard seeds).
let deep = -1; for (let s = 1; s < 3000 && deep < 0; s++) if (!singlesSolvable(generate('hard', s).puzzle, 'hard')) deep = s;
if (deep > 0) { const d = drillBoard('hard', deep); assert.notEqual(d.seed, deep); assert.ok(singlesSolvable(d.puzzle, 'hard')); }
// Progress + share.
let p = blankProgress();
p = record(p, { proof: true, streak: 1 }); p = record(p, { proof: true, streak: 2 }); p = record(p, { lesson: 'last' }); p = record(p, { lesson: 'last' });
p = record(p, { proof: true, streak: 1, board: true });
assert.deepEqual(p, { done: ['last'], best: 2, proofs: 3, boards: 1 });
assert.equal(shareText(p), '🎓 Prism Academy 🟩⬜⬜⬜ 1/4 lessons\n🔥 Best proof streak: 2 · 3 tiles proven · 1 boards\nhttps://prismku.com/learn/');
assert.ok(shareText(p).length < 200);
// Wiring: sitemap, offline cache, footers, home promo, how-to-play.
assert.ok(readFileSync('scripts/build.mjs', 'utf8').includes('${SITE}/learn/'), 'sitemap lists /learn/');
assert.ok(readFileSync('client/sw.js', 'utf8').includes("'/learn/lp.js'"), 'offline cache');
assert.ok(readFileSync('scripts/site-footer.mjs', 'utf8').includes("'/learn/'"), 'site footer');
assert.ok(readFileSync('client/index.html', 'utf8').includes('href="./learn/"'), 'home promo');
assert.ok(readFileSync('pages/how-to-play.html', 'utf8').includes('href="/learn/"'), 'how-to-play link');
const html = readFileSync('client/learn/index.html', 'utf8');
assert.ok(html.includes('<link rel="canonical" href="https://prismku.com/learn/">'));
JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
console.log('learn tests ok');
