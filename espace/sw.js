/* Service worker « réseau d'abord » de l'ACRB (bce/pwa.py, 22/12/2026). Version 2ae05bf6e8.
   Il ne touche qu'aux navigations de son dossier. Jamais : Supabase, autres sites, retours de connexion, requêtes non GET. */
const CACHE = 'acrb-pwa-2ae05bf6e8', GARDE = 20, HORS = new URL('hors-ligne.html', self.registration.scope).href
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([HORS, new URL("icones/boutique-192.png", self.registration.scope).href, new URL("icones/gestion-192.png", self.registration.scope).href, new URL("icones/terrain-192.png", self.registration.scope).href])).catch(() => {}).then(() => self.skipWaiting())) })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('acrb-pwa-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) })
const jeton = u => /access_token=|refresh_token=|error_description=|[?&]code=|[?&]token_hash=/.test(u.hash + u.search)
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || q.mode !== 'navigate') return            // scripts, images, API : le navigateur seul
  const u = new URL(q.url); if (u.origin !== location.origin || /supabase\.co$/.test(u.hostname) || jeton(u)) return
  if (!u.href.startsWith(self.registration.scope)) return
  const cle = u.origin + u.pathname
  e.respondWith(fetch(q, { cache: 'no-cache' }).then(r => {
    if (r.ok && r.type === 'basic' && !r.redirected) { const c = r.clone(); caches.open(CACHE).then(async k => { await k.put(cle, c); const ks = await k.keys(); const p = ks.filter(x => x.url !== HORS && !/\/icones\//.test(x.url)); for (const x of p.slice(0, Math.max(0, p.length - GARDE))) await k.delete(x) }).catch(() => {}) }
    return r
  }).catch(() => caches.match(cle).then(r => r || caches.match(HORS)).then(r => r || new Response('Hors connexion', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))))
})
