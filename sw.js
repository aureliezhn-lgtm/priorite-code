// Réseau d'abord, copie locale en secours : l'application reste utilisable hors connexion.
const C = 'priorite-code';
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/api/')) return; // jamais de données personnelles en cache
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(k => k.put(e.request, c))); } return r; }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
