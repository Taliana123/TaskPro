const CACHE = 'taskpro-shell-v79';
const FILES = ['./', './index.html', './styles.css', './app.js', './manifest.json', './icon.svg', './taskpro-icon-192.png', './taskpro-icon-512.png', './taskpro-share-qr.png', './sena-logo.png', './drone-directions.webp', './drone-reactions.webp', './study-robot.gif', './study-robot-focus.gif', './pomodoro-robot.gif', './task-completed.gif', './task-empty-mascot.png', './prettyjohn1-soft-499242.mp3'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('push', event => {
  let payload;
  try {
    payload = event.data?.json();
  } catch {
    return;
  }
  if (payload?.type !== 'task-reminder'
    || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(payload.taskId || '')
    || ![1, 24].includes(payload.hours)) return;
  const body = payload.hours === 24
    ? 'Una de tus tareas vence en 24 horas.'
    : 'Una de tus tareas vence dentro de una hora.';
  event.waitUntil(self.registration.showNotification(`Entrega en ${payload.hours} h`, {
    body,
    icon: './taskpro-icon-192.png',
    badge: './taskpro-icon-192.png',
    tag: `taskpro-${payload.taskId}-${payload.hours}`,
    data: { url: './' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    const appClient = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (appClient) return appClient.focus();
    return self.clients.openWindow(new URL('./', self.location).href);
  }));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))));
});
