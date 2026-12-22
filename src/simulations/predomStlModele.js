// Modèle de la simulation 148 « Acides et bases : pH, pKa et prédominance » (TSTL SPCL, Acides et bases).
// Couples et polyacides (pKa arrondis, à 25 °C), fraction de chaque forme selon le pH, défis.
import * as M from './acidesBasesModele.js';

const C = ['#1d4ed8', '#0f766e', '#b45309', '#9d174d'];                 // formes de la plus acide à la plus basique
// H : nombre de protons cessibles de la forme la plus acide ; charges : écrites sur les boules
export const FAMILLES = {
  etha: { nom: 'acide éthanoïque', de: 'de l’acide éthanoïque', especes: ['CH₃COOH', 'CH₃COO⁻'], charges: ['', '−'], pKas: [4.8], coul: C },
  form: { nom: 'acide méthanoïque', de: 'de l’acide méthanoïque', especes: ['HCOOH', 'HCOO⁻'], charges: ['', '−'], pKas: [3.8], coul: C },
  ammo: { nom: 'ion ammonium', de: 'de l’ion ammonium', especes: ['NH₄⁺', 'NH₃'], charges: ['+', ''], pKas: [9.2], coul: C },
  bbt: { nom: 'bleu de bromothymol', de: 'du bleu de bromothymol', especes: ['HIn', 'In⁻'], charges: ['', '−'], pKas: [7.1], coul: ['#a16207', '#2563eb'], boules: ['#facc15', '#2563eb'] },
  citr: { nom: 'acide citrique', de: 'de l’acide citrique', especes: ['H₃A', 'H₂A⁻', 'HA²⁻', 'A³⁻'], charges: ['', '−', '2−', '3−'], pKas: [3.1, 4.8, 6.4], coul: C },
  carb: { nom: 'dioxyde de carbone dissous', de: 'du dioxyde de carbone dissous', especes: ['CO₂,H₂O', 'HCO₃⁻', 'CO₃²⁻'], charges: ['', '−', '2−'], pKas: [6.4, 10.3], coul: C },
  phos: { nom: 'acide phosphorique', de: 'de l’acide phosphorique', especes: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], charges: ['', '−', '2−', '3−'], pKas: [2.1, 7.2, 12.4], coul: C },
};
export const fractions = (f, ph) => M.fractions(10 ** -ph, f.pKas);
export const dominante = (f, ph) => f.pKas.filter(p => ph > p).length;   // rang de la forme prédominante
export const rapport = (pKa, ph) => 10 ** (ph - pKa);                    // [A⁻] sur [AH]
// Nombre de molécules de chaque forme sur N : arrondi au plus fort reste, la somme vaut toujours N
export const N_LOUPE = 25;
export function compter(fr, N = N_LOUPE) {
  const e = fr.map(x => Math.floor(x * N + 1e-9)), manque = N - e.reduce((a, b) => a + b, 0);
  fr.map((x, i) => [x * N - e[i], i]).sort((a, b) => b[0] - a[0]).slice(0, manque).forEach(([, i]) => { e[i] += 1; });
  return e;
}

// ---------- défis ----------
const tire = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))], arr = x => Math.round(x * 10) / 10;
export const ECARTS = { '-2': 0.01, '-1': 0.1, '-0.3': 0.5, 0.3: 2, 1: 10, 2: 100 };
export function defiRapport(alea = Math.random) {
  const cle = tire(['etha', 'form', 'ammo', 'bbt'], alea), ecart = +tire(Object.keys(ECARTS), alea);
  return { cle, ecart, ph: arr(FAMILLES[cle].pKas[0] + ecart), vrai: ECARTS[ecart] };
}
export function defiEspece(alea = Math.random) {
  const cle = tire(['citr', 'carb', 'phos'], alea), f = FAMILLES[cle], k = Math.min(f.pKas.length, Math.floor(alea() * (f.pKas.length + 1)));
  const a = k ? f.pKas[k - 1] : f.pKas[0] - 2, b = k < f.pKas.length ? f.pKas[k] : Math.min(14, f.pKas[k - 1] + 2);
  return { cle, k, ph: arr(a + 0.4 + alea() * (b - a - 0.8)) };
}
export const PHS_BBT = [4, 5, 6, 7.1, 8, 9, 10];                         // tubes de bleu de bromothymol
