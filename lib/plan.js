/* Le plan des 18 semaines, tel qu'on l'a arrêté.
 *
 * Les dates ne sont pas écrites en dur : tout se déduit de DEPART, le lundi de
 * la semaine 1. Si le plan doit glisser d'une semaine, il n'y a qu'une ligne
 * à changer.
 *
 * Chaque semaine propose quatre séances à caler où on veut, plus le lundi fixe
 * (foot le soir, renfo le midi). Elles sont listées dans l'ordre de priorité,
 * pas dans l'ordre des jours : c'est cet ordre qui sert quand il faut sacrifier
 * quelque chose.
 */

import { versDate, ajouterJours, intervalle, ecartJours, aujourdhui } from './ui.js';

export const DEPART = '2026-12-07';
export const COURSE = '2027-04-10';

/** Les familles de couleur, qui donnent les classes CSS .c-rose, .c-orange… */
export const FAMILLES = {
  longue: 'rose',
  course: 'rose',
  renfo: 'orange',
  doux: 'turq',
  foot: 'jaune',
};

export const LIBELLES = {
  foot: 'Foot + renfo',
  longue: 'Sortie longue',
  renfo: 'Gros renfo',
  course: 'Course courte',
  doux: 'Séance douce',
};

/** L'ordre de sacrifice, décidé à froid. On coupe par la fin. */
export const PRIORITE = ['longue', 'renfo', 'course', 'doux'];

export const BLOCS = {
  1: { titre: 'Mise en route', resume: 'Tout plat. On installe le renfo et l’habitude des cinq jours actifs.' },
  2: { titre: 'Construction', resume: 'Le dénivelé revient par paliers de 30 %. C’est le bloc qui décide de la course.' },
  3: { titre: 'Spécifique boucles', resume: 'On arrête d’allonger. On apprend à repartir toutes les heures.' },
  4: { titre: 'Pic et affûtage', resume: 'Une grosse séance, puis on ne fait plus que préserver.' },
};

/** Les trois niveaux de la grosse séance de renfo. */
export const NIVEAUX = {
  1: { titre: 'Niveau 1', series: '2 séries', semaines: 'S1 à S4' },
  2: { titre: 'Niveau 2', series: '3 séries', semaines: 'S5 à S9' },
  3: { titre: 'Niveau 3', series: '3 séries lestées', semaines: 'S10 à S16' },
  4: { titre: 'Niveau 4', series: '1 série, entretien', semaines: 'S17 et S18' },
};

export const GROS_RENFO = [
  { bloc: 'Échauffement', exos: 'Mobilité des hanches, cercles, balancements, 20 monster walks', dose: '8 min' },
  { bloc: 'Jambes', exos: 'Squats puis fentes marchées', dose: '2 à 3 × 10-12' },
  { bloc: 'Contrôle du genou', exos: 'Descentes de marche lentes, 3 secondes à la descente', dose: '2 à 3 × 8-12 / jambe' },
  { bloc: 'Fessier moyen', exos: 'Gainage latéral, abductions, coquilles à l’élastique', dose: '2 à 3 séries' },
  { bloc: 'Chaîne postérieure', exos: 'Ponts fessiers unipodaux, soulevé jambe tendue', dose: '2 à 3 × 10-12' },
  { bloc: 'Mollets', exos: 'Montées sur pointes, debout puis assise', dose: '2 à 3 × 15-20' },
  { bloc: 'Gainage', exos: 'Planche et gainage latéral', dose: '4 à 6 min' },
];

/** Le mini-renfo quotidien : mollets, fessiers à l'élastique, chevilles. */
export const RENFO_QUOTIDIEN = [
  {
    cle: 'mollets', titre: 'Mollets', famille: 'orange',
    exos: [
      { id: 'mol1', texte: '<strong>30 montées sur pointes</strong>, lentes, en redescendant jusqu’au sol' },
      { id: 'mol2', texte: '<strong>15 sur une jambe</strong>, sur le bord d’une marche si tu peux' },
    ],
  },
  {
    cle: 'fessiers', titre: 'Fessiers à l’élastique', famille: 'rose',
    exos: [
      { id: 'fes1', texte: '<strong>20 coquilles par côté</strong>, talons collés, bassin qui ne bascule pas' },
      { id: 'fes2', texte: '<strong>20 pas de monster walk</strong>, 10 dans chaque sens, genoux vers l’extérieur' },
      { id: 'fes3', texte: '<strong>15 abductions debout</strong> par jambe, élastique aux chevilles' },
    ],
  },
  {
    cle: 'chevilles', titre: 'Chevilles', famille: 'turq',
    exos: [
      { id: 'che1', texte: '<strong>30 s en équilibre sur une jambe</strong>, puis les yeux fermés si c’est facile' },
      { id: 'che2', texte: '<strong>15 flexions à l’élastique</strong> par pied, puis 15 vers l’intérieur' },
      { id: 'che3', texte: '<strong>20 cercles de cheville</strong> par sens, assise, pied en l’air' },
    ],
  },
];

/* Les 18 semaines. `duree` et `dp` décrivent la sortie longue : c'est elle qui
 * porte la progression. `tag` sert d'étiquette (récup, simulation, règles…). */
const S = [
  { bloc: 1, duree: '40 min', dp: 0, niveau: 1, seances: {
    longue: '40 min sur le plat, allure conversation. On ne dépasse pas ton plafond actuel : cette semaine sert à vérifier qu’il tient, pas à le repousser.',
    renfo: 'Niveau 1 : 2 séries de chaque bloc, 45 min. C’est la séance la plus importante du mois.',
    course: '30 min facile, puis 4 × 30 s un peu plus vite, 1 min 30 en trottinant entre chaque. Tout plat.',
    doux: 'Natation 30 min, aquajogging ou yoga.' } },
  { bloc: 1, duree: '40 min', dp: 0, niveau: 1, seances: {
    longue: '40 min sur le plat. Même durée que la semaine dernière : on consolide avant d’allonger.',
    renfo: 'Niveau 1, 2 séries. Si c’était facile la semaine dernière, ralentis les descentes de marche plutôt que d’ajouter des séries.',
    course: '30 min, dont 6 × 30 s un peu plus vite.',
    doux: 'Natation ou yoga, 30 min.' } },
  { bloc: 1, duree: '45 min', dp: 0, niveau: 1, seances: {
    longue: '45 min sur le plat. Premier pas au-dessus de ton plafond : cinq minutes de plus, pas six.',
    renfo: 'Niveau 1, dernière semaine à 2 séries.',
    course: '35 min, dont 6 × 45 s un peu plus vite.',
    doux: 'Natation ou yoga. Vacances scolaires : pas de foot, tu peux en ajouter une deuxième.' } },
  { bloc: 1, duree: '35 min', dp: 0, niveau: 1, tag: 'récup', seances: {
    longue: '35 min souple sur le plat. Semaine de récupération : c’est maintenant que le corps assimile les trois précédentes.',
    renfo: 'Niveau 1, une seule série de chaque. Qualité du mouvement, rien d’autre.',
    course: '25 min souple, sans accélération.',
    doux: 'Yoga ou natation. Pas de foot cette semaine non plus.' } },
  { bloc: 2, duree: '50 min', dp: 60, niveau: 2, seances: {
    longue: '50 min, dont 60 m de dénivelé : le retour de la pente, en tout petit. Toutes les descentes marchées.',
    renfo: 'Niveau 2 : on passe à 3 séries. Le vrai début du renfo.',
    course: '35 min plat, dont 6 × 45 s un peu plus vite.',
    doux: 'Natation ou aquajogging, 35 min.' } },
  { bloc: 2, duree: '40 min', dp: 50, niveau: 1, tag: 'règles', seances: {
    longue: '40 min, 50 m de D+, allure tranquille. Version douce : cette semaine tombe sur tes règles, on ne construit pas, on entretient.',
    renfo: 'Niveau 1, 2 séries. On redescend d’un cran, on remontera la semaine prochaine.',
    course: '30 min sur le plat, sans côte et sans accélération.',
    doux: 'Natation ou yoga, 35 min. C’est la séance prioritaire de la semaine.' } },
  { bloc: 2, duree: '55 min', dp: 110, niveau: 2, seances: {
    longue: '55 min, 110 m de D+. Première descente courue : 50 m de dénivelé au maximum, très lente, foulée courte.',
    renfo: 'Niveau 2, 3 séries.',
    course: '40 min, dont 5 × 1 min de côte.',
    doux: 'Natation ou aquajogging, 40 min.' } },
  { bloc: 2, duree: '40 min', dp: 70, niveau: 2, tag: 'récup', seances: {
    longue: '40 min, 70 m de D+. Semaine de récupération, et la meilleure du mois pour échanger si tes règles tombent mal.',
    renfo: 'Niveau 2, 2 séries seulement.',
    course: '30 min souple, sans côte.',
    doux: 'Yoga ou natation.' } },
  { bloc: 2, duree: '60 min', dp: 150, niveau: 2, seances: {
    longue: '60 min, 150 m de D+, dont 100 m de descente courue. Ta plus longue depuis la blessure : pars 30 s/km plus lentement que ton envie.',
    renfo: 'Niveau 2, 3 séries. Dernière semaine avant le niveau 3.',
    course: '40 min, dont 6 × 1 min de côte.',
    doux: 'Natation ou aquajogging, 40 min.' } },
  { bloc: 3, duree: '2 × 50 min', dp: 200, niveau: 3, tag: 'simulation', seances: {
    longue: 'Simulation 2 boucles : 2 × 50 min avec départ à l’heure pile, 100 m de D+ par boucle. À caler en début de semaine si tes règles arrivent le week-end. Objectif : boucler en 50 min et roder le pitstop, pas aller vite.',
    renfo: 'Niveau 3 : on ajoute le lest, un sac avec deux bouteilles d’eau.',
    course: '40 min, dont 4 × 2 min de côte en marche rapide soutenue — l’allure de montée de la course.',
    doux: 'Yoga ou natation, 35 min. Vacances scolaires : pas de foot, remplace-le.' } },
  { bloc: 3, duree: '50 min', dp: 240, niveau: 3, tag: 'règles', seances: {
    longue: '50 min, 240 m de D+, allure facile. Semaine de tes règles : les 65 minutes qui étaient prévues ici sont parties en semaine 13.',
    renfo: 'Niveau 3 sans lest, 2 séries.',
    course: '35 min souple, sans côte.',
    doux: 'Natation ou aquajogging, 40 min. Prioritaire cette semaine.' } },
  { bloc: 3, duree: '3 × 50 min', dp: 360, niveau: 3, tag: 'simulation', seances: {
    longue: 'Simulation 3 boucles : 3 × 50 min, 120 m de D+ par boucle, 3 h d’horloge. Test nutrition complet : 50 à 60 g de glucides par heure, tout mangé entre les tours.',
    renfo: 'Niveau 3 lesté, mais 2 séries : la simulation est la priorité de la semaine.',
    course: '35 min souple.',
    doux: 'Yoga.' } },
  { bloc: 3, duree: '65 min', dp: 270, niveau: 3, seances: {
    longue: '65 min, 270 m de D+ : la plus longue sortie continue de tout le plan. Elle tombe dans ta fenêtre solide, c’est fait exprès. Après celle-là, tout passe en boucles.',
    renfo: 'Niveau 3, lesté.',
    course: '40 min, dont 6 × 1 min de côte puis 3 × 200 m de descente soutenue en contrôle.',
    doux: 'Natation ou yoga.' } },
  { bloc: 3, duree: '3 × 55 min', dp: 480, niveau: 3, tag: 'simulation', seances: {
    longue: 'Simulation 3 boucles : 3 × 55 min, 160 m de D+ par boucle. Tenue de course complète — chaussures, sac, bâtons si autorisés, ravitaillement réel, rien d’improvisé.',
    renfo: 'Niveau 3, 2 séries.',
    course: '40 min, dont 5 × 1 min de côte.',
    doux: 'Yoga doux. Rien de plus cette semaine.' } },
  { bloc: 4, duree: '55 min', dp: 350, niveau: 3, tag: 'récup', seances: {
    longue: '55 min, 350 m de D+, allure facile. Semaine de récupération, et tes règles sont attendues en fin de semaine : si c’est difficile, place la sortie en début de semaine ou raccourcis-la sans remords.',
    renfo: 'Niveau 3, 2 séries.',
    course: '35 min souple.',
    doux: 'Natation 30 min ou yoga. Prioritaire en fin de semaine.' } },
  { bloc: 4, duree: '4 × 55 min', dp: 700, niveau: 3, tag: 'simulation', seances: {
    longue: 'Simulation 4 boucles : 4 × 55 min, 175 m de D+ par boucle, 4 h d’horloge. La séance clé du plan, à caler le week-end : tu seras dans ta meilleure fenêtre, à quatorze jours de la course. Si la semaine 14 a laissé une gêne de plus de 48 h, tu la fais en 3 boucles.',
    renfo: 'Niveau 3, 2 séries, et pas le lendemain de la simulation.',
    course: '30 min souple, volontairement court.',
    doux: 'Natation très tranquille, ou repos supplémentaire si tu en as besoin.' } },
  { bloc: 4, duree: '1 boucle', dp: 285, niveau: 4, tag: 'affûtage', seances: {
    longue: 'Une seule boucle du vrai parcours, tranquille, sans chronomètre. Tu reconnais le terrain, tu ne te fatigues pas.',
    renfo: 'Niveau 4 : une série de chaque, juste pour entretenir.',
    course: '30 min, dont 3 × 1 min de côte pour garder le geste.',
    doux: 'Yoga.' } },
  { bloc: 4, duree: 'la course', dp: 2000, niveau: 4, tag: 'course', seances: {
    longue: 'Samedi, la course : 7 tours, 6 km et 285 m de D+ chacun, un départ par heure. Tour cible 50 min, et les trois premiers doivent sembler trop faciles.',
    renfo: 'Lundi : mobilité et renfo très léger. Pas de foot — un contact à cinq jours de la course, ce serait dommage.',
    course: 'Mercredi : 30 min avec 3 × 1 min de côte. Rien de plus.',
    doux: 'Jeudi et vendredi : repos. 20 min de marche le vendredi, sac préparé la veille.' } },
];

/** Les 18 semaines, enrichies de leurs dates. */
export const SEMAINES = S.map((s, i) => {
  const numero = i + 1;
  const debut = ajouterJours(versDate(DEPART), i * 7);
  const fin = ajouterJours(debut, 6);
  return { ...s, numero, debut, fin, dates: intervalle(debut, fin) };
});

export const semaine = (numero) => SEMAINES.find((s) => s.numero === Number(numero)) || null;

/** La semaine du plan qui contient cette date. null avant le départ ou après la course. */
export function semaineDe(date = aujourdhui()) {
  const ecart = ecartJours(versDate(DEPART), date);
  if (ecart < 0) return null;
  return semaine(Math.floor(ecart / 7) + 1);
}

/** La semaine en cours, ou la première si le plan n'a pas commencé. */
export function semaineCourante(date = aujourdhui()) {
  return semaineDe(date) || semaine(1);
}

export const joursAvantCourse = (date = aujourdhui()) =>
  Math.max(0, ecartJours(date, versDate(COURSE)));

/** Les semaines d'un bloc, pour l'écran « bloc en cours ». */
export const semainesDuBloc = (bloc) => SEMAINES.filter((s) => s.bloc === Number(bloc));

/** Total des séances du plan : 18 semaines × 4 séances à caler. */
export const TOTAL_SEANCES = SEMAINES.length * PRIORITE.length;
