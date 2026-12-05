/// <reference lib="webworker" />
import { documentRoute } from '../public-documents.mjs';
declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<{ url: string; revision: string | null }> };
const manifest = self.__WB_MANIFEST;
// A build-specific asset cache; HTML is never part of the public precache.
const version = manifest.reduce((hash, item) => Array.from(item.url + item.revision).reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), hash), 2166136261) >>> 0;
const cacheName = `homa-assets-v3-${version}`;
const offlineShell = '/offline-shell.html';
// Keep in sync with the case-insensitive static and direct HTML locations in nginx.conf.
// Nginx's `$` also matches before a single terminal LF in the decoded URI.
const nginxAssetSuffix = /\.(js|css|png|jpg|jpeg|gif|ico|svg|webp|woff|woff2|ttf|eot|html)\n?$/i;
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // includeAssets and globPatterns can both include the same icon. Cache.addAll
    // rejects duplicate requests and would prevent the entire worker installing.
    // Route chunks stay on demand. Installing the worker must not download the
    // complete Studio/result application in the background of a landing visit.
    const urls = new Set(manifest.filter(asset => !/\.(?:js|css)$/.test(asset.url)).map((asset) => new URL(asset.url, self.location.origin).href));
    urls.delete(new URL('/config.js', self.location.origin).href);
    urls.add(new URL(offlineShell, self.location.origin).href);
    await cache.addAll([...urls]);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if ((key.startsWith('homa-assets-') && key !== cacheName) || key.startsWith('workbox-precache-')) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    // Use the live HTTP contract, not the legacy catalogue SSR matcher.
    // The server owns public documents, aliases, and 404s.
    const route = documentRoute(url.pathname);
    if (route.status !== 200 || route.public) return;
    // Nginx matches against the decoded URI before documentRoute trims trailing slashes.
    // Decode only the ASCII bytes needed for suffix matching; IDs can be opaque.
    const assetPath = url.pathname.replace(/%([0-7][\da-f])/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    if (nginxAssetSuffix.test(assetPath)) return;
    // HTTP serves a noindex shell for this URL even when the SPA flag is off.
    if (route.path === '/studio/accommodation-test' && import.meta.env.VITE_IMAGE_FIRST_ENABLED !== 'true') return;
    event.respondWith(fetch(event.request).catch(async () => (await caches.match(offlineShell)) || Response.error()));
    return;
  }
  if (url.pathname.startsWith('/assets/')) event.respondWith((async () => {
    const hit = await caches.match(event.request);
    if (hit) return hit;
    const response = await fetch(event.request);
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(cacheName).then(cache => cache.put(event.request, copy)));
    }
    return response;
  })());
});
