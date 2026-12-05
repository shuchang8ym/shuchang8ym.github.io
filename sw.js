/* 备忘 PWA cache. Bump CACHE_VERSION after shell/vocab changes. */
const CACHE_VERSION = 'memo-v4';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css?v=memo3',
  './css/cover.css?v=memo3',
  './js/seed.js?v=memo3',
  './js/vocab.js?v=memo3',
  './js/store.js?v=memo3',
  './js/pron.js?v=memo3',
  './js/speech.js?v=memo3',
  './js/practice.js?v=memo3',
  './js/wordbook.js?v=memo3',
  './js/cover.js?v=memo3',
  './js/pwa.js?v=memo3',
  './js/app.js?v=memo3',
  './apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key !== CACHE_VERSION;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }

  if (url.hostname === 'dict.youdao.com') return;

  if (url.origin !== self.location.origin) return;

  const isHtml = request.mode === 'navigate' ||
    (request.headers.get('accept') || '').indexOf('text/html') !== -1;

  if (isHtml) {
    event.respondWith(
      fetch(request).then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_VERSION).then(function (cache) {
          cache.put(request, copy);
        });
        return response;
      }).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      });
    })
  );
});
