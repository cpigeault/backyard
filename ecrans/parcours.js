/* Le bloc en cours, avec le programme complet derrière un bouton.
 * On ne montre pas les 18 semaines d'emblée : la pression du plan entier
 * n'aide personne un mardi soir.
 */

import * as plan from '../lib/plan.js';
import * as coach from '../lib/coach.js';
import * as cycle from '../lib/cycle.js';
import * as store from '../lib/store.js';
import { ech, icone, aujourdhui } from '../lib/ui.js';

let deplie = false;

function corps() {
  const date = aujourdhui();
  const courante = plan.semaineCourante(date);
  const bloc = plan.BLOCS[courante.bloc];
  const semaines = plan.semainesDuBloc(courante.bloc);
  const prochaine = plan.SEMAINES.find((s) => s.tag === 'simulation' && s.numero >= courante.numero);

  return `
    <a class="retour" href="#/aujourdhui">${icone('retour', 14)} Aujourd'hui</a>

    <div class="colonne">
      <span class="oeil">Bloc ${courante.bloc} sur 4</span>
      <h1>${ech(bloc.titre)}</h1>
      <span class="petit doux">${ech(bloc.resume)}</span>
    </div>

    <div class="pile">
      ${semaines.map((s) => ligneSemaine(s, courante)).join('')}
    </div>

    <button class="bouton bouton--creux" data-deplier="1">
      ${deplie ? 'Masquer le programme complet' : 'Voir le programme complet'}
      ${icone('chevron', 16)}
    </button>

    ${deplie ? `
      <div class="pile">
        ${Object.keys(plan.BLOCS).map((b) => ligneBloc(b, courante)).join('')}
      </div>` : (prochaine ? carteProchaine(prochaine) : '')}
  `;
}

function ligneSemaine(s, courante) {
  const etat = store.semaine(s.numero);
  const faites = Object.keys(etat.faites).length;
  const encours = s.numero === courante.numero;
  const passee = s.numero < courante.numero;
  const famille = s.tag === 'simulation' ? 'viol' : (s.tag === 'règles' ? 'rose' : 'turq');

  return `
    <div class="ligne c-${famille}" style="${encours ? 'background:var(--cw)' : ''}">
      <span class="jour-clé" style="color:${encours ? 'var(--cd)' : 'var(--doux)'}">S${s.numero}</span>
      <span class="colonne petit">
        <span class="pale">${ech(s.dates)}${s.tag ? ` &middot; ${ech(s.tag)}` : ''}</span>
        <strong>${ech(s.duree)}${s.dp ? ` &middot; ${s.dp} m D+` : ''}</strong>
      </span>
      <span class="pousse etiquette">${passee
        ? `${faites}/4`
        : (encours ? `${faites}/4 en cours` : 'à venir')}</span>
    </div>
  `;
}

function ligneBloc(numero, courante) {
  const b = plan.BLOCS[numero];
  const semaines = plan.semainesDuBloc(numero);
  const etat = Number(numero) === courante.bloc ? 'en cours'
    : (Number(numero) < courante.bloc ? 'fait' : 'à venir');
  const famille = ['turq', 'rose', 'viol', 'orange'][Number(numero) - 1];

  return `
    <div class="ligne c-${famille}">
      <span style="width:7px;height:28px;border-radius:4px;background:var(--c);flex:0 0 auto"></span>
      <span class="colonne petit">
        <strong>Bloc ${numero} &middot; ${ech(b.titre)}</strong>
        <span class="pale">${ech(semaines[0].dates.split(' – ')[0])} au ${ech(semaines[semaines.length - 1].dates.split(' – ')[1] || semaines[semaines.length - 1].dates)}</span>
      </span>
      <span class="pousse etiquette">${etat}</span>
    </div>
  `;
}

function carteProchaine(s) {
  const j1 = store.j1();
  const fen = cycle.fenetreEstimee(j1, s.debut);
  return `
    <div class="carte carte--teinte c-viol">
      <span class="oeil oeil--c">La prochaine grosse séance</span>
      <strong style="font-size:20px;color:var(--cd)">Semaine ${s.numero} &middot; ${ech(s.duree)}</strong>
      <p class="petit">${ech(s.seances.longue)}</p>
      ${fen ? `<span class="petit doux">Fenêtre attendue cette semaine-là :
        ${ech(fen.titre.toLowerCase())}.</span>` : ''}
    </div>
  `;
}

export function rendre() {
  deplie = false;
  return corps();
}

export function brancher(vue) {
  vue.addEventListener('click', (e) => {
    if (e.target.closest('[data-deplier]')) {
      deplie = !deplie;
      vue.innerHTML = corps();
    }
  });
}
