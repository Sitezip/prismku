import assert from 'node:assert/strict';
import { RUSH, modeAt, rushSeed, boardAt, newRun, place, remainingMs, nextEmpty, edges, better, shareText, summary, fmtClock } from '../client/rush.js';
import { countSolutions } from '../client/puzzle.js';

// Ladder climbs and then stays Hard.
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 30].map(modeAt), ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard', 'hard']);
// Same day → same boards for everyone; different days differ.
const s = rushSeed('2026-11-30');
assert.equal(s, rushSeed('2026-11-30'));
assert.notEqual(s, rushSeed('2026-12-01'));
assert.deepEqual(boardAt(s, 4).puzzle, boardAt(s, 4).puzzle);
assert.notDeepEqual(boardAt(s, 0).puzzle, boardAt(s, 1).puzzle);
for (let i = 0; i < 8; i++) { const b = boardAt(s, i); assert.equal(b.size, { easy: 4, medium: 5, hard: 6 }[modeAt(i)]); assert.equal(countSolutions(b.puzzle, b.mode, 2), 1, `board ${i} unique`); }

// Placing: wrong colors cost time and never land; right colors land; a full board advances.
const run = newRun(s, true, '2026-11-30');
const b0 = run.board, empty = b0.grid.map((v, i) => v ? -1 : i).filter(i => i >= 0);
const given = b0.grid.findIndex(Boolean);
assert.equal(place(run, given, b0.solution[given]), 'ignored', 'givens are locked');
assert.equal(place(run, empty[0], 99), 'ignored');
assert.equal(place(run, -1, 1), 'ignored');
const wrongColor = (b0.solution[empty[0]] % 4) + 1;
assert.equal(place(run, empty[0], wrongColor), 'wrong');
assert.equal(run.wrong, 1); assert.equal(b0.grid[empty[0]], 0);
run.startedAt = 1000;
assert.equal(remainingMs(run, 1000), RUSH.durationMs - RUSH.penaltyMs);
assert.equal(remainingMs(run, 1000 + 500000), 0);
assert.equal(remainingMs(newRun(1), 5), RUSH.durationMs, 'clock not started');
for (let k = 0; k < empty.length - 1; k++) assert.equal(place(run, empty[k], b0.solution[empty[k]]), 'ok');
assert.equal(place(run, empty[0], b0.solution[empty[0]]), 'ignored', 'filled tiles are locked');
assert.equal(place(run, empty.at(-1), b0.solution[empty.at(-1)]), 'cleared');
assert.equal(run.boards, 1); assert.equal(run.tiles, empty.length); assert.equal(run.board.index, 1);
assert.deepEqual(run.board.puzzle, boardAt(s, 1).puzzle);
run.over = true; assert.equal(place(run, nextEmpty(run.board.grid), 1), 'ignored', 'no moves after time');

// Helpers
assert.equal(nextEmpty([1, 0, 2, 0], 1), 3);
assert.equal(nextEmpty([1, 0, 2, 4], 1), 1);
assert.equal(nextEmpty([1, 0, 2, 0], 3), 1);
assert.equal(nextEmpty([1, 2]), -1);
assert.deepEqual(edges(1, 'easy'), { right: true, bottom: false });
assert.deepEqual(edges(5, 'easy'), { right: true, bottom: true });
assert.deepEqual(edges(0, 'medium'), { right: false, bottom: false });
assert.deepEqual(edges(2, 'hard'), { right: true, bottom: false });
assert.deepEqual(edges(6, 'hard'), { right: false, bottom: true });
assert.ok(better({ boards: 3, tiles: 10, wrong: 5 }, { boards: 2, tiles: 40, wrong: 0 }));
assert.ok(better({ boards: 3, tiles: 11, wrong: 5 }, { boards: 3, tiles: 10, wrong: 0 }));
assert.ok(better({ boards: 3, tiles: 10, wrong: 0 }, { boards: 3, tiles: 10, wrong: 1 }));
assert.ok(!better({ boards: 3, tiles: 10, wrong: 1 }, { boards: 3, tiles: 10, wrong: 1 }));
assert.ok(better({ boards: 0, tiles: 0, wrong: 0 }, null));
assert.equal(summary({ boards: 1, tiles: 1 }), '1 board · 1 tile');
const txt = shareText({ daily: true, day: '2026-11-30', boards: 7, tiles: 120, wrong: 2 });
assert.ok(txt.startsWith('Prismku Rainbow Rush 2026-11-30\n⚡ 7 boards · 120 tiles in 2:00 · 2 misses'), txt);
assert.ok(txt.includes('🟥🟥🟥🟨🟨🟨🟦') && txt.endsWith('https://prismku.com/rush/'));
assert.ok(shareText({ daily: false, boards: 0, tiles: 3, wrong: 0 }).includes('(practice)'));
assert.equal(fmtClock(120000), '2:00'); assert.equal(fmtClock(59001), '1:00'); assert.equal(fmtClock(0), '0:00'); assert.equal(fmtClock(-5), '0:00');
console.log('rush tests ok');
