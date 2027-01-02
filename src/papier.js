// Cahier papier d’une préparation de contrôle : les valeurs imprimées doivent être celles que l’élève retrouve à l’écran.
// Les exercices qui tirent leurs valeurs au hasard les tirent alors d’une suite fixée par l’exercice (même graine, mêmes valeurs).
import { createContext } from 'react';

export const Papier = createContext(false);   // vrai : l’exercice est dessiné pour être imprimé (tout est montré, rien n’est enregistré)
const CLE = 'paillasse-valeurs-figees';

const graine = texte => { let h = 2166136261; for (const c of String(texte)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const suite = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Marquer l’exercice ouvert depuis une préparation de contrôle (bouton « Y aller » ou « Commencer »)
export const figerValeurs = cle => { try { window.sessionStorage.setItem(CLE, cle); } catch { /* sans stockage : valeurs au hasard */ } };
const demandee = cle => { try { return window.sessionStorage.getItem(CLE) === cle; } catch { return false; } };

// cle : « atelier:exercice ». tirer() doit être synchrone.
export function tirage(cle, papier, tirer) {
  if (!papier && !demandee(cle)) return tirer();
  const hasard = Math.random;
  Math.random = suite(graine(cle));
  try { return tirer(); } finally { Math.random = hasard; }
}
