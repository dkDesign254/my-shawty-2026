const CACHE_NAME = "my-shawty-shell-v1";
const APP_SHELL = ["./","./index.html","./manifest.webmanifest","./css/styles.css","./js/app.js","./js/pwa.js","./data/schedule.js","./data/messages.js","./assets/app-icon.svg"];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && request.destination !== "video") { const copy=response.clone(); caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)); }
    return response;
  }).catch(() => caches.match("./index.html"))));
});
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { body: event.data?.text() || "A little moment is waiting for you." }; }
  event.waitUntil(self.registration.showNotification(payload.title || "My Shawty", {
    body: payload.body || "A little moment is waiting for you.",
    icon: "./assets/app-icon.svg",
    badge: "./assets/app-icon.svg",
    tag: payload.tag || "my-shawty-update",
    data: { url: payload.url || "./" },
    renotify: false
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type:"window", includeUncontrolled:true }).then(clients => {
    const existing = clients.find(client => client.url.startsWith(self.location.origin));
    if (existing) { existing.navigate(target); return existing.focus(); }
    return self.clients.openWindow(target);
  }));
});