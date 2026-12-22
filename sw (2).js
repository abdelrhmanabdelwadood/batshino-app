/* Service worker — التطبيق يشتغل من غير نت بعد أول زيارة */
const VERSION = 'bf-v1.3.0';
const CORE = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'config.js', 'exercises.js', 'media.js', 'guide.js', 'ready.js', 'program.js', 'coach.js', 'store.js', 'app.js',
  'mascot-square.jpg', 'icon-192.png', 'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put('index.html', cp)); return r; })
        .catch(() => caches.match('index.html').then((r) => r || caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r && (r.status === 200 || r.type === 'opaque')) {
        const cp = r.clone();
        caches.open(VERSION).then((c) => c.put(req, cp));
      }
      return r;
    }).catch(() => hit))
  );
});
