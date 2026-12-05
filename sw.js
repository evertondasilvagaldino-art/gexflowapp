// GexFlow — service worker (05/12/2026): torna o sistema instalável como app e mostra as notificações push.
// Não guarda nada em cache: o sistema sempre abre a versão mais nova publicada.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'GexFlow', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'GexFlow', {
    body: d.body || '',
    icon: '/icon-192.png',
    badge: '/badge-96.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    silent: false,
    vibrate: [250, 120, 250],
    requireInteraction: /lead/i.test(d.title || ''),
    data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
    for (const w of wins) {
      if ('focus' in w) { w.postMessage({ type: 'gxnotif', url }); return w.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
