// Blocknote service worker. Bump VERSION to force clients to update.
const VERSION = 'v1';
const CACHE = 'blocknote-' + VERSION;
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL);
    // Third-party script the app needs to boot offline; don't fail install if unreachable.
    await c.add(new Request(SUPABASE_JS, { mode: 'cors' })).catch(() => {});
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('blocknote-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// The page asks the waiting worker to take over once the user accepts the update.
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never touch Supabase API/auth traffic.
  if (url.hostname.endsWith('.supabase.co')) return;

  // Page loads: network first, fall back to the cached shell when offline.
  // ignoreSearch so auth-link URLs (?code=...) still resolve to the shell.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok && url.origin === location.origin) (await caches.open(CACHE)).put('index.html', res.clone());
        return res;
      } catch {
        return (await caches.match('index.html', { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // Same-origin assets and pinned CDN script/fonts: cache first, refresh in background.
  const cacheable = url.origin === location.origin || url.href === SUPABASE_JS ||
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!cacheable) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    const refresh = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; });
    if (hit) { refresh.catch(() => {}); return hit; }
    return refresh;
  })());
});
