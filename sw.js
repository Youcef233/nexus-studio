const CACHE = "nexus-v2";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icons/icon-192.svg", "./icons/icon-512.svg"];

const API_HOSTS = [
  "api.groq.com",
  "generativelanguage.googleapis.com",
  "api.meta.ai",
  "router.huggingface.co",
  "openrouter.ai",
  "opencode.ai",
  "api.kilo.ai",
  "text.pollinations.ai",
  "translate.googleapis.com",
  "translate.google.com",
  "api.github.com",
  "localhost:11434",
  "127.0.0.1:11434",
  "unpkg.com"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const { request } = e;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (API_HOSTS.some(h => url.hostname.includes(h) || url.href.includes(h))) return;

  e.respondWith(
    caches.match(request).then(cached => {
      const fetchPromise = fetch(request).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
