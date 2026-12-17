// Minimal network-first service worker: offline play for the current release only.
const CACHE = 'prismku-2026-12-17';
const CORE = ['/', '/app.js', '/puzzle.js', '/config.js', '/notes.js', '/multisel.js', '/logic.js', '/gesture.js', '/rainbow.js', '/pace.js', '/spotlight.js', '/sweep.js', '/challenge.js', '/replay.js', '/quickdraw.js', '/printable.js', '/archive.js', '/quick-draw/', '/quick-draw/qd.js', '/rush.js', '/rush/', '/rush/rp.js', '/learn.js', '/learn/', '/learn/lp.js', '/studio.js', '/make/', '/make/mp.js', '/wrapped.js', '/wrapped/', '/wrapped/wp.js', '/xmode.js', '/x/', '/x/xp.js', '/jigsaw.js', '/jigsaw/', '/jigsaw/jp.js', '/blink.js', '/blink/', '/blink/bp.js', '/styles.css', '/img/logo.svg', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/v/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
