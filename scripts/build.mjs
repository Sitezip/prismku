// Build dist/: current game at /, frozen releases at /v/<day>/, /versions/ index, sitemap.
import { cpSync, mkdirSync, rmSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { injectFooter } from './site-footer.mjs';
const SITE = 'https://prismku.com';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('client', 'dist', { recursive: true });
// Evergreen SEO pages (not frozen into releases): pages/<slug>.html → /<slug>/
const pages = existsSync('pages') ? readdirSync('pages').filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)) : [];
for (const slug of pages) { mkdirSync(`dist/${slug}`, { recursive: true }); writeFileSync(`dist/${slug}/index.html`, injectFooter(readFileSync(`pages/${slug}.html`, 'utf8'))); }
writeFileSync('dist/404.html', injectFooter(readFileSync('client/404.html', 'utf8')));
const releases = existsSync('releases') ? readdirSync('releases').filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse() : [];
const meta = releases.map(d => JSON.parse(readFileSync(`releases/${d}/RELEASE.json`, 'utf8')));
for (const d of releases) cpSync(`releases/${d}`, `dist/v/${d}`, { recursive: true, filter: s => !s.endsWith('RELEASE.json') });
writeFileSync('dist/versions.json', JSON.stringify(meta, null, 2));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
mkdirSync('dist/versions', { recursive: true });
writeFileSync('dist/versions/index.html', injectFooter(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prismku version history — every edition of Rainbow Sudoku</title><meta name="description" content="Play every past edition of Prismku, the Rainbow Sudoku color puzzle, as it evolves day by day.">
<link rel="canonical" href="${SITE}/versions/"><link rel="icon" href="/img/favicon.svg">
<meta property="og:type" content="website"><meta property="og:site_name" content="Prismku"><meta property="og:title" content="Prismku version history — every edition of Rainbow Sudoku"><meta property="og:description" content="Play every past edition of Prismku, the Rainbow Sudoku color puzzle, as it evolves day by day."><meta property="og:url" content="${SITE}/versions/"><meta property="og:image" content="${SITE}/img/og.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Prismku version history"><meta name="twitter:description" content="Play every past edition of Prismku, the Rainbow Sudoku color puzzle."><meta name="twitter:image" content="${SITE}/img/og.png">
<style>body{margin:0;background:#120b2e;color:#f6f1ff;font:16px/1.5 system-ui,sans-serif}main{max-width:680px;margin:0 auto;padding:24px 16px}a{color:#ffd60a}
h1{background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent}
.card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:14px 16px;margin:12px 0}.card h2{margin:0 0 4px;font-size:18px}.tag{font-size:12px;background:#2ecc71;color:#062;border-radius:999px;padding:1px 8px;margin-left:6px}</style></head>
<body><main><h1>Prismku version history</h1><p>Prismku evolves every day. Each edition is frozen and still playable here. <a href="/">← Play the latest</a></p>
${meta.map((m, i) => `<div class="card"><h2><a href="/v/${m.day}/">${esc(m.day)} — ${esc(m.title)}</a>${i === 0 ? '<span class="tag">latest</span>' : ''}</h2><ul>${m.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('\n')}
</main><!--SITE-FOOTER--></body></html>`));
// Main sitemap: canonical, indexable pages only, each with a real <lastmod> (the day that page last changed).
// Frozen snapshots /v/<day>/ are left out on purpose: they declare canonical https://prismku.com/, and listing
// non-canonical URLs makes Search Console flag the sitemap. They stay linked from /versions/.
const SITEMAP = [
  ['/', 'daily', '1.0', '2026-12-25'],
  ['/color-sudoku/', 'weekly', '0.9', '2026-12-28'],
  ['/how-to-play/', 'weekly', '0.8', '2026-12-16'],
  ['/printable/', 'weekly', '0.8', '2026-11-23'],
  ['/learn/', 'monthly', '0.8', '2026-12-09'],
  ['/make/', 'monthly', '0.8', '2026-12-09'],
  ['/wrapped/', 'weekly', '0.7', '2026-12-09'],
  ['/x/', 'daily', '0.8', '2026-12-17'],
  ['/jigsaw/', 'daily', '0.8', '2026-12-17'],
  ['/blink/', 'daily', '0.8', '2026-12-17'],
  ['/rush/', 'daily', '0.8', '2026-12-17'],
  ['/quick-draw/', 'weekly', '0.7', '2026-12-17'],
  ['/daily/', 'daily', '0.8', null],
  ['/versions/', 'weekly', '0.4', releases[0] || null],
];
const todayUTC = new Date().toISOString().slice(0, 10);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITEMAP.map(([p, cf, pr, lm]) => { const m = p === '/daily/' ? todayUTC : lm; return `<url><loc>${SITE}${p}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}<changefreq>${cf}</changefreq><priority>${pr}</priority></url>`; }).join('\n')}\n</urlset>\n`);
console.log(`built dist/ with ${releases.length} release(s): ${releases.join(', ')}`);
