// Prism Academy (/learn/): interactive solving lessons + endless "prove the next tile" drills. Pure and testable.
// A placement counts only when plain logic proves it: the tile has one color left (only-color) or the color has one
// spot left in a row, column or box (only-spot). Lucky guesses and wrong colors are explained, never placed.
import { MODES, peers, generate, stringToGrid } from './puzzle.js';
import { candidateMask } from './notes.js';
import { units } from './logic.js';

// Hand-made lessons. Grids are base-36 strings (0 = empty). `target` is the tile the lesson is about; tests check that
// it is the ONLY provable tile on the board, so the lesson has one answer.
export const LESSONS = [
  { id: 'last', title: 'The last color', mode: 'easy', grid: '1230000000000000', target: 3, v: 4, kind: 'only-color',
    intro: 'Each row needs every color once. The top row already has three colors. Which tile and color finish it?',
    tip: 'When a row, column or box has one gap left, the missing color goes there.' },
  { id: 'spot', title: 'Only one spot left', mode: 'easy', grid: '0001000000101000', target: 5, v: 1, kind: 'only-spot',
    intro: 'Red is missing from the top-left box. Red tiles elsewhere block its row and column. Where is the one place Red can still go?',
    tip: 'Pick one color and one box. Rule out every tile that already sees that color. If one tile is left, that is its spot.' },
  { id: 'lines', title: 'No boxes? Use the lines', mode: 'medium', grid: '0000010000010000010000010', target: 4, v: 1, kind: 'only-spot',
    intro: 'Medium boards have no boxes, only rows and columns. The top row still needs Red, but four columns already have it. Where does Red go?',
    tip: 'On 5×5 boards, scan a row for a color and cross out every column that already holds it.' },
  { id: 'cross', title: 'Only one color fits', mode: 'hard', grid: '000000000000004010020000500000600000', target: 12, v: 3, kind: 'only-color',
    intro: 'Hard boards are 6×6 with 2×3 boxes. One empty tile sees five different colors in its row, column and box. Find it and give it the sixth.',
    tip: 'Count the colors a tile can see in its row, column and box. If only one is missing, that is its color.' },
];

export const DRILL_MODES = ['easy', 'medium', 'hard'];
const popcount = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const bitsOf = (m) => { const o = []; for (let v = 1; m >> v; v++) if (m & (1 << v)) o.push(v); return o; };

// proofs(grid, mode): Map tile -> { v, kind, unit? } for every tile that a single can prove right now.
export function proofs(grid, modeKey) {
  const n = MODES[modeKey].size, P = peers(modeKey), out = new Map();
  const cand = grid.map((v, i) => v ? 0 : candidateMask(grid, P, n, i));
  cand.forEach((c, i) => { if (!grid[i] && popcount(c) === 1) out.set(i, { v: bitsOf(c)[0], kind: 'only-color' }); });
  const order = { box: 0, row: 1, column: 2 };
  for (const unit of units(modeKey).sort((a, b) => order[a.kind] - order[b.kind])) {
    const placed = new Set(unit.cells.map(i => grid[i]).filter(Boolean));
    for (let v = 1; v <= n; v++) {
      if (placed.has(v)) continue;
      const spots = unit.cells.filter(i => !grid[i] && (cand[i] & (1 << v)));
      if (spots.length === 1 && !out.has(spots[0])) out.set(spots[0], { v, kind: 'only-spot', unit });
    }
  }
  return out;
}

// judge(grid, mode, i, v, solution?): what happens when the player puts color v on tile i.
//  { ok: true, kind, unit? }                         proven placement
//  { ok: false, reason: 'filled' }                   tile is not empty
//  { ok: false, reason: 'clash', peer }              a tile it can see already has v
//  { ok: false, reason: 'guess', right, options }    v is allowed here, but not proven (right = matches the solution)
export function judge(grid, modeKey, i, v, solution = null) {
  if (grid[i]) return { ok: false, reason: 'filled' };
  const P = peers(modeKey), peer = P[i].find(p => grid[p] === v);
  if (peer !== undefined) return { ok: false, reason: 'clash', peer };
  const pr = proofs(grid, modeKey).get(i);
  if (pr && pr.v === v) return { ok: true, kind: pr.kind, unit: pr.unit };
  const options = bitsOf(candidateMask(grid, P, MODES[modeKey].size, i));
  return { ok: false, reason: 'guess', right: solution ? solution[i] === v : null, options };
}

// say(result, v, names, mode): one friendly sentence for the coach line.
export function say(res, v, names, modeKey) {
  const c = names[v], hasBox = !!MODES[modeKey].box;
  if (res.ok && res.kind === 'only-color') return `✅ Proven! ${c} is the only color left for that tile: its row${hasBox ? ', column and box' : ' and column'} use every other color.`;
  if (res.ok) return `✅ Proven! ${c} has nowhere else to go in ${res.unit.kind} ${res.unit.n}.`;
  if (res.reason === 'filled') return 'That tile is already filled. Pick an empty one.';
  if (res.reason === 'clash') return `❌ ${c} is already in that tile's row, column${hasBox ? ' or box' : ''} (the glowing tile).`;
  const opts = res.options.filter(o => o !== v).map(o => names[o]);
  const could = opts.length ? ` It could still be ${opts.length > 1 ? opts.slice(0, -1).join(', ') + ' or ' + opts.at(-1) : opts[0]}.` : '';
  return `${res.right ? '🍀 Lucky! That is the right color, but it can\'t be proven yet.' : '🤔 Not proven.'}${could} Look for a tile with only one option.`;
}

// singlesSolvable(puzzle, mode): can the board be finished with proven placements only?
export function singlesSolvable(puzzle, modeKey) {
  const g = puzzle.slice();
  for (;;) {
    const pr = proofs(g, modeKey);
    if (!pr.size) return !g.includes(0);
    for (const [i, x] of pr) g[i] = x.v;
  }
}
// Drill boards: a generated puzzle for one of the drill sizes, skipping the rare seed that needs deeper logic, so
// every drill board can be cleared one proven tile at a time.
export function drillBoard(modeKey, seed) {
  let s = seed >>> 0, b = generate(modeKey, s);
  for (let k = 0; k < 20 && !singlesSolvable(b.puzzle, modeKey); k++) b = generate(modeKey, s = (s + 1) >>> 0);
  return { mode: modeKey, seed: b.seed, grid: b.puzzle.slice(), solution: b.solution, puzzle: b.puzzle };
}
export const lessonGrid = (l) => stringToGrid(l.grid);

// Progress kept on the device: lessons done, best streak of proofs in a row, total proofs, boards cleared.
export function blankProgress() { return { done: [], best: 0, proofs: 0, boards: 0 }; }
export function record(progress, ev) {
  const p = { ...blankProgress(), ...progress, done: [...new Set(progress?.done || [])] };
  if (ev.lesson && !p.done.includes(ev.lesson)) p.done.push(ev.lesson);
  if (ev.proof) p.proofs++;
  if (ev.streak > p.best) p.best = ev.streak;
  if (ev.board) p.boards++;
  return p;
}
// Spoiler-free share text.
export function shareText(p, url = 'https://prismku.com/learn/') {
  const dots = LESSONS.map(l => p.done.includes(l.id) ? '🟩' : '⬜').join('');
  return `🎓 Prism Academy ${dots} ${p.done.length}/${LESSONS.length} lessons\n🔥 Best proof streak: ${p.best} · ${p.proofs} tiles proven · ${p.boards} boards\n${url}`;
}
