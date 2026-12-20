// ════════════════════════════════════════════════════════════════════════════
//  Modèle de la simulation 464 « Parois et isolation : flux thermique, résistance thermique et conductivité » (Tle STI2D).
//  Fonctions pures, testées par sti2dParoisModele.test.mjs. Aucune dépendance au navigateur.
//
//  Programme (annexe 3, terminale STI2D, « Énergie interne », capacités exigibles, texte du BO) :
//   « Définir le flux thermique à travers une paroi comme un débit d’énergie équivalent à une puissance. »
//   « Calculer le flux thermique à travers une paroi. »
//   « Exploiter la relation entre flux thermique à travers une paroi en régime permanent, résistance thermique et écart de température. »
//   « Relier qualitativement l’augmentation de la résistance thermique d’une paroi à la diminution du flux thermique la traversant pour un même écart de température. »
//   « Calculer la valeur de la résistance thermique d’une paroi à partir de son épaisseur et de la conductivité thermique du matériau. »
//   « Calculer la résistance thermique d’une paroi composée de plusieurs couches de matériaux différents. »
//   « Déterminer expérimentalement la résistance thermique d’une paroi. »
//
//  Hypothèses : régime permanent ; paroi plane, l’énergie la traverse perpendiculairement à ses faces ; conductivité constante ;
//  faces de la paroi à la température de l’air (échanges par convection et rayonnement avec l’air négligés : le programme ne les cite pas) ;
//  ni fenêtre, ni pont thermique, ni fuite d’air. Notations : Φ (W), ΔT = T_int − T_ext (K ou °C), R_th (K·W⁻¹), e (m), λ (W·m⁻¹·K⁻¹), S (m²).
// ════════════════════════════════════════════════════════════════════════════

export const NB = '\u00a0';

// Tableau de conductivités : valeurs TYPIQUES (elles varient d’un produit à l’autre : chanvre 0,038 à 0,042 ; polystyrène 0,030 à 0,038…).
// Sources : fiches techniques de fabricants et tableaux des services de l’État (laine de chanvre 0,039 à 0,042 ; béton de chanvre 0,06 à 0,15) ;
// les autres valeurs sont celles déjà utilisées sur le site (simulations 31 et 235).
export const MATERIAUX = {
  chanvre:     { nom: 'Laine de chanvre',      court: 'chanvre',    lam: 0.040, coul: '#e7cf8a', fonce: '#a16207', isolant: true },
  verre:       { nom: 'Laine de verre',        court: 'laine de verre', lam: 0.035, coul: '#fde68a', fonce: '#b45309', isolant: true },
  polystyrene: { nom: 'Polystyrène expansé',   court: 'polystyrène', lam: 0.035, coul: '#e0f2fe', fonce: '#0369a1', isolant: true },
  betonChanvre:{ nom: 'Béton de chanvre',      court: 'béton de chanvre', lam: 0.070, coul: '#d6c7a1', fonce: '#78716c', isolant: true },
  bois:        { nom: 'Bois (résineux)',       court: 'bois',       lam: 0.13,  coul: '#d4a373', fonce: '#7c4a1e', isolant: false },
  platre:      { nom: 'Plaque de plâtre',      court: 'plâtre',     lam: 0.25,  coul: '#e7e5e4', fonce: '#57534e', isolant: false },
  verreVitre:  { nom: 'Verre (vitrage)',       court: 'verre',      lam: 1.0,   coul: '#bfdbfe', fonce: '#1d4ed8', isolant: false },
  beton:       { nom: 'Béton',                 court: 'béton',      lam: 1.75,  coul: '#cbd5e1', fonce: '#475569', isolant: false },
};
export const ISOLANTS = ['chanvre', 'verre', 'polystyrene', 'betonChanvre'];

// ── Relations du programme ──
export const rCouche = (eM, lam, S) => (eM > 0 && lam > 0 && S > 0 ? eM / (lam * S) : NaN);   // R_th = e / (λ·S), e en m
export const flux = (dT, R) => (R > 0 ? dT / R : NaN);                                           // Φ = ΔT / R_th
export const energie = (phi, dtS) => phi * dtS;                                                   // E = Φ × Δt (J si Δt en s)

// Paroi composée : couches [{ mat, e (en cm) }], surface S (m²), températures (°C)
export function paroi({ couches, S, Ti, Te }) {
  const L = couches.filter(c => c.e > 0).map(c => {
    const m = MATERIAUX[c.mat];
    return { ...c, nom: m.nom, lam: m.lam, coul: m.coul, fonce: m.fonce, R: rCouche(c.e / 100, m.lam, S) };
  });
  const R = L.reduce((a, c) => a + c.R, 0), dT = Ti - Te, phi = L.length ? flux(dT, R) : NaN;
  return { L, R, dT, phi, S, Ti, Te, kWhJour: isFinite(phi) ? phi * 24 / 1000 : NaN };
}

// ── Situation du parcours 1 : un mur de Tiny House (valeurs rondes, annoncées comme un exemple) ──
export const P1 = { S: 10, Ti: 19, Te: 4, eChanvre: 10, eBois: 2 };
export const P1_ISO = [{ mat: 'chanvre', e: P1.eChanvre }];
export const P1_COMPLET = [{ mat: 'bois', e: P1.eBois }, { mat: 'chanvre', e: P1.eChanvre }, { mat: 'bois', e: P1.eBois }];   // lambris, isolant, bardage
export const R_BOIS_ARRONDI = 0.015;   // R_th d’une planche de 2 cm sur 10 m², donnée arrondie dans l’énoncé (valeur exacte 0,0154)

// ── Expérience de la boîte (parcours 2 et onglet « Mesurer » de l’exploration) ──
// Boîte cubique en panneaux isolants ; résistance chauffante alimentée sous U, parcourue par I ; deux thermomètres.
// Modèle de la montée en température (observée, pas exigible) : T_int(t) = T_ext + Φ·R_mes·(1 − exp(−t/τ)), τ = constante de temps de la boîte.
// La valeur « mesurée » est volontairement un peu plus faible que la valeur calculée par e / (λ·S) : arêtes et joints laissent passer plus d’énergie
// que le calcul pour 6 faces planes (facteur FUITES, annoncé dans les hypothèses comme un choix de la simulation, pas une loi).
export const BOITE = { cote: 0.30, e: 0.03, mat: 'chanvre', U: 12.0, I: 1.00, Te: 20.0, tau: 25, duree: 150 };   // côté en m (S = 6 × côté²), e en m, τ et durée en min
export const FUITES = 0.94;
export const surfaceBoite = cote => 6 * cote * cote;
export function boite({ cote = BOITE.cote, e = BOITE.e, mat = BOITE.mat, U = BOITE.U, I = BOITE.I, Te = BOITE.Te, tau = BOITE.tau } = {}) {
  const S = surfaceBoite(cote), lam = MATERIAUX[mat].lam, Rcalc = rCouche(e, lam, S), Rmes = Rcalc * FUITES, P = U * I;
  const dTinf = P * Rmes;
  const T = tMin => Te + dTinf * (1 - Math.exp(-Math.max(0, tMin) / tau));
  return { S, lam, Rcalc, Rmes, P, dTinf, Tinf: Te + dTinf, T, tau, Te };
}
// Régime permanent « atteint » quand l’écart restant est inférieur à 1 % : t ≥ τ·ln(100)
export const tPermanent = tau => tau * Math.log(100);

// ── Nombres en français ──
export function cs(x, n = 2) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const p = Number(Number(x).toPrecision(n));
  const ent = Math.floor(Math.log10(Math.abs(p)));
  const d = Math.max(0, n - 1 - ent);
  return p.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(p) >= 10000 });
}
export const nbf = (x, d) => (isFinite(x) ? Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');

// ── Défis : valeurs tirées au hasard, bornées (rnd injectable pour les tests) ──
const tire = (t, rnd) => t[Math.floor(rnd() * t.length) % t.length];
export function tirageMur(rnd = Math.random) {
  const iso = tire(ISOLANTS, rnd), S = tire([8, 10, 12, 15, 20], rnd), eIso = tire([8, 10, 12, 14, 16, 20], rnd), eBois = tire([1.5, 2, 2.5], rnd);
  const Ti = tire([19, 20], rnd), Te = tire([-5, -2, 0, 3, 5], rnd);
  const couches = [{ mat: 'platre', e: 1.3 }, { mat: iso, e: eIso }, { mat: 'bois', e: eBois }];
  const p = paroi({ couches, S, Ti, Te });
  return { iso, S, eIso, eBois, Ti, Te, couches, R: p.R, phi: p.phi, Rs: p.L.map(c => c.R) };
}
export function tirageMesure(rnd = Math.random) {
  for (let k = 0; k < 200; k++) {   // écart final lisible sur le graphique : entre 8 et 40 °C
    const cote = tire([0.25, 0.30, 0.40], rnd), e = tire([0.02, 0.03, 0.04], rnd), mat = tire(['chanvre', 'polystyrene', 'verre'], rnd);
    const U = tire([6.0, 9.0, 12.0], rnd), I = tire([0.50, 0.80, 1.00], rnd);
    const b = boite({ cote, e, mat, U, I });
    if (b.dTinf >= 8 && b.dTinf <= 40) return { cote, e, mat, U, I, ...b };
  }
  return { ...BOITE, ...boite() };
}
