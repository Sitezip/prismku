// Prism Wrapped (2026-12-09): year stats from this device's saved games, persona, color of the year, share text.
import assert from 'node:assert/strict';
import { wrap, shareText, persona, bestStreak, fmtDuration, fmtClock, addDays, SIZES, PERSONAS } from '../client/wrapped.js';

// Empty / junk input never throws and gives the Fresh Prism.
for (const junk of [{}, { dailies: null, bests: 'x', learn: 5, studioSolved: {} }, { dailies: { 'nope': 1, '2026-13-01:easy': {}, '2026-11-02:giant': { t: 5 } } }]) {
  const w = wrap(junk, 2026, '2026-12-09');
  assert.equal(w.total, 0); assert.equal(w.persona.key, 'fresh'); assert.equal(w.favorite, null);
  assert.ok(w.strip.every(s => s.top === null));
  assert.ok(!shareText(w).includes('⬛'), 'no strip when there are no dailies');
}
// Strip runs from launch (Oct 31) to today, one tile per UTC day.
const w0 = wrap({}, 2026, '2026-12-09');
assert.equal(w0.strip.length, 40); assert.equal(w0.strip[0].day, '2026-10-31'); assert.equal(w0.strip.at(-1).day, '2026-12-09');
assert.equal(wrap({}, 2027, '2027-03-01').strip[0].day, '2027-01-01');
assert.equal(wrap({}, 2026, '2027-02-01').strip.at(-1).day, '2026-12-31', 'past year stops at Dec 31');

assert.equal(addDays('2026-12-31', 1), '2027-01-01');
assert.equal(bestStreak(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05', '2026-11-02']), 3);
assert.equal(bestStreak([]), 0);
assert.equal(fmtDuration(45000), '45s'); assert.equal(fmtDuration(14 * 60000 + 3000), '14m'); assert.equal(fmtDuration(3 * 3600000 + 12 * 60000), '3h 12m'); assert.equal(fmtDuration(-5), '0s');
assert.equal(fmtClock(83000), '1:23');

// A realistic device.
const dailies = {
  '2026-11-01:easy': { score: 900, t: 40000 }, '2026-11-01:medium': { score: 1500, t: 90000 }, '2026-11-01:hard': { score: 3000, t: 200000 }, '2026-11-01:expert': { score: 9000, t: 900000 },
  '2026-11-02:easy': { score: 950, t: 35000 }, '2026-11-03:easy': { score: 800, t: 50000 }, '2026-11-03:hard': { score: 3100, t: 180000 },
  '2026-12-08:medium': { score: 1600, t: 80000 }, '2026-12-09:medium': { score: 1700, t: 70000 },
  '2025-12-31:easy': { score: 1, t: 1 }, // other year: ignored
};
const w = wrap({ dailies, replays: { '2026-11-05:easy': { score: 500, t: 60000 } }, bests: { easy: { solved: 4 }, hard: { solved: 2 } }, qdRounds: 3, qdBest: 1234,
  rushBest: { boards: 5, tiles: 70 }, learn: { done: ['last', 'spot', 'last'], best: 6, proofs: 12 }, studioSolved: [{ code: 'e1o', ms: 30000, at: Date.parse('2026-12-08') }, { ms: 99, at: Date.parse('2025-06-01') }] }, 2026, '2026-12-09');
assert.equal(w.dailySolves, 9); assert.equal(w.dailyDays, 5); assert.equal(w.bestStreak, 3); assert.equal(w.fullRainbows, 1);
assert.deepEqual(w.bySize, { easy: 3, medium: 3, hard: 2, expert: 1 });
assert.equal(w.favorite, 'medium', 'ties go to the bigger board');
assert.deepEqual(w.fastest, { easy: 35000, medium: 70000, hard: 180000, expert: 900000 });
assert.equal(w.topScore, 9000); assert.equal(w.replays, 1); assert.equal(w.freeSolves, 6); assert.equal(w.studioSolves, 1);
assert.equal(w.total, 9 + 1 + 6 + 1);
assert.equal(w.timeMs, 40000 + 90000 + 200000 + 900000 + 35000 + 50000 + 180000 + 80000 + 70000 + 60000 + 30000);
assert.equal(w.months[10], 7); assert.equal(w.months[11], 2);
assert.equal(w.lessons, 2); assert.equal(w.proofStreak, 6); assert.deepEqual(w.rush, { boards: 5, tiles: 70 });
assert.equal(w.strip.find(s => s.day === '2026-11-01').top, 'expert'); assert.equal(w.strip.find(s => s.day === '2026-11-03').top, 'hard');
assert.equal(w.persona.key, 'explorer');
const txt = shareText(w, 'https://prismku.com/');
assert.match(txt, /^🌈 My Prismku Wrapped 2026\n✨ Prism Explorer\n🗓️ 9 dailies on 5 days · 🔥 best streak 3\n🌈 1 Full Rainbow · 🧩 17 puzzles solved · ⏱️ 2[0-9]m\n🎨 Color of the year: Orange\n/);
assert.ok(txt.endsWith('\nhttps://prismku.com/wrapped/'));
const strip = txt.split('\n').at(-2); assert.equal([...strip].length, 14); assert.ok(strip.endsWith('🟧🟧'), 'last two days were Medium');
assert.ok(txt.length <= 280, 'fits in a post');
// Share text never contains a board, a seed or a solution.
assert.ok(!/[1-9]{4,}|seed|solution/i.test(txt.replace(/2026|prismku\.com/g, '')));

// Personas in priority order.
const base = { fullRainbows: 0, bySize: { easy: 0, medium: 0, hard: 0, expert: 0 }, dailySolves: 0, rush: null, qdRounds: 0, bestStreak: 0, studioSolves: 0, lessons: 0, proofs: 0, total: 0 };
const P = (o) => persona({ ...base, ...o }).key;
assert.equal(P({ fullRainbows: 3, bestStreak: 10 }), 'rainbow');
assert.equal(P({ bySize: { ...base.bySize, expert: 4 }, dailySolves: 10, total: 10 }), 'deep');
assert.equal(P({ bySize: { ...base.bySize, expert: 3 }, dailySolves: 10, total: 10 }), 'explorer', 'expert under 40% is not Deep Thinker');
assert.equal(P({ rush: { boards: 8 } }), 'speed'); assert.equal(P({ qdRounds: 20 }), 'speed');
assert.equal(P({ bestStreak: 7, total: 7 }), 'devotee');
assert.equal(P({ studioSolves: 3, total: 3 }), 'architect');
assert.equal(P({ lessons: 4 }), 'scholar'); assert.equal(P({ proofs: 30 }), 'scholar');
assert.equal(P({ qdRounds: 1 }), 'explorer');
for (const k of ['rainbow', 'deep', 'speed', 'devotee', 'architect', 'scholar', 'explorer', 'fresh']) assert.ok(PERSONAS[k].title && PERSONAS[k].emoji && PERSONAS[k].line, k);
// Color of the year falls back to free play when there are no dailies.
assert.equal(wrap({ bests: { hard: { solved: 3 }, easy: { solved: 1 } } }, 2026, '2026-12-09').favorite, 'hard');
assert.deepEqual(SIZES, ['easy', 'medium', 'hard', 'expert']);
console.log('wrapped tests ok');
