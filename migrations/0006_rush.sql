-- Rush Leaderboard (2026-12-02): server-stamped Today's Rush runs, scored by replaying the move log.
CREATE TABLE IF NOT EXISTS rush_runs (
  id TEXT PRIMARY KEY,                 -- random run id
  player_id TEXT NOT NULL,             -- client UUID
  day TEXT NOT NULL,                   -- UTC day of the boards (set by the server at start)
  started_at INTEGER NOT NULL,         -- server ms at Start
  finished_at INTEGER,
  status TEXT NOT NULL,                -- open | done | rejected
  boards INTEGER, tiles INTEGER, wrong INTEGER,  -- server replay result
  ranked INTEGER NOT NULL DEFAULT 0,   -- 1 = registered player and the log passed every check
  note TEXT
);
CREATE INDEX IF NOT EXISTS idx_rush_board ON rush_runs(day, status, ranked, boards, tiles);
CREATE INDEX IF NOT EXISTS idx_rush_player ON rush_runs(player_id, day);
INSERT OR REPLACE INTO schema_meta VALUES ('version', '6');
