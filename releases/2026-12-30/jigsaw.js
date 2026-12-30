// Prism Jigsaw (/jigsaw/): Rainbow Sudoku with irregular, puzzle-piece regions instead of square boxes.
// Every row, every column and every bold jigsaw piece holds each color exactly once. Four daily boards
// (5×5, 6×6, 7×7, 9×9) are the same for everyone each UTC day, with a fresh piece layout every day; Practice deals
// new ones. Pure logic, shared by the page (client/jigsaw/) and the tests.
import { mulberry32, hashString, countSolutions, conflicts, isSolved } from './puzzle.js';

export const JMODES = {
  'j-5': { key: 'j-5', label: 'Easy',   size: 5, clues: 7 },
  'j-6': { key: 'j-6', label: 'Medium', size: 6, clues: 10 },
  'j-7': { key: 'j-7', label: 'Hard',   size: 7, clues: 14 },
  'j-9': { key: 'j-9', label: 'Expert', size: 9, clues: 24 },
};
export const J_KEYS = Object.keys(JMODES);
export const LAUNCH = '2026-10-31';
export const jSeed = (day, key) => hashString(`prismku-jigsaw-${day}-${key}`);
export const jNumber = (day) => Math.round((Date.parse(day) - Date.parse(LAUNCH)) / 86400000) + 1;
export const utcDay = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

function shuffle(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
export function neighbors(i, n) {
  const r = Math.floor(i / n), c = i % n, out = [];
  if (r > 0) out.push(i - n); if (r < n - 1) out.push(i + n); if (c > 0) out.push(i - 1); if (c < n - 1) out.push(i + 1);
  return out;
}
// Is region `id` one orthogonally connected piece?
export function connected(regions, n, id) {
  const cells = []; for (let i = 0; i < regions.length; i++) if (regions[i] === id) cells.push(i);
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), stack = [cells[0]];
  while (stack.length) { const i = stack.pop(); for (const j of neighbors(i, n)) if (regions[j] === id && !seen.has(j)) { seen.add(j); stack.push(j); } }
  return seen.size === cells.length;
}
// A layout is valid when there are n connected pieces of n tiles, and none is a plain row or column.
export function validRegions(regions, n) {
  if (!Array.isArray(regions) || regions.length !== n * n) return false;
  for (let id = 0; id < n; id++) {
    const cells = regions.map((v, i) => (v === id ? i : -1)).filter(i => i >= 0);
    if (cells.length !== n || !connected(regions, n, id)) return false;
    if (new Set(cells.map(i => Math.floor(i / n))).size < 2 || new Set(cells.map(i => i % n)).size < 2) return false;
  }
  return true;
}
// Random jigsaw layout: start from rows and keep swapping border tiles between touching pieces while both stay whole.
export function makeRegions(n, rnd) {
  const reg = Array.from({ length: n * n }, (_, i) => Math.floor(i / n));
  for (let t = 0; t < n * n * 120; t++) {
    const a = Math.floor(rnd() * n * n), A = reg[a];
    const others = neighbors(a, n).filter(j => reg[j] !== A); if (!others.length) continue;
    const B = reg[others[Math.floor(rnd() * others.length)]];
    const bs = []; for (let i = 0; i < n * n; i++) if (reg[i] === B && neighbors(i, n).some(j => reg[j] === A && j !== a)) bs.push(i);
    if (!bs.length) continue;
    const b = bs[Math.floor(rnd() * bs.length)];
    reg[a] = B; reg[b] = A;
    if (!connected(reg, n, A) || !connected(reg, n, B)) { reg[a] = A; reg[b] = B; }
  }
  return reg;
}
// The puzzle-engine mode for a layout: a unique key per layout so peers() can cache it.
export const modeFor = (n, regions) => ({ key: `jig${n}:${regions.map(v => v.toString(36)).join('')}`, size: n, box: null, regions });

// Random full answer (MRV backtracking, capped so an unlucky layout is just skipped).
function fill(m, rnd) {
  const n = m.size, N = n * n, P = Array.from({ length: N }, () => []), g = new Array(N).fill(0), full = (1 << (n + 1)) - 2;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j && (Math.floor(i / n) === Math.floor(j / n) || i % n === j % n || m.regions[i] === m.regions[j])) P[i].push(j);
  let nodes = 0;
  function rec() {
    if (++nodes > 20000) return false;
    let best = -1, bestMask = 0, bestCnt = 99;
    for (let i = 0; i < N; i++) {
      if (g[i]) continue;
      let used = 0; for (const p of P[i]) if (g[p]) used |= 1 << g[p];
      const mask = full & ~used; let c = 0; for (let v = mask; v; v &= v - 1) c++;
      if (!c) return false;
      if (c < bestCnt) { best = i; bestMask = mask; bestCnt = c; }
    }
    if (best < 0) return true;
    for (const v of shuffle([...Array(n)].map((_, k) => k + 1), rnd)) {
      if (!(bestMask & (1 << v))) continue;
      g[best] = v; if (rec()) return true; g[best] = 0;
    }
    return false;
  }
  return rec() ? g : null;
}

// Deterministic: the same (key, seed) gives the same layout, answer and starting colors everywhere.
export function jBoard(key, seed) {
  const J = JMODES[key]; if (!J) throw new Error('bad mode');
  const rnd = mulberry32(seed >>> 0), n = J.size;
  for (;;) {
    const regions = makeRegions(n, rnd);
    if (!validRegions(regions, n)) continue;
    const m = modeFor(n, regions), solution = fill(m, rnd);
    if (!solution) continue;
    const puzzle = solution.slice();
    let filled = puzzle.length;
    for (const idx of shuffle([...Array(puzzle.length).keys()], rnd)) {
      if (filled <= J.clues) break;
      const keep = puzzle[idx]; puzzle[idx] = 0;
      if (countSolutions(puzzle, m, 2) !== 1) puzzle[idx] = keep; else filled--;
    }
    return { key, size: n, seed: seed >>> 0, regions, mode: m, puzzle, solution };
  }
}
export const jDaily = (day, key) => jBoard(key, jSeed(day, key));

// Pieces that are complete and hold every color once (for the glow).
export function finishedRegions(grid, regions, n) {
  const out = [];
  for (let id = 0; id < n; id++) { const vals = grid.filter((v, i) => regions[i] === id && v); if (new Set(vals).size === n) out.push(id); }
  return out;
}
// Clash that only exists because of the jigsaw piece (not a row or column), so the page can say "piece".
export function pieceClash(grid, regions, n, idx) {
  const v = grid[idx]; if (!v) return false;
  const r = Math.floor(idx / n), c = idx % n;
  return grid.some((w, j) => j !== idx && w === v && regions[j] === regions[idx] && Math.floor(j / n) !== r && j % n !== c);
}
// Which sides of a tile have a thick piece wall (for drawing).
export function walls(i, regions, n) {
  const r = Math.floor(i / n), c = i % n;
  return { right: c < n - 1 && regions[i] !== regions[i + 1], bottom: r < n - 1 && regions[i] !== regions[i + n] };
}
// A soft tint per piece so neighbors look different (greedy coloring of the piece map, at most 6 tints).
export function tints(regions, n) {
  const adj = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < regions.length; i++) for (const j of neighbors(i, n)) if (regions[i] !== regions[j]) adj[regions[i]].add(regions[j]);
  const t = new Array(n).fill(-1);
  for (let id = 0; id < n; id++) { const used = new Set([...adj[id]].map(k => t[k])); let k = 0; while (used.has(k)) k++; t[id] = k; }
  return t;
}

export { conflicts, isSolved };

const MEDAL = { 'j-5': '🟩', 'j-6': '🟨', 'j-7': '🟧', 'j-9': '🟥' };
export const fmt = (ms) => { const s = Math.floor(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Share text for the day: one line per solved board. `times` = { 'j-5': ms, ... }. Never includes the board.
export function shareText({ day, times = {}, practice = null, site = 'https://prismku.com' }) {
  const link = `${site.replace(/\/$/, '')}/jigsaw/`;
  if (practice) {
    const m = JMODES[practice.key];
    return `Prism Jigsaw 🧩 ${m.size}×${m.size} practice in ${fmt(practice.ms)} 🌈\nRainbow Sudoku with puzzle-piece regions.\n${link}`;
  }
  const lines = J_KEYS.map(k => { const m = JMODES[k]; return `${times[k] != null ? MEDAL[k] : '⬜'} ${m.size}×${m.size}${times[k] != null ? ' ' + fmt(times[k]) : ''}`; });
  const solved = J_KEYS.filter(k => times[k] != null).length;
  return `Prism Jigsaw #${jNumber(day)} 🧩 ${solved}/4${solved === 4 ? ' 🌈 Full Jigsaw!' : ''}\n${lines.join('\n')}\n${link}`;
}
