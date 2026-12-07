// 겨울잠 Wealth OS 서비스워커 v0.6.0-rc2
// 앱 파일만 캐시한다(사용자 금융데이터는 IndexedDB에만 있고 여기서 다루지 않음).
// 캐시 이름에 '앱 이름 + 배포 경로'를 넣어, 같은 도메인의 다른 앱(다른 경로) 캐시를 건드리지 않는다. 외부 출처 요청은 가로채지 않는다.
const SCOPE = self.registration.scope; const CACHE = 'kjwos:' + SCOPE + ':0.6.0-rc2-e8bab53b71'; const FILES = ["./","index.html","app.e8bab53b71.js","manifest.webmanifest","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('kjwos:' + SCOPE + ':') && k !== CACHE) || k.startsWith('wos-0.4')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !e.request.url.startsWith(SCOPE)) return;
  e.respondWith(caches.open(CACHE).then(c => (e.request.mode === 'navigate' ? c.match('index.html') : c.match(e.request)).then(r => r || fetch(e.request))));
});
