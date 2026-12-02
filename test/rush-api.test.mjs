// BASE=http://127.0.0.1:8787 node test/rush-api.test.mjs — Rush Leaderboard API: start stamp, server replay, ranking.
import assert from 'node:assert/strict';
import { RUSH, rushSeed, newRun, place, nextEmpty } from '../client/rush.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const j = async (p, body) => { const r = await fetch(BASE + '/api/' + p, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); return { status: r.status, ...(await r.json()) }; };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const mk = async (tag) => { const id = crypto.randomUUID(), secret = 'rushsecret_' + Math.random().toString(36).slice(2, 14) + 'abcdefgh', nick = tag + Math.floor(Math.random() * 9999);
  assert.ok((await j('player', { id, secret, nickname: nick })).ok); return { id, secret, nick }; };
// A log of `n` right colors on the day's boards, `gap` ms apart, starting at t0.
function log(day, n, gap = 300, t0 = 300) { const run = newRun(rushSeed(day), true, day), out = [];
  for (let k = 0; k < n; k++) { const i = nextEmpty(run.board.grid), c = run.board.solution[i]; place(run, i, c); out.push([t0 + k * gap, i, c]); } return { out, run }; }

const a = await mk('RA'), bb = await mk('RB');
// Start → server day; a short honest run is scored from the log and ranked.
let s = await j('rush/start', { playerId: a.id }); assert.ok(s.ok && s.runId && /^\d{4}-\d{2}-\d{2}$/.test(s.day), JSON.stringify(s));
await sleep(2600);
let L = log(s.day, 10, 250);
let f = await j('rush/finish', { playerId: a.id, secret: a.secret, runId: s.runId, log: L.out, boards: 99 });
assert.ok(f.ok && f.ranked && f.tiles === 10 && f.boards === L.run.boards && f.rankToday >= 1 && f.players >= 1, JSON.stringify(f));
assert.equal((await j('rush/finish', { playerId: a.id, secret: a.secret, runId: s.runId, log: L.out })).status, 409, 'no double send');
// Log that runs ahead of the server clock: stored but unranked.
s = await j('rush/start', { playerId: bb.id });
f = await j('rush/finish', { playerId: bb.id, secret: bb.secret, runId: s.runId, log: log(s.day, 30, 400).out });
assert.ok(f.ok && !f.ranked && f.note === 'clock', JSON.stringify(f));
// Impossible move → rejected.
s = await j('rush/start', { playerId: bb.id });
const b0 = newRun(rushSeed(s.day), true).board, given = b0.puzzle.findIndex(Boolean);
assert.equal((await j('rush/finish', { playerId: bb.id, secret: bb.secret, runId: s.runId, log: [[300, given, b0.solution[given]]] })).status, 400);
// Someone else's run, bad ids, unknown run.
s = await j('rush/start', { playerId: bb.id });
assert.equal((await j('rush/finish', { playerId: a.id, secret: a.secret, runId: s.runId, log: [] })).status, 404);
assert.equal((await j('rush/finish', { playerId: 'x', runId: s.runId, log: [] })).status, 400);
assert.equal((await j('rush/start', { playerId: 'nope' })).status, 400);
// B beats A with a better honest run: ranked #1, A drops to #2. Unregistered secret → unranked.
await sleep(4200);
L = log(s.day, 14, 280);
f = await j('rush/finish', { playerId: bb.id, secret: bb.secret, runId: s.runId, log: L.out });
assert.ok(f.ok && f.ranked && f.tiles === 14, JSON.stringify(f));
const lb = await j(`rush/leaderboard?me=${a.id}`);
assert.ok(lb.ok && lb.players >= 2, JSON.stringify(lb));
const ia = lb.entries.findIndex(e => e.nickname === a.nick), ib = lb.entries.findIndex(e => e.nickname === bb.nick);
assert.ok(ib >= 0 && ia > ib && lb.entries[ia].me && !lb.entries[ib].me && lb.entries[ia].tiles === 10, JSON.stringify(lb));
const anon = crypto.randomUUID(); s = await j('rush/start', { playerId: anon }); await sleep(1000);
f = await j('rush/finish', { playerId: anon, runId: s.runId, log: log(s.day, 3, 300).out });
assert.ok(f.ok && !f.ranked && f.rankToday === null, JSON.stringify(f));
console.log('rush api ok', `#${ib + 1} ${bb.nick}, #${ia + 1} ${a.nick}`, RUSH.durationMs);
