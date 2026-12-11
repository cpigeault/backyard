/* Aujourd'hui : la séance du jour, sa raison, et l'étoile du mini-renfo.
 * Un écran qui répond à une seule question : qu'est-ce que je fais là, maintenant ?
 */

import * as store from '../lib/store.js';
import * as plan from '../lib/plan.js';
import * as coach from '../lib/coach.js';
import {
  ech, icone, etoile, aujourdhui, versIso, dateLongue, indexJour,
  JOURS, JOURS_LONGS, plur,
} from '../lib/ui.js';

const SANS_BILAN = new Set(['foot', 'doux']);

function corps() {
  const date = aujourdhui();
  const iso = versIso(date);
  const sem = plan.semaineDe(date);
  const duJour = coach.seanceDuJour(date);
  const reste = plan.joursAvantCourse(date);

  const exosDuJour = plan.RENFO_QUOTIDIEN.flatMap((g) => g.exos.map((e) => e.id));
  const coches = store.renfoDuJour(iso);
  const renfoFait = coches.length >= exosDuJour.length;
  const serieRenfo = coach.serieRenfo(date);
  const mot = coach.encouragement(date);

  return `
    <div class="rangee">
      <span class="oeil">${ech(dateLongue(date))}</span>
      <span class="pastille c-orange pousse">J&minus;${reste}</span>
    </div>

    <h1>Aujourd'hui</h1>

    ${duJour ? carteSeance(duJour, sem) : carteRepos(sem)}

    <a class="carte carte--acc c-pomme rangee" href="#/renfo" style="text-decoration:none;color:inherit">
      <span class="etoile ${renfoFait ? 'etoile--pleine' : ''}">${etoile(34, renfoFait)}</span>
      <span class="colonne">
        <strong style="font-size:18px">${renfoFait ? 'Mini-renfo fait' : 'Le mini-renfo du jour'}</strong>
        <span class="petit doux">${serieRenfo > 0
          ? `${plur(serieRenfo, 'jour')} de suite. Mollets, fessiers, chevilles.`
          : 'Mollets, fessiers à l’élastique, chevilles. Cinq minutes.'}</span>
      </span>
      <span class="pousse doux">${icone('fleche', 18)}</span>
    </a>

    ${mot ? `<div class="avis c-pomme">${icone('coche', 18)}<span>${ech(mot)}</span></div>` : ''}

    ${sem ? resteDeLaSemaine(sem, date) : ''}

    <a class="carte rangee" href="#/parcours" style="text-decoration:none;color:inherit">
      <span class="colonne">
        <strong>Bloc ${sem ? sem.bloc : 1} &middot; ${ech(plan.BLOCS[sem ? sem.bloc : 1].titre)}</strong>
        <span class="petit doux">${sem ? `Semaine ${sem.numero} sur 18.` : 'Le plan commence le 7 décembre.'}</span>
      </span>
      <span class="pousse doux">${icone('fleche', 18)}</span>
    </a>
  `;
}

function carteSeance(s, sem) {
  const lien = SANS_BILAN.has(s.seance) ? '' : `#/bilan/${s.seance}`;
  return `
    <div class="carte carte--acc c-${s.famille}">
      <span class="oeil oeil--c">Semaine ${sem.numero} &middot; bloc ${sem.bloc}</span>
      <div class="rangee">
        <strong style="font-size:26px;line-height:1.05">${ech(s.libelle)}</strong>
        ${s.seance === 'longue' && sem.dp
          ? `<span class="etiquette pousse">${sem.dp} m D+</span>` : ''}
      </div>
      <p class="petit">${s.detail}</p>
      <div class="sep rangee rangee--haut">
        <span class="doux">${icone('info', 16)}</span>
        <span class="petit doux">${ech(coach.raisonDuJour())}</span>
      </div>
      ${s.faite
        ? `<div class="avis c-pomme">${icone('coche', 18)}<span>Séance faite. Bien joué.</span></div>`
        : (lien
          ? `<a class="bouton" href="${lien}">C'est fait</a>`
          : `<button class="bouton" data-faite="${s.seance}">C'est fait</button>`)}
    </div>
  `;
}

function carteRepos(sem) {
  if (!sem) {
    return `<div class="carte"><strong>Le plan n'a pas encore commencé.</strong>
      <p class="petit doux">Il démarre le lundi 7 décembre. En attendant, le mini-renfo
      quotidien est déjà utile.</p></div>`;
  }
  const etat = store.semaine(sem.numero);
  const rien = Object.keys(etat.placement).length === 0;
  return `
    <div class="carte carte--teinte c-turq">
      <span class="oeil oeil--c">Rien de posé aujourd'hui</span>
      <strong style="font-size:22px">${rien ? 'Ta semaine est vide' : 'Jour de repos'}</strong>
      <p class="petit">${rien
        ? 'Va poser tes cinq séances sur les jours qui t’arrangent, et les deux jours restants deviendront tes repos.'
        : 'Repos complet : pas de sport, et pas de mini-renfo non plus. Le repos est une séance, pas une absence de séance.'}</p>
      ${rien ? '<a class="bouton" href="#/semaine">Poser ma semaine</a>' : ''}
    </div>
  `;
}

function resteDeLaSemaine(sem, date) {
  const etat = store.semaine(sem.numero);
  const index = indexJour(date);
  const lignes = JOURS
    .map((j, i) => ({ j, i, seance: etat.placement[j] }))
    .filter((x) => x.seance && x.i > index)
    .map((x) => `
      <div class="ligne c-${plan.FAMILLES[x.seance]} ${etat.faites[x.seance] ? 'ligne--faite' : ''}">
        <span class="jour-clé">${JOURS_LONGS[x.i].slice(0, 3).toUpperCase()}</span>
        <span class="colonne petit"><strong>${ech(plan.LIBELLES[x.seance])}</strong></span>
        <span class="pousse etiquette">${etat.faites[x.seance] ? 'faite' : 'à faire'}</span>
      </div>`);

  if (!lignes.length) return '';
  return `<div class="colonne">
    <span class="oeil">Le reste de la semaine</span>
    <div class="pile">${lignes.join('')}</div>
  </div>`;
}

export function rendre() {
  return corps();
}

export function brancher(vue) {
  vue.addEventListener('click', (e) => {
    const b = e.target.closest('[data-faite]');
    if (!b) return;
    const sem = plan.semaineDe(aujourdhui());
    if (sem) store.marquerFaite(sem.numero, b.dataset.faite, true);
    vue.innerHTML = corps();
  });
}
