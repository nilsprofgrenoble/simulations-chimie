// ====================================================================================
//  Titrage complexométrique : dureté d'une eau par l'EDTA, indicateur noir ériochrome T (NET), tampon ammoniacal.
//  (BTS Métiers de la chimie, S5 « Titrage avec réaction support de complexation ».) Modèle pur, testé par dureteEdtaModele.test.mjs.
//  Constantes (tables usuelles, arrondies) : EDTA H₄Y pKa 2,0 ; 2,66 ; 6,16 ; 10,24. log Kf : CaY²⁻ 10,7 ; MgY²⁻ 8,7.
//  NET (H₂In⁻ rouge, HIn²⁻ bleu, In³⁻ orangé) pKa 6,3 et 11,6 ; log Kf : MgIn⁻ 7,0 ; CaIn⁻ 5,4 (complexes rouge violacé).
//  Hypothèses : solutions diluées (activités = concentrations), pH fixé par le tampon, indicateur en quantité négligeable,
//  pas de précipitation d'hydroxydes au pH choisi (7 à 10), réactions instantanées (la réaction avec Mg²⁺ est en réalité un peu lente près de l'équivalence).
//  Un degré français : 1 °f = 1,0 × 10⁻⁴ mol/L d'ions Ca²⁺ + Mg²⁺ (soit 10 mg/L de CaCO₃).
// ====================================================================================
export const NB = ' ';
export const PKA_Y = [2.0, 2.66, 6.16, 10.24];
export const LOGK = { CaY: 10.7, MgY: 8.7, MgIn: 7.0, CaIn: 5.4 };
export const PKA_IN = [6.3, 11.6];
export const M_MG = 24.3, M_CA = 40.1;

export const nbf = (v, d = 2) => (!Number.isFinite(v) ? '—' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−'));

// fraction de l'EDTA libre sous forme Y⁴⁻ à ce pH
export function alphaY(pH) {
  const h = 10 ** -pH, [k1, k2, k3, k4] = PKA_Y.map(p => 10 ** -p);
  const d = 1 + h / k4 + h * h / (k3 * k4) + h ** 3 / (k2 * k3 * k4) + h ** 4 / (k1 * k2 * k3 * k4);
  return 1 / d;
}
// fractions de l'indicateur libre : [H₂In⁻, HIn²⁻, In³⁻]
export function formesIn(pH) {
  const h = 10 ** -pH, [ka2, ka3] = PKA_IN.map(p => 10 ** -p);
  const a = h * h, b = h * ka2, c = ka2 * ka3, s = a + b + c;
  return [a / s, b / s, c / s];
}
// constantes conditionnelles (log) au pH
export const logKcond = pH => {
  const lY = Math.log10(alphaY(pH)), lIn = Math.log10(formesIn(pH)[2]);
  return { CaY: LOGK.CaY + lY, MgY: LOGK.MgY + lY, MgIn: LOGK.MgIn + lIn, CaIn: LOGK.CaIn + lIn };
};

// État du mélange : eau (V0 en mL, ca et mg en mol/L), EDTA versé (V en mL, cE en mol/L), au pH du tampon.
// On résout le bilan de l'EDTA : nY = y + Ca_t·K'y/(1+K'y) + Mg_t·K'y/(1+K'y) (y = EDTA libre, toutes formes), par dichotomie sur log y.
export function etat({ V0, ca, mg, cE, V, pH }) {
  const Vt = (V0 + V) / 1000, Cat = ca * V0 / 1000 / Vt, Mgt = mg * V0 / 1000 / Vt, Yt = cE * V / 1000 / Vt;
  const k = logKcond(pH), KCa = 10 ** k.CaY, KMg = 10 ** k.MgY;
  const f = ly => { const y = 10 ** ly; return y + Cat * KCa * y / (1 + KCa * y) + Mgt * KMg * y / (1 + KMg * y) - Yt; };
  let y = 0;
  if (Yt > 0) { let a = -30, b = 0; for (let i = 0; i < 120; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } y = 10 ** ((a + b) / 2); }
  const Ca = Cat / (1 + KCa * y), Mg = Mgt / (1 + KMg * y);
  // indicateur : part complexée (rouge violacé) et formes libres
  const KMgIn = 10 ** k.MgIn, KCaIn = 10 ** k.CaIn, cplx = KMgIn * Mg + KCaIn * Ca, partLibre = 1 / (1 + cplx);
  const pM = -Math.log10(Ca + Mg);
  return { Ca, Mg, y, pM, partLibre, libres: formesIn(pH) };
}
export const VEq = ({ V0, ca, mg, cE }) => (ca + mg) * V0 / cE;

// ---------- couleur de la solution ----------
const COUL = { cplx: [176, 48, 106], H2In: [214, 40, 57], HIn: [37, 99, 235], In: [234, 120, 32], eau: [244, 247, 250] };
const mix = (cs, ws) => [0, 1, 2].map(i => cs.reduce((a, c, j) => a + c[i] * ws[j], 0));
// intensité : l'indicateur colore fortement la solution (quelques gouttes) ; on garde une teinte franche
export function couleur(e, intens = 0.78) {
  const [a, b, c] = e.libres, L = e.partLibre;
  const teinte = mix([COUL.cplx, COUL.H2In, COUL.HIn, COUL.In], [1 - L, L * a, L * b, L * c]);
  const rgb = teinte.map((x, i) => Math.round(COUL.eau[i] * (1 - intens) + x * intens));
  return `rgb(${rgb.join(',')})`;
}
// nom de la couleur perçue (pour le texte et l'accessibilité)
export function nomCouleur(e) {
  const L = e.partLibre, [a, , c] = e.libres;
  if (L < 0.25) return 'rose violacé';
  if (L > 0.75) return c > 0.5 ? 'orangé' : a > 0.5 ? 'rouge' : 'bleu';
  return 'violet (virage en cours)';
}

// ---------- courbe pM = f(V) ----------
export function courbe(p, Vmax, n = 240) {
  const out = [];
  for (let i = 0; i <= n; i++) { const V = Vmax * i / n, e = etat({ ...p, V }); out.push({ V, pM: e.pM, coul: couleur(e), L: e.partLibre }); }
  return out;
}
// Volume où l'indicateur vire (moitié de l'indicateur libéré), par dichotomie
export function Vvirage(p, Vmax) {
  let a = 0, b = Vmax;
  if (etat({ ...p, V: 0 }).partLibre >= 0.5) return 0;
  if (etat({ ...p, V: Vmax }).partLibre < 0.5) return null;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (etat({ ...p, V: m }).partLibre < 0.5) a = m; else b = m; }
  return (a + b) / 2;
}
// TH en degrés français
export const TH = (ca, mg) => (ca + mg) * 1e4;

// ---------- défis ----------
export function tirageDefi(rnd) {
  const th = Math.round(8 + rnd() * 37), partCa = 0.55 + rnd() * 0.3;      // 8 à 45 °f ; 55 à 85 % de calcium
  const V0 = rnd() < 0.5 ? 50.0 : 100.0, cE = rnd() < 0.5 ? 0.0100 : 0.0200;
  const tot = th * 1e-4, ca = tot * partCa, mg = tot - ca;
  const p = { V0, ca, mg, cE, pH: 10 };
  const VE = VEq(p);
  if (VE < 4 || VE > 24) return tirageDefi(rnd);
  return { ...p, th, VE };
}
// Défi « magnésium » : deux titrages (pH 10 : Ca + Mg ; pH 12-13 : Ca seul). Volumes au centième de mL arrondis à 0,05 mL près.
export function tirageMg(rnd) {
  const d = tirageDefi(rnd), r05 = v => Math.round(v * 20) / 20;
  const V1 = r05(d.VE), V2 = r05(d.ca * d.V0 / d.cE);
  if (V1 - V2 < 1) return tirageMg(rnd);
  const mgMol = d.cE * (V1 - V2) / d.V0, mgMasse = mgMol * M_MG * 1000;   // mg/L
  return { ...d, V1, V2, mgMol, mgMasse };
}
