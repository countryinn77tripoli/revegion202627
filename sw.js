// Offline: η εφαρμογή ανοίγει πάντα από το κινητό και ανανεώνεται στο παρασκήνιο όταν υπάρχει σήμα.
const CACHE = 'country-inn-lista-v2';
const FILES = ['./index.html', './manifest.webmanifest', './icon.png'];
const url = f => new URL(f, self.registration.scope).href;
const fresh = f => new Request(url(f), { cache: 'reload' });

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(fresh))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('country-inn-lista-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const f = r.mode === 'navigate' ? './index.html' : FILES.find(x => url(x) === r.url.split(/[?#]/)[0]);
  if (!f) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(url(f));
    const net = fetch(fresh(f)).then(async res => {
      if (res.ok && !res.redirected) await c.put(url(f), res.clone());
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
