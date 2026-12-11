// Prism Studio (/make/): build your own Rainbow Sudoku, check it has exactly one solution, share it as a link.
// Pure and unit-tested (test/studio.test.mjs). The page lives in ./make/mp.js.
import { MODES, MODE_KEYS, peers, conflicts, mulberry32, generate } from './puzzle.js';
import { nextStep } from './logic.js';

const LETTER = { easy: 'e', medium: 'm', hard: 'h', expert: 'x' };
const BY_LETTER = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k]));

// Code: mode letter + grid, colors as digits 1-9 and runs of 1..26 empty tiles as letters a..z.
// e.g. an Easy board with only a red top-left tile is "e1o" (1 then 15 blanks). URL-safe, no escaping needed.
export function encodePuzzle(mode, grid) {
  if (!LETTER[mode]) throw new Error('bad mode');
  let out = LETTER[mode], run = 0;
  const flush = () => { while (run > 0) { const k = Math.min(26, run); out += String.fromCharCode(96 + k); run -= k; } };
  for (const v of grid) { if (v) { flush(); out += v; } else run++; }
  flush();
  return out;
}

// Returns { mode, grid } or null if the code is malformed, the wrong length, uses a color the size lacks, or clashes.
export function decodePuzzle(code) {
  if (typeof code !== 'string' || code.length < 2 || code.length > 120) return null;
  const mode = BY_LETTER[code[0]];
  if (!mode) return null;
  const n = MODES[mode].size, grid = [];
  for (const ch of code.slice(1)) {
    if (ch >= '1' && ch <= '9') { if (+ch > n) return null; grid.push(+ch); }
    else if (ch >= 'a' && ch <= 'z') { for (let k = 0; k < ch.charCodeAt(0) - 96; k++) grid.push(0); }
    else return null;
    if (grid.length > n * n) return null;
  }
  if (grid.length !== n * n || conflicts(grid, mode).size) return null;
  return { mode, grid };
}

// Up to `limit` full solutions (randomized order when rnd is given). Bitmask backtracking with fewest-candidates-first.
export function solutions(grid, mode, limit = 2, rnd = null) {
  const m = MODES[mode], n = m.size, P = peers(mode), g = grid.slice(), full = (1 << (n + 1)) - 2, out = [];
  if (conflicts(grid, mode).size) return out;
  const cand = (i) => { let used = 0; for (const p of P[i]) if (g[p]) used |= 1 << g[p]; return full & ~used; };
  (function rec() {
    let best = -1, bestMask = 0, bestCnt = 99;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const mask = cand(i); let c = 0; for (let v = mask; v; v &= v - 1) c++;
      if (c === 0) return;
      if (c < bestCnt) { best = i; bestMask = mask; bestCnt = c; if (c === 1) break; }
    }
    if (best < 0) { out.push(g.slice()); return; }
    const vals = []; for (let v = 1; v <= n; v++) if (bestMask & (1 << v)) vals.push(v);
    if (rnd) for (let k = vals.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [vals[k], vals[j]] = [vals[j], vals[k]]; }
    for (const v of vals) { g[best] = v; rec(); g[best] = 0; if (out.length >= limit) return; }
  })();
  return out;
}

// Can plain logic (only-one-color-fits / only-one-spot-left) finish it? Used for the difficulty label.
export function singlesFinish(grid, mode) {
  const g = grid.slice();
  for (let s; (s = nextStep(g, mode));) g[s.i] = s.v;
  return !g.includes(0);
}

// analyze → { status: 'clash' | 'none' | 'many' | 'unique', clash:[idx], clues, solution?, rating? }
export function analyze(grid, mode) {
  const clash = [...conflicts(grid, mode)], clues = grid.filter(Boolean).length;
  if (clash.length) return { status: 'clash', clash, clues };
  const sols = solutions(grid, mode, 2);
  if (!sols.length) return { status: 'none', clash, clues };
  if (sols.length > 1) return { status: 'many', clash, clues };
  return { status: 'unique', clash, clues, solution: sols[0], rating: singlesFinish(grid, mode) ? 'gentle' : 'tricky' };
}

// Add the fewest-ish clues (keeping every color the maker placed) until the board has exactly one solution.
// Each step looks at two different solutions and pins a tile where they disagree, so it always makes progress.
// Returns { grid, added:[idx] } or null when the board has a clash or no solution.
export function makeUnique(grid, mode, seed = 1) {
  const rnd = mulberry32(seed), g = grid.slice(), added = [];
  for (let guard = 0; guard < g.length; guard++) {
    const sols = solutions(g, mode, 2, rnd);
    if (!sols.length) return null;
    if (sols.length === 1) return { grid: g, added };
    const diff = []; for (let i = 0; i < g.length; i++) if (sols[0][i] !== sols[1][i]) diff.push(i);
    const i = diff[Math.floor(rnd() * diff.length)];
    g[i] = sols[0][i]; added.push(i);
  }
  return null;
}

// Remove clues (random order) while the solution stays unique; `keep` tiles are never removed.
export function trim(grid, mode, seed = 1, keep = new Set()) {
  if (analyze(grid, mode).status !== 'unique') return null;
  const rnd = mulberry32(seed), g = grid.slice(), order = g.flatMap((v, i) => v && !keep.has(i) ? [i] : []);
  for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
  const removed = [];
  for (const i of order) { const v = g[i]; g[i] = 0; if (solutions(g, mode, 2).length !== 1) g[i] = v; else removed.push(i); }
  return { grid: g, removed };
}

// A ready-made unique board to remix (same generator as the game).
export function surprise(mode, seed) { return generate(mode, seed >>> 0).puzzle; }

export const studioUrl = (code, site = 'https://prismku.com') => `${site}/make/?p=${code}`;
export function playUrl(code, site = 'https://prismku.com') { return `${studioUrl(code, site)}&play=1`; }

const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// Spoiler-free share text: size, clue count and (after a solve) the time. Never includes the solution.
export function shareText({ mode, code, clues, ms = null, site = 'https://prismku.com' }) {
  const m = MODES[mode], size = `${m.size}×${m.size}`;
  const head = ms == null ? `🧩 I made a ${size} Rainbow Sudoku with ${clues} clues. Exactly one answer. Can you crack it?`
    : `🧩 I cracked a custom ${size} Rainbow Sudoku in ${clock(ms)}! Can you beat me?`;
  return `${head}\n${playUrl(code, site)}`;
}
export { MODE_KEYS };
