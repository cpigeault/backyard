/* La coach : tout ce qui décide quelque chose.
 *
 * Deux principes tenus partout :
 *  - elle explique. Chaque ajustement porte sa raison, en une phrase.
 *  - elle n'a pas le dernier mot. Tout ce qu'elle propose peut être refusé.
 *
 * Elle ne mesure ni distances ni allures : les seules entrées sont le genou,
 * l'effort ressenti, et si la séance a été modifiée.
 */

import * as store from './store.js';
import * as plan from './plan.js';
import * as cycle from './cycle.js';
import { versIso, versDate, aujourdhui, ajouterJours, ecartJours, indexJour, JOURS } from './ui.js';

/* ---------- la séance du jour ---------- */

/** Ce qui est posé aujourd'hui : {seance, libelle, detail, famille} ou null. */
export function seanceDuJour(date = aujourdhui()) {
  const sem = plan.semaineDe(date);
  if (!sem) return null;
  const etat = store.semaine(sem.numero);
  const jour = JOURS[indexJour(date)];
  const seance = etat.placement[jour];
  if (!seance) return null;
  return {
    semaine: sem,
    seance,
    libelle: plan.LIBELLES[seance],
    detail: seance === 'foot'
      ? 'Renfo le midi, foot le soir. Le lundi est un jour actif, pas un jour de repos.'
      : detailAjuste(sem, seance, date),
    famille: plan.FAMILLES[seance],
    faite: Boolean(etat.faites[seance]),
  };
}

/** Le détail de la séance, passé à la version douce si on est en semaine de règles. */
export function detailAjuste(sem, seance, date = aujourdhui()) {
  const brut = sem.seances[seance];
  if (!brut) return '';
  const f = cycle.fenetreEstimee(store.j1(), date);
  if (!f || f.cle !== 'regles' || sem.tag === 'règles') return brut;
  if (seance === 'longue') return brut + ' Version douce : raccourcis d’un quart, tu es en semaine de règles.';
  if (seance === 'course') return brut + ' Version douce : sur le plat, sans côte.';
  if (seance === 'renfo') return brut + ' Version douce : un niveau en dessous.';
  return brut;
}

/** Pourquoi cette séance aujourd'hui : la phrase que la coach affiche. */
export function raisonDuJour(date = aujourdhui()) {
  const f = cycle.fenetreEstimee(store.j1(), date);
  const relance = relanceEnAttente(date);
  if (relance) {
    return 'Tu avais noté une gêne au genou. Tant que ce n’est pas réglé, la coach ne charge rien.';
  }
  if (f && f.cle === 'regles') return 'Tu es dans ta semaine de règles : version douce, et la séance douce passe devant.';
  if (f && f.cle === 'meilleure') return 'Tu es dans ta meilleure fenêtre du cycle. C’est la semaine où on pousse.';
  if (f && f.cle === 'solide') return 'Fenêtre solide : on maintient tout, c’est le bon moment pour une simulation.';
  if (f && f.cle === 'elastique') return 'Fenêtre élastique : on consolide, on n’ajoute rien de nouveau.';
  return 'Note ton premier jour de règles dans l’onglet Cycle et la coach calera l’intensité dessus.';
}

/* ---------- la relance à 48 heures ---------- */

/* Pas de notification : la question revient dans le bilan suivant et dans le
 * récapitulatif du dimanche. C'est le compromis trouvé avec Carla. */
export function relanceEnAttente(date = aujourdhui()) {
  const liste = store.bilans().filter((b) => b.genou && b.genou !== '0' && !b.suivi);
  for (const b of liste) {
    const ecart = ecartJours(versDate(b.date), date);
    if (ecart >= 2 && ecart <= 10) return b;
  }
  return null;
}

/* ---------- analyse d'un bilan ---------- */

const ROSE = 'rose', ORANGE = 'orange', POMME = 'pomme';

/** Ce que le bilan va changer. Les règles sont volontairement lisibles. */
export function analyser({ genou, effort }, sem) {
  if (genou === '5+') {
    return {
      famille: ROSE,
      titre: 'Recul d’une semaine',
      detail: 'La coach repasse au volume d’il y a deux semaines. C’est le signal des ' +
        '48 heures : préviens ton kiné.',
      ajustements: [
        {
          titre: 'Semaine allégée',
          avant: `Semaine ${sem.numero}`,
          apres: `Volume de la semaine ${Math.max(1, sem.numero - 2)}`,
          raison: 'Tu as noté une douleur au-delà de 5/10. On recule d’un cran, ça ne coûte rien ' +
            'comparé à une bandelette qui se réveille en mars.',
          type: 'recul',
        },
      ],
    };
  }
  if (effort === 'dur' && genou === '3-4') {
    return {
      famille: ORANGE,
      titre: 'La semaine s’allège',
      detail: 'La sortie longue perd un quart de sa durée et les descentes se font en marchant. ' +
        'Le gros renfo reste : il ne fatigue pas le genou de la même façon.',
      ajustements: [
        {
          titre: 'Sortie longue allégée',
          avant: sem.duree,
          apres: 'un quart de moins, descentes marchées',
          raison: 'Séance dure et gêne à 3-4 : on ne cumule pas deux séances exigeantes ' +
            'dans la même semaine.',
          type: 'allege',
        },
        {
          titre: 'Côtes raccourcies',
          avant: 'répétitions longues',
          apres: 'répétitions deux fois plus courtes',
          raison: 'Même dénivelé total, mais moins de temps en appui sur le genou.',
          type: 'allege',
        },
      ],
    };
  }
  if (effort === 'dur' || genou === '3-4') {
    return {
      famille: ORANGE,
      titre: 'Un seul ajustement',
      detail: 'La coach enlève les côtes de la semaine prochaine et garde la sortie longue ' +
        'telle quelle. Une séance exigeante par semaine, pas deux.',
      ajustements: [
        {
          titre: 'Côtes retirées',
          avant: 'séance de côtes',
          apres: 'footing plat de même durée',
          raison: effort === 'dur'
            ? 'La séance était trop dure : on garde le volume, on enlève l’intensité.'
            : 'Une gêne notée : on enlève ce qui la provoque, pas ce qui te fait progresser.',
          type: 'allege',
        },
      ],
    };
  }
  if (effort === 'facile' && genou === '0') {
    return {
      famille: POMME,
      titre: 'On continue',
      detail: 'Rien à changer. Si la semaine prochaine est aussi facile, la coach allongera ' +
        'la sortie de cinq minutes.',
      ajustements: [],
    };
  }
  return {
    famille: POMME,
    titre: 'Rien à changer',
    detail: 'Le plan continue comme prévu.',
    ajustements: [],
  };
}

/* ---------- régularité ---------- */

/** Un jour est « loupé » si une séance y était posée et n'a pas été faite. */
function loupe(date) {
  const sem = plan.semaineDe(date);
  if (!sem) return false;
  const etat = store.semaine(sem.numero);
  const seance = etat.placement[JOURS[indexJour(date)]];
  if (!seance) return false;
  return !etat.faites[seance];
}

/** Une séance était posée ce jour-là et elle a été faite. */
function tenue(date) {
  const sem = plan.semaineDe(date);
  if (!sem) return false;
  const etat = store.semaine(sem.numero);
  const seance = etat.placement[JOURS[indexJour(date)]];
  return Boolean(seance && etat.faites[seance]);
}

/* Série de séances tenues, en remontant depuis hier. Un jour sans rien de posé
 * — un repos — ne casse pas la série, mais ne la gonfle pas non plus : sinon
 * l'appli afficherait une belle série alors qu'on n'a encore rien fait. */
export function serie(date = aujourdhui()) {
  let n = 0;
  let jour = ajouterJours(date, -1);
  const debut = versDate(plan.DEPART);
  while (ecartJours(debut, jour) >= 0) {
    if (loupe(jour)) break;
    if (tenue(jour)) n++;
    jour = ajouterJours(jour, -1);
  }
  return n;
}

/** Les quatorze derniers jours, pour la bande de l'écran régularité. */
export function derniersJours(n = 14, date = aujourdhui()) {
  const res = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = ajouterJours(date, -i);
    const sem = plan.semaineDe(d);
    const etat = sem ? store.semaine(sem.numero) : null;
    const seance = etat ? etat.placement[JOURS[indexJour(d)]] : null;
    let statut = 'repos';
    if (seance) statut = etat.faites[seance] ? 'faite' : (i === 0 ? 'repos' : 'ratee');
    res.push({ date: d, statut, aujourdhui: i === 0 });
  }
  return res;
}

/** Série de jours de mini-renfo, en remontant depuis aujourd'hui. */
export function serieRenfo(date = aujourdhui()) {
  let n = 0;
  let jour = date;
  while (n < 400) {
    if (!store.renfoDuJour(versIso(jour)).length) break;
    n++;
    jour = ajouterJours(jour, -1);
  }
  return n;
}

/** Une semaine est tenue dès que trois séances sur quatre sont faites. */
export function semaineTenue(numero) {
  const faites = Object.keys(store.semaine(numero).faites).length;
  return faites >= 3;
}

export function semainesTenues(date = aujourdhui()) {
  const courante = plan.semaineDe(date);
  const jusqua = courante ? courante.numero - 1 : 0;
  let tenues = 0;
  for (let n = 1; n <= jusqua; n++) if (semaineTenue(n)) tenues++;
  return { tenues, ecoulees: Math.max(0, jusqua) };
}

export function seancesFaites() {
  let total = 0;
  for (const s of plan.SEMAINES) total += Object.keys(store.semaine(s.numero).faites).length;
  return total;
}

/** Un mot d'encouragement, mais seulement quand il est mérité. */
export function encouragement(date = aujourdhui()) {
  const s = serie(date);
  const { tenues, ecoulees } = semainesTenues(date);
  if (s >= 10) return `${s} séances d’affilée sans en louper une.`;
  if (s >= 5) return `${s} séances d’affilée. La semaine est tenue.`;
  if (ecoulees >= 3 && tenues === ecoulees) return 'Toutes tes semaines sont tenues depuis le début.';
  if (ecoulees >= 2 && tenues >= ecoulees - 1) return 'Tu tiens le rythme. C’est plus que la plupart des plans.';
  return null;
}
