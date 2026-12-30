// Prism Blink (/blink/): memory Rainbow Sudoku. The starting colors glow for a few seconds, then blink out and become
// hidden tiles. Solve the board from memory and logic: hidden colors still count, but clashes with them are not shown.
// 👁 Peek flashes them back for a moment (+10s). Four daily boards (4×4, 5×5, 6×6, 9×9) are the same for everyone each
// UTC day; Practice deals fresh ones. Pure logic, shared by the page (client/blink/) and the tests.
import { MODES, generate, hashString, peers, isSolved } from './puzzle.js';

export const BLINK_KEYS = ['easy', 'medium', 'hard', 'expert'];
export const LAUNCH = '2026-10-31';
// How long the starting colors stay visible before they blink out, per board.
export const LOOK_MS = { easy: 6000, medium: 9000, hard: 14000, expert: 30000 };
export const PEEK_MS = 1500, PEEK_PENALTY = 10000, HINT_PENALTY = 15000;
export const blinkSeed = (day, key) => hashString(`prismku-blink-${day}-${key}`);
export const blinkNumber = (day) => Math.round((Date.parse(day) - Date.parse(LAUNCH)) / 86400000) + 1;
export const utcDay = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

export function blinkBoard(key, seed) {
  if (!BLINK_KEYS.includes(key)) throw new Error('bad mode');
  const g = generate(key, seed >>> 0);
  return { key, size: g.size, seed: g.seed, puzzle: g.puzzle, solution: g.solution };
}
export const blinkDaily = (day, key) => blinkBoard(key, blinkSeed(day, key));

// Clashes the player is allowed to see: only between tiles they placed themselves. A clash with a hidden starting
// color stays secret (that is the memory test), so givens are ignored here.
export function visibleConflicts(grid, puzzle, key) {
  const P = peers(key), bad = new Set();
  for (let i = 0; i < grid.length; i++) {
    if (!grid[i] || puzzle[i]) continue;
    for (const p of P[i]) if (!puzzle[p] && grid[p] === grid[i]) { bad.add(i); bad.add(p); }
  }
  return bad;
}

// 'solved' | 'full' (every tile filled but something is wrong, maybe against a hidden color) | 'open'.
export function boardStatus(grid, puzzle, key) {
  if (isSolved(grid, puzzle, key)) return 'solved';
  return grid.every(Boolean) ? 'full' : 'open';
}

// Player tiles that break a rule against a hidden starting color (revealed only after a peek or the win).
export function hiddenClashes(grid, puzzle, key) {
  const P = peers(key), bad = new Set();
  for (let i = 0; i < grid.length; i++) if (grid[i] && !puzzle[i] && P[i].some(p => puzzle[p] === grid[i])) bad.add(i);
  return bad;
}

// Memory rating for a solved board: perfect recall (no peeks, no hints) earns a ✨.
export const rating = ({ peeks = 0, hints = 0 } = {}) => (peeks || hints ? `👁×${peeks}${hints ? ` 💡×${hints}` : ''}` : '✨');
export const clean = (b) => !!b && !b.peeks && !b.hints;

const MEDAL = { easy: '🟩', medium: '🟨', hard: '🟧', expert: '🟥' };
export const fmt = (ms) => { const s = Math.floor(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Share text: one line per board, time + ✨ (perfect recall) or 👁×n peeks. `boards` = { easy: { ms, peeks, hints, done } }.
export function shareText({ day, boards = {}, practice = null, site = 'https://prismku.com' }) {
  const link = `${site.replace(/\/$/, '')}/blink/`;
  if (practice) {
    const m = MODES[practice.key];
    return `Prism Blink 👁️ ${m.size}×${m.size} practice in ${fmt(practice.ms)} ${rating(practice)}\nRainbow Sudoku from memory.\n${link}`;
  }
  const done = BLINK_KEYS.filter(k => boards[k]?.done);
  const lines = BLINK_KEYS.map(k => { const m = MODES[k], b = boards[k]; return b?.done ? `${MEDAL[k]} ${m.size}×${m.size} ${fmt(b.ms)} ${rating(b)}` : `⬜ ${m.size}×${m.size}`; });
  const perfect = done.length === 4 && done.every(k => clean(boards[k]));
  return `Prism Blink #${blinkNumber(day)} 👁️ ${done.length}/4${done.length === 4 ? (perfect ? ' 🌈 Total Recall!' : ' 🌈 Full Blink!') : ''}\n${lines.join('\n')}\n${link}`;
}
