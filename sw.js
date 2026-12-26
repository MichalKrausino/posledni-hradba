// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '34febe304b', FILES = ["./", "manifest.webmanifest", "34febe304b/alegreya-sans-500-a.woff2", "34febe304b/alegreya-sans-500-b.woff2", "34febe304b/alegreya-sans-700-a.woff2", "34febe304b/alegreya-sans-700-b.woff2", "34febe304b/alegreya-sans-800-a.woff2", "34febe304b/alegreya-sans-800-b.woff2", "34febe304b/barva.webp", "34febe304b/boss.m4a", "34febe304b/den.m4a", "34febe304b/fx.webp", "34febe304b/grenze-gotisch-600-a.woff2", "34febe304b/grenze-gotisch-600-b.woff2", "34febe304b/hra.css", "34febe304b/hra.js", "34febe304b/noc1.m4a", "34febe304b/noc2.m4a", "34febe304b/noc3.m4a", "34febe304b/normala.webp", "34febe304b/prohra.m4a", "34febe304b/soumrak.m4a", "34febe304b/svet.bin", "34febe304b/svet.json", "34febe304b/svitani.m4a", "34febe304b/titul.m4a", "34febe304b/tvare.webp", "34febe304b/vyhra.m4a", "34febe304b/zem.webp", "34febe304b/zem_h.webp", "34febe304b/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'hradba-' + V;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: f === './' ? 'reload' : 'default' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hradba-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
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
