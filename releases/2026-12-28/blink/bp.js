// Prism Blink page (/blink/): four daily memory boards + practice. Logic in ../blink.js (pure, unit-tested).
// Progress lives in localStorage only: nothing is uploaded.
import { MODES, regionOf } from '../puzzle.js';
import { BLINK_KEYS, LOOK_MS, PEEK_MS, PEEK_PENALTY, HINT_PENALTY, blinkDaily, blinkBoard, blinkNumber, utcDay, visibleConflicts, hiddenClashes, boardStatus, rating, clean, shareText, fmt } from '../blink.js';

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
  const m = MODES[key], n = m.size, r = Math.floor(i / n), c = i % n;
  if (!m.box) return { right: false, bottom: false };
  return { right: c < n - 1 && regionOf(i, m) !== regionOf(i + 1, m), bottom: r < n - 1 && regionOf(i, m) !== regionOf(i + n, m) };
}

// Saved state: pk.blink = { day, boards: { key: { grid, ms, done, hints, peeks, seen } } } for today;
// pk.blink.best = { key: { ms, clean } } for practice. `seen` = the starting colors already blinked out (no second look).
const DAY = utcDay();
let saved = store.get('blink', null);
if (!saved || saved.day !== DAY) saved = { day: DAY, boards: {} };
// phase: 'look' (colors visible, countdown) → 'play' (colors hidden) → 'done'.
const S = { set: 'daily', key: 'easy', board: null, grid: [], sel: -1, t0: 0, elapsed: 0, done: false, hints: 0, peeks: 0, phase: 'look', lookEnd: 0, peekUntil: 0, timer: 0, peekTimer: 0 };

function verdict(html, cls = '') { const v = $('#verdict'); v.innerHTML = html; v.className = 'verdict' + (cls ? ' ' + cls : ''); }
const now = () => S.done ? S.elapsed : S.elapsed + (S.t0 ? Date.now() - S.t0 : 0);
const boards = () => Object.fromEntries(BLINK_KEYS.filter(k => saved.boards[k]?.done).map(k => [k, saved.boards[k]]));
const peeking = () => S.peekUntil > Date.now();
const showGivens = () => S.phase !== 'play' || peeking();

function persist() {
  if (S.set !== 'daily' || !S.board) return;
  saved.boards[S.key] = { grid: S.grid, ms: S.phase === 'look' ? 0 : now(), done: S.done, hints: S.hints, peeks: S.peeks, seen: S.phase !== 'look' };
  store.set('blink', saved);
}

function load(set, key, fresh = false) {
  persist();
  clearTimeout(S.peekTimer);
  S.set = set; S.key = key; S.sel = -1; S.peekUntil = 0;
  S.board = set === 'daily' ? blinkDaily(DAY, key) : blinkBoard(key, (Math.random() * 2 ** 32) >>> 0);
  const prev = set === 'daily' && !fresh ? saved.boards[key] : null;
  const okPrev = prev && Array.isArray(prev.grid) && prev.grid.length === S.board.puzzle.length && prev.grid.every((v, i) => !S.board.puzzle[i] || v === S.board.puzzle[i]);
  S.grid = okPrev ? prev.grid.map(v => v | 0) : S.board.puzzle.slice();
  S.elapsed = okPrev ? prev.ms | 0 : 0; S.done = okPrev ? !!prev.done : false; S.hints = okPrev ? prev.hints | 0 : 0; S.peeks = okPrev ? prev.peeks | 0 : 0;
  S.phase = S.done ? 'done' : okPrev && prev.seen ? 'play' : 'look';
  S.t0 = S.phase === 'play' ? Date.now() : 0;
  S.lookEnd = S.phase === 'look' ? Date.now() + LOOK_MS[key] : 0;
  if (S.phase === 'look') { S.grid = S.board.puzzle.slice(); S.elapsed = 0; }
  clearInterval(S.timer); S.timer = setInterval(tick, 200);
  const m = MODES[key];
  $('#sub').textContent = `${set === 'daily' ? `Prism Blink #${blinkNumber(DAY)}` : 'Practice'} · ${m.label} ${m.size}×${m.size}: memorize the starting colors, then solve with them hidden.`;
  if (S.done) verdict(`✅ Solved in <b>${fmt(S.elapsed)}</b> ${rating(S)}.${set === 'daily' ? ' ' + nextLine() : ''}`, 'good');
  else if (S.phase === 'look') verdict(`👀 <b>Memorize!</b> These ${S.board.puzzle.filter(Boolean).length} colors blink out in ${Math.round(LOOK_MS[key] / 1000)} seconds. Tap ▶ Ready when you have them.`, 'warn');
  else verdict('The starting colors are hidden (?). Fill the rest from memory. 👁 Peek costs +10s.');
  tick(); persist(); render();
}

function tick() {
  if (S.phase === 'look') {
    const left = Math.max(0, S.lookEnd - Date.now());
    $('#tlabel').textContent = 'Memorize'; $('#time').textContent = `0:${String(Math.ceil(left / 1000)).padStart(2, '0')}`;
    $('#lookfill').style.width = `${(100 * left) / LOOK_MS[S.key]}%`;
    if (!left) ready();
    return;
  }
  $('#tlabel').textContent = 'Time'; $('#time').textContent = fmt(now());
}

// Look phase over: the starting colors blink out and the clock starts.
function ready() {
  if (S.phase !== 'look') return;
  S.phase = 'play'; S.t0 = Date.now(); S.elapsed = 0; S.lookEnd = 0;
  verdict('✨ <b>Blink!</b> The starting colors are hidden. Fill every other tile from memory and logic.');
  [880, 660, 440].forEach((f, k) => setTimeout(() => tone(f, 0.08, 'sine'), k * 70));
  persist(); render({ blink: true }); tick();
}

function render(flash = {}) {
  const n = S.board.size, el = $('#mboard'), show = showGivens();
  const bad = visibleConflicts(S.grid, S.board.puzzle, S.key);
  const hbad = peeking() || S.done ? hiddenClashes(S.grid, S.board.puzzle, S.key) : new Set();
  el.classList.toggle('x', n === 9); el.classList.toggle('look', S.phase === 'look'); el.classList.toggle('peek', S.phase === 'play' && peeking());
  // Equal rows as well as columns: auto rows sized to their content, so a row with no colored tile
  // squished flat next to rows holding colored tiles (ticket #14).
  el.style.gridTemplateColumns = el.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  el.innerHTML = S.grid.map((v, i) => {
    const e = edges(i, S.key), given = S.board.puzzle[i], hidden = given && !show, vis = hidden ? 0 : v;
    const cls = ['mcell', vis ? 'f' : '', given ? 'g' : '', hidden ? 'h' : '', hidden && flash.blink ? 'bo' : '', bad.has(i) || hbad.has(i) ? 'bad' : '', i === S.sel ? 'sel' : '',
      flash.hint === i ? 'hint' : '', e.right ? 'er' : '', e.bottom ? 'eb' : '', flash.pop === i ? 'pop' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / n) + 1} column ${i % n + 1}${hidden ? ', hidden starting color' : vis ? ', ' + NAMES[vis] + (given ? ', starting color' : '') : ', empty'}"${vis ? ` style="--col:var(--c${vis})"` : ''}>${vis ? svg(vis) : ''}</button>`;
  }).join('');
  $('#mpal').innerHTML = Array.from({ length: n }, (_, k) => k + 1).map(v => `<button data-c="${v}" style="--col:var(--c${v})" aria-label="${NAMES[v]}" title="${NAMES[v]} (${v})">${svg(v)}</button>`).join('')
    + '<button data-c="0" class="erase" aria-label="Erase" title="Erase (0)">⌫</button>';
  [...document.querySelectorAll('#stabs button')].forEach(b => {
    b.classList.toggle('on', b.dataset.m === S.key);
    const m = MODES[b.dataset.m], sb = saved.boards[b.dataset.m];
    b.innerHTML = `${m.size}×${m.size}${S.set === 'daily' && sb?.done ? `<span class="ok">${clean(sb) ? '✨' : '✓'}</span>` : ''}`;
  });
  [...document.querySelectorAll('#ptabs button')].forEach(b => b.classList.toggle('on', b.dataset.p === S.set));
  $('#daily-tab').textContent = `Today's Blink #${blinkNumber(DAY)} · ${Object.keys(boards()).length}/4`;
  $('#left').textContent = S.grid.filter(v => !v).length;
  $('#peeks').textContent = S.peeks;
  $('#lookbar').hidden = S.phase !== 'look'; $('#ready').hidden = S.phase !== 'look';
  $('#peek').hidden = S.phase === 'look'; $('#peek').disabled = S.done || peeking();
  $('#next').hidden = S.set !== 'practice'; $('#hint').disabled = S.done || S.phase === 'look';
}

function nextLine() {
  const left = BLINK_KEYS.filter(k => !saved.boards[k]?.done);
  if (!left.length) return BLINK_KEYS.every(k => clean(saved.boards[k])) ? '🌈 <b>Total Recall!</b> All four boards with no peeks or hints. Tap 🔗 Share to show off.' : '🌈 <b>Full Blink!</b> All four of today\'s boards done. Tap 🔗 Share to show off.';
  const m = MODES[left[0]];
  return `Next up: the ${m.size}×${m.size}. Tap 🔗 Share any time.`;
}

function win(i) {
  S.elapsed = now(); S.done = true; S.t0 = 0; S.sel = -1; S.phase = 'done'; S.peekUntil = 0; tick();
  const perfect = !S.peeks && !S.hints;
  if (S.set === 'practice') {
    const best = store.get('blink.best', {}); const first = best[S.key] == null || S.elapsed < best[S.key].ms;
    if (first) { best[S.key] = { ms: S.elapsed, clean: perfect }; store.set('blink.best', best); }
    verdict(`🎉 <b>Solved in ${fmt(S.elapsed)}</b> ${rating(S)}!${perfect ? ' Perfect recall.' : ''}${first ? ' New practice best.' : ` Best: ${fmt(best[S.key].ms)}.`} Tap 🎲 New board for another.`, 'good');
  }
  persist();
  if (S.set === 'daily') verdict(`🎉 <b>Solved in ${fmt(S.elapsed)}</b> ${rating(S)}!${perfect ? ' Perfect recall, no peeks.' : ''} ${nextLine()}`, 'good');
  render({ pop: i }); $('#mboard').classList.remove('clear'); void $('#mboard').offsetWidth; $('#mboard').classList.add('clear');
  [523, 659, 784, 1047, 1319].forEach((f, k) => setTimeout(() => tone(f, 0.14, 'triangle'), k * 90));
}

function place(v) {
  if (S.done) return;
  if (S.phase === 'look') { verdict('Memorize first, or tap ▶ Ready to start.', 'warn'); return; }
  if (S.sel < 0) { verdict('First tap an empty tile.'); return; }
  const i = S.sel;
  S.grid[i] = v && S.grid[i] !== v ? v : 0;
  tone(S.grid[i] ? 480 + 30 * v : 200, 0.05, 'triangle');
  const st = boardStatus(S.grid, S.board.puzzle, S.key);
  if (st === 'solved') return win(i);
  const bad = S.grid[i] && visibleConflicts(S.grid, S.board.puzzle, S.key).has(i);
  verdict(bad ? `That ${NAMES[S.grid[i]]} clashes with one of your tiles.`
    : st === 'full' ? 'Board full, but something is off. Maybe a clash with a <b>hidden</b> color? 👁 Peek to check (+10s).' : 'Keep going!', bad ? 'bad' : st === 'full' ? 'warn' : '');
  persist(); render({ pop: i });
}

// Flash the hidden starting colors back for PEEK_MS (+10s). Clashes with them pulse while they show.
function peek() {
  if (S.done || S.phase !== 'play' || peeking()) return;
  S.peeks++; S.elapsed += PEEK_PENALTY; S.peekUntil = Date.now() + PEEK_MS; tone(520, 0.1, 'sine');
  const hb = hiddenClashes(S.grid, S.board.puzzle, S.key).size;
  verdict(`👁 Peek (+10s)${hb ? ` · ${hb} of your tile${hb > 1 ? 's' : ''} clash${hb > 1 ? '' : 'es'} with a hidden color` : ''}.`, hb ? 'bad' : '');
  persist(); render(); tick();
  clearTimeout(S.peekTimer); S.peekTimer = setTimeout(() => { S.peekUntil = 0; if (S.phase === 'play') render(); }, PEEK_MS);
}

function hint() {
  if (S.done || S.phase !== 'play') return;
  let i = S.sel >= 0 && !S.board.puzzle[S.sel] && S.grid[S.sel] !== S.board.solution[S.sel] ? S.sel : -1;
  if (i < 0) i = S.grid.findIndex((v, k) => v !== S.board.solution[k]);
  if (i < 0) return;
  S.grid[i] = S.board.solution[i]; S.hints++; S.elapsed += HINT_PENALTY; S.sel = -1; tone(660, 0.12, 'triangle');
  if (boardStatus(S.grid, S.board.puzzle, S.key) === 'solved') return win(i);
  verdict(`💡 That tile is ${NAMES[S.grid[i]]} (+15s).`); persist(); render({ hint: i });
}

async function share() {
  const text = S.set === 'practice' ? (S.done ? shareText({ day: DAY, practice: { key: S.key, ms: S.elapsed, peeks: S.peeks, hints: S.hints }, site: SITE }) : `Prism Blink 👁️ Rainbow Sudoku from memory. Can you solve it without peeking?\n${SITE}/blink/`) : shareText({ day: DAY, boards: boards(), site: SITE });
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(text); verdict('📋 Copied! Paste it anywhere.', 'good'); } catch { verdict(text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n/g, '<br>')); }
}

$('#mboard').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]'); if (!b || S.done) return;
  if (S.phase === 'look') { verdict('Memorize first, or tap ▶ Ready to start.', 'warn'); return; }
  const i = +b.dataset.i;
  if (S.board.puzzle[i]) { verdict(peeking() ? 'That is a starting color.' : 'That is a hidden starting color. Remember it? 👁 Peek shows it again (+10s).'); return; }
  S.sel = i; render(); tone(700, 0.04);
});
$('#mpal').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) place(+b.dataset.c); });
$('#stabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b && MODES[b.dataset.m]) { load(S.set, b.dataset.m); history.replaceState(null, '', `?${S.set === 'practice' ? 'practice=1&' : ''}size=${MODES[S.key].size}`); } });
$('#ptabs').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b && b.dataset.p !== S.set) load(b.dataset.p, S.key); });
$('#hint').addEventListener('click', hint);
$('#peek').addEventListener('click', peek);
$('#ready').addEventListener('click', ready);
$('#restart').addEventListener('click', () => {
  if (S.set === 'daily' && S.done) { verdict('Already solved today. Try 🎲 Practice for a fresh board.', 'good'); return; }
  if (S.phase === 'look') return;
  if (S.set === 'daily') { S.grid = S.board.puzzle.slice(); S.sel = -1; persist(); render(); verdict('Your tiles are cleared. The colors stay hidden and the clock keeps running.'); }
  else load('practice', S.key);
});
$('#next').addEventListener('click', () => load('practice', S.key));
$('#share').addEventListener('click', share);
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (S.phase === 'look' && (e.key === 'Enter' || e.key === ' ')) { ready(); e.preventDefault(); return; }
  const n = S.board.size;
  if (/^[0-9]$/.test(e.key) && +e.key <= n) { place(+e.key); e.preventDefault(); return; }
  if (S.done || S.phase !== 'play') return;
  if (e.key === 'p' || e.key === 'P') { peek(); e.preventDefault(); return; }
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
  if (d !== undefined) { const i = S.sel < 0 ? 0 : S.sel + d; if (i >= 0 && i < n * n) { S.sel = i; render(); e.preventDefault(); } }
  if ((e.key === 'Backspace' || e.key === 'Delete') && S.sel >= 0 && !S.board.puzzle[S.sel]) { place(0); e.preventDefault(); }
});

// Boot: ?size=4|5|6|9 picks a board, &practice=1 opens practice. Default: the first unsolved daily board.
const q = new URLSearchParams(location.search);
const bySize = BLINK_KEYS.find(k => String(MODES[k].size) === q.get('size'));
load(q.get('practice') === '1' ? 'practice' : 'daily', bySize || BLINK_KEYS.find(k => !saved.boards[k]?.done) || 'easy');
window.__blink = { S, load, place, hint, peek, ready, saved: () => saved, day: DAY };
