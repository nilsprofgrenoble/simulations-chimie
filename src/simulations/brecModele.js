// ====================================================
//  Modèle de la simulation 447 « Recristallisation : choisir le solvant et purifier » (BTS Métiers de la chimie, Synthèse).
//  Espèce : acide benzoïque C₆H₅COOH (M = 122,1 g/mol ; fusion 122 °C ; pKa 4,2).
//  Solubilité dans l’eau (g/L), valeurs tabulées (Wikipédia « Benzoic acid », d’après le CRC Handbook et Seidell) :
//    1,7 (0 °C) ; 2,7 (18 °C) ; 3,44 (25 °C) ; 5,51 (40 °C) ; 21,45 (75 °C) ; 56,31 (100 °C) — interpolation linéaire de ln s entre ces points.
//  Brut (situation inventée) : 5,00 g = 4,50 g d’acide benzoïque + 0,30 g d’impureté soluble (très soluble dans l’eau, même froide)
//  + 0,20 g de grains insolubles. La rétention d’eau mère, les inclusions et la température de fusion du produit impur sont des MODÈLES
//  illustratifs (ordres de grandeur choisis), annoncés dans les hypothèses.
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const TABLE = [[0, 1.7], [18, 2.7], [25, 3.44], [40, 5.51], [75, 21.45], [100, 56.31]];
export const M_ACIDE = 4.5, M_SOL = 0.3, M_INSOL = 0.2, M_BRUT = 5.0, TFUS = 122;
// solubilité (g/L) à T (°C), bornée à [0, 100]
export function sol(T) {
  const t = Math.max(0, Math.min(100, T));
  for (let i = 0; i < TABLE.length - 1; i++) {
    const [t0, s0] = TABLE[i], [t1, s1] = TABLE[i + 1];
    if (t <= t1) return Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * (t - t0) / (t1 - t0));
  }
  return TABLE[TABLE.length - 1][1];
}
// température (°C) à laquelle une solution de concentration c (g/L) est saturée ; null si c dépasse s(100) ou est sous s(0)
export function tSat(c) {
  if (!(c > 0)) return null;
  if (c >= sol(100)) return 100;
  if (c <= sol(0)) return 0;
  let a = 0, b = 100;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (sol(m) < c) a = m; else b = m; }
  return (a + b) / 2;
}
// volume minimal (mL) pour dissoudre m (g) à T (°C)
export const vMin = (m, T = 100) => 1000 * m / sol(T);
// état à l’équilibre : V en mL
export function etat(m, V, T) {
  const dissous = Math.min(m, sol(T) * V / 1000);
  return { dissous, cristaux: m - dissous };
}
// rendement (fraction) de recristallisation idéale : dissolution totale à chaud, refroidissement à Tf, aucune autre perte
export const rendement = (m, V, Tf) => Math.max(0, (m - Math.min(m, sol(Tf) * V / 1000)) / m);
// masse perdue au lavage : volume Vl (mL) d’eau à Tl (°C) qui se sature en acide (pire cas)
export const perteLavage = (Vl, Tl) => sol(Tl) * Vl / 1000;

// ---------- pureté (modèle illustratif) ----------
// fraction massique d’impuretés dans les cristaux secs : grains insolubles (si pas de filtration à chaud), eau mère retenue (impureté soluble),
// inclusions (refroidissement rapide : cristaux fins qui piègent de l’eau mère)
export function purete({ V, Tf = 0, filtre = true, lave = true, rapide = false, cristaux = null }) {
  const mc = cristaux ?? etat(M_ACIDE, V, Tf).cristaux;
  if (!(mc > 0)) return { w: 0, imp: 0, mc: 0 };
  const cImp = M_SOL / (V / 1000);                         // g/L d’impureté soluble dans l’eau mère
  const retenue = (lave ? 0.03 : 0.6) * mc;               // mL d’eau mère restant sur les cristaux après essorage (et lavage à froid)
  const inclus = (rapide ? 0.08 : 0.008) * mc;             // mL d’eau mère piégée dans les cristaux
  const imp = Math.min(M_SOL, cImp * (retenue + inclus) / 1000) + (filtre ? 0 : M_INSOL);
  return { w: imp / (mc + imp), imp, mc };
}
// température de fusion (banc Kofler) : début et fin de fusion (°C) selon la fraction d’impuretés w (modèle illustratif)
export function fusion(w) {
  const fin = TFUS - 50 * w, debut = fin - 0.5 - 100 * w;
  return { debut: Math.round(debut), fin: Math.round(fin) };
}
// brut avant purification : 10 % d’impuretés
export const W_BRUT = (M_SOL + M_INSOL) / M_BRUT;

// ---------- parcours ----------
export const PARC = { m: M_ACIDE, Th: 100, Tf: 0 };
export const parcV = () => vMin(M_ACIDE, 100);                 // ≈ 80 mL
export const PARC_V = 80;                                       // volume retenu (arrondi) pour la suite
export const parcDissous = () => sol(0) * PARC_V / 1000;      // ≈ 0,14 g
export const parcRendement = () => rendement(M_ACIDE, PARC_V, 0);

// ---------- exploration ----------
export const LISTE_V = [40, 60, 80, 100, 150, 200];
export const PAS_T = 5;

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « volume » : masse d’acide à recristalliser, température de dissolution ; réponse V min (mL)
export function tirageVolume(r) {
  const m = pick(r, [2.0, 3.0, 4.0, 5.0, 6.0, 8.0]), Th = pick(r, [90, 95, 100]);
  return { m, Th, vrai: vMin(m, Th) };
}
// défi « rendement » : masse, volume, température finale ; réponse : masse de cristaux (g) ou rendement (%)
export function tirageRendement(r) {
  const m = pick(r, [3.0, 4.0, 5.0, 6.0]), V = Math.ceil(vMin(m, 100) / 10) * 10 + pick(r, [0, 10, 20, 40]), Tf = pick(r, [0, 18, 25, 40]);
  const cible = pick(r, ['m', 'eta']), s = sol(Tf);
  return { m, V, Tf, s, cible, vrai: cible === 'm' ? m - s * V / 1000 : 100 * rendement(m, V, Tf) };
}
