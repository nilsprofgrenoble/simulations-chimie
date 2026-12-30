import { cleAide } from './aideEtoiles.js';

// Une rangée par élève, une case par type : null = rien d'enregistré, 0 = commencé, 1 à 3 = meilleures étoiles.
export function tableauPasAPas(eleves, lignes, chap, familles, etoilesSeance) {   // etoilesSeance : règle de carnet.js
  const par = new Map();
  for (const l of lignes) {
    const k = `${l.user_id}|${l.cle}`;
    par.set(k, Math.max(par.get(k) || 0, etoilesSeance(l)));
  }
  return [...eleves].sort((a, b) => String(a.identifiant).localeCompare(String(b.identifiant), 'fr', { numeric: true }))
    .map(e => ({ identifiant: e.identifiant, cases: familles.map(f => par.get(`${e.user_id}|${cleAide(chap, f)}`) ?? null) }));
}
