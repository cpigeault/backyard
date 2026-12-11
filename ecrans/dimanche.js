/* Le dimanche soir : poser les séances de la semaine.
 *
 * C'est le cœur de l'appli. On tape une séance, on tape un jour, elle se place.
 * Les jours restés vides deviennent les deux jours de repos — l'appli ne les
 * invente pas, elle les constate.
 */

import * as store from '../lib/store.js';
import * as plan from '../lib/plan.js';
import * as cycle from '../lib/cycle.js';
import * as coach from '../lib/coach.js';
import { ech, icone, JOURS, JOURS_LONGS, aujourdhui, dateCourte, versDate } from '../lib/ui.js';

/** La séance sélectionnée, en attente d'un jour. Remise à zéro à chaque affichage. */
let selection = null;

function numeroDemande(param) {
  if (param) return Number(param);
  return plan.semaineCourante().numero;
}

function corps(param) {
  const num = numeroDemande(param);
  const sem = plan.semaine(num);
  if (!sem) return '<div class="vide">Cette semaine n’existe pas dans le plan.</div>';

  const etat = store.semaine(num);
  const place = etat.placement;
  const posees = new Set(Object.values(place));
  const aPlacer = ['foot', ...plan.PRIORITE].filter((s) => !posees.has(s));

  const j1 = store.j1();
  const jour = cycle.jourDuCycle(j1, aujourdhui());
  const fen = cycle.fenetre(j1, aujourdhui());
  const relance = coach.relanceEnAttente();

  return `
    <div class="rangee">
      <div class="colonne">
        <span class="oeil">Semaine ${sem.numero} &middot; ${ech(sem.dates)}</span>
        <h1>Pose ta semaine</h1>
      </div>
      ${jour ? `<span class="pastille c-viol pousse">J${jour}</span>` : ''}
    </div>

    ${fen ? `
      <div class="avis c-viol">
        ${icone('horloge', 18)}
        <span><strong>${ech(fen.titre)}</strong><br>${ech(fen.conseil)}</span>
      </div>` : `
      <div class="avis c-viol">
        ${icone('info', 18)}
        <span>Note ton premier jour de règles dans l’onglet Cycle : la coach calera
        l’intensité de tes semaines dessus.</span>
      </div>`}

    ${relance ? `
      <div class="avis c-rose">
        ${icone('alerte', 18)}
        <span>Le ${ech(dateCourte(versDate(relance.date)))} tu avais noté <strong>${ech(relance.genou)}</strong> au genou.
        C’est parti depuis&nbsp;?
        <span class="duo" style="margin-top:9px">
          <button class="bouton bouton--petit bouton--couleur" data-suivi="parti">Oui, parti</button>
          <button class="bouton bouton--petit bouton--creux" data-suivi="encore">Non, encore là</button>
        </span></span>
      </div>` : ''}

    <div class="colonne">
      <span class="oeil">${aPlacer.length
        ? `À placer (${aPlacer.length}) — tape une séance puis un jour`
        : 'Semaine complète'}</span>
      <div class="plateau">
        ${aPlacer.map((s) => jeton(s)).join('')}
        ${aPlacer.length ? '' :
          '<span class="petit doux">Tout est posé. Les jours vides sont tes deux repos.</span>'}
      </div>
    </div>

    <div class="pile">
      ${JOURS.map((j, i) => ligneJour(j, i, place, aPlacer.length === 0)).join('')}
    </div>

    <a class="bouton" href="#/aujourdhui">Valider la semaine</a>
    <a class="retour" href="#/parcours">${icone('fleche', 14)} Voir le bloc en cours</a>
  `;
}

function jeton(seance) {
  const choisi = selection === seance;
  return `<button class="jeton c-${plan.FAMILLES[seance]}" data-seance="${seance}"
    aria-pressed="${choisi}">${ech(plan.LIBELLES[seance])}</button>`;
}

function ligneJour(cle, index, place, complet) {
  const seance = place[cle];
  const etiquette = JOURS_LONGS[index].slice(0, 3).toUpperCase();

  if (seance) {
    return `<div class="ligne c-${plan.FAMILLES[seance]}" data-jour="${cle}" role="button" tabindex="0">
      <span class="jour-clé">${etiquette}</span>
      <span class="colonne"><strong>${ech(plan.LIBELLES[seance])}</strong></span>
      <span class="etiquette pousse">retirer</span>
    </div>`;
  }

  const classe = selection ? 'ligne ligne--cible' : 'ligne ligne--vide';
  const texte = complet ? 'Repos — rien du tout, même pas le renfo'
    : (selection ? 'Poser ici' : 'Libre');
  return `<div class="${classe}" data-jour="${cle}" role="button" tabindex="0">
    <span class="jour-clé">${etiquette}</span>
    <span class="colonne petit doux">${texte}</span>
  </div>`;
}

export function rendre(param) {
  selection = null;
  return corps(param);
}

export function brancher(vue, param) {
  const num = numeroDemande(param);

  const redessiner = () => { vue.innerHTML = corps(param); };

  const agir = (cible) => {
    const bouton = cible.closest('[data-seance]');
    if (bouton) {
      const s = bouton.dataset.seance;
      selection = selection === s ? null : s;
      redessiner();
      return;
    }

    const ligne = cible.closest('[data-jour]');
    if (ligne) {
      const j = ligne.dataset.jour;
      const etat = store.semaine(num);
      if (etat.placement[j]) {
        // On repose la séance dans le plateau, prête à être replacée ailleurs.
        selection = etat.placement[j];
        store.retirer(num, j);
      } else if (selection) {
        store.placer(num, j, selection);
        selection = null;
      }
      redessiner();
      return;
    }

    const suivi = cible.closest('[data-suivi]');
    if (suivi) {
      const relance = coach.relanceEnAttente();
      if (relance) store.repondreSuivi(relance.id, suivi.dataset.suivi);
      redessiner();
    }
  };

  vue.addEventListener('click', (e) => agir(e.target));
  vue.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target.closest('[data-jour]')) {
        e.preventDefault();
        agir(e.target);
      }
    }
  });
}
