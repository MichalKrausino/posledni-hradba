// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '5fc7f5e85a', FILES = ["./", "manifest.webmanifest", "5fc7f5e85a/alegreya-sans-500-a.woff2", "5fc7f5e85a/alegreya-sans-500-b.woff2", "5fc7f5e85a/alegreya-sans-700-a.woff2", "5fc7f5e85a/alegreya-sans-700-b.woff2", "5fc7f5e85a/alegreya-sans-800-a.woff2", "5fc7f5e85a/alegreya-sans-800-b.woff2", "5fc7f5e85a/barva.webp", "5fc7f5e85a/boss.m4a", "5fc7f5e85a/den.m4a", "5fc7f5e85a/fx.webp", "5fc7f5e85a/grenze-gotisch-600-a.woff2", "5fc7f5e85a/grenze-gotisch-600-b.woff2", "5fc7f5e85a/hra.css", "5fc7f5e85a/hra.js", "5fc7f5e85a/noc1.m4a", "5fc7f5e85a/noc2.m4a", "5fc7f5e85a/noc3.m4a", "5fc7f5e85a/normala.webp", "5fc7f5e85a/prohra.m4a", "5fc7f5e85a/soumrak.m4a", "5fc7f5e85a/svet.bin", "5fc7f5e85a/svet.json", "5fc7f5e85a/svitani.m4a", "5fc7f5e85a/titul.m4a", "5fc7f5e85a/tvare.webp", "5fc7f5e85a/vyhra.m4a", "5fc7f5e85a/zem.webp", "5fc7f5e85a/zem_h.webp", "5fc7f5e85a/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'hradba-' + V;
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
