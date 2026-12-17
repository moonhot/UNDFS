// 오프라인 화면과 휴대폰 알림. 파일을 바꿔 올리면 다음 접속 때 자동으로 새 버전이 됩니다.
const V = 'undfs-1', FILES = ['./', 'index.html', 'app.js', 'config.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('undfs-')).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
self.addEventListener('push', e => {
  let d = {}; try { const j = e.data.json(); d = j.data || j.notification || {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.title || '언더독 FS', { body: d.body || '', icon: 'icon-192.png', badge: 'badge.png', tag: d.tag || undefined, data: { tab: d.tab || 'vote' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const tab = e.notification.data.tab;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(a => { if (a[0]) { a[0].postMessage({ tab }); return a[0].focus(); } return self.clients.openWindow('./#' + tab); }));
});
