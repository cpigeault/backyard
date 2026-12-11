/* Le cycle pilote l'intensité, pas le calendrier.
 *
 * Le principe tient en une phrase : on ne prédit jamais rien, on compte depuis
 * un J1 observé. Carla note le premier jour de ses règles, et les quatre
 * fenêtres se déduisent. La dernière fenêtre est élastique : c'est elle qui
 * absorbe l'irrégularité des cycles, qui tournent autour de 34 jours sans être
 * fixes. Tant qu'aucun nouveau J1 n'est noté, on reste dedans.
 */

import { versDate, versIso, ajouterJours, ecartJours, aujourdhui } from './ui.js';

export const CYCLE_PAR_DEFAUT = 34;

export const FENETRES = [
  {
    cle: 'regles', debut: 1, fin: 7, titre: 'La semaine des règles',
    conseil: 'Version douce : la sortie longue raccourcie d’un quart, pas de côtes, ' +
      'renfo d’un niveau en dessous, et la séance douce devient prioritaire.',
    intensite: 'douce',
  },
  {
    cle: 'meilleure', debut: 8, fin: 14, titre: 'Ta meilleure fenêtre',
    conseil: 'C’est la semaine où on pousse : gros renfo au niveau du jour, ' +
      'séance de côtes complète.',
    intensite: 'forte',
  },
  {
    cle: 'solide', debut: 15, fin: 21, titre: 'Encore solide',
    conseil: 'On maintient tout. La fenêtre idéale pour une simulation en boucles.',
    intensite: 'normale',
  },
  {
    cle: 'elastique', debut: 22, fin: Infinity, titre: 'La fenêtre élastique',
    conseil: 'On consolide, on n’ajoute rien de nouveau. C’est elle qui absorbe ' +
      'l’irrégularité : si tes règles tardent, elle s’étire.',
    intensite: 'normale',
  },
];

/** Les J1 notés, du plus ancien au plus récent, en objets Date. */
function j1Tries(listeIso) {
  return [...(listeIso || [])].sort().map(versDate);
}

/** Le dernier J1 observé avant (ou le jour de) la date demandée. */
export function dernierJ1(listeIso, date = aujourdhui()) {
  const tries = j1Tries(listeIso);
  let trouve = null;
  for (const j of tries) if (ecartJours(j, date) >= 0) trouve = j;
  return trouve;
}

/** Le jour du cycle : J1 le jour même du J1, J2 le lendemain… null si rien noté. */
export function jourDuCycle(listeIso, date = aujourdhui()) {
  const depart = dernierJ1(listeIso, date);
  if (!depart) return null;
  return ecartJours(depart, date) + 1;
}

/** La fenêtre correspondant à un jour de cycle. */
export function fenetreDuJour(jour) {
  if (jour == null) return null;
  return FENETRES.find((f) => jour >= f.debut && jour <= f.fin) || null;
}

export function fenetre(listeIso, date = aujourdhui()) {
  return fenetreDuJour(jourDuCycle(listeIso, date));
}

/** Longueurs des cycles observés, en jours. Il en faut deux J1 pour en avoir un. */
export function longueurs(listeIso) {
  const tries = j1Tries(listeIso);
  const res = [];
  for (let i = 1; i < tries.length; i++) res.push(ecartJours(tries[i - 1], tries[i]));
  return res;
}

/** Moyenne des cycles observés, arrondie au demi-jour. 34 par défaut. */
export function moyenne(listeIso) {
  const l = longueurs(listeIso);
  if (!l.length) return CYCLE_PAR_DEFAUT;
  const somme = l.reduce((t, n) => t + n, 0);
  return Math.round((somme / l.length) * 2) / 2;
}

/** Prochain J1 estimé. C'est une estimation, l'appli ne s'en sert que pour prévenir. */
export function prochainJ1(listeIso) {
  const tries = j1Tries(listeIso);
  if (!tries.length) return null;
  return ajouterJours(tries[tries.length - 1], Math.round(moyenne(listeIso)));
}

/** Les J1 estimés jusqu'à une date, pour poser les fenêtres sur le plan. */
export function j1Estimes(listeIso, jusqua) {
  const tries = j1Tries(listeIso);
  if (!tries.length) return [];
  const pas = Math.round(moyenne(listeIso));
  const tous = [...tries];
  let dernier = tries[tries.length - 1];
  while (ecartJours(dernier, jusqua) > 0 && tous.length < 40) {
    dernier = ajouterJours(dernier, pas);
    tous.push(dernier);
  }
  return tous.map(versIso);
}

/** La fenêtre attendue à une date future, d'après les estimations. */
export function fenetreEstimee(listeIso, date) {
  const estimes = j1Estimes(listeIso, date);
  if (!estimes.length) return null;
  return fenetre(estimes, date);
}

/** Vrai si la date tombe dans la semaine de règles (observée ou estimée). */
export function enRegles(listeIso, date = aujourdhui()) {
  const f = fenetreEstimee(listeIso, date);
  return Boolean(f && f.cle === 'regles');
}
