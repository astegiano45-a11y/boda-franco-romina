/* Service worker · Franco & Romina
   - La app se abre aunque no haya internet (guarda la página, íconos y la agenda).
   - La agenda (agenda.json) se busca primero en internet, así siempre está actualizada.
   - Los videos no se guardan (pesan mucho). */
const CACHE = 'fr-v1';
const CORE = [
  './', './index.html', './agenda.json', './manifest.webmanifest',
  './logo_fr.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './icon_anillos.png', './icon_coco.png', './icon_estrella.png', './icon_ramo.png', './icon_tortuga.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;          // fuentes, videos de Mixkit, etc.
  if (/\.(mp4|mp3)$/i.test(url.pathname)) return;      // no guardar multimedia pesada

  const fresh = req.mode === 'navigate' || url.pathname.endsWith('agenda.json');
  if (fresh) {
    // Red primero, si no hay conexión usa lo guardado
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});

/* Al tocar una notificación, abrir la app en la agenda */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./?app=1#agenda'));
});
