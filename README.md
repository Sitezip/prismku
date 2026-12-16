# 🌈 Prismku — Rainbow Sudoku

**Play: https://prismku.com** · Versions: https://prismku.com/versions/

Sudoku with colors instead of numbers. Arrange hues so no color repeats in any row, column or box.
One shared daily puzzle for the whole world, endless free play, leaderboards, achievements and
spoiler-free share grids.

![Prismku](client/img/og.png)

## Features
- 4 difficulties: Easy 4×4 (2×2 boxes), Medium 5×5 (Latin square), Hard 6×6 (2×3 boxes), Expert 9×9 (classic boxes)
- Deterministic, seeded generator — every puzzle has exactly **one** solution (verified by a bitmask solver)
- Daily puzzle (same seed for everyone, rolls over at 00:00 UTC) + free play
- Timer, hints, undo, clash highlighting, keyboard support, sound toggle, colorblind symbols, themes
- ✏️ Pencil notes with ✨ Fill all notes and 🔲 multi-select: drag across tiles (or Ctrl/Shift-click) and one color tap pencils them all
- Server-verified scores in Cloudflare D1: the Worker regenerates the puzzle from its seed and checks the submitted grid
- Global daily / weekly / all-time leaderboards, achievements, community highlights feed
- Wordle-style share text: ⬜ given · 🟩 first try · 🟨 changed · 🟦 hint
- **Dare a friend:** every Free play board has a challenge link (`prismku.com/c/<code>`) that loads the exact puzzle with your time to beat; the Worker gives it its own link preview (“Can you beat 1:23 on this Prismku Hard 6×6?”)
- 🎞️ Solve replay: after a win, watch your whole solve again on a mini board, sped up, wrong turns and hints included
- ⚡ Quick Draw reaction mode at `/quick-draw/`
- 🌈 Rainbow Rush 2-minute time attack at `/rush/` (boards climb 4×4 → 5×5 → 6×6, same boards for everyone each day)
- 🏆 Rush Leaderboard: a daily Today's Rush leaderboard, scored on the server by replaying each run's taps
- 🎓 **Prism Academy** at `/learn/`: four interactive lessons on the two moves that solve every board (only one color fits / only one spot left), then endless drills where a color only lands when logic proves it, with a proof streak and spoiler-free share
- 🎁 **Prism Wrapped** at `/wrapped/`: your year of Rainbow Sudoku from this device's saved games (dailies, best streak, Full Rainbows, time played, a day-by-day color strip, dailies by size), a color of the year and a puzzle persona, shared as spoiler-free text or a 1080×1350 picture card. Nothing is uploaded
- ✖️ **Prism X** at `/x/`: diagonal color Sudoku (X-Sudoku). Both long diagonals must also hold every color once; four daily boards (4×4, 5×5, 6×6, 9×9), the same for everyone, plus practice, hints, diagonal glow and a Full X share card
- 🧩 **Prism Jigsaw** at `/jigsaw/`: color Jigsaw Sudoku (irregular / Squiggly Sudoku). Bold puzzle-piece regions replace the square boxes, with brand-new shapes every day; four daily boards (5×5, 6×6, 7×7, 9×9), practice, hints, piece glow and a Full Jigsaw share card
- 👁️ **Prism Blink** at `/blink/`: memory color Sudoku. The starting colors glow for a few seconds, then blink out and stay hidden; solve from memory with 👁 Peek (+10s) and hints; four daily boards (4×4, 5×5, 6×6, 9×9), practice, ✨ perfect-recall marks and a Full Blink / Total Recall share card
- 🧩 **Prism Studio** at `/make/`: make your own color Sudoku with a live one-answer checker (no solution / many / exactly one, gentle or tricky), one-tap Make it unique and Fewest clues, then share it as a link friends can solve against the clock
- 🗂️ **Daily archive** at `/daily/`: a server-rendered, indexable page for every daily (`/daily/<YYYY-MM-DD>/`) with all four boards, a “Play this puzzle” deep link (`/?replay=<day>&mode=<mode>`) and hidden solutions for past days; its own sitemap at `/daily/sitemap.xml`
- 🖨️ Printable worksheets at `/printable/` (every size, color or low-ink crayon style, answer keys, play-online links)
- ⚡ Uncapped scoring: base × par ÷ time, with Overdrive past 2.5× par ([how scoring works](https://prismku.com/how-to-play/#scoring))
- PWA (installable, offline), OG/Twitter cards, JSON-LD, sitemap
- **Version archive:** every release is frozen under `/v/<YYYY-MM-DD>/` and listed on `/versions/`

## Architecture
```
Browser SPA (vanilla ES modules, no framework)      Cloudflare Worker (src/worker.js)
  client/index.html, app.js, styles.css     ──▶     /api/*  → D1 (rainbow-sudoku-db)
  client/puzzle.js  ◀── shared engine ──▶            everything else → static assets (dist/)
                                                    cron 00:05 UTC → pre-generate dailies, clean rate limits
```
- `client/` — the current game (served at `/`)
- `releases/<date>/` — frozen copies of `client/` (served at `/v/<date>/`, scores disabled there)
- `scripts/build.mjs` — assembles `dist/` (current + archives + `/versions/` + sitemap)
- `scripts/release.mjs` — freezes the current client as a new release
- `migrations/` — D1 schema
- `src/worker.js` — API, validation, rate limiting, achievements

### API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | service + current UTC day |
| GET | `/api/daily?mode=easy` | today's seed/number |
| POST | `/api/player` | `{id, secret, nickname}` – anonymous id, secret proves ownership |
| POST | `/api/scores` | `{playerId, secret, mode, seed, daily, day, grid, timeMs, moves, hints, mistakes}` – verified server-side |
| GET | `/api/leaderboard?mode=&scope=daily\|week\|all` | top 25 |
| GET | `/api/me?id=` | personal bests + achievements |
| GET | `/api/stats` | community stats + highlights |
| GET | `/c/<code>` | challenge link: the game page with a board-specific link preview (`<base href="/">`, noindex) |

Anti-abuse: per-IP-hash (salted, rotated daily) rate limits in D1, sane time/move bounds per difficulty,
one daily submission per player, nickname filter.

### D1 tables
`players`, `scores`, `daily_puzzles`, `achievements`, `highlights`, `community_stats`, `rate_limits`.

## Develop
```bash
npm install
npx wrangler d1 migrations apply rainbow-sudoku-db --local
npm run dev            # build + wrangler dev
npm test               # generator uniqueness tests
BASE=http://127.0.0.1:8787 node test/api.test.mjs
BASE=http://127.0.0.1:8787 node test/ui.test.mjs
```

## Release a new daily edition
1. Set `version` in `client/config.js` (and the cache name in `client/sw.js`) to today's date.
2. Make your improvements in `client/`, update `CHANGELOG.md`.
3. `node scripts/release.mjs YYYY-MM-DD "Title" "note 1|note 2"`
4. Commit & push to `main` → auto-deploy.

## Monetization hooks (off by default)
`client/config.js` has `ads`, `tips` and `pro` flags. Nothing is shown until an ad/tip/payment account is configured.
No dark patterns: no forced ads, no paywalled puzzles.

Spec: [docs/SPEC.md](docs/SPEC.md)
