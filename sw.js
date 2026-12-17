/* Service worker · Franco & Romina
   - La app se abre aunque no haya internet (guarda la página, íconos y la agenda).
   - La agenda (agenda.json) se busca primero en internet, así siempre está actualizada.
   - Los videos no se guardan (pesan mucho). */
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {} // avisos (OneSignal)
const CACHE = 'fr-v21';
const CORE = [
  './', './index.html', './agenda.json', './manifest.webmanifest',
  './logo_fr.png?v=2505', './hero_acuarela.jpg', './calendario_mayo_2027.jpg', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './icon_anillos_sf.png', './icon_coco_sf.png', './icon_estrella_sf.png', './icon_ramo_sf.png', './icon_tortuga_sf.png', './icon_valija_sf.png', './icon_sombrero_sf.png', './icon_guitarra_sf.png', './icon_camara_sf.png'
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
