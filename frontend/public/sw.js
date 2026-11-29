const CACHE_STATIS = "kodie-pwa-v2";
// Batas entri cache: chunk hash Next.js berganti tiap deploy, jadi entri lama dibuang (FIFO) agar cache tidak tumbuh terus.
const MAKS_ENTRI = 160;
// Salinan /offline disegarkan sekali per siklus hidup worker setelah navigasi berhasil, agar ikut versi deploy terbaru.
let offlineSudahSegar = false;

async function rapikanCache(cache) {
  // Entri pra-cache (ikon, manifest, /offline) tidak pernah dibuang; sisanya dibuang dari yang paling lama.
  const kunci = (await cache.keys()).filter((r) => !PRECACHE_URLS.includes(new URL(r.url).pathname));
  for (let i = 0; i < kunci.length - MAKS_ENTRI; i++) await cache.delete(kunci[i]);
}
const PRECACHE_URLS = [
  "/offline",
  "/site.webmanifest",
  "/favicon_192.png",
  "/favicon_512.png",
  "/maskable_512.png",
  "/apple-touch-icon_180.png",
  "/favicon.ico",
  "/favicon.svg",
];

const IKON_PUBLIK = new Set([
  "/site.webmanifest",
  "/favicon_192.png",
  "/favicon_512.png",
  "/maskable_512.png",
  "/apple-touch-icon_180.png",
  "/favicon.ico",
  "/favicon.svg",
  "/favicon_small.svg",
]);

function apakahAsetStatisAman(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.startsWith("/logo/") || IKON_PUBLIK.has(pathname);
}

function apakahLokal(hostname) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_STATIS);
      await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const daftar = await caches.keys();
      await Promise.all(
        daftar
          .filter((nama) => nama.startsWith("kodie-pwa-") && nama !== CACHE_STATIS)
          .map((nama) => caches.delete(nama)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.headers.has("Range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/api/")) return;

  // Jangan cegat payload Next.js App Router (RSC / Server Action / prefetch).
  if (
    request.headers.has("RSC") ||
    request.headers.has("Next-Router-Prefetch") ||
    request.headers.has("Next-Router-State-Tree") ||
    request.headers.has("Next-Action") ||
    url.searchParams.has("_rsc")
  ) {
    return;
  }

  // Navigasi halaman: selalu ambil terbaru dari jaringan agar sesi & data realtime aman.
  // Hanya jika perangkat offline (fetch gagal), sajikan halaman /offline resmi Kodie.
  if (request.mode === "navigate") {
    if (!offlineSudahSegar) {
      offlineSudahSegar = true;
      event.waitUntil(
        caches
          .open(CACHE_STATIS)
          .then((cache) => cache.add("/offline"))
          .catch(() => {
            offlineSudahSegar = false;
          }),
      );
    }
    event.respondWith(
      fetch(request).catch(async () => {
        const cadangan = await caches.match("/offline", { ignoreSearch: true });
        return (
          cadangan ||
          new Response("Kamu sedang offline. Periksa koneksi internet, lalu muat ulang halaman.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  // Aset statis publik & chunk hash Next.js: cache-first di produksi (di localhost tetap network-first agar dev segar).
  if (apakahAsetStatisAman(url.pathname) && !apakahLokal(url.hostname)) {
    event.respondWith(
      caches.match(request).then(async (tersimpan) => {
        if (tersimpan) return tersimpan;
        const respon = await fetch(request);
        if (respon && respon.ok && respon.type === "basic") {
          const cache = await caches.open(CACHE_STATIS);
          await cache.put(request, respon.clone());
          event.waitUntil(rapikanCache(cache));
        }
        return respon;
      }),
    );
  }
});
