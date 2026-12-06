/* GPverse · GP Calcio · service worker V.0.23.1 */
const CACHE = 'gpcalcio-V.0.23.1';
const FILES = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/engine.js', 'js/db.js', 'js/market.js', 'js/events.js', 'js/cups.js', 'js/coach.js', 'js/requests.js', 'js/life.js', 'js/match2d.js', 'js/match2dr.js', 'js/cmarket.js', 'js/abroad.js', 'js/tactics.js', 'js/condition.js', 'js/scouts.js', 'js/coachdb.js', 'js/bteams.js', 'js/growth.js', 'js/staff.js', 'js/stats.js', 'js/ds.js', 'js/people.js', 'js/world.js', 'js/nations.js', 'js/flow.js', 'js/ui.js', 'js/coachui.js', 'js/exec.js', 'js/pres.js', 'js/execui.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => { e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); });
