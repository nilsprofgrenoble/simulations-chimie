// Modèle pur de la simulation 441 « Équilibre et température : ΔrH°, ΔrS°, ΔrG° et K° » (BTS Métiers de la chimie,
// Synthèse, chapitre « Cinétique et thermodynamique »).
// Données standard à 298 K (tables usuelles : CRC Handbook / NIST-JANAF) : ΔfH° en kJ/mol, S° en J·K⁻¹·mol⁻¹.
// Hypothèses : ΔrH° et ΔrS° indépendants de la température (approximation d'Ellingham) ; gaz parfaits ; P° = 1 bar.
// Relations : ΔrH° = Σ ν·ΔfH° ; ΔrS° = Σ ν·S° (ν > 0 produits, ν < 0 réactifs) ; ΔrG°(T) = ΔrH° − T·ΔrS° ; K° = exp(−ΔrG°/(R·T)).
// Synthèse du méthanol CO(g) + 2 H₂(g) = CH₃OH(g) : composition à l'équilibre à T et P pour 1 mol CO + 2 mol H₂ au départ.
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';
export const R = 8.314;
// valeurs proposées par le thermomètre (°C) et le manomètre (bar) de l'exploration
export const LISTE_TC = Array.from({ length: 18 }, (_, i) => 25 * (i + 1));
export const LISTE_P = [1, 2, 5, 10, 20, 30, 50, 75, 100, 125, 150, 175, 200];
// écriture scientifique lisible : 2,6 × 10⁴ (entre 0,01 et 9 999 : écriture décimale)
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const nbfx = (v, d) => v.toFixed(d).replace('.', ',');
export const sci = (v, c = 2) => {
  if (!Number.isFinite(v) || v <= 0) return '—';
  let e = Math.floor(Math.log10(v)); if (e >= -2 && e <= 3) return nbfx(v, Math.max(0, c - 1 - e));
  let mm = v / 10 ** e; if (Number(mm.toFixed(c - 1)) >= 10) { mm /= 10; e += 1; }
  return `${nbfx(mm, c - 1)} × 10${String(e).split('').map(ch => SUP[ch]).join('')}`;
};

export const ESPECES = {
  CO: { f: 'CO(g)', H: -110.5, S: 197.7 }, H2: { f: 'H₂(g)', H: 0, S: 130.7 }, CH3OH: { f: 'CH₃OH(g)', H: -201.0, S: 239.8 },
  N2: { f: 'N₂(g)', H: 0, S: 191.6 }, NH3: { f: 'NH₃(g)', H: -45.9, S: 192.8 },
  SO2: { f: 'SO₂(g)', H: -296.8, S: 248.2 }, O2: { f: 'O₂(g)', H: 0, S: 205.2 }, SO3: { f: 'SO₃(g)', H: -395.7, S: 256.8 },
  H2O: { f: 'H₂O(g)', H: -241.8, S: 188.8 }, CO2: { f: 'CO₂(g)', H: -393.5, S: 213.8 }, CH4: { f: 'CH₄(g)', H: -74.6, S: 186.3 },
  CaCO3: { f: 'CaCO₃(s)', H: -1207.6, S: 91.7 }, CaO: { f: 'CaO(s)', H: -634.9, S: 38.1 },
};
// ν : coefficients (négatifs pour les réactifs)
export const REACTIONS = [
  { id: 'methanol', nom: 'synthèse du méthanol', eq: 'CO(g) + 2 H₂(g) = CH₃OH(g)', nu: { CO: -1, H2: -2, CH3OH: 1 }, dng: -2 },
  { id: 'ammoniac', nom: 'synthèse de l’ammoniac', eq: 'N₂(g) + 3 H₂(g) = 2 NH₃(g)', nu: { N2: -1, H2: -3, NH3: 2 }, dng: -2 },
  { id: 'so3', nom: 'oxydation du dioxyde de soufre', eq: '2 SO₂(g) + O₂(g) = 2 SO₃(g)', nu: { SO2: -2, O2: -1, SO3: 2 }, dng: -1 },
  { id: 'gaz-eau', nom: 'conversion du monoxyde de carbone', eq: 'CO(g) + H₂O(g) = CO₂(g) + H₂(g)', nu: { CO: -1, H2O: -1, CO2: 1, H2: 1 }, dng: 0 },
  { id: 'vaporeformage', nom: 'vaporeformage du méthane', eq: 'CH₄(g) + H₂O(g) = CO(g) + 3 H₂(g)', nu: { CH4: -1, H2O: -1, CO: 1, H2: 3 }, dng: 2 },
  { id: 'calcaire', nom: 'décomposition du calcaire', eq: 'CaCO₃(s) = CaO(s) + CO₂(g)', nu: { CaCO3: -1, CaO: 1, CO2: 1 }, dng: 1 },
];
export const reaction = id => REACTIONS.find(r => r.id === id) || REACTIONS[0];
export const deltaH = r => Object.entries(r.nu).reduce((a, [k, n]) => a + n * ESPECES[k].H, 0);   // kJ/mol
export const deltaS = r => Object.entries(r.nu).reduce((a, [k, n]) => a + n * ESPECES[k].S, 0);   // J·K⁻¹·mol⁻¹
export const deltaG = (dH, dS, T) => dH - T * dS / 1000;                                         // kJ/mol (ΔrS° converti en kJ·K⁻¹·mol⁻¹)
export const Kdeg = (dG, T) => Math.exp(-dG * 1000 / (R * T));
export const Tinversion = (dH, dS) => (dS !== 0 ? dH * 1000 / dS : Infinity);                     // K, où ΔrG° = 0

// méthanol : 1 mol CO + 2 mol H₂ ; ξ avancement (mol) ; K° = ξ·(3 − 2ξ)² / (4·(1 − ξ)³) · (P°/P)²
const fM = (x, P) => x * (3 - 2 * x) ** 2 / (4 * (1 - x) ** 3) / (P * P);
export function equilibreMethanol(T, P) {
  if (!(T > 0) || !(P > 0)) return null;
  const r = reaction('methanol'), K = Kdeg(deltaG(deltaH(r), deltaS(r), T), T);
  let a = 0, b = 1 - 1e-12;
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (fM(m, P) < K) a = m; else b = m; }
  const x = (a + b) / 2, nt = 3 - 2 * x;
  return { T, P, K, xi: x, rendement: x, nCO: 1 - x, nH2: 2 - 2 * x, nM: x, nt, yCO: (1 - x) / nt, yH2: (2 - 2 * x) / nt, yM: x / nt };
}
// quotient de réaction du méthanol à partir des fractions molaires et de P (bar)
export const QrMethanol = (yM, yCO, yH2, P) => yM / (yCO * yH2 * yH2) / (P * P);
export const sens = (Qr, K) => (Math.abs(Math.log(Qr / K)) < 0.01 ? 'equilibre' : Qr < K ? 'direct' : 'inverse');

const tire = (rnd, t) => t[Math.floor(rnd() * t.length)];
// Défi 1 : ΔrH°, ΔrS° ou ΔrG°(T) d'une réaction de la bibliothèque, à partir des tables
export function tirageTables(rnd) {
  for (;;) {
    const r = tire(rnd, REACTIONS), T = tire(rnd, [298, 400, 500, 600, 700, 800]), cible = tire(rnd, ['H', 'S', 'G']);
    const dH = deltaH(r), dS = deltaS(r), dG = deltaG(dH, dS, T);
    const vrai = cible === 'H' ? dH : cible === 'S' ? dS : dG;
    if (Math.abs(vrai) < 3) continue;
    const pieges = cible === 'G' ? [dH - T * dS, dH - (T - 273) * dS / 1000, dH + T * dS / 1000] : cible === 'H' ? [-dH] : [-dS];
    if (pieges.some(p => Math.abs(p - vrai) < 0.05 * Math.abs(vrai))) continue;
    return { r, T, cible, dH, dS, dG, vrai, pieges, unite: cible === 'S' ? 'J·K⁻¹·mol⁻¹' : 'kJ/mol' };
  }
}
// Défi 2 : K° à T, connaissant ΔrH° et ΔrS° (réponse dans [1e-6 ; 1e6] pour rester lisible)
export function tirageK(rnd) {
  for (;;) {
    const r = tire(rnd, REACTIONS), T = tire(rnd, [298, 350, 400, 450, 500, 600, 700, 800, 900, 1000, 1100]);
    const dH = Math.round(deltaH(r) * 10) / 10, dS = Math.round(deltaS(r) * 10) / 10, dG = deltaG(dH, dS, T), K = Kdeg(dG, T);
    if (!(K > 1e-6 && K < 1e6) || Math.abs(dG) < 0.5) continue;
    const pieges = [1 / K, Kdeg(dH - T * dS, T), Kdeg(deltaG(dH, dS, T - 273), T - 273)];
    if (T <= 300 || pieges.some(p => Number.isFinite(p) && Math.abs(p - K) <= 0.05 * K)) continue;
    return { r, T, dH, dS, dG, K, vrai: K, pieges, unite: '' };
  }
}
