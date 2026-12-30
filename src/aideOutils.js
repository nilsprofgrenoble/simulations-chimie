// Outils communs des exercices « L'aide qui s'efface » de chimie.
import { NB } from './aideModele.js';

export const tourner = (liste, k) => [...liste.slice(k % liste.length), ...liste.slice(0, k % liste.length)];
const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const exposant = e => (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(d => EXP[d]).join('');
/** 1,8×10⁻¹⁰ (deux chiffres significatifs, trois si le troisième n'est pas nul). */
export const sci = x => {
  let e = Math.floor(Math.log10(x) + 1e-9), m = x / 10 ** e;
  if (Number(m.toFixed(2)) >= 10) { m /= 10; e += 1; }
  const t = m.toFixed(2).replace(/0$/, '').replace('.', ',');
  return e ? `${t}×10${exposant(e)}` : t; // pas de « ×10⁰ »
};
export const molL = x => `${sci(x)}${NB}mol/L`;
