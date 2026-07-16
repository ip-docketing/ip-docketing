/* IP Docketing — service worker
   Strategy:
     - app shell precache (CSS, JS, logo, manifest, offline page)
     - stale-while-revalidate for navigations (HTML)
     - cache-first for hashed/static assets and icons
*/
const VERSION = "v1.0.0";
const APP_SHELL = "ipd-shell-" + VERSION;
const RUNTIME = "ipd-runtime-" + VERSION;

const SHELL_ASSETS = [
  "/",
  "/assets/css/site.css",
  "/assets/js/main.js",
  "/assets/img/logo.svg",
  "/assets/img/icons/icon.svg",
  "/assets/img/icons/icon-192.png",
  "/assets/img/icons/icon-512.png",
  "/assets/img/icons/apple-touch-icon.png",
  "/manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_SHELL).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== APP_SHELL && k !== RUNTIME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // HTML navigation: stale-while-revalidate
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(staleWhileRevalidate(req));
    return;
  }

  // Static assets under /assets/ or PWA files: cache-first
  if (url.pathname.startsWith("/assets/") || url.pathname.endsWith(".webmanifest") || url.pathname.endsWith(".ico")) {
    event.respondWith(cacheFirst(req));
    return;
  }

  // Default: network with cache fallback
  event.respondWith(networkFirst(req));
});

async function cacheFirst(req) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(req);
  if (cached) return cached;
  try {
    const response = await fetch(req);
    if (response && response.ok) cache.put(req, response.clone());
    return response;
  } catch (e) {
    return cached || new Response("", { status: 504, statusText: "Offline" });
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(req);
  const fetchPromise = fetch(req)
    .then((response) => {
      if (response && response.ok) cache.put(req, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || fetchPromise;
}

async function networkFirst(req) {
  const cache = await caches.open(RUNTIME);
  try {
    const response = await fetch(req);
    if (response && response.ok) cache.put(req, response.clone());
    return response;
  } catch (e) {
    const cached = await cache.match(req);
    return cached || new Response("", { status: 504, statusText: "Offline" });
  }
}
