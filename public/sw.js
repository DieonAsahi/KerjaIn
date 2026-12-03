import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'
import { registerRoute, setCatchHandler } from 'workbox-routing'
import { NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

const PAGES_CACHE_NAME = 'kerjain-pages-cache'

self.skipWaiting()
clientsClaim()

// Precache seluruh aset hasil build Vite/Nuxt
precacheAndRoute(self.__WB_MANIFEST || [])
cleanupOutdatedCaches()

// Pastikan halaman utama '/' ikut tersimpan saat install sebagai shell cadangan offline
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES_CACHE_NAME)
      .then(cache => cache.add('/'))
      .catch(() => undefined),
  )
})

// Halaman utama, detail lowongan, dan kartu kesepakatan tetap bisa diakses saat sinyal lemah
registerRoute(
  ({ request, url }) =>
    request.mode === 'navigate' ||
    /^\/($|aktivitas|obrolan|profil|jobs|login|admin)/i.test(url.pathname),
  new NetworkFirst({
    cacheName: PAGES_CACHE_NAME,
    networkTimeoutSeconds: 3,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 40,
        maxAgeSeconds: 60 * 60 * 24 * 7,
      }),
    ],
  }),
)

// Fallback navigasi offline ke '/' jika rute belum pernah dikunjungi sebelumnya
setCatchHandler(async ({ request }) => {
  if (request.mode === 'navigate') {
    const cache = await caches.open(PAGES_CACHE_NAME)
    const fallbackResponse = await cache.match('/')
    if (fallbackResponse) {
      return fallbackResponse
    }
  }
  return Response.error()
})

// Data lowongan & kartu kesepakatan dari Supabase REST API
registerRoute(
  ({ url }) => /\/rest\/v1\/.*/i.test(url.pathname),
  new NetworkFirst({
    cacheName: 'kerjain-deals-api-cache',
    networkTimeoutSeconds: 4,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 60 * 60 * 24 * 3,
      }),
    ],
  }),
)

// Cache Google Fonts (Poppins) agar tetap terbaca saat offline/sinyal lemah
registerRoute(
  ({ url }) => /^https:\/\/fonts\.(?:googleapis|gstatic)\.com/i.test(url.origin),
  new StaleWhileRevalidate({
    cacheName: 'kerjain-fonts-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
    ],
  }),
)

// Cache aset statis lokal
registerRoute(
  ({ url }) => /\.(?:png|jpg|jpeg|svg|webp|woff2|css|js)$/i.test(url.pathname),
  new StaleWhileRevalidate({
    cacheName: 'kerjain-static-assets',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
    ],
  }),
)

// Push Notification: Terima notifikasi lowongan radius terdekat
self.addEventListener('push', (event) => {
  let payload = {}
  if (event.data) {
    try {
      payload = event.data.json()
    } catch {
      payload = { body: event.data.text() }
    }
  }

  const title = payload.title || 'Lowongan Terdekat di KerjaIn'
  const jobId = payload.jobId || ''
  const targetUrl = payload.url || (jobId ? `/jobs/${jobId}` : '/')
  const body =
    payload.body ||
    'Ada pekerjaan harian baru di sekitar radius lokasi Anda. Ketuk untuk melihat detail.'

  const options = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    vibrate: [200, 100, 200],
    tag: jobId ? `kerjain-job-${jobId}` : 'kerjain-nearby-job',
    renotify: true,
    data: {
      url: targetUrl,
    },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

// Notification Click: Buka langsung halaman detail lowongan /jobs/[id]
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = event.notification.data?.url || '/'

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            if ('navigate' in client) {
              const navigated = await client.navigate(targetUrl)
              return (navigated || client).focus()
            }
            return client.focus()
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl)
        }
        return undefined
      }),
  )
})
