// Modèle de la simulation 370 « Rendement d'une synthèse : du produit brut au produit purifié » (1re STL, SPCL).
// Synthèses réelles, masses molaires arrondies au g/mol. Quantités en mmol, masses en g, volumes en mL, températures en °C.
export const SYNTHESES = {
  para: { nom: 'paracétamol', de: 'du paracétamol', R1: { nom: '4-aminophénol', f: 'C₆H₇NO', a: 1 }, R2: { nom: 'anhydride éthanoïque', f: 'C₄H₆O₃', a: 1 }, P: { nom: 'paracétamol', f: 'C₈H₉NO₂', M: 151 }, autre: 'C₂H₄O₂', nAutre: 1 },
  dba: { nom: 'dibenzalacétone', de: 'de la dibenzalacétone', R1: { nom: 'benzaldéhyde', f: 'C₇H₆O', a: 2 }, R2: { nom: 'propanone', f: 'C₃H₆O', a: 1 }, P: { nom: 'dibenzalacétone', f: 'C₁₇H₁₄O', M: 234 }, autre: 'H₂O', nAutre: 2 },
  aspi: { nom: 'aspirine', de: 'de l’aspirine', R1: { nom: 'acide salicylique', f: 'C₇H₆O₃', a: 1 }, R2: { nom: 'anhydride éthanoïque', f: 'C₄H₆O₃', a: 1 }, P: { nom: 'aspirine', f: 'C₉H₈O₄', M: 180 }, autre: 'C₂H₄O₂', nAutre: 1 },
};
// Bilan : xmax (mmol), réactif limitant (1, 2 ou 0 si proportions stœchiométriques), restes, masse maximale de produit (coefficient 1)
export function bilan(s, n1, n2) {
  const x1 = n1 / s.R1.a, x2 = n2 / s.R2.a, xmax = Math.min(x1, x2);
  return { x1, x2, xmax, lim: x1 === x2 ? 0 : x1 < x2 ? 1 : 2, reste1: n1 - xmax * s.R1.a, reste2: n2 - xmax * s.R2.a, mth: xmax * s.P.M / 1000 };
}
export const rendement = (m, mth) => 100 * m / mth;

// ---------- synthèse suivie dans le parcours : 50 mmol de 4-aminophénol, 75 mmol d'anhydride éthanoïque ----------
export const N1 = 50, N2 = 75, MTH = bilan(SYNTHESES.para, N1, N2).mth;                // 7,55 g
export const BRUT = { pur: 6, imp: 0.4, humide: 9.1 }, MBRUT = BRUT.pur + BRUT.imp;    // g ; impuretés colorées restées dans le solide
export const masseEtuve = t => MBRUT + (BRUT.humide - MBRUT) * Math.exp(-t / 6);      // t en min

// ---------- recristallisation dans l'eau ----------
// Solubilité du paracétamol (g/L) : exponentielle passant par 7,2 à 0 °C et 250 à 100 °C ; elle redonne 14,6 à 20 °C (valeur publiée : 14)
export const solubilite = T => 7.2 * Math.exp(Math.log(250 / 7.2) * T / 100);
export const dissous = (V, T, m = BRUT.pur) => Math.min(m, solubilite(T) * V / 1000);
export const VMIN = BRUT.pur / solubilite(100) * 1000;                                // 24 mL
export const TRANSFERT = 0.3;                                                          // g laissés sur la verrerie et le papier filtre
// V : volume d'eau ; T : température à laquelle on filtre. Le solide jamais dissous garde ses impuretés.
export function recristallise(V, T) {
  const intact = BRUT.pur - dissous(V, 100), perte = dissous(V, T), cristaux = Math.max(0, BRUT.pur - perte), pur = Math.max(0, cristaux - TRANSFERT);
  const imp = BRUT.imp * intact / BRUT.pur, m = pur > 0 ? pur + imp : 0;
  return { intact, perte, cristaux, pur, imp, m, purete: m > 0 ? 100 * pur / m : null, rdt: rendement(pur, MTH) };
}
export const V0 = 50, T0 = 5, FINAL = recristallise(V0, T0);                          // 5,27 g, soit 70 %

// ---------- défis ----------
const tire = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))], arr = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function defiRendement(alea = Math.random) {
  const cle = tire(Object.keys(SYNTHESES), alea), s = SYNTHESES[cle], lim = alea() < 0.5 ? 1 : 2, x = tire([20, 40, 60], alea), k = tire([1.25, 1.5], alea);
  const n1 = arr(s.R1.a * x * (lim === 1 ? 1 : k), 0), n2 = arr(s.R2.a * x * (lim === 2 ? 1 : k), 0), b = bilan(s, n1, n2);
  return { cle, n1, n2, lim, mth: arr(b.mth, 2), m: arr(b.mth * tire([0.52, 0.58, 0.64, 0.7, 0.76, 0.82], alea), 2) };
}
export const vraiRendement = d => rendement(d.m, d.mth);
// Rendement trouvé si l'on se trompe de réactif limitant
export const fauxRendement = d => { const s = SYNTHESES[d.cle]; return rendement(d.m, (d.lim === 1 ? d.n2 / s.R2.a : d.n1 / s.R1.a) * s.P.M / 1000); };

export const CAUSES = {
  humide: { nom: 'Le produit n’est pas sec', why: 'On ne peut pas obtenir plus que la masse maximale : le solide contient encore de l’eau. Il faut le sécher jusqu’à une masse constante.' },
  impur: { nom: 'Le produit est encore impur', why: 'Un solide coloré qui fond trop tôt contient des impuretés, et on les a pesées avec le produit. Il faut le recristalliser.' },
  noye: { nom: 'On a mis trop d’eau à la recristallisation', why: 'Le filtrat refroidi donne encore des cristaux : une grande partie du produit y était restée dissoute.' },
  transfert: { nom: 'Du solide est resté dans la verrerie', why: 'Le produit est pur et le filtrat n’en contient presque plus : il manque ce qui est resté collé au bécher et au papier filtre.' },
};
export function defiCause(alea = Math.random) {
  const k = tire(Object.keys(CAUSES), alea), taux = { humide: [1.12, 1.18, 1.24], impur: [0.8, 0.84, 0.88], noye: [0.26, 0.31, 0.36], transfert: [0.46, 0.5, 0.54] }[k], ordre = Object.keys(CAUSES);
  for (let i = ordre.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
  return { k, m: arr(MTH * tire(taux, alea), 2), ordre };
}
