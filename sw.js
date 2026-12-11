/* Service worker — pour que l'appli s'ouvre sans réseau.
 *
 * Stratégie : « cache d'abord » sur les fichiers de l'appli, parce qu'ils ne
 * changent que quand je republie. À chaque mise à jour, incrémente VERSION :
 * l'ancien cache est effacé à l'activation.
 *
 * Les polices Google ne sont pas mises en cache (autre domaine, requête opaque) :
 * hors réseau, l'appli s'affiche avec la police système. C'est volontaire.
 */

const VERSION = 'backyard-v2';

const FICHIERS = [
  '.',
  'index.html',
  'styles.css',
  'app.js',
  'icone.svg',
  'icone-192.png',
  'icone-512.png',
  'icone-maskable-512.png',
  'manifest.webmanifest',
  'lib/store.js',
  'lib/plan.js',
  'lib/cycle.js',
  'lib/coach.js',
  'lib/ui.js',
  'ecrans/dimanche.js',
  'ecrans/aujourdhui.js',
  'ecrans/renfo.js',
  'ecrans/bilan.js',
  'ecrans/ajustements.js',
  'ecrans/regularite.js',
  'ecrans/parcours.js',
  'ecrans/cycle.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const requete = e.request;
  if (requete.method !== 'GET') return;

  // Les autres domaines (polices) passent directement au réseau.
  if (new URL(requete.url).origin !== location.origin) return;

  e.respondWith(
    caches.match(requete).then((trouve) => {
      if (trouve) return trouve;
      return fetch(requete)
        .then((reponse) => {
          // On garde une copie des fichiers de l'appli rencontrés en route.
          if (reponse.ok) {
            const copie = reponse.clone();
            caches.open(VERSION).then((cache) => cache.put(requete, copie));
          }
          return reponse;
        })
        .catch(() => caches.match('index.html'));
    })
  );
});
