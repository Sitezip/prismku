import { RUSH, rushSeed, newRun, place, remainingMs, nextEmpty, edges, better, summary, shareText, fmtClock, rankLine } from '../rush.js';

const $ = (s) => document.querySelector(s);
const ARCHIVE = /^\/v\/\d{4}-\d{2}-\d{2}\//.test(location.pathname);
const NS = ARCHIVE ? 'pka.' : 'pk.';
const store = {
  get(k, d = null, ns = NS) { try { const v = localStorage.getItem(ns + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v, ns = NS) { try { localStorage.setItem(ns + k, JSON.stringify(v)); } catch {} },
};
const NAMES = ['', 'Red', 'Blue', 'Yellow', 'Green', 'Cream', 'Orange'];
const SYM = ['',
  '<circle cx="12" cy="12" r="9"/>', '<rect x="4" y="4" width="16" height="16" rx="2"/>', '<path d="M12 3 22 20H2z"/>',
  '<path d="M12 2 22 12 12 22 2 12z"/>', '<path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>',
  '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'];
const svg = (v) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SYM[v]}</svg>`;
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

const utcDay = () => new Date().toISOString().slice(0, 10);

// Same identity as the main game and Quick Draw, so one nickname works everywhere.
function identity() {
  let p = store.get('player', null, 'pk.');
  if (!p) {
    const b = new Uint8Array(24); crypto.getRandomValues(b);
    p = { id: crypto.randomUUID(), secret: btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), nick: null, registered: false };
    store.set('player', p, 'pk.');
  }
  return p;
}
const player = identity();
async function api(path, body) {
  const res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const data = await res.json().catch(() => ({ ok: false, error: 'network' }));
  data.status = res.status; return data;
}
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// phase: idle | live | over
const S = { kind: 'daily', phase: 'idle', run: null, sel: -1, timer: 0, log: [], server: null };
const bests = () => ({ day: store.get('rush.day', null), all: store.get('rush.best', null) });

function freshRun() {
  const day = utcDay();
  return S.kind === 'daily' ? newRun(rushSeed(day), true, day) : newRun(crypto.getRandomValues(new Uint32Array(1))[0], false, day);
}

function renderBoard(anim = -1, cls = 'pop') {
  const b = S.run.board, n = b.size;
  const el = $('#rboard');
  // Equal rows as well as columns: auto rows sized to their content, so a row with no colored tile
  // squished flat next to rows holding colored tiles (ticket #14).
  el.style.gridTemplateColumns = el.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
  const hide = S.phase === 'idle'; // don't preview the boards before the clock starts
  el.innerHTML = b.grid.map((v, i) => {
    if (hide) v = 0;
    const e = edges(i, b.mode);
    const c = ['rcell', v ? 'f' : '', !hide && b.puzzle[i] ? 'g' : '', i === S.sel ? 'sel' : '', e.right ? 'er' : '', e.bottom ? 'eb' : '', i === anim ? cls : ''].filter(Boolean).join(' ');
    const label = v ? NAMES[v] : 'empty';
    return `<button class="${c}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / n) + 1}, column ${i % n + 1}: ${label}"${v ? ` style="--col:var(--c${v})"` : ''}>${v ? svg(v) : ''}</button>`;
  }).join('');
  $('#rpal').innerHTML = Array.from({ length: n }, (_, k) => k + 1).map(c => `<button data-c="${c}" style="--col:var(--c${c})" aria-label="${NAMES[c]} (${c})">${svg(c)}</button>`).join('');
  $('#boards').textContent = S.run.boards;
  $('#level').textContent = `${n}×${n}`;
}

function renderBests() {
  const { day, all } = bests();
  $('#best-day').textContent = day && day.day === utcDay() ? summary(day) : '–';
  $('#best-all').textContent = all ? summary(all) : '–';
}

function tick() {
  if (S.phase !== 'live') return;
  const left = remainingMs(S.run, performance.now());
  $('#clock').textContent = fmtClock(left);
  $('#bar').style.transform = `scaleX(${left / RUSH.durationMs})`;
  $('#clock-box').classList.toggle('low', left <= 10000);
  if (left <= 0) finish();
}

function start() {
  if (S.phase === 'live') return;
  S.run = freshRun(); S.run.startedAt = performance.now(); S.phase = 'live';
  S.sel = nextEmpty(S.run.board.grid); S.log = [];
  // Today's Rush: the server stamps Start, and later scores the run from the move log (Rush Leaderboard).
  S.server = S.run.daily && !ARCHIVE ? api('rush/start', { playerId: player.id }).catch(() => null) : null;
  $('#msg').hidden = true; $('#share').hidden = true; $('#note').textContent = ''; $('#rank').textContent = '';
  $('#go').textContent = 'Running…'; $('#go').disabled = true;
  document.querySelectorAll('.rtabs button').forEach(b => { b.disabled = true; });
  renderBoard(); tick(); clearInterval(S.timer); S.timer = setInterval(tick, 100);
  tone(660, 0.1, 'triangle');
}

function finish() {
  clearInterval(S.timer); S.phase = 'over'; S.run.over = true; S.sel = -1;
  $('#clock').textContent = '0:00'; $('#bar').style.transform = 'scaleX(0)'; $('#clock-box').classList.remove('low');
  const r = { boards: S.run.boards, tiles: S.run.tiles, wrong: S.run.wrong };
  const { day, all } = bests();
  const notes = [];
  if (S.run.daily) {
    const prev = day && day.day === S.run.day ? day : null;
    if (better(r, prev)) { store.set('rush.day', { ...r, day: S.run.day }); if (prev) notes.push("New best for today's Rush!"); }
  }
  if (better(r, all)) { store.set('rush.best', r); if (all) notes.push('New all-time best! 🎉'); }
  $('#msg-title').textContent = `⏱ ${summary(S.run)}`;
  $('#msg-sub').textContent = S.run.wrong ? `${S.run.wrong} wrong color${S.run.wrong === 1 ? '' : 's'} (−${S.run.wrong * RUSH.penaltyMs / 1000}s)` : 'No wrong colors. Clean run!';
  $('#msg').hidden = false;
  $('#note').textContent = notes.join(' ') || (S.run.daily ? "Today's boards stay the same until midnight UTC. Try again!" : 'Practice deals new boards every run.');
  $('#go').textContent = 'Play again'; $('#go').disabled = false; $('#share').hidden = false;
  document.querySelectorAll('.rtabs button').forEach(b => { b.disabled = false; });
  renderBoard(); renderBests();
  if (S.server) submit(S.run, S.log.slice(), S.server);
  tone(392, 0.25, 'triangle'); setTimeout(() => tone(523, 0.3, 'triangle'), 180);
}

function choose(color) {
  if (S.phase !== 'live') return;
  const now = performance.now();
  if (remainingMs(S.run, now) <= 0) { finish(); return; } // the clock ran out between ticks
  if (S.sel < 0 || S.run.board.grid[S.sel]) S.sel = nextEmpty(S.run.board.grid, S.sel);
  const idx = S.sel, res = place(S.run, idx, color);
  if (res !== 'ignored') S.log.push([Math.round(now - S.run.startedAt), idx, color]);
  if (res === 'wrong') {
    tone(150, 0.15, 'square', 0.07);
    renderBoard(idx, 'miss');
    $(`#rpal [data-c="${color}"]`)?.classList.add('miss');
    $('#note').textContent = `−3s · that tile isn't ${NAMES[color]}`;
    tick();
  } else if (res === 'ok') {
    tone(440 + color * 70, 0.07);
    S.sel = nextEmpty(S.run.board.grid, idx);
    renderBoard(idx);
    $('#note').textContent = '';
  } else if (res === 'cleared') {
    tone(784, 0.12, 'triangle'); setTimeout(() => tone(1047, 0.16, 'triangle'), 90);
    S.sel = nextEmpty(S.run.board.grid);
    renderBoard();
    const el = $('#rboard'); el.classList.remove('clear'); void el.offsetWidth; el.classList.add('clear');
    const n = S.run.board.size, prev = S.run.boards;
    $('#note').textContent = prev === 3 || prev === 6 ? `Board ${prev} cleared! Up to ${n}×${n} 🚀` : `Board ${prev} cleared! ✨`;
  }
}

// ---------- Rush Leaderboard ----------
async function submit(run, log, started) {
  const st = await started;
  if (!st?.ok || st.day !== run.day) { $('#rank').textContent = ''; return; }
  const body = { playerId: player.id, runId: st.runId, log };
  if (player.registered) body.secret = player.secret;
  const r = await api('rush/finish', body).catch(() => null);
  if (!r?.ok) { $('#rank').textContent = r?.error ? `Not counted for the leaderboard (${r.error}).` : ''; return; }
  if (r.ranked) { run.rank = r.rankToday; run.total = r.players; $('#rank').textContent = rankLine(r.rankToday, r.players); }
  else if (!player.registered) $('#rank').textContent = 'Add a nickname below to join today\'s leaderboard.';
  else if (r.note) $('#rank').textContent = `Not counted for the leaderboard (${r.note}).`;
  loadBoard();
}
async function loadBoard() {
  if (ARCHIVE) { $('#lb-card').hidden = true; return; }
  const r = await api(`rush/leaderboard?me=${player.id}`).catch(() => null);
  if (!r?.ok) { $('#lb').textContent = 'Leaderboard is offline right now.'; return; }
  $('#lb-count').textContent = r.players ? `${r.players} player${r.players === 1 ? '' : 's'} today` : '';
  $('#lb').innerHTML = r.entries.length
    ? `<table class="lb"><tbody>${r.entries.map(e => `<tr class="${e.me ? 'me' : ''}"><td>${e.rank}</td><td>${esc(e.nickname)}</td><td class="s">${e.boards} 🧩 · ${e.tiles} ▪${e.wrong ? ` · ${e.wrong}✗` : ''}</td></tr>`).join('')}</tbody></table>`
    : '<p>No runs yet today. Be the first on the board!</p>';
}
function renderNick() {
  $('#nick-row').innerHTML = player.registered
    ? `Playing as <b>${esc(player.nick)}</b>.`
    : `<input id="nick" maxlength="16" placeholder="Nickname" value="${esc(player.nick || '')}" autocomplete="nickname"> <button class="btn" id="save-nick">Join leaderboard</button>`;
}
async function saveNick() {
  const nick = $('#nick').value.trim(); if (!nick) return;
  const r = await api('player', { id: player.id, secret: player.secret, nickname: nick }).catch(() => null);
  if (!r?.ok) { $('#nick-row').insertAdjacentHTML('beforeend', ` <small>${esc(r?.error || 'Could not save')}</small>`); return; }
  player.nick = r.nickname; player.registered = true; store.set('player', player, 'pk.'); renderNick();
}
$('#nick-row').addEventListener('click', (e) => { if (e.target.id === 'save-nick') saveNick(); });

async function share() {
  if (!S.run || S.phase !== 'over') return;
  const text = shareText(S.run, location.origin);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); $('#share').textContent = 'Copied!'; setTimeout(() => { $('#share').textContent = 'Share'; }, 1500); } catch { prompt('Copy your result', text); }
}

$('#rboard').addEventListener('click', (e) => {
  const c = e.target.closest('[data-i]'); if (!c || S.phase !== 'live') return;
  const i = +c.dataset.i; if (S.run.board.grid[i]) return;
  S.sel = i; renderBoard();
});
$('#rpal').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) choose(+b.dataset.c); });
$('#go').addEventListener('click', start);
$('#share').addEventListener('click', share);
document.querySelector('.rtabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kind]'); if (!b || S.phase === 'live') return;
  S.kind = b.dataset.kind;
  document.querySelectorAll('.rtabs button').forEach(x => x.classList.toggle('on', x === b));
  S.phase = 'idle'; S.run = freshRun(); renderBoard();
  $('#msg-title').textContent = S.kind === 'daily' ? "Today's Rush" : 'Practice run';
  $('#msg-sub').textContent = S.kind === 'daily' ? 'Same boards for everyone today.' : 'New boards every run.';
  $('#msg').hidden = false; $('#share').hidden = true; $('#go').textContent = 'Start'; $('#note').textContent = '';
  $('#clock').textContent = fmtClock(RUSH.durationMs); $('#bar').style.transform = 'scaleX(1)';
});
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' || e.key === 'Enter') { if (S.phase !== 'live' && document.activeElement?.closest?.('.rtabs, #share') == null) { e.preventDefault(); start(); } return; }
  if (S.phase !== 'live') return;
  const n = S.run.board.size;
  if (/^[1-9]$/.test(e.key) && +e.key <= n) { e.preventDefault(); choose(+e.key); }
  else if (e.key.startsWith('Arrow')) {
    e.preventDefault(); const sel = Math.max(0, S.sel), r = Math.floor(sel / n), c = sel % n;
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (d) { S.sel = ((r + d[0] + n) % n) * n + ((c + d[1] + n) % n); renderBoard(); }
  }
});

S.run = freshRun(); renderBoard(); renderBests(); renderNick(); loadBoard();
window.__rush = { S, start, choose, finish, player, loadBoard };
