// Modèle de la simulation 423 « Dissoudre : solvants et solubilité » (première STL, PCM).
// Données de tables arrondies ; solubilités exprimées par litre d'eau (approximation : volume de la solution ≈ volume d'eau).
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');

// solvants usuels : polarité (qualitative) et liaisons hydrogène possibles
export const SOLVANTS = [
  { id: 'eau', nom: 'eau', f: 'H₂O', polaire: true, protique: true, miscibleEau: true },
  { id: 'ethanol', nom: 'éthanol', f: 'C₂H₅OH', polaire: true, protique: true, miscibleEau: true },
  { id: 'acetEth', nom: 'éthanoate d’éthyle', f: 'C₄H₈O₂', polaire: true, peuPolaire: true, protique: false, miscibleEau: false },
  { id: 'dichloro', nom: 'dichlorométhane', f: 'CH₂Cl₂', polaire: true, peuPolaire: true, protique: false, miscibleEau: false },
  { id: 'heptane', nom: 'heptane', f: 'C₇H₁₆', polaire: false, protique: false, miscibleEau: false },
  { id: 'toluene', nom: 'toluène', f: 'C₇H₈', polaire: false, protique: false, miscibleEau: false },
];
export const solvant = id => SOLVANTS.find(s => s.id === id) || SOLVANTS[0];

// solutés de la scène de dissolution
export const SOLUTES = [
  { id: 'kcl', nom: 'chlorure de potassium', f: 'KCl', ionique: true, ions: [['K⁺', 1, +1], ['Cl⁻', 1, -1]], eq: 'KCl(s) → K⁺(aq) + Cl⁻(aq)', M: 74.6, sEau: 340 },
  { id: 'k2so4', nom: 'sulfate de potassium', f: 'K₂SO₄', ionique: true, ions: [['K⁺', 2, +1], ['SO₄²⁻', 1, -2]], eq: 'K₂SO₄(s) → 2 K⁺(aq) + SO₄²⁻(aq)', M: 174.3, sEau: 111 },
  { id: 'saccharose', nom: 'saccharose', f: 'C₁₂H₂₂O₁₁', ionique: false, ions: [], eq: 'C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq)', M: 342.3, sEau: 2000 },
];
export const solute = id => SOLUTES.find(s => s.id === id) || SOLUTES[0];
// soluble dans le solvant ? (règle qualitative : ionique ou très polaire → solvant polaire protique)
// Les solutés de la liste (sels, saccharose) sont très polaires : seule l'eau les dissout notablement (le saccharose est quasi insoluble dans l'éthanol et l'éthanoate d'éthyle).
export const sedissout = (s, sv) => sv.id === 'eau';

// bilan de matière d'une dissolution totale : concentrations des ions (mol/L)
export function concentrationsIons(s, n, VL) { return s.ions.map(([io, k]) => [io, k * n / VL]); }

// ----- solubilité du nitrate de potassium en fonction de la température (g pour 100 mL d'eau, valeurs de tables arrondies) -----
export const KNO3 = { M: 101.1, T: [0, 10, 20, 30, 40, 50, 60, 70, 80], s: [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169] };
export function sKNO3(T) {            // interpolation linéaire, g pour 100 mL d'eau
  const t = Math.max(0, Math.min(80, T)), i = Math.min(7, Math.floor(t / 10)), f = (t - KNO3.T[i]) / 10;
  return KNO3.s[i] + f * (KNO3.s[i + 1] - KNO3.s[i]);
}
export const sMassique = T => sKNO3(T) * 10;            // g/L d'eau
export const sMolaire = T => sMassique(T) / KNO3.M;      // mol/L
// état d'un mélange : masse m (g) dans V (mL) d'eau à T
export function etat(m, VmL, T) {
  const max = sKNO3(T) * VmL / 100, dissous = Math.min(m, max);
  return { max, dissous, depot: Math.max(0, m - max), sature: m >= max - 1e-9 };
}
// masse de cristaux formés en refroidissant une solution saturée de T1 à T2 (V mL d'eau)
export const cristaux = (VmL, T1, T2) => Math.max(0, (sKNO3(T1) - sKNO3(T2)) * VmL / 100);

// ----- acide salicylique : influence du pH (modèle : seule la forme acide a une solubilité limitée) -----
export const SALI = { pKa: 3.0, s0: 2.2, M: 138.1, sMax: 200 };     // s0 : solubilité de la forme acide (g/L, 25 °C)
export function sSali(pH) { return Math.min(SALI.sMax, SALI.s0 * (1 + 10 ** (pH - SALI.pKa))); }
export const fractionBasique = pH => 1 / (1 + 10 ** (SALI.pKa - pH));

// ----- défis -----
const tire = (t, R) => t[Math.floor(R() * t.length)];
// défi « saturée ou non ? » : masse, volume, température tirés ; l'élève dit si tout se dissout et calcule la masse déposée
export function tirageDefi(R = Math.random) {
  for (let k = 0; k < 100; k++) {
    const T = tire([10, 20, 30, 40, 50, 60], R), V = tire([50, 100, 200], R), m = tire([10, 20, 30, 40, 60, 80, 100, 150], R);
    const e = etat(m, V, T);
    if (Math.abs(m - e.max) < 3 * V / 100 + 0.5) continue;   // trop proche de la limite : une lecture de courbe à ± 3 g pour 100 mL doit suffire
    if (e.depot > 0 && Math.abs(e.max - e.depot) < 3 * V / 100 + 1) continue;   // masse dissoute ≈ masse déposée : le piège « masse dissoute » serait indiscernable
    return { T, V, m, rep: '', depotRep: '' };
  }
  return { T: 20, V: 100, m: 50, rep: '', depotRep: '' };
}
export function diagDefi(d, x) {
  const e = etat(d.m, d.V, d.T), bon = e.depot > 0 ? 'sature' : 'non';
  if (!d.rep) return { ok: false, msg: 'Dites d’abord si la solution est saturée.' };
  if (d.rep !== bon) return { ok: false, msg: bon === 'sature' ? `La masse maximale dissoute vaut ${nbf(e.max, 1)} g : elle est dépassée, il reste du solide.` : `Jusqu’à ${nbf(e.max, 1)} g peuvent se dissoudre : tout se dissout.` };
  if (bon === 'non') return { ok: true, msg: `✓ Non saturée : ${d.m} g < ${nbf(e.max, 1)} g, tout se dissout.` };
  if (!Number.isFinite(x)) return { ok: false, msg: 'Saturée, c’est juste. Donnez maintenant la masse de solide non dissous (en g).' };
  const tolL = Math.max(1, 3 * d.V / 100);   // s est LUE sur la courbe : ± 3 g pour 100 mL
  if (Math.abs(x - e.depot) <= tolL) return { ok: true, msg: `✓ Saturée : environ ${nbf(e.depot, 1)} g restent au fond (s ≈ ${nbf(sKNO3(d.T), 1)} g pour 100 mL à ${d.T} °C).` };
  if (Math.abs(x - e.max) <= 0.5) return { ok: false, msg: 'C’est la masse qui se dissout : la masse déposée est ce qui dépasse.' };
  const sLu = (d.m - x) * 100 / d.V;
  if (x >= 0 && x < d.m && Math.abs(sLu - sKNO3(d.T)) < 15) return { ok: false, msg: `Votre réponse correspond à s ≈ ${nbf(sLu, 1)} g pour 100 mL ; à ${d.T} °C, la courbe donne une valeur ${sLu > sKNO3(d.T) ? 'plus petite' : 'plus grande'} : relisez la courbe à la verticale de ${d.T} °C.` };
  return { ok: false, msg: `Lisez s à ${d.T} °C sur la courbe (en g pour 100 mL), puis masse dissoute = s × ${d.V} divisé par 100, et masse déposée = ${d.m} g − masse dissoute.` };
}

// défi « quel solvant ? » : eau (polaire) ou heptane (apolaire)
export const SOLUTES_DEFI = [
  { nom: 'chlorure de potassium KCl (solide ionique)', bon: 'eau' }, { nom: 'sulfate de potassium K₂SO₄ (solide ionique)', bon: 'eau' },
  { nom: 'saccharose (sucre, nombreux groupes –OH)', bon: 'eau' }, { nom: 'urée CH₄N₂O (groupes –NH₂ et C=O)', bon: 'eau' },
  { nom: 'paraffine (alcanes à très longue chaîne)', bon: 'heptane' }, { nom: 'huile d’olive (longues chaînes carbonées)', bon: 'heptane' },
  { nom: 'naphtalène C₁₀H₈ (uniquement C et H)', bon: 'heptane' }, { nom: 'cire d’abeille (longues chaînes carbonées)', bon: 'heptane' },
];
export function tirageSolvant(R = Math.random, avant = null) { let k = Math.floor(R() * SOLUTES_DEFI.length); if (k === avant) k = (k + 1) % SOLUTES_DEFI.length; return { k, rep: '' }; }
export function diagSolvant(d) {
  const s = SOLUTES_DEFI[d.k];
  if (!d.rep) return { ok: false, msg: 'Choisissez un solvant.' };
  if (d.rep === s.bon) return { ok: true, msg: s.bon === 'eau' ? '✓ Eau : soluté ionique ou polaire, interactions fortes avec l’eau polaire.' : '✓ Heptane : soluté apolaire, seules des interactions de Van der Waals, comme avec l’heptane.' };
  return { ok: false, msg: s.bon === 'eau' ? 'Ce soluté est ionique ou porte des groupes polaires : il faut un solvant polaire.' : 'Ce soluté n’a que des chaînes carbonées : il est hydrophobe, il faut un solvant apolaire.' };
}
