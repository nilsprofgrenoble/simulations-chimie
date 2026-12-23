import { useSyncExternalStore } from 'react';

// ====================================================
//  CARNET DE PRÉNOMS (professeur) : un prénom à côté de chaque pseudo d'élève.
//  Hypothèse de confidentialité : le carnet reste dans le navigateur de CET ordinateur (localStorage).
//  Il n'est jamais envoyé au site : le serveur ne connaît toujours que les pseudos.
//  Un autre ordinateur (ou un autre navigateur) a son propre carnet, à remplir une fois.
// ====================================================
const CLE = 'paillasse-carnet-prenoms-v1';
let cache = null;
const abonnes = new Set();

const norme = id => String(id || '').trim().toLowerCase();
function lire() {
  try { const o = JSON.parse(window.localStorage.getItem(CLE) || '{}'); cache = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { cache = {}; }
  return cache;
}
export const carnet = () => cache || lire();

export function ecrireCarnet(map) {
  const net = {};
  for (const [id, nom] of Object.entries(map || {})) { const k = norme(id), v = String(nom || '').trim().slice(0, 40); if (k && v) net[k] = v; }
  cache = net;
  try { window.localStorage.setItem(CLE, JSON.stringify(net)); } catch { /* stockage refusé : le carnet vaut pour cette page seulement */ }
  abonnes.forEach(f => f());
}

const abonner = f => {
  abonnes.add(f);
  const surStockage = e => { if (e.key === CLE) { cache = null; f(); } };
  window.addEventListener('storage', surStockage);
  return () => { abonnes.delete(f); window.removeEventListener('storage', surStockage); };
};

// PSEUDOS CHOISIS PAR LES ÉLÈVES (vue du professeur seulement) : identifiant → « Savon Intrépide ».
// Remplis par « Mes classes » (le serveur ne renvoie à un professeur que les pseudos de ses propres élèves),
// gardés en mémoire seulement (jamais écrits dans le navigateur) et vidés dès qu'on quitte « Mes classes ».
const PSEUDOS = Symbol('pseudos');
let pseudos = new Map();
export function definirPseudos(map) {
  pseudos = new Map(Object.entries(map || {}).map(([i, t]) => [norme(i), String(t || '').trim()]).filter(([i, t]) => i && t));
  abonnes.forEach(f => f());
}

// Le « snapshot » change d'identité quand le carnet OU les pseudos changent (sinon React ne réaffiche pas).
let vueCache = null, carnetVu = null, vuePseudos = null;
export const vueCarnet = () => {
  const c = carnet();
  if (!vueCache || carnetVu !== c || vuePseudos !== pseudos) { vueCache = Object.assign({}, c, { [PSEUDOS]: pseudos }); carnetVu = c; vuePseudos = pseudos; }
  return vueCache;
};
const vide = { [PSEUDOS]: new Map() };
export const useCarnet = () => useSyncExternalStore(abonner, vueCarnet, () => vide);

// « Camille » pour l'identifiant « bts-03 » si le carnet le connaît, sinon l'identifiant seul
export const prenomDe = (c, id) => c[norme(id)] || '';
// Pseudo choisi par l'élève (« Savon Intrépide »), ou '' (élève qui n'en a pas choisi, ou vue élève)
export const pseudoDe = (c, id) => (c && c[PSEUDOS] && c[PSEUDOS].get(norme(id))) || '';
// « Camille (bts-03) · Savon Intrépide » : prénom du carnet, identifiant, puis pseudo choisi par l'élève
export const nomAffiche = (c, id) => { const p = prenomDe(c, id), s = pseudoDe(c, id), base = p ? `${p} (${id})` : id; return s ? `${base} · ${s}` : base; };

// Liste collée depuis un tableur ou un traitement de texte : un élève par ligne, le pseudo d'abord, puis le prénom.
// Séparateurs acceptés : tabulation, point-virgule, virgule, ou simple espace.
export function analyserListe(texte, identifiants) {
  const connus = new Map((identifiants || []).map(i => [norme(i), i]));
  const lus = {}; let ignorees = 0;
  for (const ligne of String(texte || '').split(/\r?\n/)) {
    const l = ligne.trim(); if (!l) continue;
    const m = /^([^\t;,\s]+)\s*[\t;,\s]\s*(.+)$/.exec(l);
    if (!m || !connus.has(norme(m[1]))) { ignorees++; continue; }
    lus[norme(m[1])] = m[2].trim().replace(/^[;,\t\s]+/, '').slice(0, 40);
  }
  return { lus, ignorees };
}

// Texte à copier : « pseudo;Prénom » par ligne (réutilisable avec « Coller une liste »)
export const exporterListe = (c, identifiants) => (identifiants || []).filter(i => prenomDe(c, i)).map(i => `${i};${prenomDe(c, i)}`).join('\n');

// Liste de classe collée à la création des comptes. Avec l'identifiant en tête de ligne : comme ci-dessus.
// Sinon (juste les noms, copiés depuis un tableur) : un nom par ligne, attribué dans l'ordre des identifiants.
export function repartirNoms(texte, identifiants) {
  const { lus } = analyserListe(texte, identifiants);
  if (Object.keys(lus).length) return lus;
  const noms = String(texte || '').split(/\r?\n/).map(l => l.replace(/[\t;,\s]+/g, ' ').trim()).filter(Boolean);
  return Object.fromEntries((identifiants || []).slice(0, noms.length).map((id, n) => [norme(id), noms[n].slice(0, 40)]));
}
