# Prismku marketing & growth log

Marketing is the main focus of the Mon/Wed/Fri noon (America/Denver) routine, per Jake on Dec 17, 2026.
Bug fixes and occasional features continue, but most runs should move distribution forward.

**Rules:** never submit external forms, post publicly, email anyone, or buy anything without Jake's explicit yes.
Prepare ready-to-paste copy and links; Jake submits or approves. Stay on the Cloudflare free tier.

## Baseline (Dec 17, 2026)
- Players: **6**
- Completed games: **490**
- Google-indexed pages: **2** (`/` and `/how-to-play/`). The newer mode pages are not indexed yet.
- Site traffic (Cloudflare, includes bots): ~5,150 uniques / 10,164 page views in the last 30 days.

## Existing listings
| Where | URL | Status (checked Dec 17, 2026) |
|---|---|---|
| itch.io (quasicodo) | https://quasicodo.itch.io/prismku | Live (200) |
| All the Dles | https://allthedles.com/games/prismku/ | **404 now.** Not in their sitemap either. It may never have been approved, or it was removed. Their rule: they only review games whose site links back to allthedles.com. Re-submitting means adding a link/badge to Prismku (Jake's call) and emailing them from /submit/. |
| GitHub | https://github.com/Sitezip/prismku | Public repo. Issue #5 is a third-party vetted.host listing notice, still open for Jake. |

## Google Search Console / Bing
- **Verified (checked Dec 18, 2026 via GSC API):** `sc-domain:prismku.com` is verified (`siteOwner`).
- **Sitemaps submitted Dec 17, 2026 (0 errors, 0 warnings):** `https://prismku.com/sitemap.xml` (13 URLs) and `https://prismku.com/daily/sitemap.xml` (49 URLs).
- **Indexing (checked Dec 18, 2026):** all 11 main pages (`/`, `/how-to-play/`, `/rush/`, `/quick-draw/`, `/learn/`, `/make/`, `/x/`, `/jigsaw/`, `/blink/`, `/wrapped/`, `/printable/`) report `PASS | Submitted and indexed`.
- **Search Analytics (Nov 27–Dec 25, 2026):** First organic Google Search impressions and clicks! **104 total impressions, 2 clicks** — ranking **#5.8** for `rainbow sudoku` (63 impr, 2 clicks, 3.2% CTR) and **#8.3** for `rainbow sudoku game` (28 impr, 0 clicks). Updated `/` title & meta description on Dec 25 to lift SERP CTR.
- Bing Webmaster Tools can import from Search Console whenever Jake wants.

## SEO work done Dec 17, 2026 (release "Found in Search")
Findings: every mode page was already in `sitemap.xml`, robots.txt was fine, and every page had a title, description, canonical and OG tags.
The home page and /how-to-play/ already linked to every page with plain `<a>` links. So the gap is discovery and authority, not broken markup.
Changes:
- `sitemap.xml`: added a real `<lastmod>` and a priority to every URL. Removed the 28 frozen `/v/<day>/` snapshots, which declare `canonical https://prismku.com/`. Listing non-canonical URLs gets flagged in Search Console. The snapshots are still linked from /versions/.
- `/daily/sitemap.xml`: added `<lastmod>`. Each past day uses the next day, when its answers appear; today uses today.
- /rush/ and /quick-draw/: added WebApplication + FAQ JSON-LD.
- /versions/: added the missing OG/Twitter tags.
- Footers on every mode page (/rush/, /quick-draw/, /learn/, /make/, /x/, /jigsaw/, /blink/, /wrapped/) now link to every other mode.

## Directory submission queue (verified Dec 17, 2026; all free; Jake submits)
| # | Directory | Submission URL | Notes |
|---|---|---|---|
| 1 | The Dles (aukspot, 800+) | https://tally.so/r/mOKOea | Suggested route in the github.com/aukspot/dles README. Prismku is not listed yet. |
| 2 | DLES.gg (1,366 dles) | https://dles.gg/submit-game | Category: Numbers and Logic. Choose "I'm the maker". |
| 3 | Listdle | https://listdle.com/submit/ | Only needs the URL; tick "I made this game". Review takes about a week. |
| 4 | DlesList (500+) | https://dleslist.com/submit | Category: Math & Logic. Must be daily and need no account. |
| 5 | WordleLike.games | https://wordlelike.games/submit/ | Category: Logic & deduction (or Color, shapes & art). Badge is optional. Links are nofollow. |
| 6 | All the Dles | https://allthedles.com/submit/ | Needs a link back to allthedles.com on Prismku first (Jake decides), then an email. |
| 7 | IgnLab GameHub (indie browser games) | https://gamehub.ignlab.net/submit | Genre: Puzzle. Link-out only. |
| 8 | Dailydles | https://dailydles.com/submit | Low odds: asks for "two independent signs of real players". Try after launches bring traffic. |

Not usable: wordleverse.com/submit is a parked domain. dailydozengames.com did not respond.

### Ready-to-paste copy
**Name:** Prismku: Rainbow Sudoku

**URL:** https://prismku.com/

**Tagline / one-liner (≤160 chars):**
Sudoku with colors instead of numbers: a free daily color logic puzzle, 4×4 to 9×9, the same for everyone, no sign-up.

**Short description (~160 chars):**
Rainbow Sudoku daily: fill the grid with colors so none repeats in a row, column or box. Free, no sign-up, plus Jigsaw, X, memory and speed modes.

**Full description:**
Prismku is Rainbow Sudoku, a daily logic puzzle that swaps Sudoku's numbers for bright colors. Fill every empty tile so no color repeats in any row, column or bold box. A new daily arrives every day at midnight UTC with four boards, from a gentle 4×4 to an Expert 9×9, and everyone gets the same boards. Every puzzle has exactly one solution and can be solved by logic alone. Stuck? Prism Academy teaches the two moves that solve every board. There are also variants: Prism Jigsaw (puzzle-piece regions), Prism X (diagonals count too), Prism Blink (solve from memory), Rainbow Rush (a 2-minute time attack with a daily leaderboard) and Quick Draw (a millisecond color reaction test). You can print worksheets or make your own puzzle in Prism Studio. It's free, works on phones, needs no account and uses no tracking cookies. A colorblind mode adds symbols to every color.

**Categories:** Math & Logic / Numbers and Logic / Logic & deduction / Puzzle
**Tags:** daily puzzle, sudoku, color sudoku, rainbow sudoku, logic puzzle, brain teaser, no sign-up, mobile friendly, colorblind mode
**Developer:** Prismku (Jake Graff)
**Assets:** OG image https://prismku.com/img/og.png (1200×630), icon https://prismku.com/img/icon-512.png

## Launch sequence (upcoming Mon/Wed/Fri runs; drafts only until Jake says yes)
| Run | Channel | Status |
|---|---|---|
| Fri Dec 18 | Directory submissions: finalize copy, give Jake the queue links; check Search Console status | prepared (sent to Jake Dec 18) |
| Mon Dec 21 | Hacker News: Show HN draft + regular link-post fallback (see Hacker News section) | drafted (Dec 21) |
| Wed Dec 23 | r/WebGames — **skipped** (Rule P5 explicitly bans AI-generated games/code/posts); pivoted to **r/SideProject** post draft | drafted (Dec 23) |
| Fri Dec 25 | On-site SEO CTR tune-up (`/` title & meta description from first GSC data) + **r/puzzles** stickied self-promo comment draft | shipped + drafted (Dec 25) |
| Mon Dec 28 | r/sudoku — **skipped** (Rule 2 mod update explicitly bans app/site announcement & user-acquisition posts); drafted **Product Hunt** launch kit + shipped `/color-sudoku/` interactive SEO landing page | shipped + drafted (Dec 28) |
| Wed Dec 30 | **r/playmygame** playtest/feedback post + on-site internal linking to /color-sudoku/ | shipped + drafted (Dec 30) |
| Fri Jan 1 | **AlternativeTo** listing kit (Reddit JSON/rules blocked from the box today, so no new subreddit); noted itch.io AI-disclosure rule | drafted (Jan 1) |
| Ongoing | Puzzle/"-dle" directories from the queue; on-site growth (share hooks, indexing checks) | ongoing |

Update this table as each step is drafted or done so later runs don't repeat work.

## Hacker News
- **History:** On Nov 3, 2026 the scheduled Show HN from Jake's HN account **quasicodo** was rejected by HN, which was temporarily blocking Show HN posts from newer accounts. Nothing was posted. Jake was offered a regular link post (no "Show HN" prefix) as an alternative and didn't take it up.
- **Checked Dec 21, 2026:** quasicodo still has **1 karma** and no visible submissions, so another Show HN from it will probably be blocked again. A regular link submission may still work but could be flagged or sink with no votes. Don't farm karma or ask for upvotes (HN treats that as manipulation).
- **Best odds:** Jake posts from an older, established HN account if he has one. Otherwise try the regular link post from quasicodo on a weekday morning US time (about 6–9 AM MT), and stay around to answer comments.

### Draft A: Show HN (use if Show HN is accepted)
- **Submit URL:** https://news.ycombinator.com/submit
- **Title:** Show HN: Prismku – Rainbow Sudoku, a daily color logic puzzle
- **URL:** https://prismku.com/
- **First comment (post right after submitting):**

I built Prismku, a Sudoku where the numbers are replaced by colors. You fill the grid so no color repeats in any row, column or bold box. There's a new daily every day at midnight UTC, and everyone in the world gets the same four boards: Easy 4×4, Medium 5×5 (a pure Latin square, rows and columns only), Hard 6×6 and Expert 9×9.

Every puzzle is generated to have exactly one solution that logic alone can reach, so there's no guessing. If you're stuck, Prism Academy walks through the two moves that solve every board.

Since launch I've added variants: Prism Jigsaw (irregular puzzle-piece regions), Prism X (both diagonals must also hold every color), Prism Blink (the starting colors glow, then blink out, and you solve from memory), Rainbow Rush (clear as many boards as you can in 2 minutes) and Quick Draw (a millisecond reaction test). There's also Prism Studio, where you paint your own puzzle and the page checks live that it has exactly one solution.

It's a Cloudflare Worker with a D1 (SQLite) database for scores and leaderboards. There's no sign-up, no ads and no tracking cookies, and a colorblind mode puts a symbol on every color. The source is public at https://github.com/Sitezip/prismku.

I'd love feedback on difficulty balance, the variants, and anything that feels off on mobile.

### Draft B: regular HN link post (fallback if Show HN is blocked)
- **Submit URL:** https://news.ycombinator.com/submit
- **Title:** Prismku: Rainbow Sudoku, a daily color logic puzzle
- **URL:** https://prismku.com/
- **Text (optional, if the form offers it):** Sudoku with colors instead of numbers. One shared daily, four boards from 4×4 to 9×9, free and no sign-up. I built it and would welcome feedback.

## Reddit
- **r/WebGames — skipped (checked Dec 23, 2026):** Rule P5 ("No AI-generated games or AI-training games") explicitly forbids games prompted into existence or built with AI-generated code/posts. Do not submit Prismku there.
- **r/InternetIsBeautiful — skipped (checked Dec 23, 2026):** Rule 3 explicitly bans webgames, quizzes, and puzzles.
- **r/SideProject (920K members) — drafted Dec 23, 2026:** Welcomes side-project launches, tech stack details, and feedback requests with no karma/account-age minimum. Best posted as a maker asking for honest feedback (not ad copy) and replying to comments.

### Draft: r/SideProject
- **Submit URL:** https://www.reddit.com/r/SideProject/submit?type=TEXT
- **Title:** I built Prismku, a free daily Rainbow Sudoku (colors instead of numbers) on Cloudflare Workers + D1
- **Body:**

I've been building **Prismku** (https://prismku.com/), a free browser logic puzzle that swaps Sudoku's numbers for colors. Every row, column, and bold box has to hold each color once.

A new daily drops at midnight UTC with four shared boards — Easy 4×4, Medium 5×5 (a pure Latin square), Hard 6×6, and Expert 9×9. Every board is generated to have a single logic-only solution (no guessing), and there's a short interactive guide (Prism Academy) that teaches the two moves needed to solve any board.

Over the past month I also added a few twists:
- **Prism Jigsaw** (irregular puzzle-piece regions)
- **Prism X** (both diagonals count too)
- **Prism Blink** (starting colors flash, then hide so you solve from memory)
- **Rainbow Rush** (2-minute time attack) and **Quick Draw** (millisecond color reaction test)
- **Prism Studio** (paint your own puzzle with live single-solution checking) + printable worksheets

**Stack:** Plain JS/CSS/HTML served from a Cloudflare Worker with D1 (SQLite) for scores, daily streaks, and leaderboards — all running on the free tier. No sign-up, no ads, no tracking cookies, and a colorblind mode that puts a distinct symbol on every color. Source is open on GitHub (https://github.com/Sitezip/prismku).

We just passed 530 completed games (400 daily solves) from a tiny group of early players, and I'd love honest feedback from folks here:
1. Does the first-time onboarding make sense without reading a manual?
2. How does the difficulty jump from 6×6 to 9×9 feel on mobile?
3. Which mode hooked you fastest (or felt unnecessary)?


### Draft: r/puzzles (stickied self-promo thread)
- **Rule check (Dec 25, 2026):** r/puzzles Rule 1 ("No spam") requires links to apps/games to go in the stickied self-promo thread rather than standalone posts.
- **Submit URL:** https://www.reddit.com/r/puzzles/comments/1ypspdu/promote_your_project_in_this_thread/
- **Comment (ready to paste):**

**Prismku — Rainbow Sudoku** (https://prismku.com/)

A free daily color logic puzzle: Sudoku with colors instead of numbers, playable in the browser with no account, no ads, and no tracking cookies.

Every day at midnight UTC there are four shared boards — Easy 4×4, Medium 5×5 (Latin square), Hard 6×6, and Expert 9×9 — all verified to have a single logic-only solution (no guessing). If you want more twists, there's also:
- **Prism Jigsaw** (irregular puzzle-piece regions, 5×5 to 9×9)
- **Prism X** (both long diagonals count too)
- **Prism Blink** (starting colors flash, then hide so you solve from memory)
- **Rainbow Rush** (2-minute time attack) & **Prism Studio** (paint your own puzzle with live unique-solution checking)

Includes a colorblind symbol mode, pencil notes, and printable worksheets. Would love any feedback from puzzle folks here!

## Product Hunt
- **Submit URL:** https://www.producthunt.com/posts/new (sign in with a personal Product Hunt account; no hunter needed)
- **Best timing:** Schedule for 12:01 AM PT on a Tuesday, Wednesday, or Thursday, and stick around for the first few hours to reply to comments.
- **Name:** Prismku
- **Link:** https://prismku.com/
- **Tagline (57/60 chars):** Daily Rainbow Sudoku — pure-logic color puzzles, zero ads
- **Description (256/260 chars):** Prismku is Sudoku with colors instead of numbers. Play four fresh daily Color Sudoku boards (4×4, 5×5, 6×6, 9×9) plus six variants — Jigsaw, X, Blink memory mode, 2-minute Rainbow Rush, Quick Draw, and Prism Studio — free in your browser with no sign-up.
- **Topics (3):** Games, Puzzle Games, Productivity (or Free / Open Source)
- **Pricing:** Free
- **Assets:**
  - Thumbnail / Icon (512×512): https://prismku.com/img/icon-512.png
  - Gallery image 1 (1200×630): https://prismku.com/img/og.png
  - Gallery image 2 (Prism Jigsaw): https://prismku.com/img/og-jigsaw.png
  - Gallery image 3 (Prism X): https://prismku.com/img/og-x.png
  - Gallery image 4 (Prism Blink): https://prismku.com/img/og-blink.png
  - Gallery image 5 (Prism Studio): https://prismku.com/img/og-make.png
- **First maker comment (post right after launching):**

Hey Product Hunt! I built Prismku because Sudoku never actually uses math — the digits 1–9 are just labels, and swapping them for colors turns the puzzle into a fast, visual pattern game.

Every day at midnight UTC, everyone gets the same four daily boards: Easy 4×4, Medium 5×5 (a pure Latin square), Hard 6×6, and Expert 9×9. Every board is generated to have a single unique solution reachable by logic alone — no guessing.

A few things I've added since launch:
- **Six variants:** Prism Jigsaw (irregular regions), Prism X (diagonals), Prism Blink (solve from memory after the clues blink out), Rainbow Rush (2-minute speed run), Quick Draw (reaction test), and Prism Studio (paint and share your own puzzle with live unique-solution checking).
- **Accessible & lightweight:** Colorblind mode adds a distinct symbol to every color tile. No sign-up, no ads, no tracking cookies, and it works offline once loaded.
- **Open source:** Built on Cloudflare Workers + D1; code is at https://github.com/Sitezip/prismku.

You can try a 10-second 4×4 mini-board right on https://prismku.com/color-sudoku/ or jump straight into today's daily at https://prismku.com/. Would love your feedback on the difficulty curve and which variant you enjoy most!

## r/playmygame
- **Draft only — not posted.** Verified 2026-12-30 from https://www.reddit.com/r/playmygame/about/rules.json, the subreddit sidebar, and its wiki (guidelines, flairs, example).
- **Submit URL:** https://www.reddit.com/r/playmygame/submit?type=TEXT — the sidebar recommends using the community page's custom **Make a Post** button at https://www.reddit.com/r/playmygame/. Choose text post.
- **Flair:** `[Web]` (browser games that work on both PC and mobile). The wiki notes that flair can also be added by editing the post after publishing.
- **Rules:** Fully free and playable now; direct game link first; disclose that you're the developer; be truthful about AI (AI is not banned); no game-collection sites. Wait one month before reposting. Wiki recommends at least one image or video and 350+ words.
- **Before posting:** Use an established Reddit account and participate in the community. The pinned notice suggests roughly 100 post karma and 100 comment karma, because Reddit often filters links from new accounts. After posting, check https://www.reddit.com/r/playmygame/new for visibility.
- **Image:** https://prismku.com/img/og.png (1200×630), or attach a fresh screenshot of the board.

**Title:** I made Prismku, a free Rainbow Sudoku game that uses colors instead of numbers (web, mobile + PC)

**Body:**

Play it here: https://prismku.com/

Hi! I'm the developer of Prismku, a free puzzle game that runs in your browser on both computers and phones. You can play the full game right now with no download and no account.

Prismku is Sudoku with colors instead of numbers. You fill the empty tiles so that no color repeats in a row, a column, or an outlined box. Tap a tile and then a color to place it. Filled rows shimmer, and the board uses glowing tiles, but the solving itself is the same kind of logic you'd use in regular Sudoku. There's no math at all.

Every day at midnight UTC, everyone gets the same four puzzles:
- Easy 4×4
- Medium 5×5, which checks rows and columns only
- Hard 6×6
- Expert 9×9

Each puzzle has exactly one solution, and every one can be solved by logic without guessing. If you want more after the daily, Free play generates unlimited boards.

There are a few variations if you want something different. Prism Jigsaw uses irregular puzzle-piece regions, and Prism X adds both long diagonals as extra constraints. In Prism Blink, the starting colors disappear after a few seconds and you solve from memory. Rainbow Rush is a two-minute time attack. Prism Studio lets you paint your own puzzle, checks that it has one solution, and gives you a link to share with friends.

For anyone new to Sudoku, there's a short set of interactive lessons, plus notes, hints that explain why a move is right, and undo. Colorblind mode adds a different symbol to every color. The game has no ads or tracking cookies. I built it with plain JavaScript, HTML and CSS, and the source code is public on GitHub: https://github.com/Sitezip/prismku

If you only have a few seconds, you can try a tiny interactive 4×4 board here: https://prismku.com/color-sudoku/

I'd really appreciate feedback on a few things:
1. Did the rules click for you right away, or was anything confusing?
2. How does the board feel on a phone, especially the 9×9 one?
3. Are the animations and sounds pleasant or distracting?

Thanks for trying it, and I'm happy to answer any questions!

## AlternativeTo (drafted Jan 1, 2027)
- **Status:** Draft only — not submitted. Prismku has no AlternativeTo page yet (`/software/prismku/` → 404, checked Jan 1, 2027).
- **Why:** ~2.1M monthly visits; listed apps appear on the "alternatives to X" pages people already search. Link is nofollow, so this is for visitors, not SEO. Free queue can take a long time (optional paid priority review exists — **do not buy**).
- **How (Jake, ~10 min):** sign in at https://alternativeto.net (Google/GitHub/email; email must be verified) → user menu → **Suggest new application** (https://alternativeto.net/manage-item). After approval, on each target page use **Contribute to this page → Suggest Alternatives** to add Prismku.
- **Alternative to:** Sudoku & Variants (https://alternativeto.net/software/sudoku-and-variants-by-logic-wiz/), Wordle (https://alternativeto.net/software/wordle-game/), LibreSudoku (https://alternativeto.net/software/libresudoku/about/), Sudoku: 9x9 Logic Puzzles (https://alternativeto.net/software/sudoku-9x9-logic-puzzles/about/).
- **Name:** Prismku — Rainbow Sudoku
- **Website:** https://prismku.com/
- **Platforms:** Online / Web (also works as an installable PWA on Android/iPhone)
- **License / pricing:** Free (no ads, no account, no tracking cookies)
- **Category:** Games → Puzzle
- **Short description (≤140):** Sudoku with colors instead of numbers. A free daily color logic puzzle, 4×4 to 9×9, the same for everyone. No sign-up.
- **Long description:**
  Prismku is Rainbow Sudoku: the classic logic puzzle with bright colors instead of digits. Fill every empty tile so no color repeats in any row, column or bold box. A new Daily arrives at midnight UTC with four boards, from a gentle 4×4 to an Expert 9×9, and everyone in the world gets the same boards, so you can compare times on the leaderboard and share a spoiler-free result grid.

  Every puzzle has exactly one solution and can be solved by logic alone. Prism Academy teaches the two techniques that crack every board. Variants include Prism Jigsaw (irregular regions), Prism X (diagonals count), Prism Blink (solve from memory), Rainbow Rush (a 2-minute time attack) and Quick Draw (a color reaction test). You can also print worksheets, browse the full daily archive, or build your own puzzle in Prism Studio. It runs in any browser, works offline as an app, and a colorblind mode adds a symbol to every color.
- **Features (tags):** daily-puzzle, sudoku, color-sudoku, logic-puzzle, brain-training, no-registration-required, colorblind-friendly, works-offline, leaderboard, printable
- **Icon:** https://prismku.com/img/icon-512.png (square, ≥280 px) · **Screenshot/OG:** https://prismku.com/img/og.png plus mode cards under https://prismku.com/img/og-*.png
- **Side note (itch.io):** itch.io's quality guidelines ask projects to fill in the **AI Disclosure** section on the edit page (graphics/sound/text/code asked separately); worth checking on https://itch.io/game/edit/5276473 so the listing isn't pulled.

## Run log
- **2026-12-18 (Fri noon):** 0 open feedback tickets (ticket #14 fixed Dec 17); GitHub #5 (Vetted notice) still open. Live site healthy; crossed **500 completed games** (500 scores, 362 daily solves, 6 players, 12 Rush runs, 240 Quick Draw rounds, 1–2 DAU). Confirmed GSC `sc-domain:prismku.com` verified, both sitemaps clean, all 11 main pages indexed (0 impressions yet). Re-verified top 5 directory submission URLs and handed Jake the ready-to-paste directory submission kit. No game code changes, so no `/v/` snapshot needed.
- **2026-12-21 (Mon noon):** 0 new feedback tickets (all 13 done); GitHub #5 (Vetted notice) still open. Live site healthy (latest build 7ad036b succeeded). Stats: 526 completed games (388 daily solves), 276 plays, 6 players, 2–5 active players/day over the last week (Dec 19–20 had 3 score-submitters/day). Prepared the Hacker News launch: Show HN draft plus a regular link-post fallback, because the Nov 3 Show HN from quasicodo was rejected and the account still has 1 karma. Docs-only change, so no `/v/` snapshot.
- **2026-12-23 (Wed noon):** 0 new feedback tickets (all 13 done); GitHub #5 (Vetted notice) still open. Live site healthy (Daily #54, latest deploy 2026-12-21 succeeded). Stats: **538 completed games** (+12 since Dec 21; **400 daily solves** milestone), 244 Quick Draw rounds, 6 players, 1–3 DAU over the past 10 days. Checked r/WebGames rules and skipped it due to Rule P5 (bans AI-generated games/code/posts); also ruled out r/InternetIsBeautiful (Rule 3 bans webgames/puzzles). Pivoted to **r/SideProject** (920K members) and drafted a ready-to-post launch + feedback thread. Docs-only change, so no `/v/` snapshot.
- **2026-12-25 (Fri noon):** 0 new feedback tickets (all 14 done); GitHub #5 (Vetted notice) still open. Live site healthy (Daily #56, latest deploy 2026-12-23 succeeded). Stats: **555 completed games** (+17 since Dec 23; **417 daily solves**), 244 Quick Draw rounds, 6 players, 1–3 DAU (2 active players today on Christmas Day, 8 games completed, new Hard record 4,780 pts by `e33`). **First GSC search data:** 104 impressions, 2 clicks (`rainbow sudoku` pos 5.8, `rainbow sudoku game` pos 8.3). Shipped release `2026-12-25` ("Click Magnet") updating `/` `<title>`, meta description, and OG/Twitter titles to lift SERP CTR, frozen to `/v/2026-12-25/`. Also verified r/puzzles Rule 1 and drafted a ready-to-paste comment for the stickied "Promote your project in this thread" post.
- **2026-12-28 (Mon noon):** 0 new feedback tickets (all 13 rows through #14 done); GitHub #5 (Vetted notice) still open. Live site healthy (Daily #59, latest deploy 2026-12-25 succeeded). Stats: **566 completed games** (+11 since Dec 25; **428 daily solves**, +11), 10 Rush runs, 244 Quick Draw rounds, 6 players, 1–3 DAU over the past 14 days (new Easy record 1,384 pts by `e33` on Dec 27). **GSC surge:** **541 impressions, 9 clicks** (1.7% CTR, avg pos 6.6 — up from 104 imp / 2 clicks on Dec 25; `/how-to-play/` drove 7 of 9 clicks at 2.8% CTR, pos 5.7; `rainbow sudoku` 128 imp / 2 clicks / pos 6.1, `rainbow sudoku game` 76 imp / pos 8.2, 0 impressions yet for `color sudoku`). Shipped release `2026-12-28` ("Color Playground") adding `/color-sudoku/` with an interactive 4×4 Color Sudoku mini-puzzle, FAQPage + WebApplication schema, sitemap entry, and footer links, frozen to `/v/2026-12-28/`. Checked `r/sudoku` Rule 2 (bans app/site announcement & user-acquisition posts) and skipped it; drafted a complete ready-to-paste **Product Hunt** launch kit.
- **2026-12-30 (Wed noon):** 0 new feedback tickets (all through #14 done); GitHub #5 (Vetted notice) still open. Live site healthy (Daily #61, previous deploy 34364c5 succeeded). Stats: **578 completed games** (+12 since Dec 28; **440 daily solves**, +12), 10 Rush runs, 244 Quick Draw rounds, 6 players; DAU by completed scores 1 (Dec 28), 1 (Dec 29), 2 (Dec 30). **GSC:** **637 impressions, 12 clicks** (1.9% CTR, avg pos 6.7 — up from 541 / 9); `/how-to-play/` 296 imp / 10 clicks, `/` 315 imp / 2 clicks; `rainbow sudoku` 140 imp / 2 clicks / pos 6.0, `rainbow sudoku game` 87 imp / 0 clicks / pos 8.3, `sudoku rainbow` 7 imp / pos 4.0; still 0 impressions for `color sudoku`. `/color-sudoku/` was unknown to Google and missing from the homepage and every mode page. Shipped release `2026-12-30` ("Connected Colors"): added `/color-sudoku/` links to the homepage and all eight mode-page footers plus contextual links from `/`, `/how-to-play/` and `/learn/`; updated `/how-to-play/` snippet and added beginner strategy content to `/color-sudoku/`; frozen to `/v/2026-12-30/`. Verified **r/playmygame** rules and drafted a ready-to-post playtest/feedback post for Jake. Nothing posted externally.
- **2027-01-01 (Fri noon):** 0 new feedback tickets (all 13 rows through #14 done); GitHub #5 (Vetted notice) still open. Live site healthy (Daily #63, previous deploy 80eebaf on Dec 30 succeeded; all key pages 200). Stats: **594 completed games** (+16 since Dec 30; **456 daily solves**, +16), 10 Rush runs, 244 Quick Draw rounds, 6 players; DAU by completed scores 2 (Dec 30), 2 (Dec 31), 2 (Jan 1) with 8 games each day; new records by `e33`: Hard 5,026 and Easy 1,403. **GSC** (Oct 1–Jan 1, fresh data): **695 impressions, 12 clicks** (avg pos 6.9); `/how-to-play/` 326 imp / 10 clicks / pos 5.7, `/` 335 imp / 2 clicks; `rainbow sudoku` 148 imp / 2 clicks / pos 6.0, `rainbow sudoku game` 97 imp / 0 clicks / pos 8.4; still no `color sudoku` impressions (`/color-sudoku/` not in results yet). Reddit's JSON/rules endpoints returned HTML blocks from the box, so no new subreddit was vetted. Drafted a ready-to-paste **AlternativeTo** listing kit and noted itch.io's AI-disclosure ask. Docs-only change, so no `/v/` snapshot. Nothing posted externally.
