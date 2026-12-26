// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = 'e40a6f6b40', FILES = ["./", "manifest.webmanifest", "e40a6f6b40/alegreya-sans-500-a.woff2", "e40a6f6b40/alegreya-sans-500-b.woff2", "e40a6f6b40/alegreya-sans-700-a.woff2", "e40a6f6b40/alegreya-sans-700-b.woff2", "e40a6f6b40/alegreya-sans-800-a.woff2", "e40a6f6b40/alegreya-sans-800-b.woff2", "e40a6f6b40/barva.webp", "e40a6f6b40/boss.m4a", "e40a6f6b40/den.m4a", "e40a6f6b40/fx.webp", "e40a6f6b40/grenze-gotisch-600-a.woff2", "e40a6f6b40/grenze-gotisch-600-b.woff2", "e40a6f6b40/hra.css", "e40a6f6b40/hra.js", "e40a6f6b40/noc1.m4a", "e40a6f6b40/noc2.m4a", "e40a6f6b40/noc3.m4a", "e40a6f6b40/normala.webp", "e40a6f6b40/prohra.m4a", "e40a6f6b40/soumrak.m4a", "e40a6f6b40/svet.bin", "e40a6f6b40/svet.json", "e40a6f6b40/svitani.m4a", "e40a6f6b40/titul.m4a", "e40a6f6b40/tvare.webp", "e40a6f6b40/vyhra.m4a", "e40a6f6b40/zem.webp", "e40a6f6b40/zem_h.webp", "e40a6f6b40/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'hradba-' + V;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: f === './' ? 'reload' : 'default' })))).then(() => self.skipWaiting())));
// The version before stays one more time: a battle that is being played still needs its files.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hradba-') && k !== NAME).slice(0, -1).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') {
    // The page itself: newest when the net answers quickly, otherwise the stored one.
    e.respondWith(new Promise(ok => {
      let done = false; const give = r => { if (!done && r) { done = true; ok(r); } }, old = () => caches.match('./');
      setTimeout(() => void old().then(give), 1800);
      fetch(q, { cache: 'no-cache' }).then(r => (r.ok ? give(r) : old().then(o => give(o ?? r))), () => old().then(o => give(o ?? Response.error())));
    }));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r ?? fetch(q)));
});
