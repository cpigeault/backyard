/* Ce que la coach a changé, et pourquoi.
 *
 * L'écran le plus important de l'appli : une coach qui décide sans expliquer se
 * fait désinstaller en deux semaines. Chaque changement porte sa raison, et le
 * bouton « je garde le plan » existe pour de vrai.
 */

import * as store from '../lib/store.js';
import { ech, icone, dateCourte, versDate } from '../lib/ui.js';

const DESSINS = { recul: 'bas', allege: 'bas', decale: 'droite', garde: 'coche' };
const FAMILLES = { recul: 'rose', allege: 'orange', decale: 'orange', garde: 'pomme' };

function corps() {
  const tous = store.ajustements();
  const attente = tous.filter((a) => a.etat === 'propose');
  const passes = tous.filter((a) => a.etat !== 'propose');

  if (!tous.length) {
    return `
      <a class="retour" href="#/aujourdhui">${icone('retour', 14)} Aujourd'hui</a>
      <h1>Les ajustements</h1>
      <div class="vide">Rien à ajuster pour l’instant. La coach ne touche au plan
        que quand un bilan le justifie.</div>
    `;
  }

  return `
    <a class="retour" href="#/aujourdhui">${icone('retour', 14)} Aujourd'hui</a>

    <div class="colonne">
      <span class="oeil">${attente.length ? 'À l’instant' : 'Historique'}</span>
      <h1>${attente.length
        ? (attente.length === 1 ? 'Un changement' : `${attente.length} changements`)
        : 'Ce que la coach a changé'}</h1>
      ${attente.length ? '<span class="petit doux">Chacun avec sa raison, pour que tu puisses dire non.</span>' : ''}
    </div>

    ${attente.map(carte).join('')}

    ${attente.length ? `
      <div class="colonne">
        <div class="duo">
          <button class="bouton" data-reponse="accepte">D'accord</button>
          <button class="bouton bouton--creux" data-reponse="refuse">Je garde le plan</button>
        </div>
        <span class="petit pale" style="text-align:center">Tu peux refuser. La coach le note
        et te le proposera autrement.</span>
      </div>` : ''}

    ${passes.length ? `
      <div class="colonne" style="margin-top:8px">
        <span class="oeil">Déjà passés</span>
        ${passes.slice(0, 8).map(ligne).join('')}
      </div>` : ''}
  `;
}

function carte(a) {
  const famille = FAMILLES[a.type] || 'orange';
  return `
    <div class="carte c-${famille} rangee rangee--haut">
      <span class="pastille--creuse" style="background:var(--cw);color:var(--cd);
        width:30px;height:30px;border-radius:9px;display:flex;align-items:center;
        justify-content:center;flex:0 0 auto">${icone(DESSINS[a.type] || 'bas', 16)}</span>
      <span class="colonne">
        <span class="oeil">semaine ${a.semaine} &middot; ${ech(dateCourte(versDate(a.date)))}</span>
        <strong style="font-size:17px;color:var(--cd)">${ech(a.titre)}</strong>
        <span class="petit chiffres"><s class="pale">${ech(a.avant)}</s> &rarr; ${ech(a.apres)}</span>
        <span class="petit doux">${ech(a.raison)}</span>
      </span>
    </div>
  `;
}

function ligne(a) {
  return `
    <div class="ligne c-${FAMILLES[a.type] || 'orange'}">
      <span class="colonne petit">
        <strong>${ech(a.titre)}</strong>
        <span class="pale">semaine ${a.semaine} &middot; ${ech(dateCourte(versDate(a.date)))}</span>
      </span>
      <span class="pousse etiquette">${a.etat === 'accepte' ? 'accepté' : 'refusé'}</span>
    </div>
  `;
}

export function rendre() {
  return corps();
}

export function brancher(vue) {
  vue.addEventListener('click', (e) => {
    const b = e.target.closest('[data-reponse]');
    if (!b) return;
    store.repondreAjustements(b.dataset.reponse);
    vue.innerHTML = corps();
  });
}
