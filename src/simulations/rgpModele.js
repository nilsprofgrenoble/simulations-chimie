// ====================================================
//  Modèle de la simulation 452 « Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire » (BTS MC, Analyse).
//  Référentiel, « Quelles grandeurs physiques caractéristiques d’une espèce chimique peut-on mesurer ? » : banque de données ; comparer valeurs tabulées
//  et mesurées ; température de fusion ; palier de distillation ; indice de réfraction à une température donnée ; densité ; pouvoir rotatoire et loi de Biot.
//  DONNÉES RÉELLES (valeurs usuelles des tables, CRC Handbook / fiches fournisseurs, arrondies) : n²⁰D, masse volumique à 20 °C (g/mL),
//  températures d’ébullition sous 1 013 hPa et de fusion, pouvoirs rotatoires spécifiques [α]²⁰D.
//  Hypothèses : variation de l’indice avec la température prise égale à −4,5 × 10⁻⁴ par °C pour tous les liquides organiques (ordre de grandeur usuel,
//  de −4 à −6 × 10⁻⁴) ; polarimètre de Laurent à demi-ombre d’angle 2ε = 6° (choisi) ; une impureté abaisse et étale la fusion (modèle illustratif).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const DNDT = 4.5e-4;                 // |dn/dT| (par °C)
export const EPS = 3;                       // demi-angle de pénombre (°)

// liquides : n (n²⁰D), rho (g/mL à 20 °C), teb (°C), alpha ([α]²⁰D en °·dm⁻¹·g⁻¹·mL, liquide pur) ou 0
export const LIQUIDES = {
  ethanol: { nom: 'éthanol', n: 1.3611, rho: 0.789, teb: 78.4, alpha: 0 },
  acetone: { nom: 'acétone', n: 1.3588, rho: 0.785, teb: 56.1, alpha: 0 },
  propanol: { nom: 'propan-2-ol', n: 1.3776, rho: 0.786, teb: 82.3, alpha: 0 },
  acetate: { nom: 'acétate d’éthyle', n: 1.3720, rho: 0.902, teb: 77.1, alpha: 0 },
  cyclohexane: { nom: 'cyclohexane', n: 1.4262, rho: 0.779, teb: 80.7, alpha: 0 },
  toluene: { nom: 'toluène', n: 1.4961, rho: 0.867, teb: 110.6, alpha: 0 },
  limonene: { nom: '(R)-limonène', n: 1.4730, rho: 0.841, teb: 176, alpha: 123 },
  carvone: { nom: '(R)-carvone', n: 1.4988, rho: 0.965, teb: 231, alpha: -61 },
};
export const ORDRE_LIQ = ['acetone', 'ethanol', 'acetate', 'cyclohexane', 'propanol', 'toluene', 'limonene', 'carvone'];
export const SOLIDES = {
  benzophenone: { nom: 'benzophénone', tf: 48 }, naphtalene: { nom: 'naphtalène', tf: 80 }, acetanilide: { nom: 'acétanilide', tf: 114 },
  benzoique: { nom: 'acide benzoïque', tf: 122 }, uree: { nom: 'urée', tf: 133 }, aspirine: { nom: 'aspirine (acide acétylsalicylique)', tf: 135 },
  salicylique: { nom: 'acide salicylique', tf: 159 }, paracetamol: { nom: 'paracétamol', tf: 169 },
};
export const ORDRE_SOL = ['benzophenone', 'naphtalene', 'acetanilide', 'benzoique', 'uree', 'aspirine', 'salicylique', 'paracetamol'];
export const SUCRES = { saccharose: { nom: 'saccharose', alpha: 66.5 }, glucose: { nom: 'glucose (équilibre)', alpha: 52.7 }, fructose: { nom: 'fructose', alpha: -92.4 } };

// ---------- indice de réfraction ----------
export const nA = (n20, T) => n20 - DNDT * (T - 20);                     // indice à la température T
export const corrige20 = (nT, T) => nT + DNDT * (T - 20);                // ramené à 20 °C
// ---------- densité (pycnomètre) ----------
export const RHO_EAU = 0.9982;                                           // g/mL à 20 °C
export const densitePycno = (mVide, mEau, mLiq) => (mLiq - mVide) / (mEau - mVide);
export function pesees(rho, mVide = 25.312, Veau = 24.917) { const mEau = mVide + RHO_EAU * Veau; return { mVide, mEau, mLiq: mVide + rho * Veau }; }
// ---------- fusion (banc Kofler) ----------
// impureté (fraction) : abaisse le début de fusion et l’étale (modèle illustratif)
export function fusion(tf, impurete = 0) { const deb = tf - 30 * impurete - (impurete > 0 ? 1 : 0), fin = tf - 8 * impurete; return { deb, fin }; }
export const BANC_MIN = 40, BANC_MAX = 260;                              // échelle du banc (°C)
// ---------- polarimètre ----------
export const biot = (alphaSpe, ldm, c) => alphaSpe * ldm * c;            // α = [α] × ℓ × c (ℓ en dm, c en g/mL)
// éclairement des deux demi-champs (analyseur presque croisé) : égaux quand θ = α (à 180° près)
export function demiChamps(theta, alpha) { const r = Math.PI / 180, a = Math.sin((theta - alpha - EPS) * r) ** 2, b = Math.sin((theta - alpha + EPS) * r) ** 2; return { a, b }; }
// inversion du saccharose : α(t) de la solution (fraction transformée x)
export function alphaInversion(c0, ldm, x) {
  const mSac = c0 * (1 - x), mProd = c0 * x * (360.3 / 342.3) / 2;     // masses de glucose et de fructose formées (moitié chacune)
  return ldm * (SUCRES.saccharose.alpha * mSac + (SUCRES.glucose.alpha + SUCRES.fructose.alpha) * mProd);
}
// ---------- parcours ----------
export const PARC = { T: 25, nT: nA(1.3720, 25), pyc: pesees(0.902), sac: { l: 2, alpha: 8.0 } };
export const parcN20 = () => corrige20(Math.round(PARC.nT * 1e4) / 1e4, PARC.T);      // lecture à 4 décimales puis correction
export const parcD = () => { const p = PARC.pyc, r3 = v => Math.round(v * 1000) / 1000; return densitePycno(r3(p.mVide), r3(p.mEau), r3(p.mLiq)); };
export const parcC = () => PARC.sac.alpha / (SUCRES.saccharose.alpha * PARC.sac.l);

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « identifier » : un liquide, des mesures (palier, indice à T, pesées, α en tube de 1 dm)
export function tirageLiquide(r) {
  const id = pick(r, ORDRE_LIQ), L = LIQUIDES[id], T = pick(r, [15, 18, 22, 25, 28]);
  const nT = Math.round(nA(L.n, T) * 1e4) / 1e4, p = pesees(L.rho), r3 = v => Math.round(v * 1000) / 1000;
  return { id, T, nT, teb: Math.round(L.teb * 2) / 2, mVide: r3(p.mVide), mEau: r3(p.mEau), mLiq: r3(p.mLiq), alpha: Math.round(biot(L.alpha, 1, L.rho) * 10) / 10 };
}
// défi « Biot » : solution de saccharose, tube ℓ, α lu ; réponse c (g/mL)
export function tirageBiot(r) {
  const l = pick(r, [1, 2]), c = pick(r, [0.04, 0.05, 0.08, 0.10, 0.12, 0.15]), alpha = Math.round(biot(SUCRES.saccharose.alpha, l, c) * 10) / 10;
  return { l, alpha, vrai: alpha / (SUCRES.saccharose.alpha * l) };
}
