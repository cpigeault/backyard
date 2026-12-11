/* La régularité : la seule chose que l'appli compte.
 *
 * Pas de kilomètres, pas de dénivelé cumulé. Une série de jours sans rien
 * louper, et des semaines tenues. Ça récompense l'assiduité, pas le volume —
 * c'est exactement l'inverse de ce qui blesse.
 */

import * as store from '../lib/store.js';
import * as plan from '../lib/plan.js';
import * as coach from '../lib/coach.js';
import { ech, icone, etoile, aujourdhui, plur, JOURS_LONGS, indexJour } from '../lib/ui.js';

function corps() {
  const date = aujourdhui();
  const serie = coach.serie(date);
  const jours = coach.derniersJours(14, date);
  const { tenues, ecoulees } = coach.semainesTenues(date);
  const serieRenfo = coach.serieRenfo(date);
  const courante = plan.semaineDe(date);
  const faites = coach.seancesFaites();
  const mot = coach.encouragement(date);

  return `
    <h1>Ta série</h1>

    <div class="carte carte--teinte c-pomme rangee">
      <span class="colonne">
        <span class="compteur"><b>${serie}</b><span>${serie === 1 ? 'séance' : 'séances'}</span></span>
        <span class="petit" style="color:var(--cd)">d'affilée, sans en louper une. Les repos ne cassent rien.</span>
      </span>
      <span class="etoile etoile--pleine pousse">${etoile(52, true)}</span>
    </div>

    <div class="colonne">
      <span class="oeil">Les 14 derniers jours</span>
      <div class="serie">
        ${jours.map((j) => `
          <span>
            <i class="${j.statut}${j.aujourdhui ? ' aujourdhui' : ''}"></i>
            <small>${JOURS_LONGS[indexJour(j.date)].charAt(0).toUpperCase()}</small>
          </span>`).join('')}
      </div>
      <div class="rangee petit pale" style="gap:14px;flex-wrap:wrap">
        <span class="rangee" style="gap:5px"><i style="width:9px;height:9px;border-radius:3px;
          background:var(--pomme);display:block"></i>séance faite</span>
        <span class="rangee" style="gap:5px"><i style="width:9px;height:9px;border-radius:3px;
          background:var(--turq-c);border:1px solid var(--turq);display:block"></i>repos</span>
        <span class="rangee" style="gap:5px"><i style="width:9px;height:9px;border-radius:3px;
          background:#fff;border:1px dashed var(--pale);display:block"></i>loupée</span>
      </div>
    </div>

    <div class="duo">
      <div class="carte c-turq">
        <span class="compteur"><b>${tenues}</b><span>/${ecoulees || 0}</span></span>
        <span class="petit doux">semaines tenues depuis le début</span>
      </div>
      <div class="carte c-orange">
        <span class="compteur"><b>${serieRenfo}</b></span>
        <span class="petit doux">jours de mini-renfo de suite</span>
      </div>
    </div>

    <div class="carte">
      <span class="oeil">Les 18 semaines</span>
      <div class="grille-semaines">
        ${plan.SEMAINES.map((s) => caseSemaine(s, courante)).join('')}
      </div>
      <span class="petit doux">${courante
        ? `Semaine ${courante.numero} sur 18. ${plur(faites, 'séance faite', 'séances faites')} sur ${plan.TOTAL_SEANCES}.`
        : `Le plan commence le 7 décembre. ${plan.TOTAL_SEANCES} séances en tout.`}</span>
    </div>

    ${mot ? `<div class="avis c-pomme">${icone('coche', 18)}<span>${ech(mot)}</span></div>` : ''}
  `;
}

function caseSemaine(s, courante) {
  if (courante && s.numero === courante.numero) return '<i class="courante"></i>';
  if (courante && s.numero < courante.numero) {
    return coach.semaineTenue(s.numero) ? '<i class="tenue"></i>' : '<i class="ratee"></i>';
  }
  return '<i></i>';
}

export function rendre() {
  return corps();
}
