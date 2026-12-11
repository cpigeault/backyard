/* Tout vit dans le navigateur : localStorage, aucun serveur, aucun compte.
 * Le plan lui-même est dans le code (lib/plan.js) ; ici on ne garde que ce que
 * Carla saisit — ses placements, ses coches, ses J1, ses bilans.
 */

import { versIso, aujourdhui } from './ui.js';

const CLE = 'backyard.v1';
const VERSION = 1;

const SEMAINE_VIDE = () => ({ placement: {}, faites: {}, gene: null, note: '' });

let etat = null;

export function charger() {
  const brut = localStorage.getItem(CLE);
  if (brut) {
    try {
      etat = JSON.parse(brut);
      normaliser();
      return etat;
    } catch {
      console.warn('Sauvegarde illisible, on repart de zéro.');
    }
  }
  etat = {
    version: VERSION,
    semaines: {},
    renfo: {},
    j1: [],
    journal: {},
    bilans: [],
    ajustements: [],
  };
  sauver();
  return etat;
}

function normaliser() {
  etat.version = VERSION;
  etat.semaines = etat.semaines || {};
  etat.renfo = etat.renfo || {};
  etat.j1 = etat.j1 || [];
  etat.journal = etat.journal || {};
  etat.bilans = etat.bilans || [];
  etat.ajustements = etat.ajustements || [];
}

function sauver() {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch (e) {
    // Navigation privée, stockage plein… l'appli continue de marcher pour la session.
    console.warn('Impossible d’enregistrer :', e);
  }
}

/* ---------- semaines ---------- */

export function semaine(numero) {
  const n = String(numero);
  if (!etat.semaines[n]) etat.semaines[n] = SEMAINE_VIDE();
  return etat.semaines[n];
}

/** Pose une séance sur un jour. Une séance ne peut être qu'à un seul endroit. */
export function placer(numero, jour, seance) {
  const s = semaine(numero);
  for (const j of Object.keys(s.placement)) {
    if (s.placement[j] === seance) delete s.placement[j];
  }
  s.placement[jour] = seance;
  sauver();
}

export function retirer(numero, jour) {
  const s = semaine(numero);
  delete s.placement[jour];
  sauver();
}

export function marquerFaite(numero, seance, valeur = true) {
  const s = semaine(numero);
  if (valeur) s.faites[seance] = true;
  else delete s.faites[seance];
  sauver();
}

export function noterSemaine(numero, modifs) {
  Object.assign(semaine(numero), modifs);
  sauver();
}

/* ---------- mini-renfo quotidien ---------- */

/** Les exercices cochés pour une date : un tableau d'identifiants. */
export function renfoDuJour(iso) {
  return etat.renfo[iso] || [];
}

export function basculerExo(iso, id) {
  const liste = new Set(renfoDuJour(iso));
  if (liste.has(id)) liste.delete(id);
  else liste.add(id);
  etat.renfo[iso] = [...liste];
  if (!etat.renfo[iso].length) delete etat.renfo[iso];
  sauver();
}

export function cocherTout(iso, ids) {
  etat.renfo[iso] = [...ids];
  sauver();
}

export function viderRenfo(iso) {
  delete etat.renfo[iso];
  sauver();
}

export const joursDeRenfo = () => Object.keys(etat.renfo).sort();

/* ---------- cycle ---------- */

export const j1 = () => [...etat.j1].sort();

export function ajouterJ1(iso) {
  if (!etat.j1.includes(iso)) {
    etat.j1.push(iso);
    etat.j1.sort();
    sauver();
  }
}

export function retirerJ1(iso) {
  etat.j1 = etat.j1.filter((d) => d !== iso);
  sauver();
}

export function noterJournal(iso, niveau, note = '') {
  if (!niveau && !note) delete etat.journal[iso];
  else etat.journal[iso] = { niveau, note };
  sauver();
}

export const journal = () => etat.journal;
export const journalDuJour = (iso) => etat.journal[iso] || null;

/* ---------- bilans et ajustements ---------- */

export function ajouterBilan(bilan) {
  const complet = { id: Date.now(), date: versIso(aujourdhui()), suivi: null, ...bilan };
  etat.bilans.push(complet);
  sauver();
  return complet;
}

export const bilans = () => etat.bilans;

export function repondreSuivi(id, reponse) {
  const b = etat.bilans.find((x) => x.id === id);
  if (b) {
    b.suivi = reponse;
    sauver();
  }
}

export function ajouterAjustements(liste) {
  const date = versIso(aujourdhui());
  for (const a of liste) {
    etat.ajustements.push({ id: Date.now() + Math.random(), date, etat: 'propose', ...a });
  }
  sauver();
}

export const ajustements = () => [...etat.ajustements].reverse();

export function repondreAjustements(reponse) {
  // On répond en bloc : la coach propose un lot, on l'accepte ou on le refuse.
  for (const a of etat.ajustements) {
    if (a.etat === 'propose') a.etat = reponse;
  }
  sauver();
}

export const ajustementsEnAttente = () => etat.ajustements.filter((a) => a.etat === 'propose');

/* ---------- divers ---------- */

export const tout = () => etat;

export function reinitialiser() {
  localStorage.removeItem(CLE);
  charger();
}
