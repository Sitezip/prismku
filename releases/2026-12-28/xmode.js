// Prism X (/x/): Rainbow Sudoku with an X. Both long diagonals must also hold every color exactly once, on top of
// the usual rows, columns and boxes. Four daily boards (4×4, 5×5, 6×6, 9×9) are the same for everyone each UTC day;
// Practice deals fresh ones. Pure logic, shared by the page (client/x/) and the tests.
import { XMODES, generate, hashString, diagOf, conflicts, isSolved } from './puzzle.js';

export const X_KEYS = Object.keys(XMODES);
export const LAUNCH = '2026-10-31';
export const xSeed = (day, key) => hashString(`prismku-x-${day}-${key}`);
export const xNumber = (day) => Math.round((Date.parse(day) - Date.parse(LAUNCH)) / 86400000) + 1;
export const utcDay = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

// Today's (or a practice) Prism X board.
export function xBoard(key, seed) {
  if (!XMODES[key]) throw new Error('bad mode');
  const g = generate(key, seed >>> 0);
  return { key, size: g.size, seed: g.seed, puzzle: g.puzzle, solution: g.solution };
}
export const xDaily = (day, key) => xBoard(key, xSeed(day, key));

// The two diagonals as index lists (main first).
export function diagonals(n) {
  const main = [], anti = [];
  for (let i = 0; i < n; i++) { main.push(i * n + i); anti.push(i * n + (n - 1 - i)); }
  return [main, anti];
}

// Diagonals that are complete and hold every color once (for the glow). Returns [] / [0] / [1] / [0, 1].
export function finishedDiagonals(grid, n) {
  return diagonals(n).map((d, k) => (new Set(d.map(i => grid[i]).filter(Boolean)).size === n ? k : -1)).filter(k => k >= 0);
}

// Clashes that only exist because of the X rule (a repeat on a diagonal), so the page can say "diagonal".
export function diagonalClash(grid, n, idx) {
  const v = grid[idx]; if (!v) return false;
  const d = diagOf(idx, n);
  return diagonals(n).some((line, k) => (d & (1 << k)) && line.some(j => j !== idx && grid[j] === v));
}

export { conflicts, isSolved, diagOf };

const MEDAL = { 'x-easy': '🟩', 'x-medium': '🟨', 'x-hard': '🟧', 'x-expert': '🟥' };
export const fmt = (ms) => { const s = Math.floor(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Share text for the day: one line per solved board, ✖️ for the X. `times` = { 'x-easy': ms, ... }.
export function shareText({ day, times = {}, practice = null, site = 'https://prismku.com' }) {
  const link = `${site.replace(/\/$/, '')}/x/`;
  if (practice) {
    const m = XMODES[practice.key];
    return `Prism X ✖️ ${m.size}×${m.size} practice in ${fmt(practice.ms)} 🌈\nRainbow Sudoku where the diagonals count too.\n${link}`;
  }
  const lines = X_KEYS.map(k => { const m = XMODES[k]; return `${times[k] != null ? MEDAL[k] : '⬜'} ${m.size}×${m.size}${times[k] != null ? ' ' + fmt(times[k]) : ''}`; });
  const solved = X_KEYS.filter(k => times[k] != null).length;
  return `Prism X #${xNumber(day)} ✖️ ${solved}/4${solved === 4 ? ' 🌈 Full X!' : ''}\n${lines.join('\n')}\n${link}`;
}
