// ═══════════════════════════════════════════════════════════════════════════
//  Étoiles de « L'aide qui s'efface » (accord de Nils, 29 déc.) : 1 quand on fait trois lignes, 2 quand on fait tout,
//  3 pour un exercice entier réussi sans aide. Sur l'appareil, et dans le compte d'un élève connecté (table « activites »,
//  une clé « 0:aide.<série>.<famille> » par type d'exercice : même format que les exercices, donc sans changement de base).
// ═══════════════════════════════════════════════════════════════════════════
import { suivant } from './aideModele.js';
import { AIDE_FAMILLES, CHAPITRES_AIDE } from './aideChapitres.js';

export const cleAide = (serie, famille) => `0:aide.${serie}.${famille}`;
export const CLES_AIDE = Object.keys(CHAPITRES_AIDE).flatMap(s => AIDE_FAMILLES[s].map(f => cleAide(s, f)));

/** Étoiles que rapporte un exercice terminé au niveau k avec « montrees » lignes montrées. */
export const gagnees = (k, montrees) => {
  if (k === 4 && !montrees) return 3;
  const a = suivant(k, montrees);
  if (a === 4 && k >= 3) return 2;
  return a === 3 && a > k ? 1 : 0;
};
/** Étoiles d'une famille d'après l'état gardé sur l'appareil (y compris un état d'avant les étoiles). */
export const etoilesEtat = e => e?.etoiles ?? (e?.seul ? 3 : e?.k >= 4 ? 2 : e?.k >= 3 ? 1 : 0);

export const CLE_APPAREIL = serie => `paillasse-aide-efface-${serie}`;
export const lireAide = serie => { try { return JSON.parse(window.localStorage.getItem(CLE_APPAREIL(serie))) || {}; } catch { return {}; } };
export const garderAide = (serie, v) => { try { window.localStorage.setItem(CLE_APPAREIL(serie), JSON.stringify(v)); } catch { /* stockage refusé : on continue sans */ } };
/** Étoiles des types d'un chapitre : celles du compte pour un élève connecté, sinon celles de l'appareil. */
export const etoilesAide = (serie, eleve, etoilesSrv) => {
  const local = eleve ? null : lireAide(serie);
  return AIDE_FAMILLES[serie].map(f => (eleve ? etoilesSrv[cleAide(serie, f)] || 0 : etoilesEtat(local[f])));
};
