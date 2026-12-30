// Prism Studio page (/make/): build mode (paint, check, fix, share) and play mode (?p=<code>&play=1).
// Logic lives in ../studio.js (pure, unit-tested). Shared puzzles live entirely in the URL: nothing is uploaded.
import { MODES, conflicts, isSolved } from '../puzzle.js';
import { edges } from '../rush.js';
import { encodePuzzle, decodePuzzle, analyze, makeUnique, trim, surprise, shareText } from '../studio.js';

const $ = (s) => document.querySelector(s);
const ARCHIVE = /^\/v\/\d{4}-\d{2}-\d{2}\//.test(location.pathname);
const NS = ARCHIVE ? 'pka.' : 'pk.';
const SITE = location.origin.startsWith('http') && !/localhost|127\.0\.0\.1/.test(location.host) ? location.origin : 'https://prismku.com';
const store = {
  get(k, d = null, ns = NS) { try { const v = localStorage.getItem(ns + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v, ns = NS) { try { localStorage.setItem(ns + k, JSON.stringify(v)); } catch {} },
};
const NAMES = ['', 'Red', 'Blue', 'Yellow', 'Green', 'Cream', 'Orange', 'Purple', 'Pink', 'Teal'];
const SYM = ['',
  '<circle cx="12" cy="12" r="9"/>', '<rect x="4" y="4" width="16" height="16" rx="2"/>', '<path d="M12 3 22 20H2z"/>',
  '<path d="M12 2 22 12 12 22 2 12z"/>', '<path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>',
  '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
  '<path d="M7 3h10l5 9-5 9H7l-5-9z"/>', '<path d="M15 3a9 9 0 1 0 6 15A7 7 0 0 1 15 3z"/>'];
const svg = (v) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SYM[v] || ''}</svg>`;
const settings = Object.assign({ sound: true, cb: false, theme: 'classic' }, store.get('settings', {}, 'pk.'));
if (settings.theme && settings.theme !== 'classic') document.body.classList.add('theme-' + settings.theme);
if (settings.cb) document.body.classList.add('cb');
let actx = null;
function tone(freq, dur = 0.08, type = 'sine', vol = 0.1) {
  if (!settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const blank = (mode) => new Array(MODES[mode].size ** 2).fill(0);

// S.view: 'build' | 'play'. Build: S.grid (the puzzle being made), S.brush (0 = eraser), S.fresh (tiles the studio added).
// Play: S.puzzle (givens), S.grid (player's board), S.sel, S.t0, S.done.
const draft = store.get('studio', null);
const S = { view: 'build', mode: 'easy', grid: blank('easy'), brush: 1, fresh: new Set(), puzzle: null, sel: -1, t0: 0, done: false, doneMs: 0, timer: 0, info: null };
if (draft && MODES[draft.mode] && Array.isArray(draft.grid)) { const d = decodePuzzle(encodePuzzle(draft.mode, draft.grid.map(v => v | 0))); if (d) { S.mode = d.mode; S.grid = d.grid; } }

function verdict(html, cls = '') { const v = $('#verdict'); v.innerHTML = html; v.className = 'verdict' + (cls ? ' ' + cls : ''); }
function saveDraft() { store.set('studio', { mode: S.mode, grid: S.grid }); }
const code = () => encodePuzzle(S.mode, S.view === 'play' ? S.puzzle : S.grid);

function render(flash = {}) {
  const n = MODES[S.mode].size, el = $('#mboard'), play = S.view === 'play';
  const bad = conflicts(S.grid, S.mode);
  el.classList.toggle('x', n === 9);
  // Equal rows as well as columns: auto rows sized to their content, so a row with no colored tile
  // squished flat next to rows holding colored tiles (ticket #14).
  el.style.gridTemplateColumns = el.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  el.innerHTML = S.grid.map((v, i) => {
    const e = edges(i, S.mode), given = play && S.puzzle[i];
    const cls = ['mcell', v ? 'f' : '', given ? 'g' : '', !play && S.fresh.has(i) ? 'new' : '', bad.has(i) ? 'bad' : '', play && i === S.sel ? 'sel' : '',
      e.right ? 'er' : '', e.bottom ? 'eb' : '', flash.pop === i ? 'pop' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / n) + 1} column ${i % n + 1}${v ? ', ' + NAMES[v] : ', empty'}${given ? ', starting color' : ''}"${v ? ` style="--col:var(--c${v})"` : ''}>${v ? svg(v) : ''}</button>`;
  }).join('');
  const colors = Array.from({ length: n }, (_, k) => k + 1);
  $('#mpal').innerHTML = colors.map(v => `<button data-c="${v}" class="${!play && S.brush === v ? 'on' : ''}" style="--col:var(--c${v})" aria-label="${NAMES[v]}" title="${NAMES[v]} (${v})">${svg(v)}</button>`).join('')
    + `<button data-c="0" class="erase ${!play && S.brush === 0 ? 'on' : ''}" aria-label="Eraser" title="Eraser (0)">⌫</button>`;
  [...document.querySelectorAll('#stabs button')].forEach(b => b.classList.toggle('on', b.dataset.m === S.mode));
  $('#stabs').hidden = play; $('#build-row').hidden = play; $('#build-row2').hidden = play; $('#play-row').hidden = !play; $('#mhud').hidden = !play;
  if (play) $('#left').textContent = S.grid.filter(v => !v).length;
}

// Build-mode verdict under the board.
function check() {
  const a = analyze(S.grid, S.mode); S.info = a;
  const n = MODES[S.mode].size;
  if (a.status === 'clash') verdict(`⚠️ <b>Clash:</b> the pulsing tiles repeat a color in a row, column${MODES[S.mode].box ? ' or box' : ''}. Change one of them.`, 'bad');
  else if (a.status === 'none') verdict('🚫 <b>No solution:</b> these colors box each other in, so some tile can never be filled. Erase a color or two.', 'bad');
  else if (a.status === 'many') verdict(a.clues ? `🌈 <b>${a.clues} clue${a.clues === 1 ? '' : 's'}, many solutions.</b> Add colors, or tap ✨ Make it unique to pin just enough tiles.` : `Pick a color, then tap tiles to paint them. Or tap 🎲 Surprise me for a ${n}×${n} board to remix.`, 'warn');
  else verdict(`✅ <b>Exactly one solution</b> · ${a.clues} clues · ${a.rating === 'gentle' ? '🌱 Gentle: the two beginner moves solve it' : '🔥 Tricky: needs deeper logic'}. Ready to ▶ play or 🔗 share!`, 'good');
  $('#unique').disabled = a.status !== 'many'; $('#trim').disabled = a.status !== 'unique';
  $('#play').disabled = a.status !== 'unique'; $('#share').disabled = a.status !== 'unique';
  return a;
}

function setMode(mode) {
  if (!MODES[mode] || mode === S.mode) return;
  S.mode = mode; S.grid = blank(mode); S.fresh = new Set(); if (S.brush > MODES[mode].size) S.brush = 1;
  saveDraft(); render(); check();
}

function paint(i) {
  const v = S.grid[i] === S.brush ? 0 : S.brush;
  if (!v && !S.grid[i]) return;
  S.grid[i] = v; S.fresh.delete(i);
  tone(v ? 440 + 40 * v : 220, 0.05, 'triangle');
  saveDraft(); render({ pop: v ? i : -1 }); check();
}

function startPlay(puzzle, mode, push = true) {
  S.view = 'play'; S.mode = mode; S.puzzle = puzzle.slice(); S.grid = puzzle.slice(); S.sel = -1; S.done = false; S.t0 = Date.now();
  if (push) history.replaceState(null, '', `?p=${encodePuzzle(mode, puzzle)}&play=1`);
  const n = MODES[mode].size;
  $('#sub').textContent = `Someone made this ${n}×${n} puzzle in Prism Studio. Tap a tile, then a color. No color may repeat in a row, column${MODES[mode].box ? ' or bold box' : ''}.`;
  const a = analyze(puzzle, mode);
  if (a.status === 'unique') verdict('Tap an empty tile, then a color. Dotted tiles are the starting colors.');
  else if (a.status === 'many') verdict('Heads up: this board has more than one answer. Any correct fill counts.', 'warn');
  else verdict('😕 This board can\'t be finished: some tile has no color left. Tap ✏️ Remix to fix it.', 'bad');
  clearInterval(S.timer); S.timer = setInterval(tick, 500); tick();
  render();
}
function tick() { if (S.view === 'play' && !S.done) $('#time').textContent = clock(Date.now() - S.t0); }

function place(v) {
  if (S.view !== 'play' || S.done) return;
  if (S.sel < 0) { verdict('First tap an empty tile.'); return; }
  const i = S.sel;
  S.grid[i] = S.grid[i] === v ? 0 : v;
  tone(v ? 480 + 30 * v : 200, 0.05, 'triangle');
  if (isSolved(S.grid, S.puzzle, S.mode)) {
    S.done = true; S.doneMs = Date.now() - S.t0; S.sel = -1; clearInterval(S.timer); $('#time').textContent = clock(S.doneMs);
    verdict(`🎉 <b>Solved in ${clock(S.doneMs)}!</b> Tap 🔗 Share to dare a friend, or ✏️ Remix to make your own.`, 'good');
    render({ pop: i }); $('#mboard').classList.remove('clear'); void $('#mboard').offsetWidth; $('#mboard').classList.add('clear');
    [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => tone(f, 0.14, 'triangle'), k * 90));
    const solved = store.get('studio.solved', []); solved.unshift({ code: code(), ms: S.doneMs, at: Date.now() }); store.set('studio.solved', solved.slice(0, 50));
    return;
  }
  const bad = conflicts(S.grid, S.mode).has(i);
  verdict(bad ? `That ${NAMES[S.grid[i]]} clashes with a glowing tile.` : (S.grid.includes(0) ? 'Keep going!' : 'Board full, but something clashes. Find the pulsing tiles.'), bad ? 'bad' : '');
  render({ pop: i });
}

async function share(text, done) {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(text); verdict(done); } catch { verdict(text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))); }
}

$('#mboard').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const i = +b.dataset.i;
  if (S.view === 'build') { paint(i); return; }
  if (S.done) return;
  if (S.puzzle[i]) { verdict('That is a starting color. Pick an empty tile.'); return; }
  S.sel = i; render(); tone(700, 0.04);
});
$('#mpal').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  const v = +b.dataset.c;
  if (S.view === 'build') { S.brush = v; render(); } else place(v);
});
$('#stabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
$('#unique').addEventListener('click', () => {
  const r = makeUnique(S.grid, S.mode, (Math.random() * 2 ** 32) >>> 0); if (!r) return;
  S.grid = r.grid; r.added.forEach(i => S.fresh.add(i));
  tone(660, 0.12, 'triangle'); saveDraft(); render(); check();
  verdict(`✨ Pinned ${r.added.length} tile${r.added.length === 1 ? '' : 's'} (glowing yellow). ` + $('#verdict').innerHTML, 'good');
});
$('#trim').addEventListener('click', () => {
  const before = S.grid.filter(Boolean).length, r = trim(S.grid, S.mode, (Math.random() * 2 ** 32) >>> 0); if (!r) return;
  S.grid = r.grid; S.fresh = new Set([...S.fresh].filter(i => S.grid[i]));
  saveDraft(); render(); check();
  verdict(r.removed.length ? `✂️ Removed ${r.removed.length} of ${before} clues. Still exactly one answer. ` + $('#verdict').innerHTML : '✂️ Already minimal: every clue is needed. ' + $('#verdict').innerHTML, 'good');
});
$('#surprise').addEventListener('click', () => { S.grid = surprise(S.mode, (Math.random() * 2 ** 32) >>> 0); S.fresh = new Set(); saveDraft(); render(); check(); });
$('#clear').addEventListener('click', () => { S.grid = blank(S.mode); S.fresh = new Set(); saveDraft(); render(); check(); });
$('#play').addEventListener('click', () => { if (check().status === 'unique') startPlay(S.grid, S.mode); });
$('#share').addEventListener('click', () => {
  const a = check(); if (a.status !== 'unique') return;
  share(shareText({ mode: S.mode, code: code(), clues: a.clues, site: SITE }), '📋 Link copied! Send it to a friend and see if they can crack your puzzle.');
});
$('#pshare').addEventListener('click', () => {
  const clues = S.puzzle.filter(Boolean).length;
  share(shareText({ mode: S.mode, code: code(), clues, ms: S.done ? S.doneMs : null, site: SITE }), '📋 Link copied! Paste it anywhere.');
});
$('#restart').addEventListener('click', () => startPlay(S.puzzle, S.mode, false));
$('#remix').addEventListener('click', () => {
  clearInterval(S.timer);
  S.view = 'build'; S.grid = S.puzzle.slice(); S.fresh = new Set(); S.sel = -1;
  history.replaceState(null, '', location.pathname);
  $('#sub').textContent = 'Paint your own Rainbow Sudoku. We check live that it has exactly one answer, then you share it.';
  saveDraft(); render(); check();
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const n = MODES[S.mode].size;
  if (/^[0-9]$/.test(e.key) && +e.key <= n) {
    if (S.view === 'build') { S.brush = +e.key; render(); } else place(+e.key);
    e.preventDefault(); return;
  }
  if (S.view !== 'play' || S.done) return;
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
  if (d !== undefined) { const i = S.sel < 0 ? 0 : S.sel + d; if (i >= 0 && i < n * n) { S.sel = i; render(); e.preventDefault(); } }
  if (e.key === 'Backspace' || e.key === 'Delete') { if (S.sel >= 0 && !S.puzzle[S.sel] && S.grid[S.sel]) { place(S.grid[S.sel]); e.preventDefault(); } }
});

// Boot: ?p=<code> opens a shared puzzle (play mode with &play=1, else into the editor to remix).
const q = new URLSearchParams(location.search), shared = q.get('p') ? decodePuzzle(q.get('p')) : null;
if (q.get('p') && !shared) { render(); check(); verdict('😕 That puzzle link looks broken or incomplete. Here is the studio instead: make your own!', 'bad'); }
else if (shared && q.get('play') === '1') startPlay(shared.grid, shared.mode, false);
else { if (shared) { S.mode = shared.mode; S.grid = shared.grid; saveDraft(); } render(); check(); }
window.__studio = { S, check, startPlay, place, setMode, code };
