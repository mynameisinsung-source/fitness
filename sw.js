/* 운동 기록 서비스 워커: 앱 파일을 캐시해 오프라인에서도 열리게 해요.
   앱을 수정해 배포할 때는 VERSION을 올려주세요. */
const VERSION = 'v2.13.1';
const CACHE = 'workout-' + VERSION;
const ASSETS = [
  './',
  'index.html',
  'css/app.css',
  'data/body.js',
  'data/exercises.js',
  'js/legacy.js',
  'js/core.js',
  'js/catalog.js',
  'js/figures.js',
  'js/views-main.js',
  'js/views-my.js',
  'js/wger.js',
  'js/notify.js',
  'js/sync.js',
  'js/actions.js',
  'manifest.webmanifest',
  'vendor/jszip.min.js',
  'vendor/firebase-web.js',
  'data/wger-exercises.json',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'pose/0004-0.png',
  'pose/0004-1.png',
  'pose/0018-0.png',
  'pose/0018-1.png',
  'pose/0020-0.png',
  'pose/0020-1.png',
  'pose/0021-0.png',
  'pose/0021-1.png',
  'pose/0023-0.png',
  'pose/0023-1.png',
  'pose/0024-0.png',
  'pose/0024-1.png',
  'pose/0025-0.png',
  'pose/0025-1.png',
  'pose/0026-0.png',
  'pose/0026-1.png',
  'pose/0035-0.png',
  'pose/0035-1.png',
  'pose/0038-0.png',
  'pose/0038-1.png',
  'pose/0056-0.png',
  'pose/0056-1.png',
  'pose/0061-0.png',
  'pose/0061-1.png',
  'pose/0078-0.png',
  'pose/0078-1.png',
  'pose/0079-0.png',
  'pose/0079-1.png',
  'pose/0081-0.png',
  'pose/0081-1.png',
  'pose/0087-0.png',
  'pose/0087-1.png',
  'pose/0096-0.png',
  'pose/0096-1.png',
  'pose/0175-0.png',
  'pose/0175-1.png',
  'pose/0176-0.png',
  'pose/0176-1.png',
  'pose/0205-0.png',
  'pose/0205-1.png',
  'pose/0214-0.png',
  'pose/0214-1.png',
  'pose/0227-0.png',
  'pose/0227-1.png',
  'pose-light/0004-0.png',
  'pose-light/0004-1.png',
  'pose-light/0018-0.png',
  'pose-light/0018-1.png',
  'pose-light/0020-0.png',
  'pose-light/0020-1.png',
  'pose-light/0021-0.png',
  'pose-light/0021-1.png',
  'pose-light/0023-0.png',
  'pose-light/0023-1.png',
  'pose-light/0024-0.png',
  'pose-light/0024-1.png',
  'pose-light/0025-0.png',
  'pose-light/0025-1.png',
  'pose-light/0026-0.png',
  'pose-light/0026-1.png',
  'pose-light/0035-0.png',
  'pose-light/0035-1.png',
  'pose-light/0038-0.png',
  'pose-light/0038-1.png',
  'pose-light/0056-0.png',
  'pose-light/0056-1.png',
  'pose-light/0061-0.png',
  'pose-light/0061-1.png',
  'pose-light/0078-0.png',
  'pose-light/0078-1.png',
  'pose-light/0079-0.png',
  'pose-light/0079-1.png',
  'pose-light/0081-0.png',
  'pose-light/0081-1.png',
  'pose-light/0087-0.png',
  'pose-light/0087-1.png',
  'pose-light/0096-0.png',
  'pose-light/0096-1.png',
  'pose-light/0175-0.png',
  'pose-light/0175-1.png',
  'pose-light/0176-0.png',
  'pose-light/0176-1.png',
  'pose-light/0205-0.png',
  'pose-light/0205-1.png',
  'pose-light/0214-0.png',
  'pose-light/0214-1.png',
  'pose-light/0227-0.png',
  'pose-light/0227-1.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('workout-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API 호출 등 외부 요청은 그대로 통과

  // 페이지는 네트워크 우선(새 버전 반영), 실패하면 캐시
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return res; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  // 앱 코드(css/, js/, data/*.js)도 네트워크 우선: 새 index.html이 옛 코드와 섞이지 않게
  if (/\/(css|js)\/|\/data\/[^/]+\.js$/.test(url.pathname)) {
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req))
    );
    return;
  }
  // 나머지 파일은 캐시 우선
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
