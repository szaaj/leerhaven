/* Service worker: laat de Leerhaven ook zonder internet werken (na het eerste bezoek).
   Verhoog VERSION na elke wijziging, dan krijgt de telefoon de nieuwe versie. */
const VERSION = 'leerhaven-v2';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "css/base.css",
  "css/components.css",
  "css/game.css",
  "js/main.js",
  "js/model/BadgeBook.js",
  "js/model/Profile.js",
  "js/model/StickerBook.js",
  "js/draw/Draw.js",
  "js/ui/AlbumScreen.js",
  "js/ui/App.js",
  "js/ui/HomeScreen.js",
  "js/ui/RewardScreen.js",
  "js/ui/RoundScreen.js",
  "js/topics/ChanceTopic.js",
  "js/topics/ClockTopic.js",
  "js/topics/FractionsTopic.js",
  "js/topics/NumbersTopic.js",
  "js/topics/ShapesTopic.js",
  "js/topics/SumsTopic.js",
  "js/topics/Topic.js",
  "js/topics/WordsTopic.js",
  "js/core/Confetti.js",
  "js/core/ProgressTransfer.js",
  "js/core/Sound.js",
  "js/core/Speech.js",
  "js/core/Storage.js",
  "js/core/Util.js"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;

  // eigen bestanden: eerst het netwerk (nieuwste versie), anders de kopie op de telefoon
  // lettertypes: eerst de kopie, anders ophalen en bewaren
  if (isFont) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});
