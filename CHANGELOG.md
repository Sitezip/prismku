# Changelog

Every release is frozen and playable at `/v/<date>/` (see `/versions/`).

## 2026-12-30 — "Connected Colors"
- 🔗 Added links to the interactive `/color-sudoku/` page from the homepage and all eight mode-page footers, plus contextual links from the homepage, `/how-to-play/` and `/learn/`. Search Console reported the page as unknown to Google.
- 🔎 Updated the `/how-to-play/` search title and description for the "rainbow sudoku game" query and added beginner FAQs; added a logic walkthrough and archive link to `/color-sudoku/`.
- 📣 Marketing log: drafted an r/playmygame playtest post (not posted).
- No new player feedback tickets.

## 2026-12-28 — "Color Playground"
- 🎨 New SEO landing page at `/color-sudoku/` targeting **Color Sudoku**, **Colour Sudoku**, and **Rainbow Sudoku online** queries (guided by GSC data showing 541 impressions / 9 clicks concentrated on `rainbow sudoku`, with `/how-to-play/` driving 78% of clicks). Includes a zero-dependency interactive 4×4 Color Sudoku mini-puzzle right above the fold with colorblind symbols toggle, FAQPage + WebApplication structured data, sitemap entry, and shared footer links.
- 📣 Marketing log (`docs/MARKETING.md`): verified `r/sudoku` Rule 2 bans app/website announcement & user-acquisition posts (skipped), and prepared a complete ready-to-paste **Product Hunt** launch kit.
- No new player feedback tickets (all 13 rows through #14 done); GitHub issue #5 (Vetted listing notice) remains open for Jake.

## 2026-12-25 — "Click Magnet"
- 🔎 Search snippet CTR tune-up backed by our first Google Search Console data (104 impressions, 2 clicks; ranking #5.8 for `rainbow sudoku` and #8.3 for `rainbow sudoku game`): `/` now leads with `Rainbow Sudoku — Play Free Daily Color Sudoku | Prismku` and an untruncated 153-char meta description so searchers immediately see it is free to play online with no sign-up.
- 📣 Marketing log (`docs/MARKETING.md`): checked `r/puzzles` rules (self-promo belongs in the stickied "Promote your project in this thread" post) and drafted a ready-to-paste comment for Jake.
- No new player feedback tickets; GitHub issue #5 (third-party Vetted listing notice) remains open for Jake.

## 2026-12-17 — "Found in Search"
- 🔎 SEO tune-up for the marketing push (only `/` and `/how-to-play/` were showing in Google so far). Every mode page was already in the sitemap and linked from the home page, so this release cleans up the signals crawlers use.
- `sitemap.xml` now gives every page a real `<lastmod>` date and a priority. The 28 frozen snapshots `/v/<day>/` were removed from it because they declare `canonical https://prismku.com/`, and sitemaps should list only canonical URLs. They are still linked from `/versions/`.
- `/daily/sitemap.xml` now has `<lastmod>` too: each past day uses the next day (when its answers appear), and today uses today.
- Rainbow Rush and Quick Draw gained structured data (WebApplication + FAQ), which the other modes already had. `/versions/` gained the Open Graph and Twitter tags it was missing.
- The footer on every mode page (Rush, Quick Draw, Academy, Studio, X, Jigsaw, Blink, Wrapped) now links to every other mode, so crawlers and players can hop between them.
- New `docs/MARKETING.md`: baseline stats, existing listings, Search Console status, a verified directory submission queue with ready-to-paste copy, and the launch sequence.

## 2026-12-16 — "Prism Blink"
- 👁️ New: **Prism Blink** at **prismku.com/blink/**, Rainbow Sudoku from memory (straight from the box: "match logic with visual memory… keeps you thinking and blinking"). The starting colors glow for a few seconds with a rainbow countdown, then **blink out** and become hidden **?** tiles. They still count: solve the rest of the board while remembering where they were.
- Look time grows with the board: 6s on the 4×4, 9s on the 5×5, 14s on the 6×6, 30s on the 9×9. Tap ▶ **Ready** (or Enter) to blink early; the clock only starts when the colors disappear. Once they have blinked out, a reload won't bring them back.
- Clashes between your own tiles pulse red as usual, but a clash with a hidden color stays secret: that is the memory test. If the board is full but not solved, Prism Blink tells you something is fighting a color you can't see.
- 👁 **Peek** flashes the hidden colors back for 1.5s (+10s) and pulses any of your tiles that clash with them. 💡 Hint fills one tile (+15s). A solve with no peeks and no hints earns a ✨.
- 📅 Four daily boards, **4×4, 5×5, 6×6, 9×9**, the same for everyone each UTC day and numbered like the daily (Prism Blink #47 today), different from the classic daily boards. Solve all four for a **Full Blink**, all four with ✨ for **Total Recall**. 🎲 Practice deals fresh boards and keeps your best time per size.
- 🔗 **Share** copies a spoiler-free card: one line per size with your time and ✨ or 👁×peeks.
- Search and sharing: own title, description, link-preview image (`/img/og-blink.png`), WebApplication/FAQ markup (what is memory Sudoku), sitemap entry; linked from the home page, every footer, How to play, Prism X, Prism Jigsaw and the README. Works offline.
- Developer: new `client/blink.js` (daily boards, visible-only clashes, hidden clashes, board status, ratings, share text) and `client/blink/`. Tests: `test/blink.test.mjs` (unit: unique deterministic daily boards that differ from the classic daily, hidden clashes stay secret, full-but-wrong status, ratings, share text, wiring) and `test/blink-ui.test.mjs` (browser: look phase, Ready, hidden tiles locked, secret clash revealed by a peek, peek penalty, no second look after reload, ✨ solve, auto blink after the countdown, practice, sizes, share text, deep links, SEO tags).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-14 — "Prism Jigsaw"
- 🧩 New: **Prism Jigsaw** at **prismku.com/jigsaw/**, Rainbow Sudoku with puzzle pieces. The square boxes are replaced by irregular, jigsaw-shaped pieces with bold white walls and soft shades. No color may repeat in any row, any column or any piece (Jigsaw / irregular / Squiggly Sudoku, with colors).
- 📅 Four daily boards, **5×5, 6×6, 7×7 and 9×9**, the same for everyone each UTC day and numbered like the daily (Prism Jigsaw #45 today). The piece shapes are new every day, and because pieces can be any shape, the 5×5 and 7×7 get regions too (the 7×7 is a brand-new size with 7 colors). Solve all four for a **Full Jigsaw**. 🎲 Practice deals fresh boards and fresh pieces any time and keeps your best time per size.
- Every board has exactly one answer (checked by the solver with the piece rule); every piece is one connected shape the size of a row and never just a plain row or column.
- ✨ A piece lights up with a chime when it holds every color; a repeat inside a piece pulses red and says "repeats inside its puzzle piece". 💡 Hint fills one tile for +15s. Progress, times and the ✓ on each size are saved on this device.
- 🔗 **Share** copies a spoiler-free card: one colored line per size with your time (⬜ for unsolved) and the link.
- Search and sharing: own title, description, link-preview image (`/img/og-jigsaw.png`, drawn from a practice board so it spoils nothing), WebApplication/FAQ markup (what is Jigsaw Sudoku), sitemap entry; linked from the home page, every footer, How to play, Prism X and the README. Works offline.
- Developer: the puzzle engine's `regionOf` accepts a mode with a `regions` map (one id per tile), so `peers`, `countSolutions`, `conflicts` and `isSolved` work on any layout; classic modes, the daily, scores and the Worker are unchanged. New `client/jigsaw.js` (layout generator, MRV fill, unique boards, piece clashes, walls, tints, share text). Tests: `test/jigsaw.test.mjs` (unit: valid connected layouts that vary, unique deterministic daily boards whose answers fill every piece, new shapes each day, piece-only clashes, walls, neighbor tints, share text, wiring) and `test/jigsaw-ui.test.mjs` (browser: shared daily board and pieces, walls drawn, piece clash message, solve, progress after reload, 7×7/9×9 palettes, hint, practice, share text, deep links, SEO tags).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-11 — "Prism X"
- ✖️ New: **Prism X** at **prismku.com/x/**, Rainbow Sudoku with an X. On top of rows, columns and bold boxes, both long diagonals (dashed gold tiles) must also hold every color exactly once, like an X-Sudoku with colors.
- 📅 Four daily boards, 4×4, 5×5 (no boxes, the diagonals do the work), 6×6 and 9×9, the same for everyone each UTC day and numbered like the daily (Prism X #42 today). Solve all four for a **Full X**. 🎲 Practice deals fresh boards any time and keeps your best time per size.
- Every board has exactly one answer (checked by the solver with the diagonal rule) and starts with fewer colors than the classic boards: 5 on the 4×4, 24 on the 9×9.
- ✨ A diagonal lights up with a chime when it holds every color; a repeat on a diagonal pulses red and says "repeats on a diagonal". 💡 Hint fills one tile for +15s. Progress, times and the ✓ on each size are saved on this device, so a reload picks up where you left off.
- 🔗 **Share** copies a spoiler-free card: one colored line per size with your time (⬜ for unsolved) and the link.
- Search and sharing: own title, description, link-preview image (`/img/og-x.png`), WebApplication/FAQ markup (what is X-Sudoku), sitemap entry; linked from the home page, every footer, How to play and the README. Works offline.
- Developer: the puzzle engine takes an optional `diag` rule (`XMODES`, `modeOf`, `diagOf` in `client/puzzle.js`); classic modes, the daily, scores and the Worker are unchanged and still accept only the classic modes. Tests: `test/xmode.test.mjs` (unit: diagonal peers, unique deterministic daily boards whose answers fill both diagonals, diagonal clashes, share text, wiring) and `test/x-ui.test.mjs` (browser: board and diagonal tiles, diagonal clash message, solve, progress after reload, sizes, hint, practice, share text, deep links).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-09 — "Prism Wrapped"
- 🎁 New: **Prism Wrapped 2026** at **prismku.com/wrapped/**, your year of Rainbow Sudoku in color. It counts the dailies you solved and on how many days, your best streak, your **Full Rainbows** (all four sizes in one day), puzzles solved in every mode and the time you spent on color logic.
- 🎨 **Color of the year** (the size you solved most: Red for Easy, Orange for Medium, Green for Hard, Blue for Expert) and a **puzzle persona**: Rainbow Chaser, Deep Thinker, Speed Prism, Daily Devotee, Puzzle Hunter, Logic Scholar or Prism Explorer.
- 🗓️ A color strip with one tile for every daily of the year (colored by the biggest size you solved that day), dailies by size with your fastest daily time per size, best daily score, and a *Beyond the daily* card for Rainbow Rush, Quick Draw, Prism Academy, Prism Studio, Free play and replays, with links to the modes you haven't tried yet. A 🌍 card shows Prismku's community numbers.
- 📣 **Share my Wrapped** copies a spoiler-free summary with your last 14 days as colored blocks. 🖼️ **Save image** makes a 1080×1350 picture card (shared straight to apps on phones, downloaded on computers).
- Everything is worked out in your browser from this device's saved games; nothing is uploaded. A new device shows a friendly "play today's daily" start instead.
- Search and sharing: own title, description, link-preview image (`/img/og-wrapped.png`), WebPage/FAQ markup, sitemap entry; linked from the home page, the 👤 You dialog, every footer and How to play. Works offline.
- Tests: `test/wrapped.test.mjs` (unit: year filtering and junk-proof parsing, streaks, Full Rainbows, color of the year incl. ties and the free-play fallback, day strip bounds, every persona rule, share text under 280 characters with no board data) and `test/wrapped-ui.test.mjs` (browser: empty state, a seeded 7-day streak, strip colors, sizes, beyond the daily, share text, picture card, links, SEO tags).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-07 — "Prism Studio"
- 🧩 New: **Prism Studio** at **prismku.com/make/**, make your own Rainbow Sudoku. Pick a size (4×4, 5×5, 6×6 or 9×9), choose a color and tap tiles to paint them. Tap a tile again with the same color (or use the ⌫ eraser) to clear it.
- ✅ **Live one-answer check** under the board: clashing tiles pulse red, and the studio tells you if your board has no solution, many solutions, or exactly one. Unique boards are rated 🌱 *Gentle* (the two Prism Academy moves finish it) or 🔥 *Tricky* (needs deeper logic).
- ✨ **Make it unique** pins just enough tiles (glowing yellow) to leave exactly one answer, and keeps every color you placed. ✂️ **Fewest clues** strips every color that isn't needed. 🎲 **Surprise me** deals a ready-made board to remix. Your draft is kept on this device.
- 🔗 **Share puzzle** copies a link that holds the whole puzzle (nothing is uploaded). Friends open it in **play mode** with a timer, solve it, and can share their time back ("I cracked a custom 6×6 Rainbow Sudoku in 1:23!") or tap ✏️ Remix to edit it in the studio. Broken links show a friendly note instead.
- Search and sharing: own title, description, link-preview image (`/img/og-make.png`), WebApplication/HowTo/FAQ markup, sitemap entry; linked from the home page, every footer, Prism Academy and How to play. Works offline.
- Tests: `test/studio.test.mjs` (unit: share codes round-trip for every size and reject malformed links, solution counting matches the game's solver, Make it unique always ends unique and keeps your colors, Fewest clues is minimal, share text never leaks the answer) and `test/studio-ui.test.mjs` (browser: painting, clash/none/many/unique verdicts, Make it unique, Fewest clues, eraser, size tabs, draft on reload, share link, playing a shared link to a solve, remix, broken links, SEO tags).
- Developer: the calendar browser test no longer assumes the first calendar tile is Daily #1 (the calendar shows a rolling window).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-04 — "Prism Academy"
- 🎓 New: **Prism Academy** at **prismku.com/learn/**, an interactive way to learn Rainbow Sudoku. Four tiny lessons teach the two moves that solve every board: *the last color*, *only one spot left* (a color with one place left in a box), *no boxes? use the lines* (the same idea on a 5×5) and *only one color fits* (a 6×6 tile that sees five colors). Each lesson board has exactly one tile you can prove.
- 🔥 **Drills**: fresh Easy 4×4, Medium 5×5 or Hard 6×6 boards that you fill one *proven* tile at a time. A color only lands when logic proves it. A wrong color makes the tile it clashes with glow. A right color that can't be proven yet is a "🍀 lucky guess" and doesn't land. Each proof grows your streak, and a miss or a 💡 hint starts it over. Drill boards are always ones these two moves can finish.
- 💡 **Show me** lights up the tile to look at and the tiles that prove it, with a one-line reason. Lessons done, best streak, tiles proven and boards cleared are kept on this device, and **Share** copies a spoiler-free progress line (🟩🟩⬜⬜ lessons, best streak).
- Search and sharing: the page has its own title, description, link-preview image (`/img/og-learn.png`), LearningResource/HowTo/FAQ markup, and it's in the sitemap. It's linked from the home page, every footer and How to play's strategy section, and it works offline.
- Tests: `test/learn.test.mjs` (unit: every lesson has exactly one provable tile, judging is sound on many boards, drill boards finish by proofs, progress and share) and `test/learn-ui.test.mjs` (browser: lessons, clash glow, Show me, keyboard, drills, lucky guess, streak reset, clearing a board, reload, deep links, share).
- Developer: the Spotlight browser test no longer fails on days when every tile of Red is already a starting tile on the Easy daily (it now spotlights a color that still has open tiles).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-12-02 — "Rush Leaderboard"
- 🏆 **Today's Rush now has a leaderboard** at **prismku.com/rush/**. Add a nickname (the same one as the main game and Quick Draw) and every Today's Rush run goes to the day's board. Your best run counts: most boards cleared, then most tiles, then fewest wrong colors. The top 10 and the number of players show under the board, with your row highlighted.
- After a run you see your place (“🏅 #3 of 12 today”), and Share adds that line to your spoiler-free result.
- Fair play: the server notes when you press Start and scores the run itself by replaying your taps on the day's boards. A typed-in score is never read. Taps after the clock ran out are dropped, and runs whose taps run ahead of the server's clock, come faster than 60 ms apart or average under 200 ms each are kept off the board. Practice runs and archived versions never submit. Migration `0006_rush.sql`.
- The clock now ends the run on the very tap that comes after time is up, even between screen updates.
- How to play, the Rush guide, the home page link and the Rush link preview mention the leaderboard.
- Tests: `test/rushboard.test.mjs` (unit: replay, clock, penalties, too-fast and impossible moves, share line), `test/rush-api.test.mjs` (API) and a leaderboard section in `test/rush-ui.test.mjs`.
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-11-30 — "Rainbow Rush"
- 🌈 New mode: **Rainbow Rush** at **prismku.com/rush/**, a two-minute time attack. Clear as many boards as you can before the clock runs out. Boards 1–3 are Easy 4×4, boards 4–6 Medium 5×5, and from board 7 on Hard 6×6.
- Tap a tile, then a color, or just keep tapping colors: the next empty tile is picked for you. Number keys and arrow keys work on a computer. A tile only takes its right color, and a wrong color bounces and takes **3 seconds** off the clock.
- **Today's Rush** deals the same boards to everyone for the UTC day, so results can be compared. **Practice** deals new boards every run. Boards stay hidden until you press Start.
- Your best for today and your all-time best (boards, then tiles) are kept on this device. **Share** copies a spoiler-free summary with a colored strip, one block per board cleared.
- Linked from the home page, every page footer, Quick Draw and How to play. /rush/ and /quick-draw/ are now in the sitemap.
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-11-27 — "Daily Archive"
- 🗂️ Every daily puzzle now has its own page. Open **prismku.com/daily/** (footer link, calendar, How to play) for a list of every daily since launch, by month. Each day's page (like `/daily/2026-11-26/`) shows all four boards, Easy 4×4 to Expert 9×9, with colors and colorblind symbols.
- ▶ **Play this puzzle** opens that exact daily in the game as a practice replay (free-play scoring, no streak change), the same as tapping a past day in the 📅 calendar. On today's page the button opens the real daily.
- 🔍 **Show the solution** reveals the answer for past days, with the starting tiles solid and the filled-in tiles softer. Today's answers stay hidden until the daily closes.
- Pages link to the previous and next day, have their own titles, descriptions, link previews and breadcrumbs, and are listed in a new `/daily/sitemap.xml` (referenced from robots.txt), so people searching for a past puzzle can find it.
- Color buttons ignore double-tap zoom on phones, so a quick tap right after a drag always lands. Developer: the multi-select phone test now waits out the browser's double-tap window (it failed on some days' boards).
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-11-25 — "Multi-select Notes"
- 🔲 Pencil notes in several tiles at once (player request, ticket #13: "multiple select"). With ✏️ Notes on, drag your finger or mouse across tiles, or Ctrl/Shift/⌘-click them on a computer, and they light up gold with a "N tiles selected" bar. Tap a color (or press its number) and that color's dot goes into every selected empty tile; tap it again and it comes out of all of them. 🧽 Erase (or Backspace) clears their notes. Tap a single tile, ✕ Done, or Esc to go back to one tile.
- Colors never get placed in a multi-selection, only pencilled, so a stray tap can't flood a row with one color. Notes stay unscored and survive a reload.
- On phones the board only captures drags while Notes is on; with Notes off the page scrolls as before.
- How to play, the in-game guide and README describe multi-select.
- Tests: `test/multisel.test.mjs` (unit) and `test/multisel-ui.test.mjs` (mouse drag, touch drag, Ctrl-click, keyboard, erase, reload).

## 2026-11-23 — "Replay"
- 🎞️ Watch your solve. After you win, tap **🎞️ Replay** on the result screen (or the Replay link under a solved board) and your whole solve plays back on a mini board in a few seconds, in the order you played it, with the clock running alongside. Tiles that were wrong at the time show dashed, hints get a gold ring, and the caption counts moves, fixes and hints. Long thinking pauses are shortened so the rhythm stays but nothing drags. It works for the daily, Free play, challenges and replays, and survives a reload. Boards started before this update have no recording, so they show no Replay button.
- 🐞 Every page now links to Feedback & bugs (player bug report, ticket #12: the Quick Draw footer had no bug report link). Quick Draw's footer matches the home page, and How to play, Printable puzzles, Version history and the 404 page share one site footer (it stays off printed worksheets).
- Developer: `npm run test:e2e` starts a local server and runs every browser/API test (the exploit test failed only because it needs a running server); the Rainbow Lines browser test no longer fails on boards where an earlier tile already finishes a column or box.

## 2026-11-20 — "Overdrive"
- ⚡ No more points cap (player question, ticket #11: "Why is there a points cap of 10,000 points?"). Scores used to stop at 2.5× par (Easy 1,250 · Medium 2,250 · Hard 3,750 · Expert 10,000), so a 3:00 Expert and a 2:30 Expert both showed 10,000. Now every second past that pace line still scores, on a gentler curve (Expert 3:00 ≈ 10,730, 2:30 ≈ 11,460). Scores below the line are unchanged.
- The win screen shows your **⚡ Overdrive +N** bonus with a glow when you beat the pace line.
- Times faster than the server's believable-solve floor (450 ms per empty tile) score as that floor, so the top possible score per size stays sane (Expert ≈ 17,900).
- Leaderboard scores that were stuck at the old cap were recomputed from their stored time, hints and clashes with the new formula.
- How to play has a new "How scoring works" section with par, base and pace line for every size (plus FAQ markup); the in-page guide links to it.

## 2026-11-18 — "Print & Play"
- 🖨️ New free printable worksheets at /printable/ (footer link, How to play guide). Pick Easy 4×4, Medium 5×5, Hard 6×6 or Expert 9×9, and 1, 2, 4 or 6 boards per sheet. Every board has one solution, and every tile carries a symbol so it reads in black and white and for colorblind players.
- Two styles: Full color, or Crayon (low ink), which prints the starting tiles as colored outlines with a color key so kids color in every tile. An answer key prints on its own page, and you can turn it off.
- Each printed puzzle has a short prismku.com/c/… link that opens that exact board in the game, and the sheet's address reproduces the same puzzles, so a teacher can share one sheet with a whole class.
- The page has search-friendly titles and FAQ markup and is in the sitemap.
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-11-16 — "Dare"
- ⚔️ Challenge a friend to your exact board. After a Free play solve, tap **⚔️ Dare a friend** (or Share result) for a link like `prismku.com/c/h1m0yjhs-162`. Whoever opens it gets the same puzzle, with your time to beat shown above the board, and their win screen says who was faster ("You beat their 1:23 by 2.4s!"). Their share line adds "⚔️ Challenge: beat 1:23 ✅".
- Challenge links get their own link preview in chats and social posts ("Can you beat 1:23 on this Prismku Hard 6×6?").
- Fair play: a challenge run is a normal ranked Free play run for someone seeing the board for the first time. If this device has already played that board, the run is practice (same rule as Fresh Start). Opening your own link just shows your solved board.
- How to play guide, in-game help and README describe challenge links.
- No new player tickets today; the one open GitHub issue is a third-party directory listing notice, not a game report.

## 2026-11-13 — "Fresh Start"
- ⟲ In Free play, Restart now starts the timer over, along with moves, hints and clashes (player idea, ticket #10). You've already seen that board, so a restarted run is marked practice: it shows your time and score but stays off the leaderboard and doesn't change your personal bests. Tap ✨ New for a ranked board. Today's daily keeps one clock, as before.
- The Restart button's tooltip, the confirm prompt, the win screen and the share line ("(practice)") say which kind of run it is; the How to play guide explains it.
- Ticket #10 (idea) shipped; no open GitHub issues.

## 2026-11-12 — "Quick Draw"
- ⚡ New Quick Draw reaction mode at /quick-draw/, linked from the home page. After a random 1.5 to 4.5 second wait, a 2×2 rainbow box appears with one tile empty; tap the one missing color. Time is shown to the millisecond (0.001 s). Tapping before the box shows is a false start, the first wrong color adds 1.000 s, and a second one ends the round.
- Personal best, last-5 average and a share line with the box as emoji. Set a nickname to join the Today and All-time leaderboards.
- The server deals every round, picks the wait, refuses an early reveal, stamps when it sent the board and when the answer came back, and rejects wrong colors, times under 0.100 s, and claims its own clock can't back up (shaved times are corrected to the server span minus network slack).
- How to play guide and in-game help describe Quick Draw.
- No new player tickets today, and no open GitHub issues; all earlier tickets are closed.

## 2026-11-11 — "Rainbow Lines"
- 🌈 Finish a row, column or box with every color exactly once and that line now shimmers, starting at the tile you just placed and rippling outward, with a short rising chime (more notes when one move completes two or three lines at once). It checks only the no-repeat rule, never the hidden answer, so it gives nothing away. Reduced-motion players get a steady white outline instead of the ripple.
- How to play guide and in-game help describe rainbow lines.
- No new player tickets today, and no open GitHub issues; all earlier tickets are closed.

## 2026-11-10 — "Spotlight"
- 🔦 Color spotlight. Pick a color in the palette, or tap a tile that already has one, and every tile of that color gets a ring while the empty tiles it can't go in (because their row, column or box already has it) fade out. The empty tiles that stay bright, tinted in that color, are the only places it can still go. A lone bright tile in a line is a sure move. It turns off when you let go of the color or solve the board.
- How to play guide and in-game help explain the spotlight.
- Ticket triage was skipped today because the database connection needs to be reconnected; no tickets were changed.

## 2026-11-09 — "Beat Your Best"
- ⏱️ Race your own record. Once you've solved a size, the Time box shows your personal best (PB) for it and glows green while you're ahead of it, then pulses gold in the final stretch (the last 15% or 15 seconds). Fall behind and it dims, but the PB stays there to chase next time.
- Beat your fastest time and the win screen says by how much ("⏱️ Fastest Hard yet, 0:12 quicker than your old best").
- How to play guide and the in-game help describe the pace glow. Reduced-motion players get the glow without the pulse.
- No new player tickets today; all earlier tickets are closed.

## 2026-11-08 — "Why Hints"
- 💡 Hints now explain themselves. Instead of just revealing a tile, a hint finds the next move plain logic can prove and says why: either that color is the only one that fits (the tiles holding every other color glow), or it's the only spot left for that color in a row, column or box (that line glows). Each hint teaches a move you can spot yourself next time. Wrong tiles are still fixed first, and hints still cost +15s.
- Offline play now caches every game module, not just the core ones.
- How to play guide describes explained hints.
- No new player tickets today; all earlier tickets are closed.

## 2026-11-07 — "Fill Notes"
- New ✨ **Fill all notes** button (keyboard F), shown while ✏️ Notes is on: pencils every color that still fits each empty tile, so big boards start with candidates instead of 50 manual taps. Then erase or place as you solve; placing a color still clears its dot from the row, column and box. No score penalty, since notes are never scored.
- How to play guide gains a “start big boards with Fill all notes” strategy tip.
- No new player tickets today; all earlier tickets are closed.

## 2026-11-06 — "Full Rainbow"
- Clear Easy, Medium, Hard and Expert on the same daily day for a **Full Rainbow** celebration on the win screen, a rainbow share line, and a matching result-card title.
- New 🏅 Full Rainbow achievement when the server sees all four daily sizes submitted that day.
- Calendar shows today’s rainbow progress (n/4) and a **Share streak** button for a spoiler-free streak brag.
- After a daily solve, the tip links the next unsolved size so you can finish the rainbow.

## 2026-11-05 — "Let Go"
- Fixed (ticket #7): painting with a color could stick on. After the first tile, the glowing border stayed and every touch kept placing that color, with no way out on a phone. Tap the glowing color again, or the “Painting … tap to stop” bar, to let go. Escape still clears it on a keyboard.
- Fixed (ticket #6): Restart stayed clickable after a solve. On free play it could wipe the tiles while leaving the board finished, so moves were refused. Restart now turns off once a board is solved. A board already stuck that way loads playable again.
- Feedback no longer promises an email reply (ticket #5). Fixes ship in the game and on the version history.
- If a player leaves an email, marking that ticket fixed sends one short note (noreply@prismku.com) and then never again. Tickets already done before this change are not mailed.

## 2026-11-03 — "Calendar"
- New 📅 Daily calendar (next to Free play, in the win dialog and after a solved daily): a weekday grid of every daily since launch with a colored dot for each size you solved, a glowing frame for today, and a rainbow tile when you cleared all four sizes. Shows your current and best daily streak.
- Replay missed dailies: tap any past day to play that day's puzzle for your current size as practice (free-play scoring; only today's daily counts for streaks and daily ranks). Replays show as hollow dots, and their share text and result card say "Daily #N replay".
- No new player tickets today; all earlier tickets are closed.

## 2026-11-02 — "Show Off"
- Fixed (ticket #4): "Share result" seemed to do nothing on desktop. The copy worked, but its confirmation toast was hidden behind the win dialog. Toasts now appear above dialogs, the button itself flashes "✓ Copied!", and browsers that block clipboard access fall back to a classic copy, or select the result text with a Ctrl+C prompt.
- New 🖼️ Image button on the win screen: a 1080×1080 rainbow result card (spoiler-free tile map, time, hints, clashes, score and a "Can you beat it?" link). Phones open the share sheet with the image attached; desktops download the PNG.

## 2026-11-01 (hotfix) — "Fair Clock" anti-cheat
- Closed an exploit in today's pause: you could look at the board, open a menu to pause, solve it on paper, then enter it in seconds. The clock now pauses only before a board has ever been shown (e.g. first-time players reading the how-to). Once you've seen a board it runs until solved — menus, hidden tabs, switching boards and reloads included.
- Server-side clock: the Worker stamps when each player first sees a board (`/api/play/start`) and when they first report a valid solution (`/api/play/finish`). A submitted time can't beat that server span (3s slack); faster claims are replaced by the server time. Times with no plausible server start, or faster than 450 ms per empty tile, are stored unranked and kept off leaderboards, records and speed badges. Migration `0003_play_clock.sql`.
- Frozen editions under /v/ are unchanged (archives never submit scores).

## 2026-11-01 — "Fair Clock"
- The clock now pauses whenever a dialog is open (how-to, leaderboards, profile, feedback) or the tab is hidden, and the board blurs while paused so it can't be studied off the clock. First-time players read the rules at 0:00 (ticket #3).
- Fixed (ticket #2): on Easy the first row could render shorter than the others, so the box divider cut through tiles instead of the gap. Rows are now always equal and dividers sit exactly between boxes on every size.
- New "How to play Rainbow Sudoku" guide at /how-to-play/ with rules, strategy tips and FAQ markup for search, linked from the footer and sitemap.

## 2026-10-31 — "Pencil Marks"
- New ✏️ Notes mode: drop tiny color dots in empty tiles to track candidates; placing a color wipes that dot from its row, column and box. Keyboard: N toggles, Shift+number marks. Notes are saved with your progress.
- Fixed (issue #2): switching board sizes could leave stale tiles painted over some rows until the next tap; each size now gets a fresh, paint-isolated board.
- Fixed (issue #1): leaderboard close button is now a larger, always-on-top target that closes reliably; quick tab switching no longer shows stale results; boards refresh right after you submit a score; ties sort by fastest time; the win dialog shows the board for the day you actually played; hint counts shown next to names.
- Mobile: the five game controls fit on one row on small phones.

## 2026-10-30 — Release 1: "First Light"
- Rainbow Sudoku core: Easy 4×4, Medium 5×5, Hard 6×6, Expert 9×9 with unique-solution generator.
- Daily puzzle shared worldwide (UTC), endless free play.
- Timer, moves, hints (+15s), clash highlighting (+3s), undo, restart, keyboard controls.
- Glowing tiles, rotating rainbow frame, shifting patterns, win wave + confetti, sound effects with toggle.
- Colorblind symbols, Classic/Neon/Pastel themes (Pro themes stubbed behind a flag).
- Spoiler-free emoji share grid.
- D1-backed nicknames, server-verified scores, daily/weekly/all-time leaderboards, achievements, community highlights.
- PWA manifest, offline service worker, OG card, SEO metadata, version archive.
- In-game feedback & bug reports (💬 button, footer link, win dialog): bug / idea / other, optional email, auto-attached context, stored in D1 (`feedback` table) with rate limiting and a honeypot.
