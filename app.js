/* Backyard — aiguillage et démarrage.
 *
 * Chaque écran est un module de ecrans/ qui expose :
 *   rendre(...params) → le HTML de l'écran, sous forme de texte
 *   brancher(vue, ...params) → facultatif, pour poser les écouteurs
 *
 * La navigation passe par le fragment d'URL (#/aujourdhui), ce qui fait marcher
 * le bouton « retour » d'Android sans une ligne de code. Chaque écran est monté
 * dans un conteneur neuf : ses écouteurs disparaissent avec lui, sinon ils
 * s'empileraient à chaque navigation.
 */

import * as store from './lib/store.js';
import { icone, etoile } from './lib/ui.js';

import * as ecranSemaine from './ecrans/dimanche.js';
import * as ecranAujourdhui from './ecrans/aujourdhui.js';
import * as ecranRenfo from './ecrans/renfo.js';
import * as ecranBilan from './ecrans/bilan.js';
import * as ecranAjustements from './ecrans/ajustements.js';
import * as ecranRegularite from './ecrans/regularite.js';
import * as ecranParcours from './ecrans/parcours.js';
import * as ecranCycle from './ecrans/cycle.js';

const ROUTES = [
  { motif: /^#?\/?$/, ecran: ecranAujourdhui, onglet: 'aujourdhui' },
  { motif: /^#\/aujourdhui$/, ecran: ecranAujourdhui, onglet: 'aujourdhui' },
  { motif: /^#\/semaine$/, ecran: ecranSemaine, onglet: 'semaine' },
  { motif: /^#\/semaine\/(\d+)$/, ecran: ecranSemaine, onglet: 'semaine' },
  { motif: /^#\/regularite$/, ecran: ecranRegularite, onglet: 'regularite' },
  { motif: /^#\/cycle$/, ecran: ecranCycle, onglet: 'cycle' },
  { motif: /^#\/renfo$/, ecran: ecranRenfo },
  { motif: /^#\/bilan\/([a-z]+)$/, ecran: ecranBilan },
  { motif: /^#\/ajustements$/, ecran: ecranAjustements },
  { motif: /^#\/parcours$/, ecran: ecranParcours },
];

const ONGLETS = [
  { cle: 'semaine', lien: '#/semaine', libelle: 'Semaine', icone: 'calendrier' },
  { cle: 'aujourdhui', lien: '#/aujourdhui', libelle: "Aujourd'hui", icone: 'horloge' },
  { cle: 'regularite', lien: '#/regularite', libelle: 'Régularité', icone: null },
  { cle: 'cycle', lien: '#/cycle', libelle: 'Cycle', icone: 'cycle' },
];

const racine = document.getElementById('ecran');
const barre = document.getElementById('barre');

function afficher() {
  const chemin = location.hash || '#/aujourdhui';
  const route = ROUTES.find((r) => r.motif.test(chemin));

  if (!route) {
    location.replace('#/aujourdhui');
    return;
  }

  const params = (chemin.match(route.motif) || []).slice(1).map(decodeURIComponent);

  const vue = document.createElement('div');
  try {
    vue.innerHTML = route.ecran.rendre(...params);
    racine.replaceChildren(vue);
    route.ecran.brancher?.(vue, ...params);
  } catch (e) {
    console.error(e);
    vue.innerHTML = '<div class="vide"><strong>Cet écran n’a pas pu s’afficher.</strong><br>' +
      'Le détail est dans la console du navigateur.</div>';
    racine.replaceChildren(vue);
  }

  barre.hidden = !route.onglet;
  document.body.classList.toggle('sans-barre', !route.onglet);
  for (const a of barre.children) {
    if (a.dataset.onglet === route.onglet) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }

  window.scrollTo(0, 0);
}

function construireBarre() {
  barre.innerHTML = ONGLETS.map((o) => {
    const dessin = o.icone ? icone(o.icone, 20) : etoile(20);
    return `<a href="${o.lien}" data-onglet="${o.cle}">${dessin}${o.libelle}</a>`;
  }).join('');
}

function demarrer() {
  store.charger();
  construireBarre();
  window.addEventListener('hashchange', afficher);
  afficher();

  // Le service worker ne marche qu'en http(s) : inutile d'essayer en file://
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw :', e));
  }
}

demarrer();
