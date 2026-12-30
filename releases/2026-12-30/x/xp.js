// Prism X page (/x/): four daily diagonal boards + practice. Logic in ../xmode.js (pure, unit-tested).
// Progress lives in localStorage only: nothing is uploaded.
import { XMODES, regionOf } from '../puzzle.js';
import { X_KEYS, xDaily, xBoard, xNumber, utcDay, diagOf, finishedDiagonals, diagonalClash, conflicts, isSolved, shareText, fmt } from '../xmode.js';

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
function edges(i, key) {
  const m = XMODES[key], n = m.size, r = Math.floor(i / n), c = i % n;
  if (!m.box) return { right: false, bottom: false };
  return { right: c < n - 1 && regionOf(i, m) !== regionOf(i + 1, m), bottom: r < n - 1 && regionOf(i, m) !== regionOf(i + n, m) };
}

// Saved state: pk.x = { day, boards: { key: { grid, ms, done, hints } } } for today; pk.x.best = { key: ms } for practice.
const DAY = utcDay();
let saved = store.get('x', null);
if (!saved || saved.day !== DAY) saved = { day: DAY, boards: {} };
const S = { set: 'daily', key: 'x-easy', board: null, grid: [], sel: -1, t0: 0, elapsed: 0, done: false, hints: 0, timer: 0, glow: [] };

function verdict(html, cls = '') { const v = $('#verdict'); v.innerHTML = html; v.className = 'verdict' + (cls ? ' ' + cls : ''); }
const now = () => S.done ? S.elapsed : S.elapsed + (S.t0 ? Date.now() - S.t0 : 0);
const times = () => Object.fromEntries(X_KEYS.filter(k => saved.boards[k]?.done).map(k => [k, saved.boards[k].ms]));

function persist() {
  if (S.set !== 'daily' || !S.board) return;
  saved.boards[S.key] = { grid: S.grid, ms: now(), done: S.done, hints: S.hints };
  store.set('x', saved);
}

function load(set, key, fresh = false) {
  persist();
  S.set = set; S.key = key; S.sel = -1; S.glow = [];
  S.board = set === 'daily' ? xDaily(DAY, key) : xBoard(key, (Math.random() * 2 ** 32) >>> 0);
  const prev = set === 'daily' && !fresh ? saved.boards[key] : null;
  const okPrev = prev && Array.isArray(prev.grid) && prev.grid.length === S.board.puzzle.length && prev.grid.every((v, i) => !S.board.puzzle[i] || v === S.board.puzzle[i]);
  S.grid = okPrev ? prev.grid.map(v => v | 0) : S.board.puzzle.slice();
  S.elapsed = okPrev ? prev.ms | 0 : 0; S.done = okPrev ? !!prev.done : false; S.hints = okPrev ? prev.hints | 0 : 0;
  S.t0 = S.done ? 0 : Date.now();
  clearInterval(S.timer); S.timer = setInterval(tick, 500); tick();
  const m = XMODES[key];
  $('#sub').textContent = `${set === 'daily' ? `Prism X #${xNumber(DAY)}` : 'Practice'} · ${m.label} ${m.size}×${m.size}${m.box ? '' : ' (no boxes)'}: no color may repeat in a row, column${m.box ? ', bold box' : ''} or either dashed diagonal.`;
  if (S.done) verdict(`✅ Solved in <b>${fmt(S.elapsed)}</b>.${set === 'daily' ? ' ' + nextLine() : ''}`, 'good');
  else verdict('Tap an empty tile, then a color. Dashed gold tiles are on a diagonal.');
  persist(); render();
}
function tick() { $('#time').textContent = fmt(now()); }

function render(flash = {}) {
  const n = S.board.size, el = $('#mboard'), bad = conflicts(S.grid, S.key);
  const lit = new Set(); finishedDiagonals(S.grid, n).forEach(k => { for (let r = 0; r < n; r++) lit.add(k === 0 ? r * n + r : r * n + n - 1 - r); });
  el.classList.toggle('x', n === 9);
  // Equal rows as well as columns: auto rows sized to their content, so a row with no colored tile
  // squished flat next to rows holding colored tiles (ticket #14).
  el.style.gridTemplateColumns = el.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  el.innerHTML = S.grid.map((v, i) => {
    const e = edges(i, S.key), given = S.board.puzzle[i], d = diagOf(i, n);
    const cls = ['mcell', v ? 'f' : '', given ? 'g' : '', d ? 'd' : '', bad.has(i) ? 'bad' : '', i === S.sel ? 'sel' : '', lit.has(i) && S.glow.includes(i) ? 'dg' : '',
      flash.hint === i ? 'hint' : '', e.right ? 'er' : '', e.bottom ? 'eb' : '', flash.pop === i ? 'pop' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / n) + 1} column ${i % n + 1}${d ? ', diagonal' : ''}${v ? ', ' + NAMES[v] : ', empty'}${given ? ', starting color' : ''}"${v ? ` style="--col:var(--c${v})"` : ''}>${v ? svg(v) : ''}</button>`;
  }).join('');
  $('#mpal').innerHTML = Array.from({ length: n }, (_, k) => k + 1).map(v => `<button data-c="${v}" style="--col:var(--c${v})" aria-label="${NAMES[v]}" title="${NAMES[v]} (${v})">${svg(v)}</button>`).join('')
    + '<button data-c="0" class="erase" aria-label="Erase" title="Erase (0)">⌫</button>';
  [...document.querySelectorAll('#stabs button')].forEach(b => {
    b.classList.toggle('on', b.dataset.m === S.key);
    const m = XMODES[b.dataset.m]; b.innerHTML = `${m.size}×${m.size}${S.set === 'daily' && saved.boards[b.dataset.m]?.done ? '<span class="ok">✓</span>' : ''}`;
  });
  [...document.querySelectorAll('#ptabs button')].forEach(b => b.classList.toggle('on', b.dataset.p === S.set));
  $('#daily-tab').textContent = `Today's X #${xNumber(DAY)} · ${Object.keys(times()).length}/4`;
  $('#left').textContent = S.grid.filter(v => !v).length;
  $('#next').hidden = S.set !== 'practice'; $('#hint').disabled = S.done;
  S.glow = [];
}

function nextLine() {
  const left = X_KEYS.filter(k => !saved.boards[k]?.done);
  if (!left.length) return '🌈 <b>Full X!</b> All four of today\'s boards done. Tap 🔗 Share to show off.';
  const m = XMODES[left[0]];
  return `Next up: the ${m.size}×${m.size}. Tap 🔗 Share any time.`;
}

function win(i) {
  S.elapsed = now(); S.done = true; S.t0 = 0; S.sel = -1; tick();
  if (S.set === 'practice') { const best = store.get('x.best', {}); const first = best[S.key] == null || S.elapsed < best[S.key]; if (first) { best[S.key] = S.elapsed; store.set('x.best', best); }
    verdict(`🎉 <b>Solved in ${fmt(S.elapsed)}!</b>${first ? ' New practice best.' : ` Best: ${fmt(best[S.key])}.`} Tap 🎲 New board for another.`, 'good'); }
  persist();
  if (S.set === 'daily') verdict(`🎉 <b>Solved in ${fmt(S.elapsed)}!</b> ${nextLine()}`, 'good');
  render({ pop: i }); $('#mboard').classList.remove('clear'); void $('#mboard').offsetWidth; $('#mboard').classList.add('clear');
  [523, 659, 784, 1047, 1319].forEach((f, k) => setTimeout(() => tone(f, 0.14, 'triangle'), k * 90));
}

function place(v) {
  if (S.done) return;
  if (S.sel < 0) { verdict('First tap an empty tile.'); return; }
  const i = S.sel, n = S.board.size, before = finishedDiagonals(S.grid, n);
  S.grid[i] = v && S.grid[i] !== v ? v : 0;
  tone(S.grid[i] ? 480 + 30 * v : 200, 0.05, 'triangle');
  if (isSolved(S.grid, S.board.puzzle, S.key)) return win(i);
  const after = finishedDiagonals(S.grid, n).filter(k => !before.includes(k));
  if (after.length) { for (let r = 0; r < n; r++) after.forEach(k => S.glow.push(k === 0 ? r * n + r : r * n + n - 1 - r)); [784, 988].forEach((f, k) => setTimeout(() => tone(f, 0.1, 'triangle'), k * 70)); }
  const bad = S.grid[i] && conflicts(S.grid, S.key).has(i);
  verdict(bad ? (diagonalClash(S.grid, n, i) ? `That ${NAMES[S.grid[i]]} repeats on a <b>diagonal</b>. The X counts too!` : `That ${NAMES[S.grid[i]]} clashes with a glowing tile.`)
    : after.length ? '✨ Diagonal complete: every color once!' : (S.grid.includes(0) ? 'Keep going!' : 'Board full, but something clashes. Find the pulsing tiles.'), bad ? 'bad' : after.length ? 'good' : '');
  persist(); render({ pop: i });
}

function hint() {
  if (S.done) return;
  let i = S.sel >= 0 && !S.board.puzzle[S.sel] && S.grid[S.sel] !== S.board.solution[S.sel] ? S.sel : -1;
  if (i < 0) i = S.grid.findIndex((v, k) => v !== S.board.solution[k]);
  if (i < 0) return;
  S.grid[i] = S.board.solution[i]; S.hints++; S.elapsed += 15000; S.sel = -1; tone(660, 0.12, 'triangle');
  if (isSolved(S.grid, S.board.puzzle, S.key)) return win(i);
  verdict(`💡 That tile is ${NAMES[S.grid[i]]} (+15s).`); persist(); render({ hint: i });
}

async function share() {
  const text = S.set === 'practice' ? (S.done ? shareText({ day: DAY, practice: { key: S.key, ms: S.elapsed }, site: SITE }) : `Prism X ✖️ Rainbow Sudoku where the diagonals count too.\n${SITE}/x/`) : shareText({ day: DAY, times: times(), site: SITE });
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(text); verdict('📋 Copied! Paste it anywhere.', 'good'); } catch { verdict(text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n/g, '<br>')); }
}

$('#mboard').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]'); if (!b || S.done) return;
  const i = +b.dataset.i;
  if (S.board.puzzle[i]) { verdict('That is a starting color. Pick an empty tile.'); return; }
  S.sel = i; render(); tone(700, 0.04);
});
$('#mpal').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) place(+b.dataset.c); });
$('#stabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b && XMODES[b.dataset.m]) { load(S.set, b.dataset.m); history.replaceState(null, '', `?${S.set === 'practice' ? 'practice=1&' : ''}size=${XMODES[S.key].size}`); } });
$('#ptabs').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b && b.dataset.p !== S.set) load(b.dataset.p, S.key); });
$('#hint').addEventListener('click', hint);
$('#restart').addEventListener('click', () => { if (S.set === 'daily' && S.done) { verdict('Already solved today. Try 🎲 Practice for a fresh board.', 'good'); return; } if (S.set === 'daily') { S.grid = S.board.puzzle.slice(); S.done = false; S.sel = -1; S.t0 = Date.now(); persist(); render(); verdict('Board cleared. The clock keeps running.'); } else { S.grid = S.board.puzzle.slice(); S.done = false; S.elapsed = 0; S.hints = 0; S.t0 = Date.now(); render(); verdict('Fresh start.'); } });
$('#next').addEventListener('click', () => load('practice', S.key));
$('#share').addEventListener('click', share);
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const n = S.board.size;
  if (/^[0-9]$/.test(e.key) && +e.key <= n) { place(+e.key); e.preventDefault(); return; }
  if (S.done) return;
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
  if (d !== undefined) { const i = S.sel < 0 ? 0 : S.sel + d; if (i >= 0 && i < n * n) { S.sel = i; render(); e.preventDefault(); } }
  if ((e.key === 'Backspace' || e.key === 'Delete') && S.sel >= 0 && !S.board.puzzle[S.sel]) { place(0); e.preventDefault(); }
});

// Boot: ?size=4|5|6|9 picks a board, &practice=1 opens practice. Default: the first unsolved daily board.
const q = new URLSearchParams(location.search);
const bySize = X_KEYS.find(k => String(XMODES[k].size) === q.get('size'));
load(q.get('practice') === '1' ? 'practice' : 'daily', bySize || X_KEYS.find(k => !saved.boards[k]?.done) || 'x-easy');
window.__x = { S, load, place, hint, saved: () => saved, day: DAY };
