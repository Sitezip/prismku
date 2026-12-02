// Rush Leaderboard: the server scores a Today's Rush run only by replaying its move log (verifyLog / judgeRun).
import assert from 'node:assert/strict';
import { RUSH, LOG, rushSeed, newRun, place, nextEmpty, verifyLog, rankLine, shareText } from '../client/rush.js';
import { judgeRun } from '../src/rush.js';

const day = '2026-12-02', seed = rushSeed(day);
// Play a perfect run: one right color every `gap` ms, plus optional wrong taps, logging like the page does.
function play({ gap = 400, wrongEvery = 0, until = RUSH.durationMs + 5000 } = {}) {
  const run = newRun(seed, true, day), log = [];
  let t = 500, n = 0;
  while (t < until) {
    const idx = nextEmpty(run.board.grid);
    const right = run.board.solution[idx];
    const color = wrongEvery && ++n % wrongEvery === 0 ? (right % run.board.size) + 1 : right;
    if (t + run.wrong * RUSH.penaltyMs >= RUSH.durationMs) break;
    place(run, idx, color); log.push([t, idx, color]); t += gap;
  }
  return { run, log };
}

// A fair run replays to exactly what the page showed.
const fair = play({ gap: 450, wrongEvery: 9 });
let v = verifyLog(seed, fair.log);
assert.ok(v.ok && v.note === null, JSON.stringify(v));
assert.deepEqual([v.boards, v.tiles, v.wrong], [fair.run.boards, fair.run.tiles, fair.run.wrong]);
assert.ok(v.boards >= 3, 'a 450 ms/tap run clears a few boards');

// Moves after the clock ran out (incl. penalties) are dropped, not counted.
const late = fair.log.concat([[RUSH.durationMs + 100, 0, 1]]);
assert.equal(verifyLog(seed, late).tiles, v.tiles);
const pen = play({ gap: 450, wrongEvery: 3 });
const vp = verifyLog(seed, pen.log.concat(play({ gap: 450 }).log.map(([t, i, c]) => [t + RUSH.durationMs, i, c])));
assert.equal(vp.wrong, pen.run.wrong); assert.ok(vp.wrong > 0 && vp.lastT + (vp.wrong - 1) * RUSH.penaltyMs < RUSH.durationMs);

// Impossible moves: a given tile, a filled tile, a color out of range, garbage, time going backwards.
const b0 = newRun(seed, true).board, given = b0.puzzle.findIndex(Boolean);
assert.equal(verifyLog(seed, [[500, given, b0.solution[given]]]).note, 'bad move');
const e0 = nextEmpty(b0.grid);
assert.equal(verifyLog(seed, [[500, e0, b0.solution[e0]], [900, e0, b0.solution[e0]]]).note, 'bad move');
assert.equal(verifyLog(seed, [[500, e0, 9]]).note, 'bad move');
assert.equal(verifyLog(seed, [[500, e0]]).note, 'bad log');
assert.equal(verifyLog(seed, [['500', e0, 1]]).note, 'bad log');
assert.equal(verifyLog(seed, 'x').note, 'bad log');
assert.equal(verifyLog(seed, new Array(LOG.maxMoves + 1).fill([1, 0, 1])).note, 'bad log');
assert.equal(verifyLog(seed, [[900, e0, b0.solution[e0]], [500, nextEmpty(b0.grid, e0), 1]]).note, 'bad log');
// A different day's boards don't match the log.
assert.equal(verifyLog(rushSeed('2026-12-01'), fair.log).ok && verifyLog(rushSeed('2026-12-01'), fair.log).tiles === v.tiles, false);

// Superhuman tapping: valid, but flagged so it stays off the board.
assert.equal(verifyLog(seed, play({ gap: 50 }).log).note, 'too fast', 'gaps under the floor');
assert.equal(verifyLog(seed, play({ gap: 120 }).log).note, 'too fast', 'average under the floor');
assert.equal(verifyLog(seed, play({ gap: 220 }).log).note, null, 'fast but human');
assert.equal(verifyLog(seed, []).ok, true); assert.equal(verifyLog(seed, []).tiles, 0);

// judgeRun: server stamps vs. the log.
const t0 = 1_000_000;
let j = judgeRun({ day, startedAt: t0, now: t0 + RUSH.durationMs + 400, log: fair.log, registered: true });
assert.deepEqual([j.status, j.ranked, j.note, j.boards], ['done', 1, null, v.boards]);
j = judgeRun({ day, startedAt: t0, now: t0 + RUSH.durationMs + 400, log: fair.log, registered: false });
assert.deepEqual([j.status, j.ranked], ['done', 0], 'no nickname → kept but unranked');
j = judgeRun({ day, startedAt: t0, now: t0 + 20000, log: fair.log, registered: true });
assert.deepEqual([j.status, j.ranked, j.note], ['done', 0, 'clock'], 'log runs ahead of the server clock');
j = judgeRun({ day, startedAt: t0, now: t0 + RUSH.durationMs + 11 * 60000, log: fair.log, registered: true });
assert.deepEqual([j.ranked, j.note], [0, 'late']);
j = judgeRun({ day, startedAt: t0, now: t0 + 130000, log: [[500, given, 1]], registered: true });
assert.deepEqual([j.status, j.note], ['rejected', 'bad move']);

// Rank line and share text.
assert.equal(rankLine(1, 7), '🏆 #1 of 7 today'); assert.equal(rankLine(3, 7), '🏅 #3 of 7 today'); assert.equal(rankLine(null, 3), '');
const sr = { ...fair.run, day, rank: 2, total: 5 };
assert.ok(shareText(sr).split('\n')[2] === '🏅 #2 of 5 today', shareText(sr));
assert.ok(!shareText({ ...sr, daily: false }).includes('#2'), 'practice never shows a rank');
assert.ok(!shareText({ ...fair.run, day }).includes('today\n'), 'no rank → no rank line');
console.log('rush leaderboard tests ok', `${v.boards} boards / ${v.tiles} tiles / ${v.wrong} wrong`);
