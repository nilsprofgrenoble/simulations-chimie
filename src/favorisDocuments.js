import { useSyncExternalStore } from 'react';

// ====================================================
//  FAVORIS de « Mes documents » (étoile) : une liste d'identifiants de documents, gardée dans le navigateur de CET ordinateur.
//  Hypothèse : c'est un confort personnel, pas une donnée du site ; un autre ordinateur a ses propres favoris.
// ====================================================
const CLE = 'paillasse-favoris-documents-v1';
let cache = null;
const abonnes = new Set();
function lire() {
  try { const t = JSON.parse(window.localStorage.getItem(CLE) || '[]'); cache = Array.isArray(t) ? Object.fromEntries(t.filter(x => typeof x === 'string').map(x => [x, true])) : {}; } catch { cache = {}; }
  return cache;
}
const favoris = () => cache || lire();
export function basculerFavori(id) {
  const c = { ...favoris() };
  if (c[id]) delete c[id]; else c[id] = true;
  cache = c;
  try { window.localStorage.setItem(CLE, JSON.stringify(Object.keys(c))); } catch { /* stockage refusé : valable pour cette page seulement */ }
  abonnes.forEach(f => f());
}
const abonner = f => {
  abonnes.add(f);
  const surStockage = e => { if (e.key === CLE) { cache = null; f(); } };
  window.addEventListener('storage', surStockage);
  return () => { abonnes.delete(f); window.removeEventListener('storage', surStockage); };
};
const vide = {};
export const useFavoris = () => useSyncExternalStore(abonner, favoris, () => vide);
