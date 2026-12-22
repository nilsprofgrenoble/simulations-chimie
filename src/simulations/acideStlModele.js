// ====================================================
//  MODÈLE « LE pH D'UN ACIDE FORT OU FAIBLE » (sim 147, TSTL SPCL) — solutions aqueuses à 25 °C
//  Le pH vient du calcul exact de acidesBasesModele.js (conservation de la charge, eau comprise ; activités = concentrations).
//  Le pH-mètre affiche deux décimales : tout ce que calcule l'élève part de cette valeur affichée.
// ====================================================
import * as M from './acidesBasesModele.js';

// pKa : null = réaction totale. Valeurs usuelles à 25 °C. « ion » et « acide » : formules des espèces du couple.
export const ACIDES = {
  hcl:  { nom: 'acide chlorhydrique', de: 'd’acide chlorhydrique', acide: 'HCl', base: 'Cl⁻', pKa: null, coul: '#0f766e' },
  hno3: { nom: 'acide nitrique', de: 'd’acide nitrique', acide: 'HNO₃', base: 'NO₃⁻', pKa: null, coul: '#0f766e' },
  form: { nom: 'acide méthanoïque', de: 'd’acide méthanoïque', acide: 'HCOOH', base: 'HCOO⁻', pKa: 3.8, coul: '#7c3aed' },
  etha: { nom: 'acide éthanoïque', de: 'd’acide éthanoïque', acide: 'CH₃COOH', base: 'CH₃COO⁻', pKa: 4.8, coul: '#1d4ed8' },
  hclo: { nom: 'acide hypochloreux', de: 'd’acide hypochloreux', acide: 'HClO', base: 'ClO⁻', pKa: 7.5, coul: '#a16207' },
};
export const FAIBLES = ['form', 'etha', 'hclo'];
export const N_LOUPE = 25;                                              // molécules d'acide introduites suivies par la loupe
export const CONCS = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5];

export const phAcide = (C, pKa) => (pKa === null ? M.pH({ ca: C }) : M.pH({ C, pKas: [pKa] }));
// Coefficient de dissociation α = [A⁻]/C (réaction totale : 1)
export const alpha = (C, pKa) => (pKa === null ? 1 : M.tauAcide(C, pKa));
export const phSoude = C => M.pH({ cb: C });
export const lirePh = ph => Math.round(ph * 100) / 100;                 // affichage du pH-mètre
export const dissociees = a => Math.round(N_LOUPE * a);                 // nombre de molécules dissociées dessinées
// α déduit de la mesure, comme l'élève : [H₃O⁺]/C avec le pH affiché
export const alphaMesure = (C, pKa) => 10 ** -lirePh(phAcide(C, pKa)) / C;

// Écriture scientifique française : 3,9 × 10⁻⁴
const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const puissance = n => `10${n < 0 ? '⁻' : ''}${String(Math.abs(n)).split('').map(k => EXP[+k]).join('')}`;
export function sci(x, d = 1) {
  let e = Math.floor(Math.log10(x) + 1e-12), m = x / 10 ** e;
  if (+m.toFixed(d) >= 10) { m /= 10; e += 1; }
  return `${m.toFixed(d).replace('.', ',')} × ${puissance(e)}`;
}

// ---------- défis ----------
const tire = (l, alea) => l[Math.min(l.length - 1, Math.floor(alea() * l.length))];
const CDEFI = [1e-3, 2e-3, 4e-3, 5e-3, 1e-2, 2e-2];
export function nouveauDefiAcide(type, alea = Math.random) {
  const C = tire(CDEFI, alea), fort = type === 'nature' && alea() < 0.5;
  const pKa = fort ? null : Math.round((3.2 + 1.8 * alea()) * 10) / 10;
  return { C, pKa, fort, ph: lirePh(phAcide(C, pKa)) };
}
export const hDefi = d => 10 ** -d.ph;                                  // mol/L, avec le pH affiché
export const alphaDefi = d => 100 * hDefi(d) / d.C;                     // en %
