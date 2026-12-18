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
- **Search Analytics (Nov 18–Dec 18, 2026):** 0 clicks / 0 impressions so far — external links and directory listings are now the main growth bottleneck.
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
| Mon Dec 21 | Show HN draft ("Show HN: Prismku – Rainbow Sudoku, a daily color logic puzzle") | planned |
| Wed Dec 23 | r/WebGames post draft (follow their rules: web-playable, no signup) | planned |
| Mon Dec 28 | r/puzzles post draft | planned |
| Wed Dec 30 | r/sudoku post draft (check self-promo rules first) | planned |
| Jan 2027 | Product Hunt launch draft (needs Jake's PH account) | planned |
| Ongoing | Puzzle/"-dle" directories from the queue; on-site growth (share hooks, indexing checks) | ongoing |

Update this table as each step is drafted or done so later runs don't repeat work.

## Run log
- **2026-12-18 (Fri noon):** 0 open feedback tickets (ticket #14 fixed Dec 17); GitHub #5 (Vetted notice) still open. Live site healthy; crossed **500 completed games** (500 scores, 362 daily solves, 6 players, 12 Rush runs, 240 Quick Draw rounds, 1–2 DAU). Confirmed GSC `sc-domain:prismku.com` verified, both sitemaps clean, all 11 main pages indexed (0 impressions yet). Re-verified top 5 directory submission URLs and handed Jake the ready-to-paste directory submission kit. No game code changes, so no `/v/` snapshot needed.
