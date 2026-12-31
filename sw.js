const CACHE_NAME = 'gp-devocionais-v5'
const CONTENT_CACHE_NAME = 'gp-devocionais-content-v1'
const ACTIVE_CACHES = new Set([CACHE_NAME, CONTENT_CACHE_NAME])
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './devocionais/manifest.json',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') return
  if (request.headers.has('range')) return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Let audio streams hit network/browser cache directly to preserve range seeking
  if (url.pathname.includes('/devocionais/audio/')) return

  const targetCacheName = url.pathname.includes('/devocionais/')
    ? CONTENT_CACHE_NAME
    : CACHE_NAME

  const isNavigationOrManifest =
    request.mode === 'navigate' ||
    url.pathname.endsWith('/devocionais/manifest.json')

  if (isNavigationOrManifest) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches
              .open(targetCacheName)
              .then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => caches.match(request, { ignoreVary: true })),
    )
    return
  }

  event.respondWith(
    caches.open(targetCacheName).then((cache) =>
      cache.match(request, { ignoreVary: true }).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone())
            }
            return response
          })
          .catch(() => cached)

        if (cached) {
          event.waitUntil(networkFetch)
          return cached
        }

        return networkFetch
      }),
    ),
  )
})
