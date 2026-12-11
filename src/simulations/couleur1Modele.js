// Modèle de la simulation 417 « Voir les couleurs : cônes, synthèses additive et soustractive » (première STL, SPCL, Image : image, couleur et vision).
// Deux niveaux de modèle, annoncés dans les hypothèses :
//  • L'ŒIL (parcours 1) : courbes de sensibilité des trois types de cônes S, M, L (approximation de Hunt-Pointer-Estevez des fonctions colorimétriques CIE 1931,
//    reprise de la simulation BTS « Synthèse additive et soustractive », synthCouleurModele.js). Une lumière monochromatique de longueur d'onde λ stimule
//    chaque cône selon sa courbe (en % du maximum). Pour un mélange, les stimulations s'ajoutent ; on affiche la « répartition » (cône le plus stimulé = 100 %).
//    La couleur affichée est calculée avec les fonctions colorimétriques CIE (couleurModele.js).
//  • LES OBJETS (parcours 2) : modèle à trois bandes (rouge, vert, bleu) de la simulation 1G « Couleurs » (couleursModele.js) : lumières, filtres, objets.
import { CONES, spectreRVB, spectreMono, cssLumiere, somme } from './synthCouleurModele.js';
import { LAMBDA } from './couleurDonnees.js';
import * as B from './couleursModele.js';

export { B };
export const NB = ' ';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const LMIN = 380, LMAX = 720;
export const LUMINOPHORES = { R: 625, V: 545, B: 460 };   // centres des trois lumières de l'écran (nm), lumières à bande large (LED)

// sensibilité d'un cône (0 à 1) à la longueur d'onde lam (interpolation linéaire, pas de 10 nm)
export function cone(k, lam) {
  if (lam <= LAMBDA[0]) return CONES[k][0];
  for (let i = 0; i < LAMBDA.length - 1; i++) if (lam <= LAMBDA[i + 1]) { const t = (lam - LAMBDA[i]) / (LAMBDA[i + 1] - LAMBDA[i]); return CONES[k][i] * (1 - t) + CONES[k][i + 1] * t; }
  return CONES[k][CONES[k].length - 1];
}
// stimulation (en %) par une lumière monochromatique d'intensité relative a (0 à 1)
export const stimMono = (lam, a = 1) => ({ S: 100 * a * cone('S', lam), M: 100 * a * cone('M', lam), L: 100 * a * cone('L', lam) });
// stimulation par un spectre quelconque (somme sur les longueurs d'onde), non normalisée
export function stimSpectre(s) {
  let S = 0, M = 0, L = 0;
  for (let i = 0; i < s.length; i++) { S += s[i] * CONES.S[i]; M += s[i] * CONES.M[i]; L += s[i] * CONES.L[i]; }
  return { S, M, L };
}
// répartition : le cône le plus stimulé vaut 100 % ; « sans » retire un type de cône (vision d'un daltonien)
export function repartition(st, sans = null) {
  const v = { ...st }; if (sans) v[sans] = 0;
  const m = Math.max(v.S, v.M, v.L);
  return m > 1e-9 ? { S: 100 * v.S / m, M: 100 * v.M / m, L: 100 * v.L / m } : { S: 0, M: 0, L: 0 };
}
// lumières
export const lumMono = lam => spectreMono(lam, 30);
export const lumRVB = (r, v, b) => spectreRVB(r, v, b);              // r, v, b entre 0 et 1 (blanc D65 quand les trois valent 1)
export const css = s => cssLumiere(s);
// couleur affichée par un écran (synthèse additive des trois lumières, valeurs de 0 à 1)
export const cssRVB = (r, v, b) => `rgb(${[r, v, b].map(x => Math.round(255 * Math.max(0, Math.min(1, x)))).join(',')})`;
// couleur d'une lumière monochromatique pour l'affichage (approximation usuelle de D. Bruton, couleurs saturées de l'écran)
export function rvbMono(lam) {
  let r = 0, g = 0, b = 0;
  if (lam < 440) { r = (440 - lam) / 60; b = 1; } else if (lam < 490) { g = (lam - 440) / 50; b = 1; } else if (lam < 510) { g = 1; b = (510 - lam) / 20; }
  else if (lam < 580) { r = (lam - 510) / 70; g = 1; } else if (lam < 645) { r = 1; g = (645 - lam) / 65; } else r = 1;
  const f = lam < 420 ? 0.3 + 0.7 * (lam - 380) / 40 : lam > 700 ? 0.3 + 0.7 * (780 - lam) / 80 : 1;
  return [r * f, g * f, b * f].map(x => Math.max(0, Math.min(1, x)) ** 0.8);
}
export const cssMono = lam => cssRVB(...rvbMono(lam));
export const cssSomme = (...ss) => css(somme(...ss));
export const nomRVB = (r, v, b) => B.nomCouleur([r, v, b]);

// ---------- daltonisme : simulation de Machado, Oliveira et Fernandes (2009), sévérité maximale, en sRGB linéaire ----------
const MACHADO = {
  L: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],   // protanopie : pas de cônes L
  M: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],     // deutéranopie : pas de cônes M
  S: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],     // tritanopie : pas de cônes S
};
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const delin = v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); };
export function vuPar(hex, sans) {
  if (!sans) return hex;
  const n = hex.replace('#', ''), rgb = [0, 2, 4].map(i => lin(parseInt(n.slice(i, i + 2), 16))), m = MACHADO[sans];
  const o = m.map(r => delin(r[0] * rgb[0] + r[1] * rgb[1] + r[2] * rgb[2]));
  return `#${o.map(x => x.toString(16).padStart(2, '0')).join('')}`;
}
export const NOM_SANS = { L: 'protanopie (pas de cônes L)', M: 'deutéranopie (pas de cônes M)', S: 'tritanopie (pas de cônes S)' };

// ---------- spectre d'absorption d'un colorant (parcours 2) : bande d'absorption gaussienne ----------
export const absorbance = (lam, centre, larg = 35, amax = 1.5) => amax * Math.exp(-0.5 * ((lam - centre) / larg) ** 2);
export function cssColorant(centre) {
  const blanc = lumRVB(1, 1, 1);
  return css(blanc.map((v, i) => v * 10 ** (-absorbance(LAMBDA[i], centre))));
}
// couleur absorbée (nom) selon le centre de la bande
export function nomAbsorbe(c) { return c < 480 ? 'bleu' : c < 500 ? 'bleu-vert' : c < 560 ? 'vert' : c < 590 ? 'jaune' : 'rouge'; }
export function nomPercuColorant(c) { return c < 480 ? 'jaune' : c < 500 ? 'orange' : c < 560 ? 'magenta' : c < 590 ? 'violet' : c < 600 ? 'bleu' : 'cyan'; }

// ---------- défi 1 : composantes (R, V, B) d'une couleur ----------
export const CIBLES = [
  { nom: 'jaune', v: [100, 100, 0] }, { nom: 'cyan', v: [0, 100, 100] }, { nom: 'magenta', v: [100, 0, 100] }, { nom: 'orange', v: [100, 50, 0] },
  { nom: 'violet', v: [50, 0, 100] }, { nom: 'gris', v: [50, 50, 50] }, { nom: 'turquoise', v: [0, 100, 50] }, { nom: 'rose', v: [100, 50, 50] }, { nom: 'vert citron', v: [50, 100, 0] },
];
export const TOL_RVB = 15;
export function tirageDefiRVB(rnd = Math.random, precedent = null) {
  let c; do c = CIBLES[Math.floor(rnd() * CIBLES.length)]; while (precedent && c.nom === precedent);
  return { cible: c, r: 0, v: 0, b: 0 };
}
export function diagDefiRVB(d) {
  const reg = [d.r, d.v, d.b], ec = reg.map((x, i) => x - d.cible.v[i]);
  if (ec.every(e => Math.abs(e) <= TOL_RVB)) return { ok: true, msg: `✓ Bien dosé : (R, V, B) = (${reg.join(' ; ')}) %, la couleur ${d.cible.nom} est (${d.cible.v.join(' ; ')}) %.` };
  const noms = ['rouge', 'verte', 'bleue'], pire = ec.map(Math.abs).indexOf(Math.max(...ec.map(Math.abs)));
  return { ok: false, msg: `Pas encore : la lumière ${noms[pire]} est ${ec[pire] > 0 ? 'trop forte' : 'trop faible'}. Comparez les deux carrés.` };
}

// ---------- défi 2 : couleur perçue d'un objet ou à travers un filtre ----------
const LUM_DEFI = ['blanche', 'rouge', 'verte', 'bleue', 'jaune', 'cyan', 'magenta'];
const OBJ_DEFI = ['tomate', 'citron', 'concombre', 'bleuet', 'ballon-cyan', 'ballon-magenta', 'papier'];
export const CHOIX_COULEURS = ['noir', 'blanc', 'rouge', 'vert', 'bleu', 'jaune', 'cyan', 'magenta'];
export function tirageDefiObjet(rnd = Math.random) {
  const l = B.lumiere(LUM_DEFI[Math.floor(rnd() * LUM_DEFI.length)]), o = B.objet(OBJ_DEFI[Math.floor(rnd() * OBJ_DEFI.length)]);
  const avecFiltre = rnd() < 0.4, f = avecFiltre ? B.VERRES[Math.floor(rnd() * 6)] : null;
  const lumObjet = f ? B.traverse(l.v, f.v) : l.v;
  return { l, o, f, rep: B.couleurPercue(lumObjet, o.v), lumObjet, choix: '' };
}
export function diagDefiObjet(d) {
  if (!d.choix) return { ok: false, msg: 'Choisissez une couleur.' };
  if (d.choix === d.rep) return { ok: true, msg: `✓ L’objet reçoit : ${B.listeBandes(d.lumObjet)} ; il diffuse : ${B.listeBandes(B.traverse(d.lumObjet, d.o.v))}. Il paraît ${d.rep}.` };
  const rien = d.lumObjet.every(x => x < 0.05);
  if (rien) return { ok: false, msg: 'Le filtre arrête toute la lumière de la lampe : que reçoit l’objet ? Que peut-il alors diffuser ?' };
  if (d.choix === B.couleurPercue(d.lumObjet, [1, 1, 1])) return { ok: false, msg: `C’est la couleur de la lumière qui arrive sur l’objet${d.f ? ' (après le filtre)' : ''}, pas celle qu’il diffuse : retirez les lumières qu’il absorbe.` };
  return { ok: false, msg: `Faites la liste des lumières qui arrivent sur l’objet${d.f ? ' (après le filtre)' : ''}, puis de celles qu’il diffuse.` };
}
