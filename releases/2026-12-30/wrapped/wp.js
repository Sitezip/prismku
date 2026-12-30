// Prism Wrapped page (/wrapped/): reads this device's saved games, shows the year in color, shares text or a PNG card.
// Logic lives in ../wrapped.js (pure, unit-tested). Nothing is uploaded; /api/stats only adds the community numbers.
import { wrap, shareText, fmtDuration, fmtClock, SIZES, SIZE_LABEL, SIZE_COLOR, COLOR_LINE } from '../wrapped.js';

const $ = (s) => document.querySelector(s);
const ARCHIVE = /^\/v\/\d{4}-\d{2}-\d{2}\//.test(location.pathname);
const NS = ARCHIVE ? 'pka.' : 'pk.';
const SITE = location.origin.startsWith('http') && !/localhost|127\.0\.0\.1/.test(location.host) ? location.origin : 'https://prismku.com';
const get = (k, d = null, ns = NS) => { try { const v = localStorage.getItem(ns + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const settings = Object.assign({ cb: false, theme: 'classic' }, get('settings', {}, 'pk.'));
if (settings.theme && settings.theme !== 'classic') document.body.classList.add('theme-' + settings.theme);
if (settings.cb) document.body.classList.add('cb');

const today = new Date().toISOString().slice(0, 10);
const qy = +new URLSearchParams(location.search).get('year');
const year = qy >= 2026 && qy <= +today.slice(0, 4) ? qy : +today.slice(0, 4);
const data = { dailies: get('dailies', {}), replays: get('replays', {}), bests: get('bests', {}), qdRounds: get('qd.rounds', 0), qdBest: get('qd.best', null),
  rushBest: get('rush.best', null), learn: get('learn', {}), studioSolved: get('studio.solved', []) };
const W = wrap(data, year, today);
window.__wrapped = { W, shareText: () => shareText(W, SITE) };
$('#yr').textContent = year;
document.title = `Prism Wrapped ${year} — your year of Rainbow Sudoku · Prismku`;

function render() {
  const p = W.persona, fav = W.favorite ? SIZE_COLOR[W.favorite] : null;
  let h = `<section class="wcard hero" id="persona"><div class="yr">Your ${year} persona</div><div class="pe" aria-hidden="true">${p.emoji}</div><div class="pt">${esc(p.title)}</div><p class="pl">${esc(p.line)}</p></section>`;
  if (!W.total && !W.qdRounds && !W.rush?.boards && !W.proofs) {
    h += `<section class="wcard" id="empty"><h2>No solves on this device yet</h2><p>Solve today's daily and come back: your Wrapped fills in as you play. Already played on another phone or computer? Open Wrapped there.</p><p><a class="btn primary" style="text-decoration:none" href="../">▶ Play today's daily</a></p></section>`;
    $('#you').innerHTML = h; $('#save').hidden = true; return;
  }
  h += `<section class="wcard" id="nums" style="animation-delay:.08s"><h2>Your year in numbers</h2><div class="wnums">
    <div><b id="n-dailies">${W.dailySolves}</b><span>dailies solved</span></div><div><b id="n-days">${W.dailyDays}</b><span>days played</span></div><div><b id="n-streak">${W.bestStreak}</b><span>best streak</span></div>
    <div><b id="n-rainbows">${W.fullRainbows}</b><span>Full Rainbows</span></div><div><b id="n-total">${W.total}</b><span>puzzles solved</span></div><div><b id="n-time">${fmtDuration(W.timeMs)}</b><span>of color logic</span></div></div></section>`;
  if (fav) h += `<section class="wcard" id="coy" style="animation-delay:.16s"><div class="coy"><div class="sw" style="background:${fav.hex};--sw:${fav.hex}"></div><div><p class="tip" style="margin:0">Your color of ${year}</p><p class="cn" style="color:${fav.hex}">${fav.name}</p><p>${COLOR_LINE[W.favorite]} <small>(${SIZE_LABEL[W.favorite]} was your most-solved size.)</small></p></div></div></section>`;
  if (W.dailySolves) {
    h += `<section class="wcard" id="days" style="animation-delay:.24s"><h2>Every daily of ${year}</h2><div class="strip">${W.strip.map(s => `<i title="${s.day}${s.top ? ': up to ' + SIZE_LABEL[s.top] : ''}"${s.top ? ` style="background:${SIZE_COLOR[s.top].hex}"` : ''}></i>`).join('')}</div>
      <div class="legend">Biggest size solved:${SIZES.map(k => `<i style="background:${SIZE_COLOR[k].hex}"></i>${SIZE_LABEL[k].split(' ')[0]}`).join('')}</div></section>`;
    const max = Math.max(1, ...SIZES.map(k => W.bySize[k]));
    h += `<section class="wcard" id="sizes" style="animation-delay:.32s"><h2>Dailies by size</h2><div class="bars">${SIZES.map(k => `<div class="bar"><span>${SIZE_LABEL[k]}</span><span class="tr"><span style="width:${Math.round(W.bySize[k] / max * 100)}%;background:${SIZE_COLOR[k].hex}"></span></span><span class="n">${W.bySize[k]}</span><span class="f" title="fastest daily">${W.fastest[k] ? '⏱ ' + fmtClock(W.fastest[k]) : ''}</span></div>`).join('')}</div>
      ${W.topScore ? `<p class="tip" style="margin:10px 0 0">Best daily score: <b>${W.topScore}</b> pts</p>` : ''}</section>`;
  }
  const more = [];
  if (W.freeSolves) more.push(`🎲 <b>${W.freeSolves}</b> Free play puzzle${W.freeSolves === 1 ? '' : 's'} solved (all time)`);
  if (W.replays) more.push(`📅 <b>${W.replays}</b> past daily replay${W.replays === 1 ? '' : 's'}`);
  if (W.rush?.boards) more.push(`🌈 Rainbow Rush best: <b>${W.rush.boards}</b> board${W.rush.boards === 1 ? '' : 's'}, ${W.rush.tiles} tiles`);
  if (W.qdRounds) more.push(`⚡ <b>${W.qdRounds}</b> Quick Draw round${W.qdRounds === 1 ? '' : 's'}${W.qdBest ? `, best ${(W.qdBest / 1000).toFixed(3)}s` : ''}`);
  if (W.lessons || W.proofs) more.push(`🎓 Prism Academy: <b>${W.lessons}/4</b> lessons, ${W.proofs} tiles proven, best proof streak ${W.proofStreak}`);
  if (W.studioSolves) more.push(`🧩 <b>${W.studioSolves}</b> Prism Studio puzzle${W.studioSolves === 1 ? '' : 's'} cracked`);
  const tryIt = [!W.rush?.boards && '<a href="../rush/">Rainbow Rush</a>', !W.qdRounds && '<a href="../quick-draw/">Quick Draw</a>', !W.lessons && !W.proofs && '<a href="../learn/">Prism Academy</a>', !W.studioSolves && '<a href="../make/">Prism Studio</a>'].filter(Boolean);
  h += `<section class="wcard" id="more" style="animation-delay:.4s"><h2>Beyond the daily</h2>${more.length ? `<ul class="more">${more.map(m => `<li>${m}</li>`).join('')}</ul>` : ''}${tryIt.length ? `<p class="tip" style="margin:8px 0 0">Still to try in ${year}: ${tryIt.join(' · ')}</p>` : ''}</section>`;
  $('#you').innerHTML = h;
}

async function community() {
  const el = $('#cstats');
  try {
    const r = await (await fetch('/api/stats')).json();
    if (!r.ok) throw 0;
    el.innerHTML = `<div><b>${r.gamesTotal}</b><span>puzzles solved</span></div><div><b>${r.dailyTotal}</b><span>daily solves</span></div><div><b>#${r.number}</b><span>today's daily</span></div>`;
  } catch { el.innerHTML = '<p class="tip">Community numbers are unavailable right now.</p>'; }
}

// 1080×1350 picture card (portrait, fits feeds and stories).
export function drawCard(canvas, w = W) {
  const c = canvas.getContext('2d'), Wd = 1080, H = 1350; canvas.width = Wd; canvas.height = H;
  c.fillStyle = '#120b2e'; c.fillRect(0, 0, Wd, H);
  for (const [x, y, col] of [[180, 220, '#ff5cc8'], [900, 300, '#2ecc71'], [760, 1150, '#2f7bff'], [200, 1100, '#ff8c1a']]) {
    const g = c.createRadialGradient(x, y, 0, x, y, 420); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, Wd, H);
  }
  const rb = c.createLinearGradient(80, 0, 1000, 0); ['#ff3b47', '#ff8c1a', '#ffd60a', '#2ecc71', '#2f7bff', '#9b5cff'].forEach((h, i) => rb.addColorStop(i / 5, h));
  c.textAlign = 'center'; c.fillStyle = '#d8ccff'; c.font = '700 40px system-ui, sans-serif'; c.fillText('PRISMKU', Wd / 2, 110);
  c.fillStyle = rb; c.font = '900 92px system-ui, sans-serif'; c.fillText(`Wrapped ${w.year}`, Wd / 2, 210);
  c.font = '120px system-ui, sans-serif'; c.fillStyle = '#fff'; c.fillText(w.persona.emoji, Wd / 2, 370);
  c.font = '900 64px system-ui, sans-serif'; c.fillText(w.persona.title, Wd / 2, 460);
  const nums = [[w.dailySolves, 'dailies solved'], [w.bestStreak, 'best streak'], [w.fullRainbows, 'Full Rainbows'], [fmtDuration(w.timeMs), 'of color logic']];
  nums.forEach(([v, l], i) => {
    const x = 120 + (i % 2) * 440, y = 520 + Math.floor(i / 2) * 200;
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.roundRect(x, y, 400, 170, 28); c.fill();
    c.fillStyle = '#fff'; c.font = '900 76px system-ui, sans-serif'; c.fillText(String(v), x + 200, y + 95);
    c.fillStyle = '#d8ccff'; c.font = '600 32px system-ui, sans-serif'; c.fillText(l, x + 200, y + 145);
  });
  let y = 1000;
  if (w.favorite) {
    const f = SIZE_COLOR[w.favorite];
    c.fillStyle = f.hex; c.beginPath(); c.roundRect(120, y - 50, 90, 90, 22); c.fill();
    c.textAlign = 'left'; c.fillStyle = '#d8ccff'; c.font = '600 32px system-ui, sans-serif'; c.fillText(`Color of ${w.year}`, 240, y - 12);
    c.fillStyle = f.hex; c.font = '900 52px system-ui, sans-serif'; c.fillText(f.name, 240, y + 40); c.textAlign = 'center';
    y += 110;
  }
  const last = w.strip.slice(-49), size = 26, gap = 6, cols = Math.min(25, Math.max(1, last.length)), rows = Math.ceil(last.length / cols);
  const x0 = (Wd - (cols * size + (cols - 1) * gap)) / 2;
  last.forEach((s, i) => { c.fillStyle = s.top ? SIZE_COLOR[s.top].hex : 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(x0 + (i % cols) * (size + gap), y + Math.floor(i / cols) * (size + gap), size, size, 7); c.fill(); });
  y += rows * (size + gap) + 20;
  c.fillStyle = '#ffd60a'; c.font = '800 44px system-ui, sans-serif'; c.fillText('prismku.com/wrapped', Wd / 2, Math.max(y + 60, 1280));
  return canvas;
}

async function share() {
  const text = shareText(W, SITE);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); flash('#share', '✓ Copied!'); } catch { prompt('Copy your Wrapped:', text); }
}
function flash(sel, label) { const b = $(sel), t = b.textContent; b.textContent = label; setTimeout(() => { b.textContent = t; }, 1600); }

async function save() {
  const canvas = drawCard(document.createElement('canvas'));
  const url = canvas.toDataURL('image/png'), img = $('#card-preview');
  img.src = url; img.hidden = false;
  const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
  const file = blob && typeof File === 'function' ? new File([blob], `prismku-wrapped-${year}.png`, { type: 'image/png' }) : null;
  if (file && navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [file], text: `My Prismku Wrapped ${year} 🌈 ${SITE}/wrapped/` }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = url; a.download = `prismku-wrapped-${year}.png`; document.body.appendChild(a); a.click(); a.remove();
  flash('#save', '✓ Saved!');
}

render();
community();
$('#share').addEventListener('click', share);
$('#save').addEventListener('click', save);
window.__wrapped.drawCard = drawCard;
