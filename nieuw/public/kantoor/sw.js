// Service worker voor Slim Kantoor. Geen cache: de pagina is versleuteld en haalt alles live op.
// Hij is er voor de meldingen: iOS staat push alleen toe met een service worker.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));
self.addEventListener('push', (ev) => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = { tekst: ev.data ? ev.data.text() : '' }; }
  ev.waitUntil(self.registration.showNotification(d.titel || 'Slim Kantoor', {
    body: d.tekst || '', tag: d.tag || 'kantoor', renotify: true,
    icon: '/kantoor/icoon-192.png', badge: '/kantoor/icoon-192.png', data: { url: d.url || '/kantoor/' },
  }));
});
self.addEventListener('notificationclick', (ev) => {
  ev.notification.close();
  ev.waitUntil((async () => {
    const vensters = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const v of vensters) if (v.url.includes('/kantoor/') && 'focus' in v) return v.focus();
    if (self.clients.openWindow) return self.clients.openWindow('/kantoor/');
  })());
});
