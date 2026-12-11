/* Le mini-renfo quotidien : mollets, fessiers à l'élastique, chevilles.
 * Cinq minutes, les jours actifs seulement. L'étoile se remplit quand tout est coché.
 */

import * as store from '../lib/store.js';
import * as plan from '../lib/plan.js';
import * as coach from '../lib/coach.js';
import { ech, icone, etoile, aujourdhui, versIso, plur } from '../lib/ui.js';

const TOUS = plan.RENFO_QUOTIDIEN.flatMap((g) => g.exos.map((e) => e.id));

function corps() {
  const iso = versIso(aujourdhui());
  const coches = new Set(store.renfoDuJour(iso));
  const complet = coches.size >= TOUS.length;
  const serie = coach.serieRenfo();

  return `
    <a class="retour" href="#/aujourdhui">${icone('retour', 14)} Aujourd'hui</a>

    <div class="rangee rangee--haut">
      <span class="etoile ${complet ? 'etoile--pleine' : ''}">${etoile(46, complet)}</span>
      <span class="colonne">
        <h1>Le renfo du jour</h1>
        <span class="petit doux">${complet
          ? (serie > 1 ? `Fait. ${plur(serie, 'jour')} de suite.` : 'Fait pour aujourd’hui.')
          : `${coches.size} sur ${TOUS.length} — cinq minutes en tout`}</span>
      </span>
    </div>

    ${plan.RENFO_QUOTIDIEN.map((g) => groupe(g, coches)).join('')}

    <div class="avis c-viol">
      ${icone('info', 18)}
      <span>Les deux jours de repos, tu ne fais rien du tout. Pas même ça.</span>
    </div>

    <button class="bouton" data-tout="${complet ? 'vider' : 'cocher'}">
      ${complet ? 'Décocher la journée' : 'Tout cocher et valider'}
    </button>
  `;
}

function groupe(g, coches) {
  return `
    <div class="carte c-${g.famille}" style="border-left:4px solid var(--c)">
      <strong style="font-size:18px;color:var(--cd)">${ech(g.titre)}</strong>
      ${g.exos.map((e) => `
        <button class="cochable" data-exo="${e.id}" aria-pressed="${coches.has(e.id)}">
          <span class="case">&#10003;</span>
          <span class="texte petit">${e.texte}</span>
        </button>`).join('')}
    </div>
  `;
}

export function rendre() {
  return corps();
}

export function brancher(vue) {
  const iso = versIso(aujourdhui());

  vue.addEventListener('click', (e) => {
    const exo = e.target.closest('[data-exo]');
    if (exo) {
      store.basculerExo(iso, exo.dataset.exo);
      vue.innerHTML = corps();
      return;
    }
    const tout = e.target.closest('[data-tout]');
    if (tout) {
      if (tout.dataset.tout === 'cocher') store.cocherTout(iso, TOUS);
      else store.viderRenfo(iso);
      vue.innerHTML = corps();
    }
  });
}
