// « Que vont-ils répondre ? » (28 déc. 2026) : avant le vote, le professeur parie sur la mauvaise réponse la plus choisie.
// Le pari reste dans le navigateur du professeur (localStorage) : rien n'est envoyé. Test : node src/pariErreur.test.mjs
import { repartitionQcm } from './simulations/directCalculs.js';

export const CLE_PARIS = 'paillasse-pari-erreur';
const MAX = 200;
const stockage = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export function lireParis(st = stockage()) { try { const v = JSON.parse(st?.getItem(CLE_PARIS) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } }
export function ecrirePari(id, i, st = stockage()) {
  const t = lireParis(st);
  delete t[id];
  if (i !== null) t[id] = i;
  const cles = Object.keys(t);
  for (const k of cles.slice(0, Math.max(0, cles.length - MAX))) delete t[k];
  try { st?.setItem(CLE_PARIS, JSON.stringify(t)); } catch { /* stockage refusé : le pari reste à l'écran */ }
  return t;
}
// { vu, k, n, top } : vu = l'erreur pariée est (ou égale) la plus choisie ; top = indice de l'erreur la plus choisie (null si aucune erreur)
export function juger(q, pari, reponses) {
  const comptes = repartitionQcm(reponses, q.choix.length), n = reponses.length;
  const faux = comptes.map((c, i) => (i === q.bonne ? 0 : c)), max = Math.max(0, ...faux);
  if (!max) return { vu: false, k: 0, n, top: null };
  const vu = faux[pari] === max, top = vu ? pari : faux.indexOf(max);
  return { vu, k: max, n, top };
}
