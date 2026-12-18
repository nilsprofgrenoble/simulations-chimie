// Modèle de la simulation 444 « Solvants : volatilité, séchage et COV » (BTS Métiers de la chimie, Formulation, chapitre « Solubilité et solvants »).
// Trois idées :
//  1. le taux d'évaporation E d'un solvant, relatif à l'acétate de butyle : E = t₉₀(acétate de butyle) divisé par t₉₀(solvant),
//     t₉₀ étant la durée pour que 90 % de la masse s'évapore dans des conditions données ; solvants légers (E > 3), moyens (0,8 à 3), lourds (E < 0,8) ;
//  2. le séchage d'un vernis à plusieurs solvants : les légers partent d'abord, le dernier solvant (« de queue ») doit encore dissoudre la résine ;
//  3. le taux de COV d'un produit formulé, à partir de sa composition (masse de COV divisée par la masse ou le volume de produit).
// Valeurs de E : valeurs usuelles des tables techniques (acétate de butyle = 1) ; elles varient d'une source à l'autre (méthode, humidité) :
// ordres de grandeur, annoncés dans les hypothèses. Acétone, butanone, toluène, éthanol : valeurs du manuel de formulation d'Éduscol (Antzoulatos).
// Le modèle de séchage (vitesse proportionnelle à E et à la part du solvant, ralentie quand le film s'épaissit) est une SIMPLIFICATION annoncée.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

// ---------- solvants ----------
// E : taux d'évaporation (acétate de butyle = 1) ; Teb (°C) sous 1 bar ; rho (g/mL) à 20 °C ;
// nc : dissout seul la nitrocellulose (résine du vernis de l'exploration) ; court : nom court pour les schémas.
export const SOLVANTS = {
  acetone: { nom: 'acétone', court: 'acétone', E: 6.1, Teb: 56, rho: 0.79, nc: true, famille: 'cétone' },
  acetEt: { nom: 'acétate d’éthyle', court: 'ac. d’éthyle', E: 4.1, Teb: 77, rho: 0.90, nc: true, famille: 'ester' },
  mek: { nom: 'butanone', court: 'butanone', E: 4.0, Teb: 80, rho: 0.81, nc: true, famille: 'cétone' },
  toluene: { nom: 'toluène', court: 'toluène', E: 2.0, Teb: 111, rho: 0.87, nc: false, famille: 'hydrocarbure aromatique' },
  ethanol: { nom: 'éthanol', court: 'éthanol', E: 1.7, Teb: 78, rho: 0.79, nc: false, famille: 'alcool' },
  acetBu: { nom: 'acétate de butyle', court: 'ac. de butyle', E: 1.0, Teb: 126, rho: 0.88, nc: true, famille: 'ester' },
  xylene: { nom: 'xylène', court: 'xylène', E: 0.7, Teb: 139, rho: 0.86, nc: false, famille: 'hydrocarbure aromatique' },
  pm: { nom: '1-méthoxypropan-2-ol', court: 'méthoxypropanol', E: 0.7, Teb: 120, rho: 0.92, nc: true, famille: 'éther de glycol' },
  butanol: { nom: 'butan-1-ol', court: 'butanol', E: 0.4, Teb: 118, rho: 0.81, nc: false, famille: 'alcool' },
  pma: { nom: 'acétate de méthoxypropyle', court: 'ac. de méthoxypropyle', E: 0.33, Teb: 146, rho: 0.97, nc: true, famille: 'ester d’éther de glycol' },
  butylglycol: { nom: '2-butoxyéthanol', court: 'butylglycol', E: 0.08, Teb: 171, rho: 0.90, nc: true, famille: 'éther de glycol' },
};
export const IDS = Object.keys(SOLVANTS);
// emplacements de la formule de l'exploration : un solvant léger, un moyen, un lourd
export const CHOIX = { leger: ['acetone', 'acetEt', 'mek'], moyen: ['acetBu', 'toluene', 'ethanol'], lourd: ['pma', 'butylglycol', 'pm', 'xylene', 'butanol'] };

export const SEUIL_LEGER = 3, SEUIL_LOURD = 0.8;
export const classe = E => (E > SEUIL_LEGER ? 'leger' : E < SEUIL_LOURD ? 'lourd' : 'moyen');
export const NOM_CLASSE = { leger: 'léger', moyen: 'moyen', lourd: 'lourd' };
export const COUL_CLASSE = { leger: '#ea580c', moyen: '#0369a1', lourd: '#7c3aed' };
// taux d'évaporation à partir des durées t₉₀ (même unité)
export const tauxEvap = (t90ref, t90) => (t90 > 0 ? t90ref / t90 : Infinity);

// ---------- COV ----------
// Définition retenue (directive européenne 2004/42/CE sur les peintures et vernis) : composé organique dont le point d'ébullition initial
// est inférieur ou égal à 250 °C sous la pression normale (101,3 kPa).
export const TEB_COV = 250;
export const estCOV = c => !!c.organique && Number.isFinite(c.Teb) && c.Teb <= TEB_COV;
// constituants : [{ nom, m (g), organique, Teb (°C ou null pour un solide) }]
export const masseCOV = constituants => constituants.filter(estCOV).reduce((s, c) => s + c.m, 0);
export const masseTotale = constituants => constituants.reduce((s, c) => s + c.m, 0);
// taux de COV en % de la masse de produit
export const tauxCOV = constituants => { const mt = masseTotale(constituants); return mt > 0 ? 100 * masseCOV(constituants) / mt : 0; };
// teneur en COV en g/L de produit : masse de COV (g) divisée par le volume (L), V = m / ρ (ρ en g/mL → V en mL)
export const teneurCOV = (constituants, rhoProduit) => { const V = masseTotale(constituants) / rhoProduit / 1000; return V > 0 ? masseCOV(constituants) / V : 0; };

// ---------- séchage d'un film de vernis ----------
// État : masses (g, pour 100 g de vernis humide) de résine r et de chaque solvant.
// dm_i/dt = −K·E_i·w_i·g(s) : w_i = part du solvant i dans les solvants restants ; s = part des solvants dans le film ;
// g(s) = s·(1 + S_C) / (s + S_C) ralentit l'évaporation quand le film s'épaissit (diffusion dans la résine) ; g(1) = 1, donc un solvant pur
// perd sa masse à vitesse constante K·E : t₉₀ ∝ 1/E, conforme à la définition du taux d'évaporation.
export const K_AIR = 3;            // g/min pour E = 1 (air calme) : ordre de grandeur choisi (acétate de butyle pur : t₉₀ ≈ 21 min pour 70 g)
export const S_C = 0.12;
export const RHO_RESINE = 1.4;      // g/mL : ordre de grandeur pour la nitrocellulose sèche (avec ses additifs)
export const SEUIL_TOUCHER = 0.2, SEUIL_SEC = 0.03, SEUIL_TROUBLE = 0.35, S_FIGE = 0.08;
export const g = s => (s <= 0 ? 0 : s * (1 + S_C) / (s + S_C));
export const AIRS = { calme: 1, ventile: 2 };

// Simule le séchage. formule : { resine (g), solvants: [[id, m], …] } ; air : facteur (1 calme, 2 ventilé).
// Renvoie des images régulières en temps (dt en min) jusqu'à s < 0,5 % ou tMax.
export function secher({ resine = 30, solvants }, { air = 1, dt = 0.05, tMax = 240 } = {}) {
  const ids = solvants.map(([id]) => id), m = solvants.map(([, x]) => x);
  const E = ids.map(id => SOLVANTS[id].E), nc = ids.map(id => SOLVANTS[id].nc);
  const images = []; let t = 0, trouble = false, tToucher = null, tSec = null;
  const prendre = () => {
    const ms = m.reduce((a, b) => a + b, 0), s = ms / (ms + resine);
    const bon = ms > 1e-9 ? m.reduce((a, x, i) => a + (nc[i] ? x : 0), 0) / ms : 1;
    if (s > S_FIGE && bon < SEUIL_TROUBLE) trouble = true;
    if (tToucher === null && s <= SEUIL_TOUCHER) tToucher = t;
    if (tSec === null && s <= SEUIL_SEC) tSec = t;
    const vol = resine / RHO_RESINE + m.reduce((a, x, i) => a + x / SOLVANTS[ids[i]].rho, 0);
    images.push({ t, m: m.slice(), ms, s, bon, trouble, vol });
  };
  prendre();
  while (t < tMax - 1e-9) {
    const ms = m.reduce((a, b) => a + b, 0);
    if (ms <= 0.005 * (ms + resine)) break;
    const s = ms / (ms + resine), G = g(s);
    // pas implicite simple, borné pour qu'aucune masse ne devienne négative
    for (let i = 0; i < m.length; i++) { const d = K_AIR * air * E[i] * (m[i] / ms) * G * dt; m[i] = Math.max(0, m[i] - d); }
    t += dt;
    prendre();
  }
  const vol0 = images[0].vol;
  for (const im of images) im.e = im.vol / vol0;        // épaisseur relative du film (surface constante)
  return { images, tToucher, tSec, trouble, tFin: t, ids };
}
// image du séchage à l'instant t (min)
export function imageA(sim, t) {
  const im = sim.images, dt = im.length > 1 ? im[1].t - im[0].t : 1;
  return im[Math.max(0, Math.min(im.length - 1, Math.floor(t / dt)))];
}
// flux d'évaporation de chaque solvant (g/min) à l'instant t
export function flux(sim, t) {
  const im = sim.images; if (im.length < 2) return im[0].m.map(() => 0);
  const dt = im[1].t - im[0].t, i = Math.max(0, Math.min(im.length - 2, Math.floor(t / dt)));
  return im[i].m.map((x, k) => Math.max(0, (x - im[i + 1].m[k]) / dt));
}
// Viscosité relative du film (indicateur qualitatif) : croît très vite avec la part de résine ; 1 au départ (s₀ = 0,70).
export const viscRel = (s, s0 = 0.7) => Math.exp(9 * ((1 - s) - (1 - s0)));
export const etatFilm = s => (s > 0.45 ? 'humide : il s’étale encore' : s > SEUIL_TOUCHER ? 'il s’épaissit' : s > SEUIL_SEC ? 'sec au toucher' : 'sec à cœur');

// ---------- défis ----------
const R2 = v => Number(v.toPrecision(2));
// Défi 1 : taux d'évaporation (t₉₀ mesurés sur une thermobalance) et classe du solvant
export function tirageEvap(rnd, sauf) {
  // l'acétate de butyle est la référence (E = 1) : le tirer donnerait deux durées égales, sans réponse « plus » ou « moins »
  const liste = IDS.filter(id => id !== sauf && id !== 'acetBu');
  const id = liste[Math.floor(rnd() * liste.length)], S = SOLVANTS[id];
  const t90ref = [300, 360, 420, 480, 540, 600][Math.floor(rnd() * 6)];             // s
  const t90 = R2(t90ref / S.E);                                                       // durée affichée, 2 chiffres significatifs
  const vrai = t90ref / t90;
  return { id, nom: S.nom, t90ref, t90, vrai, classe: classe(vrai) };
}
// Défi 2 : taux de COV d'un produit formulé (en % ou en g/L)
export const PRODUITS = [
  { produit: 'vernis à bois en phase solvant', rho: [0.92, 0.95, 0.98], lignes: () => [
    ['Résine alkyde (extrait sec)', [28, 32, 35], true, null], ['White spirit (hydrocarbures)', [30, 35, 40], true, [150, 180, 195]],
    ['Xylène', [8, 10, 12], true, [139]], ['2-butoxyéthanol', [3, 4, 5], true, [171]], ['Siccatifs et additifs non volatils', [1, 2], true, null]] },
  { produit: 'encre d’emballage en phase solvant', rho: [0.95, 0.98, 1.02], lignes: () => [
    ['Résine nitrocellulosique', [14, 16, 18], true, null], ['Pigment', [10, 12, 14], false, null],
    ['Éthanol', [30, 35, 40], true, [78]], ['Acétate d’éthyle', [15, 20, 25], true, [77]], ['1-méthoxypropan-2-ol', [5, 6, 8], true, [120]], ['Cire et additifs', [2, 3], true, null]] },
  { produit: 'peinture à l’eau', rho: [1.25, 1.30, 1.35], lignes: () => [
    ['Eau', [30, 35, 40], false, [100]], ['Liant acrylique (extrait sec)', [22, 25, 28], true, null], ['Pigments et charges', [25, 30, 35], false, null],
    ['Agent de coalescence (Teb 230 °C)', [2, 3, 4], true, [230]], ['Plastifiant (Teb 340 °C)', [1, 2], true, [340]]] },
  { produit: 'colle de contact en phase solvant', rho: [0.85, 0.88, 0.90], lignes: () => [
    ['Polychloroprène', [18, 20, 22], true, null], ['Résine tackifiante', [8, 10, 12], true, null], ['Acétone', [20, 25, 30], true, [56]],
    ['Acétate d’éthyle', [15, 20], true, [77]], ['Cyclohexane', [15, 20], true, [81]], ['Oxyde de magnésium', [1, 2], false, null]] },
];
export function composerProduit(rnd, iProduit) {
  const P = PRODUITS[iProduit ?? Math.floor(rnd() * PRODUITS.length)];
  const pick = a => a[Math.floor(rnd() * a.length)];
  const constituants = P.lignes().map(([nom, ms, organique, tebs]) => ({ nom, m: pick(ms), organique, Teb: tebs ? pick(tebs) : null }));
  return { produit: P.produit, rho: pick(P.rho), constituants };
}
export function tirageCOV(rnd) {
  const P = composerProduit(rnd), cible = rnd() < 0.5 ? 'pct' : 'gl';
  const vrai = cible === 'pct' ? tauxCOV(P.constituants) : teneurCOV(P.constituants, P.rho);
  return { ...P, cible, vrai, mCOV: masseCOV(P.constituants), mTot: masseTotale(P.constituants) };
}
