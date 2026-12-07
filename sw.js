// 겨울잠 Wealth OS 서비스워커 v0.6.0-rc3.2
// 앱 파일만 캐시한다(사용자 금융데이터는 IndexedDB에만 있고 여기서 다루지 않음).
// 캐시 이름에 '앱 이름 + 배포 경로'를 넣어, 같은 도메인의 다른 앱(다른 경로) 캐시를 건드리지 않는다. 외부 출처 요청은 가로채지 않는다.
const SCOPE = self.registration.scope; const CACHE = 'kjwos:' + SCOPE + ':0.6.0-rc3.2-2f826c142f'; const FILES = ["./","index.html","app.2f826c142f.js","research.eb0fefa7d6.js","manifest.webmanifest","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('kjwos:' + SCOPE + ':') && k !== CACHE) || k.startsWith('wos-0.4')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); /* RC3: 개인정보 완전 삭제로 앱 캐시를 지운 뒤 앱 파일만 다시 받아 둔다(오프라인 실행 유지, 개인 데이터 없음) */ if (e.data && e.data.type === 'RECACHE') e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !e.request.url.startsWith(SCOPE)) return;
  // RC3: 캐시에 없으면 받아 오고, 앱 파일이면 다시 캐시에 넣는다(개인정보 완전 삭제로 앱 캐시를 지운 뒤에도 오프라인 실행 복구)
  const nav = e.request.mode === 'navigate'; const name = u.pathname.slice(new URL(SCOPE).pathname.length);
  // 화면 열기(navigate)인데 캐시에 index.html이 없으면 캐시가 지워진 것 → 앱 파일 전체를 다시 받아 둔다(사용자 데이터 없음)
  let refill = null;
  const p = caches.open(CACHE).then(c => (nav ? c.match('index.html') : c.match(e.request)).then(r => { if (!r && nav) refill = c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).catch(() => {});
    return r || fetch(e.request).then(res => { if (res.ok && (nav ? (name === '' || name === 'index.html') : FILES.includes(name))) c.put(nav ? 'index.html' : e.request, res.clone()); return res; }); }));
  e.respondWith(p); e.waitUntil(p.then(() => refill).catch(() => {}));
});
