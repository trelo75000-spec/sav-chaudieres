// Hors ligne : tous les fichiers de l'application sont copiés sur le téléphone à l'installation.
const CACHE = 'sav-__VERSION__';
const FICHIERS = __FICHIERS__;
// Lecture par caméra (7 Mo) : rangée à part, pour ne pas la retélécharger à chaque mise à jour.
const LECTURE = 'lecture-__LECTURE__';
const FICHIERS_LECTURE = __FICHIERS_LECTURE__;
const copier = (nom, liste) => caches.open(nom).then(c => c.addAll(liste.map(f => new Request(f, { cache: 'reload' }))));
self.addEventListener('install', e => e.waitUntil(copier(CACHE, FICHIERS)
  .then(() => caches.open(LECTURE)).then(c => c.keys())
  .then(k => k.length < FICHIERS_LECTURE.length ? copier(LECTURE, FICHIERS_LECTURE).catch(() => {}) : 0) // l'application s'installe même si cette partie échoue
  .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^(sav|lecture)-/.test(n) && n !== CACHE && n !== LECTURE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // appels IA et notices : réseau direct
  const lecture = FICHIERS_LECTURE.some(f => u.pathname.endsWith('/' + f));
  e.respondWith(caches.open(lecture ? LECTURE : CACHE).then(async c => {
    const r = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    if (r) return r;
    const n = await fetch(e.request);
    if (lecture && n.ok) await c.put(e.request, n.clone());
    return n;
  }));
});
