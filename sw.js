const CACHE_NAME = "yadavar-ghors-v4";
const APP_SHELL = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./assets/vazirmatn.woff2",
  "./manifest.json",
  "./icons/app-badge-96.png",
  "./icons/app-192.png",
  "./icons/app-512.png",
  "./icons/app-maskable-512.png"
];
const SHELL_URLS = new Set(APP_SHELL.map(path => new URL(path, self.registration.scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(APP_SHELL.map(path => new Request(path, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("yadavar-ghors-") && key !== CACHE_NAME)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") {
    const url = new URL(request.url);
    const scope = new URL(self.registration.scope);
    if (url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === scope.pathname + "index.html")) {
      event.respondWith(networkFirst(request.url, new URL("./index.html", scope).href));
    }
    return;
  }
  if (SHELL_URLS.has(request.url)) {
    event.respondWith(/\.(?:woff2|png)$/.test(request.url) ? cacheFirst(request) : networkFirst(request, request.url));
  }
});

async function networkFirst(request, cacheKey) {
  const cache = await caches.open(CACHE_NAME);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, { signal: controller.signal, cache: "no-cache" });
    if (response.ok) await cache.put(cacheKey, response.clone());
    return response;
  } catch {
    return await cache.match(cacheKey) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  return await cache.match(request) || fetch(request);
}

function showReminder(data) {
  return self.registration.showNotification(data.title || "یادآور قرص", {
    body: data.body || "",
    icon: "icons/app-192.png",
    badge: "icons/app-badge-96.png",
    tag: data.tag,
    dir: "rtl",
    lang: "fa",
    vibrate: [120, 60, 120],
    data: { doseId: data.doseId }
  });
}

self.addEventListener("push", event => {
  let data;
  try {
    data = event.data?.json();
  } catch {
    data = { body: event.data?.text() };
  }
  event.waitUntil(showReminder(data || {}));
});

self.addEventListener("message", event => {
  if (event.data?.type === "SHOW_REMINDER") event.waitUntil(showReminder(event.data));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window" }).then(clients => {
    const client = clients.find(item => item.url.startsWith(self.registration.scope));
    return client ? client.focus() : self.clients.openWindow("./index.html");
  }));
});
