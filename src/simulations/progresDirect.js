// ═══════════════════════════════════════════════════════════════════════════
//  PROGRÈS DE L'ÉLÈVE d'une séance à l'autre (P5, 16 déc. 2026) : « 4 sur 5. La dernière fois sur ce chapitre : 2 sur 5. »
//  Jamais de rang, jamais de comparaison avec les autres : l'élève ne se compare qu'à lui-même, et seulement quand c'est à son avantage (meilleur ou égal).
//  Gardé sur le téléphone seulement (localStorage), rien n'est envoyé : par chapitre, la date, le score et la séance précédente. 60 jours au plus.
//  Stockage refusé (navigation privée) : tout est sans effet, aucune phrase. Fonctions pures, testées dans progresDirect.test.mjs (stockage injectable).
// ═══════════════════════════════════════════════════════════════════════════
export const CLE_PROGRES = 'paillasse-direct-progres';
export const DUREE_MS = 60 * 24 * 3600 * 1000;
const MAX_CHAPITRES = 40;

const stockageParDefaut = () => { try { return globalThis.localStorage || null; } catch { return null; } };

// { chapitre: { t, cle, j, n, pj, pn } } : t = date du dernier score (j sur n), cle = séance, pj/pn = score précédent s'il existe
function lire(maintenant, st) {
  let o = null;
  try { o = JSON.parse(st?.getItem(CLE_PROGRES) || 'null'); } catch { return {}; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
  const res = {};
  for (const [c, e] of Object.entries(o)) {
    if (e && Number.isFinite(e.t) && Number.isFinite(e.j) && Number.isFinite(e.n) && e.n > 0 && maintenant - e.t <= DUREE_MS && e.t <= maintenant + 60000) res[c] = e;
  }
  return res;
}
const ecrire = (o, st) => {
  const cles = Object.keys(o);
  if (cles.length > MAX_CHAPITRES) for (const c of cles.sort((a, b) => o[a].t - o[b].t).slice(0, cles.length - MAX_CHAPITRES)) delete o[c];
  try { if (Object.keys(o).length) st.setItem(CLE_PROGRES, JSON.stringify(o)); else st.removeItem(CLE_PROGRES); return true; } catch { return false; }
};

// Appelée à la fin d'une séance : note le score de ce chapitre et rend la phrase à afficher (ou null).
// `cle` identifie la séance : un nouvel affichage du même écran de fin ne compte pas deux fois.
export function bilanProgres({ chapitre, cle, justes, total }, maintenant = Date.now(), st = stockageParDefaut()) {
  if (!st || !chapitre || !cle || !(total > 0) || justes < 0 || justes > total) return null;
  const o = lire(maintenant, st), e = o[chapitre];
  let pj = null, pn = null;
  if (e && e.cle === cle) { pj = e.pj ?? null; pn = e.pn ?? null; }     // même séance revue : on garde ce qui était précédent
  else if (e) { pj = e.j; pn = e.n; }
  o[chapitre] = { t: e && e.cle === cle ? e.t : maintenant, cle, j: justes, n: total, ...(pn ? { pj, pn } : {}) };
  if (!ecrire(o, st)) return null;
  if (!pn || justes / total < pj / pn) return null;                       // rien à comparer, ou moins bien : on ne le dit pas
  return `${justes} sur ${total}. La dernière fois sur ce chapitre : ${pj} sur ${pn}.`;
}

// Effacement complet (si besoin) et nettoyage au chargement : ne garde que ce qui n'est pas périmé
export const effacerProgres = (st = stockageParDefaut()) => { try { st?.removeItem(CLE_PROGRES); } catch { /* stockage refusé */ } };
export function nettoyerProgres(maintenant = Date.now(), st = stockageParDefaut()) {
  if (!st) return;
  try {
    if (st.getItem(CLE_PROGRES) === null) return;
    const o = lire(maintenant, st); ecrire(o, st);
  } catch { /* stockage refusé */ }
}
