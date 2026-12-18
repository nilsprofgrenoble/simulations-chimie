// ====================================================
//  Modèle de la simulation 448 « Adhérence : mécanismes, tests et rupture adhésive ou cohésive » (BTS Métiers de la chimie, Formulation).
//  MODÈLE ILLUSTRATIF (valeurs fictives, ordres de grandeur) : un revêtement (ou une colle) sur un support a
//    • une résistance d’adhésion A (MPa) : forces à l’interface, selon le support, sa préparation et la mise en œuvre ;
//    • une résistance de cohésion C (MPa) : solidité du film lui-même, selon la cuisson (réticulation) et le plastifiant ;
//    • une résistance du support S (MPa).
//  Le maillon le plus faible cède : rupture adhésive (A), cohésive (C) ou du support (S), sous la contrainte σ = min(A, C, S).
//  Effets qualitatifs repris du référentiel et du manuel de formulation (Antzoulatos, Éduscol, notions seulement) : contact intime et propreté,
//  mouillage, ancrage dans les aspérités, cuisson qui renforce la cohésion mais réduit l’adhérence, plastifiant qui diminue la cohésion.
//  Énergies de surface des supports (mN/m) : ordres de grandeur usuels (polyéthylène ≈ 31 ; acier propre, verre : élevées).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const GAMMA_COLLE = 42;                              // tension superficielle du produit liquide (mN/m), fictive
export const SUPPORTS = {
  acier: { nom: 'acier', gamma: 45, A0: 8, S: 200, couleur: '#94a3b8', rugueux: false, note: 'métal : énergie de surface élevée une fois propre' },
  bois: { nom: 'bois', gamma: 45, A0: 6, S: 3.5, couleur: '#d6a76c', rugueux: true, note: 'poreux et rugueux : ancrage mécanique' },
  beton: { nom: 'béton', gamma: 45, A0: 6, S: 2.2, couleur: '#a8a29e', rugueux: true, note: 'sa propre cohésion est faible (quelques MPa)' },
  pe: { nom: 'polyéthylène', gamma: 31, A0: 7, S: 15, couleur: '#e0f2fe', rugueux: false, note: 'énergie de surface basse (≈ 31 mN/m)' },
};
export const ORDRE_SUPPORTS = ['acier', 'bois', 'beton', 'pe'];
export const PREPARATIONS = {
  gras: { nom: 'gras, poussiéreux', f: 0.2 },
  degraisse: { nom: 'dégraissé', f: 0.75 },
  poncé: { nom: 'dégraissé et poncé', f: 1 },
  traite: { nom: 'dégraissé, poncé + primaire (ou traitement corona)', f: 1.25 },
};
export const ORDRE_PREP = ['gras', 'degraisse', 'poncé', 'traite'];
export const CUISSONS = {
  sous: { nom: 'trop courte (film mou)', c: 0.3, a: 1.0 },
  normale: { nom: 'normale', c: 1.0, a: 1.0 },
  sur: { nom: 'trop longue ou trop chaude', c: 1.15, a: 0.45 },
};
export const ORDRE_CUISSON = ['sous', 'normale', 'sur'];
export const C0 = 9;                                        // cohésion du film bien cuit, sans plastifiant (MPa)
export const D_PLOT = 20;                                   // diamètre du plot d’arrachement (mm)

// facteur de mouillage : le liquide s’étale si γ(support) ≥ γ(liquide) ; sinon le contact est imparfait
export function mouillage(gSupport, gLiquide = GAMMA_COLLE) {
  if (gSupport >= gLiquide) return 1;
  return Math.max(0.1, 1 - 0.075 * (gLiquide - gSupport));
}
export const gammaEffectif = (sup, prep) => (sup === 'pe' && prep === 'traite' ? 52 : SUPPORTS[sup].gamma);

// résistances (MPa) pour une formulation et une mise en œuvre
export function resistances({ sup = 'acier', prep = 'poncé', cuisson = 'normale', plast = 0 }) {
  const S0 = SUPPORTS[sup], P = PREPARATIONS[prep], K = CUISSONS[cuisson];
  // ponçage : ancrage ; sur support déjà rugueux, il compte peu ; sur PE, seul le traitement change l’énergie de surface
  const A = S0.A0 * P.f * mouillage(gammaEffectif(sup, prep)) * K.a * (1 + 0.6 * plast);
  const C = C0 * K.c * Math.max(0.05, 1 - 2.6 * plast);
  return { A, C, S: S0.S };
}
// essai d’arrachement : contrainte et nature de la rupture
export function rupture(r) {
  const m = Math.min(r.A, r.C, r.S);
  const type = m === r.S ? 'support' : m === r.C ? 'cohesive' : 'adhesive';
  return { sigma: m, type };
}
export const NOM_RUPTURE = { adhesive: 'adhésive (à l’interface)', cohesive: 'cohésive (dans le film)', support: 'dans le support' };
export const surfacePlot = (d = D_PLOT) => Math.PI * d * d / 4;           // mm²
export const forcePlot = (sigma, d = D_PLOT) => sigma * surfacePlot(d);  // N (MPa × mm²)
export const sigmaDeF = (F, d = D_PLOT) => F / surfacePlot(d);             // MPa

// quadrillage (classes 0 à 5, comme l’échelle normalisée : 0 = aucun carré détaché, 5 = plus de 65 % détachés) — seuils fictifs
export function classeQuadrillage(r) {
  const m = Math.min(r.A, r.C);
  return m >= 6 ? 0 : m >= 4.5 ? 1 : m >= 3 ? 2 : m >= 2 ? 3 : m >= 1 ? 4 : 5;
}
export const PART_CLASSE = [0, 0.04, 0.1, 0.25, 0.5, 0.8];                // part des carrés détachés (illustratif)
// pelage d’une bande souple (N/cm de largeur), modèle illustratif
export const pelage = r => 0.8 * Math.min(r.A, r.C, r.S);

// ---------- parcours ----------
export const PARC_F = 1570;                                 // N, force d’arrachement mesurée (plot de 20 mm)
export const parcSigma = () => sigmaDeF(PARC_F);            // ≈ 5,0 MPa
export const PARC_PEL = { b: 25, F: 11 };                   // largeur (mm), force moyenne du plateau (N)
export const parcPelage = () => PARC_PEL.F / (PARC_PEL.b / 10); // N/cm

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « arrachement » : force lue, diamètre du plot ; réponse σ (MPa)
export function tirageArrachement(r) {
  const d = pick(r, [14, 20, 50]), sigma = pick(r, [1.2, 1.8, 2.5, 3.4, 4.6, 6.2, 7.5]);
  const F = Math.round(forcePlot(sigma, d) / 10) * 10;
  return { d, F, vrai: sigmaDeF(F, d) };
}
// défi « diagnostic » : une situation, on choisit le remède
export const DIAGNOSTICS = [
  { id: 'gras', cas: { sup: 'acier', prep: 'gras', cuisson: 'normale', plast: 0 }, bonne: 'preparer' },
  { id: 'pe', cas: { sup: 'pe', prep: 'poncé', cuisson: 'normale', plast: 0 }, bonne: 'traiter' },
  { id: 'sous', cas: { sup: 'acier', prep: 'poncé', cuisson: 'sous', plast: 0 }, bonne: 'cuire' },
  { id: 'plast', cas: { sup: 'acier', prep: 'poncé', cuisson: 'normale', plast: 0.25 }, bonne: 'plastifiant' },
  { id: 'sur', cas: { sup: 'acier', prep: 'poncé', cuisson: 'sur', plast: 0 }, bonne: 'moinscuire' },
  { id: 'beton', cas: { sup: 'beton', prep: 'poncé', cuisson: 'normale', plast: 0 }, bonne: 'support' },
];
export const REMEDES = {
  preparer: 'Dégraisser et poncer le support avant l’application',
  traiter: 'Traiter la surface (corona, flammage ou primaire) pour la rendre mouillable',
  cuire: 'Respecter la durée et la température de cuisson (film mieux réticulé)',
  plastifiant: 'Diminuer la quantité de plastifiant dans la formule',
  moinscuire: 'Réduire la cuisson : le film trop réticulé n’adhère plus assez',
  support: 'Rien à corriger dans le revêtement : c’est le support qui a cédé',
};
export function tirageDiagnostic(r) { return pick(r, DIAGNOSTICS); }

// courbe de pelage simulée : montée puis plateau à Fp (N) avec fluctuations reproductibles ; u : déplacement relatif (0 à 1)
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const courbePelage = (Fp, u) => { if (u <= 0) return 0; const monte = Math.min(1, u / 0.08); return Fp * monte * (1 + 0.08 * Math.sin(u * 90) + 0.05 * (rnd0(Math.floor(u * 200)) - 0.5)); };
