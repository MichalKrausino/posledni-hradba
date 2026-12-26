// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '4dcf1634e5', FILES = ["./", "manifest.webmanifest", "4dcf1634e5/alegreya-sans-500-a.woff2", "4dcf1634e5/alegreya-sans-500-b.woff2", "4dcf1634e5/alegreya-sans-700-a.woff2", "4dcf1634e5/alegreya-sans-700-b.woff2", "4dcf1634e5/alegreya-sans-800-a.woff2", "4dcf1634e5/alegreya-sans-800-b.woff2", "4dcf1634e5/barva.webp", "4dcf1634e5/boss.m4a", "4dcf1634e5/den.m4a", "4dcf1634e5/fx.webp", "4dcf1634e5/grenze-gotisch-600-a.woff2", "4dcf1634e5/grenze-gotisch-600-b.woff2", "4dcf1634e5/hra.css", "4dcf1634e5/hra.js", "4dcf1634e5/noc1.m4a", "4dcf1634e5/noc2.m4a", "4dcf1634e5/noc3.m4a", "4dcf1634e5/normala.webp", "4dcf1634e5/prohra.m4a", "4dcf1634e5/soumrak.m4a", "4dcf1634e5/svet.bin", "4dcf1634e5/svet.json", "4dcf1634e5/svitani.m4a", "4dcf1634e5/titul.m4a", "4dcf1634e5/tvare.webp", "4dcf1634e5/vyhra.m4a", "4dcf1634e5/zem.webp", "4dcf1634e5/zem_h.webp", "4dcf1634e5/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'hradba-' + V;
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
