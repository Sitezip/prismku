// Prism Wrapped (/wrapped/, 2026-12-09): your year of Rainbow Sudoku, built from what this device remembers.
// Pure and unit-tested (test/wrapped.test.mjs). The page lives in ./wrapped/wp.js. Nothing is uploaded.
export const SIZES = ['easy', 'medium', 'hard', 'expert'];
export const SIZE_LABEL = { easy: 'Easy 4×4', medium: 'Medium 5×5', hard: 'Hard 6×6', expert: 'Expert 9×9' };
// Same colors as the calendar dots: Easy red, Medium orange, Hard green, Expert blue.
export const SIZE_COLOR = { easy: { name: 'Red', hex: '#ff3b47', block: '🟥' }, medium: { name: 'Orange', hex: '#ff8c1a', block: '🟧' },
  hard: { name: 'Green', hex: '#2ecc71', block: '🟩' }, expert: { name: 'Blue', hex: '#2f7bff', block: '🟦' } };
export const COLOR_LINE = {
  easy: 'Bold and quick: you light up the small boards in a flash.',
  medium: 'Warm and steady: the box-free 5×5 is your home turf.',
  hard: 'Calm and clever: you love a 6×6 that makes you think.',
  expert: 'Deep and patient: nine colors, eighty-one tiles, no problem.',
};
const DAY = 86400000;
export const addDays = (day, k) => new Date(Date.parse(day) + k * DAY).toISOString().slice(0, 10);
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(Date.parse(s)).toISOString().startsWith(s);
const num = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);

export function fmtDuration(ms) {
  const s = Math.round(num(ms) / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}
export function fmtClock(ms) { const s = Math.floor(num(ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

// Splits "YYYY-MM-DD:mode" keys of a dailies/replays map into entries inside `year`, skipping junk.
function entries(map, year) {
  const out = [];
  if (!map || typeof map !== 'object') return out;
  for (const [k, v] of Object.entries(map)) {
    const [day, mode] = k.split(':');
    if (!isDay(day) || !SIZES.includes(mode) || day.slice(0, 4) !== String(year)) continue;
    out.push({ day, mode, score: num(v?.score), t: num(v?.t) });
  }
  return out;
}

export function bestStreak(days) {
  const sorted = [...new Set(days)].sort(); let best = 0, run = 0, prev = null;
  for (const d of sorted) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return best;
}

// data: { dailies, replays, bests, qdRounds, qdBest, rushBest, learn, studioSolved } (raw localStorage values).
// Returns everything the page and the share card show. `today` (UTC YYYY-MM-DD) caps the day strip.
export function wrap(data = {}, year, today, launchDay = '2026-10-31') {
  const d = entries(data.dailies, year), rp = entries(data.replays, year);
  const days = [...new Set(d.map(e => e.day))];
  const bySize = Object.fromEntries(SIZES.map(k => [k, d.filter(e => e.mode === k).length]));
  const fastest = Object.fromEntries(SIZES.map(k => { const ts = d.filter(e => e.mode === k && e.t > 0).map(e => e.t); return [k, ts.length ? Math.min(...ts) : null]; }));
  const fullRainbows = days.filter(day => SIZES.every(k => d.some(e => e.day === day && e.mode === k))).length;
  const months = Array(12).fill(0); for (const e of d) months[+e.day.slice(5, 7) - 1]++;
  const bests = data.bests && typeof data.bests === 'object' ? data.bests : {};
  const freeSolves = SIZES.reduce((a, k) => a + Math.floor(num(bests[k]?.solved)), 0);
  const studio = Array.isArray(data.studioSolved) ? data.studioSolved.filter(s => new Date(num(s?.at)).getUTCFullYear() === +year) : [];
  const learn = data.learn && typeof data.learn === 'object' ? data.learn : {};
  const rush = data.rushBest && typeof data.rushBest === 'object' ? { boards: Math.floor(num(data.rushBest.boards)), tiles: Math.floor(num(data.rushBest.tiles)) } : null;
  const qdRounds = Math.floor(num(data.qdRounds));
  const timeMs = [...d, ...rp].reduce((a, e) => a + e.t, 0) + studio.reduce((a, s) => a + num(s.ms), 0);
  const total = d.length + rp.length + freeSolves + studio.length;
  // Favorite size: most daily solves, ties go to the bigger board. Falls back to free play counts.
  const counts = d.length ? bySize : Object.fromEntries(SIZES.map(k => [k, Math.floor(num(bests[k]?.solved))]));
  let favorite = null; for (const k of SIZES) if (counts[k] > 0 && (!favorite || counts[k] >= counts[favorite])) favorite = k;
  // Day strip: every day of the year since launch (or Jan 1) up to today, colored by the biggest size solved.
  const start = `${year}-01-01` > launchDay ? `${year}-01-01` : launchDay, end = today < `${year}-12-31` ? today : `${year}-12-31`;
  const strip = [];
  for (let day = start; day <= end && strip.length < 366; day = addDays(day, 1)) {
    let top = null; for (const k of SIZES) if (d.some(e => e.day === day && e.mode === k)) top = k;
    strip.push({ day, top });
  }
  const w = {
    year: +year, dailySolves: d.length, dailyDays: days.length, replays: rp.length, freeSolves, studioSolves: studio.length, total, timeMs,
    bestStreak: bestStreak(days), fullRainbows, bySize, fastest, topScore: d.reduce((a, e) => Math.max(a, e.score), 0), months, strip, favorite,
    qdRounds, qdBest: num(data.qdBest) || null, rush, lessons: Array.isArray(learn.done) ? new Set(learn.done).size : 0,
    proofStreak: Math.floor(num(learn.best)), proofs: Math.floor(num(learn.proofs)),
  };
  w.persona = persona(w);
  return w;
}

export const PERSONAS = {
  rainbow: { emoji: '🌈', title: 'Rainbow Chaser', line: 'You clear all four sizes in a day and make it look easy.' },
  deep: { emoji: '🧠', title: 'Deep Thinker', line: 'The big 9×9 boards are where you feel at home.' },
  speed: { emoji: '⚡', title: 'Speed Prism', line: 'Rush and Quick Draw know your name. Blink and you are done.' },
  devotee: { emoji: '🔥', title: 'Daily Devotee', line: 'A week or more of dailies in a row. Rain or shine, you show up.' },
  architect: { emoji: '🧩', title: 'Puzzle Hunter', line: 'You crack the puzzles friends make in Prism Studio.' },
  scholar: { emoji: '🎓', title: 'Logic Scholar', line: 'You learned the moves and proved tile after tile.' },
  explorer: { emoji: '✨', title: 'Prism Explorer', line: 'You found the rainbow this year. Plenty more colors to come.' },
  fresh: { emoji: '🌱', title: 'Fresh Prism', line: 'Your colorful year starts with one puzzle. Today is a great day for it.' },
};
export function persona(w) {
  const key = w.fullRainbows >= 3 ? 'rainbow'
    : w.bySize.expert >= 3 && w.bySize.expert * 10 >= w.dailySolves * 4 ? 'deep'
    : (w.rush?.boards || 0) >= 8 || w.qdRounds >= 20 ? 'speed'
    : w.bestStreak >= 7 ? 'devotee'
    : w.studioSolves >= 3 ? 'architect'
    : w.lessons >= 4 || w.proofs >= 30 ? 'scholar'
    : w.total > 0 || w.qdRounds > 0 || (w.rush?.boards || 0) > 0 || w.proofs > 0 ? 'explorer'
    : 'fresh';
  return { key, ...PERSONAS[key] };
}

// Spoiler-free share text. The last 14 days of the strip as colored blocks (⬛ = no daily that day).
export function shareText(w, siteUrl = 'https://prismku.com') {
  const strip = w.strip.slice(-14).map(s => (s.top ? SIZE_COLOR[s.top].block : '⬛')).join('');
  const lines = [`🌈 My Prismku Wrapped ${w.year}`, `${w.persona.emoji} ${w.persona.title}`];
  const a = [];
  if (w.dailySolves) a.push(`🗓️ ${w.dailySolves} ${w.dailySolves === 1 ? 'daily' : 'dailies'} on ${w.dailyDays} day${w.dailyDays === 1 ? '' : 's'}`);
  if (w.bestStreak > 1) a.push(`🔥 best streak ${w.bestStreak}`);
  if (a.length) lines.push(a.join(' · '));
  const b = [];
  if (w.fullRainbows) b.push(`🌈 ${w.fullRainbows} Full Rainbow${w.fullRainbows === 1 ? '' : 's'}`);
  if (w.total) b.push(`🧩 ${w.total} puzzle${w.total === 1 ? '' : 's'} solved`);
  if (w.timeMs >= 60000) b.push(`⏱️ ${fmtDuration(w.timeMs)}`);
  if (b.length) lines.push(b.join(' · '));
  if (w.favorite) lines.push(`🎨 Color of the year: ${SIZE_COLOR[w.favorite].name}`);
  if (w.dailySolves) lines.push(strip);
  lines.push(`${siteUrl.replace(/\/$/, '')}/wrapped/`);
  return lines.join('\n');
}
