// Prism Academy page (/learn/): lessons + drills. Logic lives in ../learn.js (pure, unit-tested).
import { MODES, peers, regionOf } from '../puzzle.js';
import { nextStep, explain } from '../logic.js';
import { edges } from '../rush.js';
import { LESSONS, DRILL_MODES, lessonGrid, judge, say, drillBoard, record, blankProgress, shareText } from '../learn.js';

const $ = (s) => document.querySelector(s);
const ARCHIVE = /^\/v\/\d{4}-\d{2}-\d{2}\//.test(location.pathname);
const NS = ARCHIVE ? 'pka.' : 'pk.';
const store = {
  get(k, d = null, ns = NS) { try { const v = localStorage.getItem(ns + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v, ns = NS) { try { localStorage.setItem(ns + k, JSON.stringify(v)); } catch {} },
};
const NAMES = ['', 'Red', 'Blue', 'Yellow', 'Green', 'Cream', 'Orange', 'Purple', 'Pink', 'Teal'];
const SYM = ['',
  '<circle cx="12" cy="12" r="9"/>', '<rect x="4" y="4" width="16" height="16" rx="2"/>', '<path d="M12 3 22 20H2z"/>',
  '<path d="M12 2 22 12 12 22 2 12z"/>', '<path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>',
  '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'];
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

// S.tab: lesson index 0..3, or 'drill'. S.board: { mode, grid, givens:Set, solution|null }.
const S = { tab: 0, board: null, sel: -1, streak: 0, solved: false, drillMode: store.get('learn.mode', 'easy'), progress: { ...blankProgress(), ...store.get('learn', {}) } };
if (!DRILL_MODES.includes(S.drillMode)) S.drillMode = 'easy';
const tabArg = new URLSearchParams(location.search).get('l');
if (tabArg === 'drill') S.tab = 'drill';
else { const k = LESSONS.findIndex(l => l.id === tabArg); S.tab = k >= 0 ? k : (S.progress.done.length >= LESSONS.length ? 'drill' : Math.max(0, LESSONS.findIndex(l => !S.progress.done.includes(l.id)))); }

function save() { store.set('learn', S.progress); }
function coach(text, cls = '') { const c = $('#coach'); c.textContent = text; c.className = 'coach' + (cls ? ' ' + cls : ''); }

function renderTabs() {
  $('#ltabs').innerHTML = LESSONS.map((l, k) => `<button data-t="${k}" class="${S.tab === k ? 'on' : ''} ${S.progress.done.includes(l.id) ? 'done' : ''}">${k + 1}. ${l.title}</button>`).join('')
    + `<button data-t="drill" class="${S.tab === 'drill' ? 'on' : ''}">🔥 Drills</button>`;
}
function renderStats() {
  $('#streak').textContent = S.streak; $('#best').textContent = S.progress.best; $('#proofs').textContent = S.progress.proofs;
  $('#lessons').textContent = `${S.progress.done.length}/${LESSONS.length}`;
}
function lane(i, j, mode) {
  const n = MODES[mode].size;
  return Math.floor(i / n) === Math.floor(j / n) || i % n === j % n || (MODES[mode].box && regionOf(i, mode) === regionOf(j, mode));
}
function renderBoard(flash = {}) {
  const { mode, grid, givens } = S.board, n = MODES[mode].size, el = $('#lboard');
  // Equal rows as well as columns: auto rows sized to their content, so a row with no colored tile
  // squished flat next to rows holding colored tiles (ticket #14).
  el.style.gridTemplateColumns = el.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  el.innerHTML = grid.map((v, i) => {
    const e = edges(i, mode), cls = ['lcell', v ? 'f' : '', givens.has(i) ? 'g' : '', i === S.sel ? 'sel' : '', S.sel >= 0 && i !== S.sel && lane(i, S.sel, mode) ? 'lane' : '',
      e.right ? 'er' : '', e.bottom ? 'eb' : '', flash.wit?.includes(i) ? 'wit' : '', flash.pop === i ? 'pop' : '', flash.miss === i ? 'miss' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / n) + 1} column ${i % n + 1}${v ? ', ' + NAMES[v] : ', empty'}"${v ? ` style="--col:var(--c${v})"` : ''}>${v ? svg(v) : ''}</button>`;
  }).join('');
  $('#lpal').innerHTML = Array.from({ length: n }, (_, k) => k + 1).map(v => `<button data-c="${v}" style="--col:var(--c${v})" aria-label="${NAMES[v]}" title="${NAMES[v]} (${v})">${svg(v)}</button>`).join('');
}

function load() {
  S.sel = -1; S.solved = false;
  const drill = S.tab === 'drill';
  $('#dtabs').hidden = !drill; $('#newb').hidden = !drill; $('#next').hidden = true;
  if (drill) {
    const b = drillBoard(S.drillMode, (Math.random() * 2 ** 32) >>> 0);
    S.board = { mode: b.mode, grid: b.grid, givens: new Set(b.puzzle.flatMap((v, i) => v ? [i] : [])), solution: b.solution, seed: b.seed };
    $('#l-title').textContent = `🔥 Drill: ${MODES[b.mode].label} ${MODES[b.mode].size}×${MODES[b.mode].size}`;
    $('#l-intro').textContent = 'Fill the board one proven tile at a time. Only proven colors land. Every proof grows your streak; a miss or a hint resets it.';
    [...document.querySelectorAll('#dtabs button')].forEach(x => x.classList.toggle('on', x.dataset.m === S.drillMode));
    coach('Find a tile you can prove, then tap it and its color.');
  } else {
    const l = LESSONS[S.tab], g = lessonGrid(l);
    S.board = { mode: l.mode, grid: g, givens: new Set(g.flatMap((v, i) => v ? [i] : [])), solution: null };
    $('#l-title').textContent = `Lesson ${S.tab + 1} of ${LESSONS.length}: ${l.title}`;
    $('#l-intro').textContent = l.intro;
    coach('Tap the tile you can prove, then its color.');
  }
  renderTabs(); renderBoard(); renderStats();
}

function witnesses(i, v, res) {
  const { mode, grid } = S.board, P = peers(mode);
  if (res.kind === 'only-color') { const out = []; for (let u = 1; u <= MODES[mode].size; u++) if (u !== v) { const w = P[i].find(p => grid[p] === u); if (w !== undefined) out.push(w); } return out; }
  return res.unit ? res.unit.cells.filter(c => c !== i) : [];
}

function play(v) {
  if (S.solved || S.sel < 0) { if (S.sel < 0) coach('First tap an empty tile.'); return; }
  const i = S.sel, { mode, grid } = S.board, res = judge(grid, mode, i, v, S.board.solution);
  if (res.ok) {
    const wit = witnesses(i, v, res);
    grid[i] = v; S.streak++;
    S.progress = record(S.progress, { proof: true, streak: S.streak }); 
    tone(520 + 40 * Math.min(S.streak, 12), 0.1, 'triangle');
    let msg = say(res, v, NAMES, mode);
    if (S.tab !== 'drill') {
      const l = LESSONS[S.tab];
      S.progress = record(S.progress, { lesson: l.id }); S.solved = true; S.sel = -1;
      msg += ` 💡 ${l.tip}`;
      $('#next').hidden = false; $('#next').textContent = S.tab < LESSONS.length - 1 ? 'Next lesson →' : 'Start the drills →';
      $('#lboard').classList.remove('clear'); void $('#lboard').offsetWidth; $('#lboard').classList.add('clear');
    } else if (!grid.includes(0)) {
      S.solved = true; S.sel = -1; S.progress = record(S.progress, { board: true });
      msg = `🎉 Board cleared, every tile proven! Streak ${S.streak}. Tap 🔀 New board for another.`;
      $('#lboard').classList.remove('clear'); void $('#lboard').offsetWidth; $('#lboard').classList.add('clear');
      [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => tone(f, 0.14, 'triangle'), k * 90));
    } else {
      S.sel = -1;
    }
    save(); coach(msg, 'good'); renderTabs(); renderBoard({ pop: i, wit }); renderStats();
    return;
  }
  if (res.reason === 'filled') { coach(say(res, v, NAMES, mode)); return; }
  S.streak = 0; tone(160, 0.15, 'sawtooth', 0.06);
  coach(say(res, v, NAMES, mode), res.right ? '' : 'bad');
  renderBoard({ miss: i, wit: res.reason === 'clash' ? [res.peer] : [] }); renderStats();
  const btn = document.querySelector(`#lpal [data-c="${v}"]`); if (btn) { btn.classList.remove('miss'); void btn.offsetWidth; btn.classList.add('miss'); }
}

function showMe() {
  if (S.solved) return;
  const { mode, grid } = S.board;
  let i, v, why;
  if (S.tab !== 'drill') { const l = LESSONS[S.tab]; i = l.target; v = l.v; }
  else { const st = nextStep(grid, mode); if (!st) return; i = st.i; v = st.v; why = st; S.streak = 0; }
  S.sel = i;
  const res = judge(grid, mode, i, v, S.board.solution);
  const text = why ? explain(why, NAMES, !!MODES[mode].box) : say(res, v, NAMES, mode).replace('✅ Proven! ', '');
  coach(`💡 This tile: ${text} Now tap ${NAMES[v]}.`);
  renderBoard({ wit: witnesses(i, v, res) }); renderStats();
}

async function share() {
  const text = shareText(S.progress);
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(text); coach('📋 Copied your Prism Academy progress. Paste it anywhere!'); } catch { coach(text); }
}

$('#lboard').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]'); if (!b || S.solved) return;
  const i = +b.dataset.i;
  if (S.board.grid[i]) { coach(S.board.givens.has(i) ? 'That tile is a starting color. Pick an empty tile.' : 'That tile is already proven. Pick an empty one.'); return; }
  S.sel = i; renderBoard(); tone(700, 0.04);
});
$('#lpal').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) play(+b.dataset.c); });
$('#ltabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  S.tab = b.dataset.t === 'drill' ? 'drill' : +b.dataset.t;
  history.replaceState(null, '', `?l=${S.tab === 'drill' ? 'drill' : LESSONS[S.tab].id}`); load();
});
$('#dtabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; S.drillMode = b.dataset.m; store.set('learn.mode', S.drillMode); load(); });
$('#next').addEventListener('click', () => { S.tab = S.tab < LESSONS.length - 1 ? S.tab + 1 : 'drill'; history.replaceState(null, '', `?l=${S.tab === 'drill' ? 'drill' : LESSONS[S.tab].id}`); load(); });
$('#newb').addEventListener('click', load);
$('#show').addEventListener('click', showMe);
$('#share').addEventListener('click', share);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !S.board) return;
  const n = MODES[S.board.mode].size;
  if (/^[1-9]$/.test(e.key) && +e.key <= n) { play(+e.key); e.preventDefault(); return; }
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
  if (d !== undefined && !S.solved) {
    let i = S.sel < 0 ? 0 : S.sel + d; if (i < 0 || i >= n * n) return;
    S.sel = i; renderBoard(); e.preventDefault();
  }
});

load();
window.__learn = { S, load, play, showMe };
