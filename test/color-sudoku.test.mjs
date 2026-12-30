// Tests for /color-sudoku/ SEO landing page & interactive 4x4 mini-puzzle.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MARKER } from '../scripts/site-footer.mjs';

const html = readFileSync('pages/color-sudoku.html', 'utf8');
assert.ok(html.includes('<link rel="canonical" href="https://prismku.com/color-sudoku/">'), 'canonical URL');
assert.ok(html.includes('"@type":"FAQPage"'), 'FAQPage JSON-LD');
assert.ok(html.includes('Color Sudoku') && html.includes('Colour Sudoku') && html.includes('Rainbow Sudoku'), 'target keywords');
assert.ok(html.includes(MARKER), 'shared site footer marker');

// Validate embedded 4x4 mini-puzzle solution & unique-single blanks
const solMatch = html.match(/const SOL = \[([0-9,\s]+)\]/);
const blanksMatch = html.match(/const BLANKS = new Set\(\[([0-9,\s]+)\]\)/);
assert.ok(solMatch && blanksMatch, 'embedded SOL and BLANKS present');
const SOL = solMatch[1].split(',').map(s => Number(s.trim()));
const BLANKS = blanksMatch[1].split(',').map(s => Number(s.trim()));
assert.equal(SOL.length, 16, '4x4 solution has 16 cells');
assert.ok(BLANKS.length >= 4, 'at least 4 interactive blanks');

for (let i = 0; i < 4; i++) {
  const row = new Set(SOL.slice(i * 4, i * 4 + 4));
  const col = new Set([0, 1, 2, 3].map(r => SOL[r * 4 + i]));
  const br = Math.floor(i / 2) * 2, bc = (i % 2) * 2;
  const box = new Set([SOL[br * 4 + bc], SOL[br * 4 + bc + 1], SOL[(br + 1) * 4 + bc], SOL[(br + 1) * 4 + bc + 1]]);
  assert.equal(row.size, 4, `row ${i} valid`);
  assert.equal(col.size, 4, `col ${i} valid`);
  assert.equal(box.size, 4, `box ${i} valid`);
}

// Each blank should be uniquely forced by its row/col/box peers
const blankSet = new Set(BLANKS);
for (const idx of BLANKS) {
  const r = Math.floor(idx / 4), c = idx % 4;
  const br = Math.floor(r / 2) * 2, bc = Math.floor(c / 2) * 2;
  const used = new Set();
  for (let i = 0; i < 16; i++) {
    if (i === idx || blankSet.has(i)) continue;
    const rr = Math.floor(i / 4), cc = i % 4;
    if (rr === r || cc === c || (Math.floor(rr / 2) * 2 === br && Math.floor(cc / 2) * 2 === bc)) used.add(SOL[i]);
  }
  const cands = [0, 1, 2, 3].filter(v => !used.has(v));
  assert.deepEqual(cands, [SOL[idx]], `blank ${idx} uniquely forced`);
}

const buildSrc = readFileSync('scripts/build.mjs', 'utf8');
assert.ok(buildSrc.includes("'/color-sudoku/'"), 'sitemap includes /color-sudoku/');
// Google had not discovered /color-sudoku/; every game page must link to it.
for (const f of ['client/index.html', ...['blink', 'jigsaw', 'learn', 'make', 'quick-draw', 'rush', 'wrapped', 'x'].map(d => 'client/' + d + '/index.html')]) {
  const footer = readFileSync(f, 'utf8').match(/<footer[\s\S]*?<\/footer>/)?.[0] || '';
  assert.ok(footer.includes('href="/color-sudoku/"'), f + ' footer links to Color Sudoku');
}
for (const f of ['client/index.html', 'client/learn/index.html', 'pages/how-to-play.html']) {
  const main = readFileSync(f, 'utf8').split('<footer')[0];
  assert.ok(main.includes('href="/color-sudoku/"'), f + ' has a contextual Color Sudoku link');
}
for (const f of ['pages/color-sudoku.html', 'pages/how-to-play.html']) {
  for (const m of readFileSync(f, 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
}
console.log('color-sudoku tests ok');
