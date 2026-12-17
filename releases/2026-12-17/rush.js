// Rainbow Rush: a 2-minute time attack. Clear as many boards as you can; they climb from Easy 4×4 to Medium 5×5
// to Hard 6×6. A tile only takes its right color; a wrong color bounces and costs 3 seconds off the clock.
// "Today's Rush" deals the same boards to everyone for the UTC day; Practice deals a fresh run. Pure logic,
// shared by the page (client/rush/) and the tests.
import { MODES, generate, hashString, regionOf } from './puzzle.js';

export const RUSH = {
  durationMs: 120000,
  penaltyMs: 3000,
  ladder: ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard'], // board 7 and up stay Hard
};

export const modeAt = (i) => RUSH.ladder[Math.min(Math.max(0, i | 0), RUSH.ladder.length - 1)];
export const rushSeed = (day) => hashString(`prismku-rush-${day}`);
export const boardSeed = (seed, i) => hashString(`prismku-rush-board-${seed >>> 0}-${i}`);

// Board i of a run: a normal unique-solution Prismku puzzle.
export function boardAt(seed, i) {
  const mode = modeAt(i);
  const g = generate(mode, boardSeed(seed, i));
  return { index: i, mode, size: g.size, puzzle: g.puzzle, solution: g.solution, grid: g.puzzle.slice() };
}

export function newRun(seed, daily = false, day = null) {
  return { seed: seed >>> 0, daily, day, boards: 0, tiles: 0, wrong: 0, board: boardAt(seed, 0), over: false, startedAt: 0 };
}

// Time left, given the run start and the wrong-color penalties so far.
export function remainingMs(run, now) {
  if (!run.startedAt) return RUSH.durationMs;
  return Math.max(0, RUSH.durationMs - (now - run.startedAt) - run.wrong * RUSH.penaltyMs);
}

// Try a color on a tile. Returns 'ignored' (given/filled/over/bad input), 'wrong' (penalty) or 'ok' / 'cleared'.
// On 'cleared' the run already holds the next board.
export function place(run, idx, color) {
  const b = run.board;
  if (run.over || !b || idx < 0 || idx >= b.grid.length || b.grid[idx] || !(color >= 1 && color <= b.size)) return 'ignored';
  if (b.solution[idx] !== color) { run.wrong++; return 'wrong'; }
  b.grid[idx] = color; run.tiles++;
  if (b.grid.every(Boolean)) { run.boards++; run.board = boardAt(run.seed, run.boards); return 'cleared'; }
  return 'ok';
}

// Next empty tile after idx (reading order, wrapping), or -1 when the board is full.
export function nextEmpty(grid, idx = -1) {
  for (let k = 1; k <= grid.length; k++) { const j = (idx + k + grid.length) % grid.length; if (!grid[j]) return j; }
  return -1;
}

// Bold borders between boxes (Easy/Hard) — Medium 5×5 has no boxes, only rows and columns.
export function edges(i, mode) {
  const m = MODES[mode], n = m.size, r = Math.floor(i / n), c = i % n;
  if (!m.box) return { right: false, bottom: false };
  return { right: c < n - 1 && regionOf(i, m) !== regionOf(i + 1, m), bottom: r < n - 1 && regionOf(i, m) !== regionOf(i + n, m) };
}

// Ranking of two results: more boards first, then more tiles, then fewer wrong colors.
export const better = (a, b) => !b || a.boards > b.boards || (a.boards === b.boards && (a.tiles > b.tiles || (a.tiles === b.tiles && a.wrong < b.wrong)));

export function summary(run) {
  return `${run.boards} board${run.boards === 1 ? '' : 's'} · ${run.tiles} tile${run.tiles === 1 ? '' : 's'}`;
}

const BLOCKS = { easy: '🟥', medium: '🟨', hard: '🟦' };
export function shareText(run, site = 'https://prismku.com') {
  const strip = Array.from({ length: run.boards }, (_, i) => BLOCKS[modeAt(i)]).join('') || '⬜';
  const head = run.daily ? `Prismku Rainbow Rush ${run.day}` : 'Prismku Rainbow Rush (practice)';
  const rank = run.daily && run.rank ? `\n${rankLine(run.rank, run.total || run.rank)}` : '';
  return `${head}\n⚡ ${summary(run)} in 2:00${run.wrong ? ` · ${run.wrong} miss${run.wrong === 1 ? '' : 'es'}` : ' · no misses'}${rank}\n${strip}\n${site}/rush/`;
}

export const fmtClock = (ms) => { const s = Math.ceil(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- Rush Leaderboard (2026-12-02) ----------
// A Today's Rush run is sent to the server as a move log: [[t, idx, color], ...] where t is ms since Start.
// verifyLog replays it on the day's boards with the same rules as the page, so the server never trusts a claimed
// score: wrong colors cost their 3 s, moves after the clock ran out don't count, and moves faster than a person
// can tap (or a run that averages faster than RUSH.avgFloorMs per move) make the run unranked.
export const LOG = { maxMoves: 2500, minGapMs: 60, avgFloorMs: 200 };

export function verifyLog(seed, log) {
  if (!Array.isArray(log) || log.length > LOG.maxMoves) return { ok: false, note: 'bad log' };
  const run = newRun(seed, true);
  let prev = -1, counted = 0, fast = 0, lastT = 0;
  for (const m of log) {
    if (!Array.isArray(m) || m.length !== 3 || !m.every(Number.isInteger)) return { ok: false, note: 'bad log' };
    const [t, idx, color] = m;
    if (t < 0 || t < prev) return { ok: false, note: 'bad log' };
    if (prev >= 0 && t - prev < LOG.minGapMs) fast++;
    prev = t;
    if (t + run.wrong * RUSH.penaltyMs >= RUSH.durationMs) break; // clock already out: the rest never happened
    if (place(run, idx, color) === 'ignored') return { ok: false, note: 'bad move' };
    counted++; lastT = t;
  }
  const res = { ok: true, boards: run.boards, tiles: run.tiles, wrong: run.wrong, moves: counted, lastT, note: null };
  if (fast) res.note = 'too fast';
  else if (counted > 1 && counted * LOG.avgFloorMs > lastT + LOG.avgFloorMs) res.note = 'too fast';
  return res;
}

// Leaderboard order in SQL terms is boards DESC, tiles DESC, wrong ASC; this is the same rule as `better`.
export function rankLine(rank, total) {
  if (!rank) return '';
  return rank === 1 ? `🏆 #1 of ${total} today` : `🏅 #${rank} of ${total} today`;
}
