// Modèle pur de la simulation 437 « Thermogramme DSC : transition vitreuse, cristallisation et fusion » (BTS Métiers de la chimie, Synthèse : les polymères).
// Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Classification des polymères : thermoplastiques amorphe, semi-cristallin, … » ;
//  « Propriétés thermomécaniques : température de transition vitreuse, température de fusion » ;
//  capacité « Analyser un thermogramme (DSC) pour déterminer une température de transition vitreuse. »
// Modèle (allure seulement) : chauffe à vitesse constante (10 °C/min), flux thermique différentiel φ(T) compté positif dans le sens endothermique :
//  φ(T) = ligne de base (pente faible) + saut de capacité thermique à Tg (hauteur ∝ fraction amorphe) − pic de cristallisation froide à Tc (exothermique, aire ∝ fraction cristallisée)
//          + pic de fusion à Tf (endothermique, aire ∝ fraction cristalline totale fondue).
//  Le saut à Tg est une tangente hyperbolique : la température de mi-hauteur entre les deux lignes de base (méthode des tangentes) est exactement Tg.
//  Les hauteurs sont en unités arbitraires (l'axe des flux n'est pas gradué) : seules les températures se lisent.
// Valeurs des polymères (chauffe à 10 °C/min, ordres de grandeur, ± 5 à 10 °C selon le grade et l'histoire thermique) :
//  PET : Tg 70 à 85 °C, cristallisation froide vers 135 °C, fusion 245 à 260 °C (NETZSCH, fiche PET et note AN 257 « Influence of the cooling rate on the thermal behavior of PET »).
//  PS atactique Tg ≈ 100 °C ; PMMA atactique Tg ≈ 105 °C ; PP isotactique Tg ≈ −10 °C, Tf ≈ 165 °C ; PA 6,6 sec Tg ≈ 50 °C, Tf ≈ 262 °C (tables usuelles, Polymer Handbook).
//  PVC plastifié au DEHP : Tg(K) ≈ 349 − 2,40 × (% massique de DEHP), soit Tg ≈ 76 °C sans plastifiant et ≈ 32 °C à 18 % (ajustement linéaire de données publiées,
//  arXiv 2501.05090, d'après Rijavec et al. 2020) ; la transition s'élargit quand on ajoute du plastifiant (METTLER TOLEDO, note PVAC et plastifiant).
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

export const VITESSE = 10;   // °C/min
// fraction : a = fraction amorphe au passage de Tg ; xc0 = fraction cristalline au départ ; xcc = fraction qui cristallise pendant la chauffe (cristallisation froide)
const POLY = {
  ps: { id: 'ps', nom: 'Polystyrène (PS)', court: 'PS', type: 'amorphe', Tg: 100, w: 4, a: 1, xc0: 0, xcc: 0, Tmin: 20, Tmax: 200, deg: 'Au-delà de 250 à 300 °C environ, le PS se dégrade.' },
  pmma: { id: 'pmma', nom: 'Poly(méthacrylate de méthyle) (PMMA)', court: 'PMMA', type: 'amorphe', Tg: 105, w: 4, a: 1, xc0: 0, xcc: 0, Tmin: 20, Tmax: 200, deg: 'Au-delà de 250 °C environ, le PMMA se dépolymérise.' },
  'pet-t': { id: 'pet-t', nom: 'PET trempé (refroidi très vite)', court: 'PET trempé', type: 'semi', Tg: 78, w: 3.5, a: 0.95, xc0: 0.05, xcc: 0.30, Tc: 135, Tf: 250, Tmin: 20, Tmax: 300 },
  'pet-l': { id: 'pet-l', nom: 'PET refroidi lentement', court: 'PET lent', type: 'semi', Tg: 80, w: 4, a: 0.65, xc0: 0.35, xcc: 0, Tf: 250, Tmin: 20, Tmax: 300 },
  pp: { id: 'pp', nom: 'Polypropylène isotactique (PP)', court: 'PP', type: 'semi', Tg: -10, w: 4, a: 0.5, xc0: 0.5, xcc: 0, Tf: 165, Tmin: -50, Tmax: 220 },
  pa66: { id: 'pa66', nom: 'Polyamide 6,6 sec (PA 6,6)', court: 'PA 6,6', type: 'semi', Tg: 50, w: 4, a: 0.6, xc0: 0.4, xcc: 0, Tf: 262, Tmin: 0, Tmax: 300 },
};
export const PLASTIFIANTS = [0, 10, 18, 30, 40];   // % massique de DEHP dans le PVC
export const tgPvc = c => Math.round(349.14 - 2.40 * c - 273.15);    // °C, arrondi au degré
export function pvc(c) {
  const Tg = tgPvc(c);
  return { id: `pvc-${c}`, nom: c ? `PVC plastifié (${c} % de DEHP)` : 'PVC rigide (sans plastifiant)', court: c ? `PVC ${c} %` : 'PVC rigide', type: 'amorphe', Tg, w: 4 + 0.2 * c, a: 1, xc0: 0, xcc: 0,
    Tmin: -60, Tmax: 150, plast: c, deg: 'Au-delà de 160 à 180 °C, le PVC se dégrade en libérant du chlorure d’hydrogène : on ne le chauffe pas plus.' };
}
export function polymere(id) {
  if (POLY[id]) return POLY[id];
  const m = /^pvc-(\d+)$/.exec(id); if (m) return pvc(Number(m[1]));
  return null;
}
export const LISTE = ['ps', 'pmma', 'pvc-0', 'pet-t', 'pet-l', 'pp', 'pa66'];

// ---------- le signal ----------
const SIG = 5;                       // largeur des pics (°C)
const K_PIC = 11.5;                  // hauteur d'un pic pour une fraction cristalline de 1 (unités arbitraires)
export const H_SAUT = 1;             // hauteur du saut de Tg pour un polymère entièrement amorphe
const gauss = (T, T0) => Math.exp(-0.5 * ((T - T0) / SIG) ** 2);
export const base = (p, T) => 0.004 * (T - p.Tmin);
export const sautTg = p => H_SAUT * p.a;
// φ(T) dans le sens endothermique ; la convention d'affichage (endo vers le haut ou vers le bas) est appliquée au dessin
export function flux(p, T) {
  if (!p || !Number.isFinite(T)) return 0;
  let y = base(p, T) + sautTg(p) * (0.5 + 0.5 * Math.tanh((T - p.Tg) / p.w));
  if (p.xcc > 0) y -= K_PIC * p.xcc * gauss(T, p.Tc);
  if (p.Tf) y += K_PIC * (p.xc0 + p.xcc) * gauss(T, p.Tf);
  return y;
}
// Construction des tangentes : ligne de base avant et après le saut, droite de mi-hauteur ; l'intersection avec la courbe donne Tg.
export function tangentes(p) {
  return { avant: T => base(p, T), apres: T => base(p, T) + sautTg(p), mi: T => base(p, T) + sautTg(p) / 2, Tg: p.Tg, debut: p.Tg - 2.2 * p.w, fin: p.Tg + 2.2 * p.w };
}
// Les événements visibles sur le domaine balayé, dans l'ordre de la chauffe
export function evenements(p) {
  const e = [];
  if (p.Tg >= p.Tmin + 10 && p.Tg <= p.Tmax - 10) e.push({ type: 'tg', T: p.Tg });
  if (p.xcc > 0) e.push({ type: 'tc', T: p.Tc });
  if (p.Tf && p.Tf <= p.Tmax - 10) e.push({ type: 'tf', T: p.Tf });
  return e;
}
// Courbe échantillonnée tous les 0,5 °C
export function courbe(p) {
  const pts = []; for (let T = p.Tmin; T <= p.Tmax + 1e-9; T += 0.5) pts.push([T, flux(p, T)]);
  return pts;
}
export function bornesFlux(p) {
  const c = courbe(p); let lo = Infinity, hi = -Infinity;
  for (const [, y] of c) { if (y < lo) lo = y; if (y > hi) hi = y; }
  const m = Math.max(0.25, (hi - lo) * 0.12);
  return { lo: lo - m, hi: hi + m };
}

// ---------- état de la matière au cours de la chauffe (vue des chaînes et barreau) ----------
const lisse = (x, a, b) => x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
// fraction cristalline à la température T (pendant la chauffe)
export function cristallinite(p, T) {
  let x = p.xc0;
  if (p.xcc > 0) x += p.xcc * lisse(T, p.Tc - 10, p.Tc + 10);
  if (p.Tf) x *= 1 - lisse(T, p.Tf - 12, p.Tf + 4);
  return x;
}
// mobilité des segments amorphes : 0 (vitreux) → 1 (caoutchouteux) ; fondu au-delà de Tf pour un semi-cristallin
export const mobilite = (p, T) => lisse(T, p.Tg - 2 * p.w, p.Tg + 2 * p.w);
export function etat(p, T) {
  const mob = mobilite(p, T), xc = cristallinite(p, T);
  if (p.Tf && T >= p.Tf - 2 && xc < 0.02 && (p.xc0 + p.xcc) > 0) return { cle: 'fondu', nom: 'fondu (liquide visqueux)', court: 'fondu : liquide visqueux', mob, xc };
  if (mob < 0.5) return { cle: 'vitreux', nom: p.type === 'amorphe' ? 'vitreux : rigide et cassant' : 'zones amorphes vitreuses : rigide', court: p.type === 'amorphe' ? 'vitreux : rigide, cassant' : 'amorphe vitreux : rigide', mob, xc };
  if (p.type === 'amorphe') return { cle: 'caout', nom: 'caoutchouteux : souple, déformable', court: 'caoutchouteux : souple', mob, xc };
  return { cle: 'semi', nom: 'zones amorphes souples, cristaux encore solides', court: 'amorphe souple, cristaux solides', mob, xc };
}
// flèche du barreau tenu par un bout (0 : droit ; 1 : très affaissé), d'après l'état
export function affaissement(p, T) {
  const mob = mobilite(p, T), xc = cristallinite(p, T), tot = p.xc0 + p.xcc;
  if (p.Tf && tot > 0 && T > p.Tf - 12) return 0.25 + 0.75 * lisse(T, p.Tf - 12, p.Tf + 4);
  if (p.type === 'amorphe') return 0.03 + 0.62 * mob + 0.25 * lisse(T, p.Tg + 20, p.Tg + 70);
  return 0.03 + mob * (0.6 * (1 - Math.min(1, xc * 2.2)) + 0.05);
}

// ---------- défis ----------
const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
// Défi 1 : lire Tg d'un PVC plastifié de composition inconnue (teneur tirée entre 0 et 40 %, pas de 2 %)
export function tirageTg(rnd) {
  const c = 2 * Math.floor(rnd() * 21);
  const p = pvc(c);
  return { p: { ...p, nom: 'PVC plastifié de composition inconnue', court: 'PVC inconnu' }, vrai: p.Tg, tolAbs: 5 };
}
export const tgJuste = (x, vrai, tolAbs = 5) => Number.isFinite(x) && Math.abs(x - vrai) <= tolAbs;
// Défi 2 : identifier un événement marqué par une flèche, avec une convention d'affichage tirée au hasard
export const NOMS_EVT = { tg: 'Transition vitreuse (saut de la ligne de base)', tc: 'Cristallisation (pic exothermique)', tf: 'Fusion (pic endothermique)' };
export function tirageEvenement(rnd) {
  const p = polymere(tire(rnd, ['pet-t', 'pet-t', 'pp', 'pa66', 'pet-l', 'ps', 'pmma']));
  const ev = evenements(p), e = tire(rnd, ev), endoHaut = rnd() < 0.5;
  return { p, e, endoHaut, vrai: e.type };
}
