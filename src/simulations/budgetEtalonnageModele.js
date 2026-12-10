// ====================================================
// Modèle de la simulation BTS « Où se cache mon incertitude ? » (budget d'incertitude d'un dosage par étalonnage externe).
// Pur (sans React), testé par budgetEtalonnageModele.test.mjs. Ce même calcul est prévu pour l'encart du tableur.
//
// Situation : fer dans un comprimé de complément alimentaire, complexe fer(II)–phénanthroline (≈ 510 nm, ε ≈ 11 000 L·mol⁻¹·cm⁻¹,
// soit ≈ 0,197 L/mg de fer pour 1 cm ; loi de Beer-Lambert vérifiée d'environ 0,4 à 4 mg/L : ISO 6332 et littérature).
// Protocole : le comprimé est dissous dans une fiole de 250 mL ; 5 mL de cette solution sont dilués dans une fiole de 100 mL ;
// on mesure l'absorbance A₀ et on lit c₀ (mg/L) sur la droite d'étalonnage. Masse de fer : m = c₀ × F × V, F = 100/5 = 20, V = 0,250 L.
//
// Le résultat dépend de 4 sources (modèle « produit », incertitudes relatives combinées en quadrature, sources supposées indépendantes) :
//  1. la droite d'étalonnage : u(c₀) = s/a × √(1/n + (c₀ − c̄)²/Sxx)   (ISO 8466-1 ; la covariance entre a et b est incluse
//     par cette formule : tirer a et b séparément surestimerait l'incertitude) ;
//  2. les préparations de l'échantillon (répétabilité) : s/(a√p), p préparations INDÉPENDANTES (nouvelle prise d'essai, nouvelle
//     dilution, cuve vidée). Hypothèse : une préparation de l'échantillon se disperse comme un étalon (même s). C'est une PRÉVISION
//     statistique, pas une prédiction de la prochaine mesure ;
//  3. la solution mère des étalons : erreur commune à TOUS les étalons, elle décale la pente et se reporte telle quelle, en relatif ;
//  4. les dilutions de l'échantillon (fiole 250 mL, pipette 5 mL, fiole 100 mL) : tolérances de la verrerie, loi rectangulaire u = t/√3.
// Les sources 1 et 2 reposent sur le même écart-type s, estimé avec n − 2 degrés de liberté : on les regroupe pour Welch-Satterthwaite.
// Les sources de type B sont supposées connues avec une infinité de degrés de liberté.
// Facteur d'élargissement : k = 2 (convention usuelle, ≈ 95 % si les degrés de liberté sont nombreux) ou facteur de Student
// t(97,5 % ; ν_eff), ν_eff arrondi à l'entier inférieur (GUM, G.4).
// Ne sont PAS dans le budget : la dissolution incomplète du comprimé, les interférences de la matrice, la variabilité entre comprimés
// (c'est la variabilité de fabrication, pas celle de la mesure).
// ====================================================
import { regression, fQuantile, rng, gauss } from './etalonnageModele.js';

export const NB = ' ';
export const COUL = { ech: '#ea580c', droite: '#2563eb', mere: '#7c3aed', dil: '#16a34a' };
export const NOMS_COURTS = { ech: 'préparations de l’échantillon', droite: 'droite d’étalonnage', mere: 'solution mère', dil: 'verrerie de dilution' };
export const nbf = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');

// ── Situation (valeurs de la classe : jeu fixe, reproductible) ──
export const ETIQUETTE = 14.0;                       // mg de fer par comprimé (étiquette)
export const SPEC = { min: 13.3, max: 14.7 };        // fourchette interne du fabricant (FICTIVE) : 14,0 mg ± 5 %
export const V_FIOLE = 0.250, V_PIP = 5, V_FILLE = 100, F_DIL = V_FILLE / V_PIP;   // L, mL, mL
export const PENTE_VRAIE = 0.197, ORD_VRAIE = 0.004, S_VRAI = 0.004;              // absorbance par mg/L, absorbance, absorbance
export const M_VRAIE = 13.5;                         // masse de fer « vraie » choisie par la simulation (inconnue en vrai)
export const ETALONS = [0.5, 1, 1.5, 2, 3, 4];       // mg/L
export const ABS_ETALONS = [0.099, 0.205, 0.306, 0.397, 0.596, 0.792];
export const A0 = 0.537;                             // absorbance de l'échantillon (une préparation)
export const GAMMES = { 4: [1, 2, 3, 4], 6: ETALONS, 8: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4] };

// ── Verrerie (tolérances classe A, ISO 648 / ISO 835 / ISO 1042) ──
export const PIPETTES = {
  graduee: { nom: 'Pipette graduée 5 mL', tol: 0.030 },   // ISO 835, classe A
  jaugee: { nom: 'Pipette jaugée 5 mL', tol: 0.015 },     // ISO 648, classe A
};
export const FIOLES = [{ nom: 'Fiole jaugée 250 mL', V: 250, tol: 0.15 }, { nom: 'Fiole jaugée 100 mL', V: 100, tol: 0.10 }];

// ── Solution mère des étalons ──
// « pesee » : sel de Mohr (NH₄)₂Fe(SO₄)₂·6H₂O pesé (≈ 70 mg, balance au 0,1 mg), pureté 99,0 à 101,0 %, fiole de 100 mL, puis
//            dilution au 1/10 (pipette jaugée 10 mL ± 0,02 mL et fiole 100 mL) → 10,0 mg/L de fer ; la pureté domine.
// « certifiee » : solution étalon commerciale de fer à 1000 mg/L, certificat ± 2 mg/L (k = 2), diluée deux fois au 1/10.
const r3 = t => t / Math.sqrt(3);
const urelPesee = Math.hypot(Math.SQRT2 * r3(0.1) / 70.2, r3(0.010), r3(0.10) / 100, r3(0.02) / 10, r3(0.10) / 100);
const urelCertif = Math.hypot(0.001, r3(0.02) / 10, r3(0.10) / 100, r3(0.02) / 10, r3(0.10) / 100);
export const MERES = {
  pesee: { nom: 'Sel de Mohr pesé au labo', urel: urelPesee },
  certifiee: { nom: 'Solution étalon certifiée', urel: urelCertif },
};

export const urelDilution = pip => Math.hypot(r3(PIPETTES[pip].tol) / V_PIP, ...FIOLES.map(f => r3(f.tol) / f.V));

// Facteur de Student bilatéral à 95 % : t² suit une loi de Fisher (1, ν)
export const student95 = nu => (!(nu > 0) ? NaN : nu > 1e6 ? 1.959964 : Math.sqrt(fQuantile(0.95, 1, nu)));

// Droite de la classe
export const REG = regression(ETALONS, ABS_ETALONS);
export const c0De = (A, reg = REG) => (A - reg.b) / reg.a;
export const masseDe = c0 => c0 * F_DIL * V_FIOLE;   // mg

// ── Budget complet ──
// o : { n (4|6|8), p (≥ 1), pipette, mere, k: 'deux'|'student', s?, a?, c0? }
// s, a, c0 : par défaut ceux de la classe ; la gamme n change 1/n, Sxx et les degrés de liberté, à dispersion s égale (prévision).
export function budget(o = {}) {
  const n = o.n || 6, p = Math.max(1, Math.round(o.p || 1)), pip = o.pipette || 'graduee', mere = o.mere || 'pesee';
  const s = o.s ?? REG.syx, a = o.a ?? REG.a, c0 = o.c0 ?? c0De(A0);
  const xs = o.xs || GAMMES[n];
  const nn = xs.length, mx = xs.reduce((t, v) => t + v, 0) / nn, Sxx = xs.reduce((t, v) => t + (v - mx) ** 2, 0);
  if (!(a > 0) || !(c0 > 0) || !(Sxx > 0) || nn < 3) return null;
  const m = masseDe(c0);
  const uDroite = s / a * Math.sqrt(1 / nn + (c0 - mx) ** 2 / Sxx) / c0;
  const uEch = s / (a * Math.sqrt(p)) / c0;
  const uMere = MERES[mere].urel, uDil = urelDilution(pip);
  const comps = [
    { id: 'ech', nom: 'Les préparations de l’échantillon', urel: uEch },
    { id: 'droite', nom: 'La droite d’étalonnage', urel: uDroite },
    { id: 'mere', nom: 'La solution mère des étalons', urel: uMere },
    { id: 'dil', nom: 'La verrerie de dilution', urel: uDil },
  ];
  const urel = Math.hypot(...comps.map(c => c.urel));
  const tot2 = urel * urel;
  comps.forEach(c => { c.part = c.urel * c.urel / tot2; c.u = c.urel * m; });
  const uReg = Math.hypot(uDroite, uEch), nuReg = nn - 2;
  const nuEff = Math.floor(urel ** 4 / (uReg ** 4 / nuReg));
  const kStudent = student95(nuEff);
  const k = o.k === 'student' ? kStudent : 2;
  const uc = urel * m, U = k * uc;
  return { m, c0, uc, urel, U, k, kStudent, nuEff, nuReg, comps, n: nn, p, s, a, mx, Sxx };
}

// ── Écriture du résultat : U à 2 chiffres significatifs, m au même rang ──
export function ecrire(m, U) {
  if (!(U > 0) || !Number.isFinite(m)) return null;
  const e = Math.floor(Math.log10(U)) - 1, d = Math.max(0, -e);
  const pas = 10 ** e, Ur = Math.round(U / pas) * pas, mr = Math.round(m / pas) * pas;
  return { m: mr, U: Ur, d, texte: `${nbf(mr, d)} ± ${nbf(Ur, d)}` };
}

// ── Décision par rapport à la fourchette ──
export function decision(m, U, spec = SPEC) {
  const lo = m - U, hi = m + U;
  if (lo >= spec.min && hi <= spec.max) return 'conforme';
  if (hi < spec.min || lo > spec.max) return 'nonConforme';
  return 'indecis';
}

// ── Groupes virtuels (Monte-Carlo du protocole entier) ──
// Chaque groupe refait TOUT : étalons (solution mère avec son erreur), absorbances bruitées, régression, p préparations de l'échantillon,
// verrerie avec un écart fixe à sa valeur nominale (tirée dans sa tolérance, loi rectangulaire), puis calcule SON résultat et SON U
// (avec sa propre dispersion s). opts.mereCommune : tous les groupes partagent la même solution mère (même erreur).
const rect = (r, t) => (2 * r() - 1) * t;
export function groupe(r, o, deltaMere) {
  const n = o.n || 6, p = Math.max(1, o.p || 1), xs = GAMMES[n];
  const dM = deltaMere ?? gauss(r) * MERES[o.mere || 'pesee'].urel;
  // concentrations réelles des étalons (le groupe croit avoir les valeurs nominales)
  const ys = xs.map(x => PENTE_VRAIE * x * (1 + dM) + ORD_VRAIE + gauss(r) * S_VRAI);
  const reg = regression(xs, ys);
  if (!reg || !(reg.a > 0)) return null;
  const vF = 250 + rect(r, FIOLES[0].tol), vP = V_PIP + rect(r, PIPETTES[o.pipette || 'graduee'].tol), vf = 100 + rect(r, FIOLES[1].tol);
  const cVraie = M_VRAIE / (vF / 1000) * vP / vf;   // mg/L réellement dans la cuve
  let somme = 0; for (let i = 0; i < p; i++) somme += PENTE_VRAIE * cVraie + ORD_VRAIE + gauss(r) * S_VRAI;
  const c0 = (somme / p - reg.b) / reg.a;
  const B = budget({ ...o, n, p, s: reg.syx, a: reg.a, c0 });
  if (!B) return null;
  return { m: B.m, U: B.U, couvre: Math.abs(B.m - M_VRAIE) <= B.U };
}

export function groupes(N, o, graine = 1) {
  const r = rng(graine);
  const dCommun = o.mereCommune ? gauss(r) * MERES[o.mere || 'pesee'].urel : undefined;
  const out = [];
  for (let i = 0; out.length < N && i < N * 3; i++) { const g = groupe(r, o, dCommun); if (g) out.push(g); }
  return out;
}
export const partCouverte = gs => (gs.length ? gs.filter(g => g.couvre).length / gs.length : NaN);
