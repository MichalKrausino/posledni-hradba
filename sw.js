// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = 'cc910da07f', FILES = ["./", "manifest.webmanifest", "cc910da07f/alegreya-sans-500-a.woff2", "cc910da07f/alegreya-sans-500-b.woff2", "cc910da07f/alegreya-sans-700-a.woff2", "cc910da07f/alegreya-sans-700-b.woff2", "cc910da07f/alegreya-sans-800-a.woff2", "cc910da07f/alegreya-sans-800-b.woff2", "cc910da07f/barva.webp", "cc910da07f/boss.m4a", "cc910da07f/den.m4a", "cc910da07f/fx.webp", "cc910da07f/grenze-gotisch-600-a.woff2", "cc910da07f/grenze-gotisch-600-b.woff2", "cc910da07f/hra.css", "cc910da07f/hra.js", "cc910da07f/noc1.m4a", "cc910da07f/noc2.m4a", "cc910da07f/noc3.m4a", "cc910da07f/normala.webp", "cc910da07f/prohra.m4a", "cc910da07f/soumrak.m4a", "cc910da07f/svet.bin", "cc910da07f/svet.json", "cc910da07f/svitani.m4a", "cc910da07f/titul.m4a", "cc910da07f/tvare.webp", "cc910da07f/vyhra.m4a", "cc910da07f/zem.webp", "cc910da07f/zem_h.webp", "cc910da07f/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'hradba-' + V;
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
