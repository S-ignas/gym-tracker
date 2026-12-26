/* Laiko visą programėlę telefone, todėl ji atsidaro iš karto ir veikia be interneto.
   Naujumą nurodo versija.json: ten kiekvieno failo parašas. Nauja versija įsijungia tik tada,
   kai visi failai parsiųsti ir parašai sutampa, todėl pusiau atnaujinta ji niekada nebūna. */
'use strict';
const META = 'gym-meta', PRE = 'gym-v-', scope = self.registration.scope;
const cur = async () => { const r = await (await caches.open(META)).match('dabar'); return r ? r.json() : null; };
const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
let work = null;
const update = () => work || (work = run().finally(() => { work = null; }));
async function run() {
  const r = await fetch(new URL('versija.json?t=' + Date.now(), scope), { cache: 'no-store' }); if (!r.ok) return false;
  const next = await r.json(), now = await cur(); if (!next.v || (now && now.v === next.v)) return false;
  const old = now && await caches.open(PRE + now.v), c = await caches.open(PRE + next.v);
  await Promise.all(Object.entries(next.f).map(async ([p, h]) => {
    const u = new URL(p, scope).href; if (old && now.f[p] === h) { const o = await old.match(u); if (o) { await c.put(u, o); return; } }
    const x = await fetch(u + '?h=' + h, { cache: 'no-store' }); if (!x.ok) throw new Error(p); const b = await x.arrayBuffer(); if (await hex(b) !== h) throw new Error('parašas ' + p);
    await c.put(u, new Response(b, { headers: { 'Content-Type': x.headers.get('Content-Type') || 'application/octet-stream' } }));
  }));
  await (await caches.open(META)).put('dabar', new Response(JSON.stringify(next)));
  for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== PRE + next.v && !(now && k === PRE + now.v)) await caches.delete(k);
  return !!now;
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(update()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data && e.data.k === 'tikrink') e.waitUntil(update().then(async n => { if (n) for (const c of await self.clients.matchAll()) c.postMessage({ k: 'nauja' }); }).catch(() => {})); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(scope) || /\/(versija\.json|sw\.js)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const now = await cur().catch(() => null), key = e.request.mode === 'navigate' ? new URL('index.html', scope).href : u.origin + u.pathname;
    if (now) { const m = await (await caches.open(PRE + now.v)).match(key); if (m) return m; }
    return fetch(e.request);
  })());
});
