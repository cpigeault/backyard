/* Le bilan d'après-séance : trois questions, dix secondes.
 *
 * Le genou, l'effort, et si la séance a été modifiée. Rien sur les distances ni
 * les allures : ce n'est pas une appli qui mesure. Le bloc du bas montre la
 * conséquence avant de valider, pour qu'on ne réponde jamais à l'aveugle.
 */

import * as store from '../lib/store.js';
import * as plan from '../lib/plan.js';
import * as coach from '../lib/coach.js';
import { ech, icone, aujourdhui, dateCourte, versDate } from '../lib/ui.js';

let reponses = { genou: null, effort: null, modif: null };

const GENOU = [['0', 'Rien'], ['1-2', '1-2'], ['3-4', '3-4'], ['5+', '5+']];
const EFFORT = [['facile', 'Facile'], ['juste', 'Juste'], ['dur', 'Trop dur']];
const MODIF = [['non', 'Comme prévu'], ['court', 'Raccourcie'], ['remp', 'Remplacée']];

function corps(seance) {
  const sem = plan.semaineDe(aujourdhui()) || plan.semaine(1);
  const libelle = plan.LIBELLES[seance] || 'Séance';
  const famille = plan.FAMILLES[seance] || 'rose';
  const relance = coach.relanceEnAttente();
  const pret = reponses.genou && reponses.effort && reponses.modif;
  const verdict = pret ? coach.analyser(reponses, sem) : null;

  return `
    <a class="retour" href="#/aujourdhui">${icone('retour', 14)} Plus tard</a>

    <div class="colonne c-${famille}">
      <span class="oeil oeil--c">${ech(libelle)} &middot; semaine ${sem.numero}</span>
      <h1>C'était comment&nbsp;?</h1>
    </div>

    ${groupe('Le genou', 'genou', GENOU, famille)}
    ${groupe("L'effort", 'effort', EFFORT, famille)}
    ${groupe('Tu as modifié quelque chose&nbsp;?', 'modif', MODIF, famille)}

    ${relance ? `
      <div class="avis c-rose">
        ${icone('alerte', 18)}
        <span>Le ${ech(dateCourte(versDate(relance.date)))} tu avais noté
        <strong>${ech(relance.genou)}</strong>. C’est parti depuis&nbsp;?
        <span class="duo" style="margin-top:9px">
          <button class="bouton bouton--petit bouton--couleur" data-suivi="parti">Oui</button>
          <button class="bouton bouton--petit bouton--creux" data-suivi="encore">Non</button>
        </span></span>
      </div>` : ''}

    ${verdict ? `
      <div class="carte c-${verdict.famille}" style="border-left:4px solid var(--c)">
        <span class="oeil">Ce que ça va changer</span>
        <strong style="font-size:20px;color:var(--cd)">${ech(verdict.titre)}</strong>
        <p class="petit">${ech(verdict.detail)}</p>
      </div>` : `
      <div class="vide">Réponds aux trois questions et la coach te dira ce qu’elle change.</div>`}

    <button class="bouton" data-envoyer="1" ${pret ? '' : 'disabled style="opacity:.45"'}>
      Envoyer à la coach
    </button>
  `;
}

function groupe(titre, cle, options, famille) {
  return `
    <div class="colonne c-${famille}">
      <span class="oeil">${titre}</span>
      <div class="choix">
        ${options.map(([v, lib]) => `<button data-champ="${cle}" data-valeur="${v}"
          aria-pressed="${reponses[cle] === v}">${ech(lib)}</button>`).join('')}
      </div>
    </div>
  `;
}

export function rendre(seance) {
  reponses = { genou: null, effort: null, modif: null };
  return corps(seance);
}

export function brancher(vue, seance) {
  vue.addEventListener('click', (e) => {
    const choix = e.target.closest('[data-champ]');
    if (choix) {
      const { champ, valeur } = choix.dataset;
      reponses[champ] = reponses[champ] === valeur ? null : valeur;
      vue.innerHTML = corps(seance);
      return;
    }

    const suivi = e.target.closest('[data-suivi]');
    if (suivi) {
      const relance = coach.relanceEnAttente();
      if (relance) store.repondreSuivi(relance.id, suivi.dataset.suivi);
      vue.innerHTML = corps(seance);
      return;
    }

    if (e.target.closest('[data-envoyer]')) {
      const sem = plan.semaineDe(aujourdhui()) || plan.semaine(1);
      if (!reponses.genou || !reponses.effort || !reponses.modif) return;

      store.ajouterBilan({ semaine: sem.numero, seance, ...reponses });
      store.marquerFaite(sem.numero, seance, true);
      if (reponses.genou !== '0') store.noterSemaine(sem.numero, { gene: reponses.genou });

      const verdict = coach.analyser(reponses, sem);
      if (verdict.ajustements.length) {
        store.ajouterAjustements(verdict.ajustements.map((a) => ({ ...a, semaine: sem.numero })));
        location.hash = '#/ajustements';
      } else {
        location.hash = '#/aujourdhui';
      }
    }
  });
}
