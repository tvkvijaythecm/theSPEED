self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("thespeed-") && key !== version)
      .map((key) => caches.delete(key))
  )));
});

// Only handle shell assets. Speed tests and ping always use the network.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin ||
      !files.includes(url.pathname)) return;
  event.respondWith(caches.open(version).then(async (cache) =>
    (await cache.match(url.pathname)) || fetch(event.request)
  ));
});
