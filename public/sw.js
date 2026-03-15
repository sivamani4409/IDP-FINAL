// MedReminder Service Worker
const CACHE = 'med-reminder-v1';
const ASSETS = ['/', '/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

// Handle push notifications (for future backend integration)
self.addEventListener('push', e => {
  const data = e.data?.json() || { title: '💊 MedReminder', body: 'Time to take your medication!' };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'med-reminder',
      requireInteraction: true,
    })
  );
});

// Scheduled local notifications via periodic sync (Android Chrome)
self.addEventListener('periodicsync', e => {
  if (e.tag === 'med-check') {
    e.waitUntil(checkMedications());
  }
});

async function checkMedications() {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  // Read from cache/IDB in future — for now just a fallback
  self.registration.showNotification('💊 MedReminder', {
    body: 'Check your medication schedule!',
    icon: '/icon-192.png',
    vibrate: [200, 100, 200],
  });
}
