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
const vide = {};
export const useCarnet = () => useSyncExternalStore(abonner, carnet, () => vide);

// « Camille » pour le pseudo « bts-03 » si le carnet le connaît, sinon le pseudo seul
export const prenomDe = (c, id) => c[norme(id)] || '';
export const nomAffiche = (c, id) => { const p = prenomDe(c, id); return p ? `${p} (${id})` : id; };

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
