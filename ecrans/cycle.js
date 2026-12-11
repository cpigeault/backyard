/* Le cycle : un seul geste à faire, noter J1.
 *
 * Tout le reste en découle — les fenêtres, l'intensité des semaines, et les
 * déplacements que la coach propose. L'appli ne prédit rien : elle compte
 * depuis un jour observé, et la quatrième fenêtre absorbe l'irrégularité.
 */

import * as store from '../lib/store.js';
import * as cycle from '../lib/cycle.js';
import * as plan from '../lib/plan.js';
import {
  ech, icone, aujourdhui, versIso, versDate, dateLongue, dateCourte, plur,
} from '../lib/ui.js';

const JOURNEES = [
  ['ok', 'Bonne journée', 'pomme'],
  ['moyenne', 'Moyenne', 'orange'],
  ['dure', 'Difficile', 'rose'],
];

function corps() {
  const date = aujourdhui();
  const iso = versIso(date);
  const j1 = store.j1();
  const jour = cycle.jourDuCycle(j1, date);
  const fen = cycle.fenetre(j1, date);
  const estJ1 = j1.includes(iso);
  const moy = cycle.moyenne(j1);
  const prochain = cycle.prochainJ1(j1);
  const longueurs = cycle.longueurs(j1);
  const note = store.journalDuJour(iso);

  return `
    <h1>Ton cycle</h1>

    ${jour ? `
      <div class="carte carte--teinte c-viol">
        <span class="oeil oeil--c">Tu es à</span>
        <span class="compteur"><b>J${jour}</b><span>${ech(fen.titre.toLowerCase())}</span></span>
        <div class="fenetres">
          ${cycle.FENETRES.map((f) => `<i class="${f.cle === fen.cle ? 'active' : ''}"
            style="flex:${f.cle === 'elastique' ? 13 : 7} 1 0"></i>`).join('')}
        </div>
        <span class="petit" style="color:var(--cd)">${ech(fen.conseil)}</span>
      </div>` : `
      <div class="carte carte--teinte c-viol">
        <span class="oeil oeil--c">Rien de noté</span>
        <strong style="font-size:20px;color:var(--cd)">La coach attend ton premier J1</strong>
        <span class="petit">Sans lui, elle ne peut pas caler l’intensité de tes semaines.
        C’est le seul geste indispensable de l’appli, et c’est un bouton par mois.</span>
      </div>`}

    <button class="bouton ${estJ1 ? '' : 'bouton--creux'}" data-j1="1">
      ${icone(estJ1 ? 'coche' : 'cycle', 18)}
      ${estJ1 ? 'J1 enregistré aujourd’hui' : 'C’est J1 aujourd’hui'}
    </button>

    ${j1.length ? `
      <div class="carte">
        <span class="oeil">Tes derniers J1</span>
        <div class="pile">
          ${[...j1].reverse().slice(0, 5).map((d, i, liste) => {
            const suivant = [...j1].reverse()[i + 1];
            const duree = suivant ? cycle.longueurs([suivant, d])[0] : null;
            return `<div class="rangee petit">
              <i style="width:9px;height:9px;border-radius:99px;flex:0 0 auto;
                background:${i === 0 ? 'var(--viol)' : 'var(--viol-c)'};display:block"></i>
              <span>${ech(dateLongue(versDate(d)))}</span>
              <span class="pousse pale chiffres">${i === 0 ? 'en cours' : (duree ? `${duree} j` : '')}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="sep petit doux">
          ${longueurs.length
            ? `Moyenne sur ${plur(longueurs.length, 'cycle')} : <strong>${moy} jours</strong>.`
            : 'Il faut un deuxième J1 pour calculer une moyenne.'}
          ${prochain ? ` Prochain J1 estimé vers le <strong>${ech(dateCourte(prochain))}</strong>.` : ''}
        </div>
      </div>` : ''}

    ${j1.length ? carteCourse(j1) : ''}

    <div class="carte">
      <span class="oeil">Aujourd'hui, si ça sort de l'ordinaire</span>
      <div class="choix">
        ${JOURNEES.map(([v, lib, fam]) => `<button class="c-${fam}" data-journee="${v}"
          aria-pressed="${note && note.niveau === v}">${ech(lib)}</button>`).join('')}
      </div>
      <label class="champ">
        <span class="oeil">Note</span>
        <input type="text" id="note-jour" value="${ech(note ? note.note : '')}"
          placeholder="crampes, sommeil pourri, séance remplacée par natation">
      </label>
    </div>

    <div class="avis c-viol">
      ${icone('info', 18)}
      <span>Tes symptômes passent avant le tableau. Si J10 est une journée horrible,
      c’est une journée douce, quoi que dise la fenêtre.</span>
    </div>
  `;
}

/** Où tombe la course dans le cycle : la question qu'on se pose vraiment. */
function carteCourse(j1) {
  const jourCourse = plan.COURSE;
  const estimes = cycle.j1Estimes(j1, versDate(jourCourse));
  const jour = cycle.jourDuCycle(estimes, versDate(jourCourse));
  const fen = cycle.fenetreDuJour(jour);
  if (!jour || !fen) return '';
  return `
    <div class="carte c-rose">
      <span class="oeil">Le jour de la course</span>
      <strong style="font-size:18px;color:var(--cd)">Le 10 avril tomberait à J${jour}</strong>
      <span class="petit doux">${ech(fen.titre)} — ${fen.cle === 'regles'
        ? 'il faudra prévoir le nécessaire, et en parler à ton médecin si les règles sont douloureuses.'
        : 'ni ta meilleure semaine, ni ta pire.'}
        C’est une estimation : elle bougera à chaque J1 que tu noteras.</span>
    </div>
  `;
}

export function rendre() {
  return corps();
}

export function brancher(vue) {
  const iso = versIso(aujourdhui());

  vue.addEventListener('click', (e) => {
    if (e.target.closest('[data-j1]')) {
      if (store.j1().includes(iso)) store.retirerJ1(iso);
      else store.ajouterJ1(iso);
      vue.innerHTML = corps();
      return;
    }
    const j = e.target.closest('[data-journee]');
    if (j) {
      const note = store.journalDuJour(iso);
      const niveau = note && note.niveau === j.dataset.journee ? null : j.dataset.journee;
      store.noterJournal(iso, niveau, note ? note.note : '');
      vue.innerHTML = corps();
    }
  });

  // On enregistre la note en sortant du champ : pas de bouton à chercher.
  vue.addEventListener('change', (e) => {
    if (e.target.id !== 'note-jour') return;
    const note = store.journalDuJour(iso);
    store.noterJournal(iso, note ? note.niveau : 'ok', e.target.value.trim());
  });
}
