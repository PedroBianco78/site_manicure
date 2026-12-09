/*
 * Service worker do app Andréa Bianco (PWA).
 * Regras para NUNCA prender a cliente numa versão antiga:
 *  - páginas: sempre busca na internet primeiro; só usa a cópia guardada se estiver sem conexão;
 *  - /api/* (agenda, pedidos, acompanhamento): nunca passa pelo cache;
 *  - /assets/* (arquivos com nome único a cada versão): podem ficar guardados;
 *  - ao publicar uma versão nova, este arquivo muda (VERSION) e o app troca sozinho.
 */
const VERSION = "v1";
const PAGES = `ab-pages-${VERSION}`;
const STATIC = `ab-static-${VERSION}`;
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/favicon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ab-") && k !== PAGES && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // fontes do Google: guarda (mudam raramente) e atualiza em segundo plano
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(req, STATIC));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // agenda: sempre ao vivo

  // páginas: internet primeiro
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put("/", copy));
          }
          return res;
        })
        .catch(async () => (await caches.match("/", { cacheName: PAGES })) || (await caches.match("/offline.html"))),
    );
    return;
  }

  // arquivos com nome único por versão: do cache, se houver
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // demais arquivos (ícones, favicon…): usa o guardado e atualiza em segundo plano
  event.respondWith(staleWhileRevalidate(req, STATIC));
});

function staleWhileRevalidate(req, cacheName) {
  return caches.open(cacheName).then((cache) =>
    cache.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok || res.type === "opaque") cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || net;
    }),
  );
}
