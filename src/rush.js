// Rush Leaderboard API (2026-12-02). The server stamps Start, then scores the run itself by replaying the move log
// on the day's boards (verifyLog). A claimed score is never read. Logs that run ahead of the server's own clock,
// tap faster than a person can, or contain an impossible move never reach the leaderboard.
import { RUSH, rushSeed, verifyLog } from '../client/rush.js';

const SLACK_MS = 3000;            // network lag between the page's Start and the server stamp
const LATE_MS = 10 * 60000;       // a run must be sent within 10 minutes of its end
const day = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

export async function rushStart(env, b, { json, err, validId }) {
  if (!validId(b.playerId)) return err('bad id');
  const id = crypto.randomUUID(), now = Date.now();
  await env.DB.prepare("INSERT INTO rush_runs (id, player_id, day, started_at, status) VALUES (?,?,?,?, 'open')")
    .bind(id, b.playerId, day(now), now).run();
  if (Math.random() < 0.05) await env.DB.prepare("DELETE FROM rush_runs WHERE status = 'open' AND started_at < ?").bind(now - 86400000).run();
  return json({ ok: true, runId: id, day: day(now) });
}

// Pure decision on a finished run, given the server stamps (exported for tests).
export function judgeRun({ day: d, startedAt, now, log, registered }) {
  const v = verifyLog(rushSeed(d), log);
  if (!v.ok) return { status: 'rejected', note: v.note };
  let note = v.note;
  if (!note && v.lastT > now - startedAt + SLACK_MS) note = 'clock';           // moves "in the future" of the server clock
  if (now - startedAt > RUSH.durationMs + LATE_MS) note = note || 'late';
  return { status: 'done', boards: v.boards, tiles: v.tiles, wrong: v.wrong, ranked: registered && !note ? 1 : 0, note };
}

const BEST = `SELECT player_id, boards, tiles, wrong, finished_at FROM (
  SELECT player_id, boards, tiles, wrong, finished_at, ROW_NUMBER() OVER (PARTITION BY player_id ORDER BY boards DESC, tiles DESC, wrong ASC, finished_at ASC) rn
  FROM rush_runs WHERE day = ?1 AND status = 'done' AND ranked = 1) WHERE rn = 1`;

export async function rushFinish(env, b, { json, err, validId, auth }) {
  if (!validId(b.playerId) || !validId(b.runId)) return err('bad id');
  const row = await env.DB.prepare('SELECT * FROM rush_runs WHERE id = ? AND player_id = ?').bind(b.runId, b.playerId).first();
  if (!row) return err('no such run', 404);
  if (row.status !== 'open') return err('run already sent', 409);
  const player = b.secret ? await auth(env, b.playerId, b.secret) : null;
  const now = Date.now();
  const j = judgeRun({ day: row.day, startedAt: row.started_at, now, log: b.log, registered: !!player });
  await env.DB.prepare('UPDATE rush_runs SET status = ?, finished_at = ?, boards = ?, tiles = ?, wrong = ?, ranked = ?, note = ? WHERE id = ?')
    .bind(j.status, now, j.boards ?? null, j.tiles ?? null, j.wrong ?? null, j.ranked ?? 0, j.note ?? null, row.id).run();
  if (j.status !== 'done') return err(j.note || 'rejected', 400);
  let rank = null, total = null;
  if (j.ranked) {
    const { results } = await env.DB.prepare(`${BEST} ORDER BY boards DESC, tiles DESC, wrong ASC, finished_at ASC`).bind(row.day).all();
    total = results.length; rank = results.findIndex(r => r.player_id === player.id) + 1 || null;
  }
  return json({ ok: true, day: row.day, boards: j.boards, tiles: j.tiles, wrong: j.wrong, ranked: !!j.ranked, note: j.note, rankToday: rank, players: total });
}

export async function rushLeaderboard(env, url, { json, validId }) {
  const me = url.searchParams.get('me'), d = day();
  const { results } = await env.DB.prepare(`SELECT b.*, p.nickname FROM (${BEST}) b JOIN players p ON p.id = b.player_id
    ORDER BY b.boards DESC, b.tiles DESC, b.wrong ASC, b.finished_at ASC LIMIT 10`).bind(d).all();
  const n = await env.DB.prepare(`SELECT COUNT(DISTINCT player_id) n FROM rush_runs WHERE day = ? AND status = 'done' AND ranked = 1`).bind(d).first();
  const entries = results.map((e, i) => ({ rank: i + 1, nickname: e.nickname, boards: e.boards, tiles: e.tiles, wrong: e.wrong, me: validId(me) && e.player_id === me }));
  return json({ ok: true, day: d, players: n?.n || 0, entries }, 200, { 'cache-control': 'no-store' });
}
