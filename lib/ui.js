/* Petits outils partagés par les écrans : échappement, dates, icônes. */

/** Échappe le texte avant de le coller dans du HTML. */
export function ech(texte) {
  return String(texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const JOURS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
export const JOURS_LONGS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin',
  'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

/** Date du jour, à minuit, pour comparer sans se faire piéger par les heures. */
export function aujourdhui() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** '2026-12-09' → objet Date local (et pas UTC, sinon on perd un jour). */
export function versDate(iso) {
  const [a, m, j] = String(iso).split('-').map(Number);
  return new Date(a, m - 1, j);
}

/** Date → '2026-12-09'. */
export function versIso(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const j = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${j}`;
}

export function ajouterJours(date, n) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Nombre de jours entiers entre deux dates (b − a). */
export function ecartJours(a, b) {
  return Math.round((versDate(versIso(b)) - versDate(versIso(a))) / 86400000);
}

/** Lundi = 0, dimanche = 6. Plus pratique que getDay() pour une semaine française. */
export function indexJour(date) {
  return (date.getDay() + 6) % 7;
}

export function lundiDe(date) {
  return ajouterJours(date, -indexJour(date));
}

/** « mercredi 9 décembre » */
export function dateLongue(date) {
  return `${JOURS_LONGS[indexJour(date)]} ${date.getDate()} ${MOIS[date.getMonth()]}`;
}

/** « 9 déc » */
export function dateCourte(date) {
  return `${date.getDate()} ${MOIS_COURTS[date.getMonth()]}`;
}

/** « 7 – 13 déc » ou « 28 déc – 3 janv » */
export function intervalle(debut, fin) {
  if (debut.getMonth() === fin.getMonth()) {
    return `${debut.getDate()} – ${fin.getDate()} ${MOIS_COURTS[fin.getMonth()]}`;
  }
  return `${dateCourte(debut)} – ${dateCourte(fin)}`;
}

/** Un pluriel sans y penser : plur(1, 'jour') → '1 jour'. */
export function plur(n, singulier, pluriel) {
  return `${n} ${n > 1 ? (pluriel || singulier + 's') : singulier}`;
}

/* ---------- icônes ----------
 * On dessine avec currentColor : var() ne marche pas dans les attributs de
 * présentation SVG (piège déjà rencontré sur Médiator).
 */

const svg = (taille, contenu, plein) =>
  `<svg width="${taille}" height="${taille}" viewBox="0 0 24 24" ` +
  `fill="${plein ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" ` +
  `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${contenu}</svg>`;

/** L'étoile de travers, dessinée à la main : c'est elle qui donne le style. */
export const etoile = (taille = 24, plein = false) =>
  svg(taille, '<path d="M11.7 3.1L14.7 8.8L20.8 9.2L16.2 13.5L17.5 19.6L11.6 16.4L6 19.2L7.1 13L3 8.8L9.1 8.3Z"/>', plein);

export const ICONES = {
  calendrier: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4m8-4v4"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cycle: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4"/>',
  fleche: '<path d="m9 5 7 7-7 7"/>',
  retour: '<path d="m15 5-7 7 7 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>',
  alerte: '<path d="M12 4 2 20h20z"/><path d="M12 10v4m0 3h.01"/>',
  coche: '<path d="M20 6 9 17l-5-5"/>',
  bas: '<path d="M12 5v14m0 0-6-6m6 6 6-6"/>',
  droite: '<path d="M4 12h16m0 0-6-6m6 6-6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
};

export const icone = (nom, taille = 18) => svg(taille, ICONES[nom] || '');
