// ====================================================
//  MODÈLE — SIM 379 : diagramme d'état, enthalpie de changement d'état, capacité thermique (TSTL, PCM, séquence 12).
//  Ammoniac NH₃ : diagramme (p, T) construit à partir de données tabulées (point triple, point critique, pression de vapeur
//  saturante d'Antoine, enthalpie de sublimation, pente de la courbe de fusion déduite de Clapeyron).
//  Cyclohexane C₆H₁₂ : courbe de chauffe sous 1,013 bar, du solide à sa température de fusion jusqu'à la vapeur à son ébullition.
//  Sources des valeurs (arrondies, annoncées dans le panneau d'hypothèses) : NIST Chemistry WebBook et tables usuelles.
// ====================================================
export const R = 8.314;
export const K0 = 273.15;

// ---------- Ammoniac ----------
export const NH3 = {
  nom: 'ammoniac', M: 17.03,
  Tt: 195.4, pt: 0.0606,          // point triple : K, bar
  Tc: 405.4, pc: 113.3,           // point critique : K, bar
  Teb: 239.8,                     // ébullition sous 1,013 bar (−33,3 °C)
  dsub: 31.2e3,                   // enthalpie molaire de sublimation près du point triple (J/mol)
  dfus: 5.65e3,                   // enthalpie molaire de fusion (J/mol)
  rhoS: 0.817, rhoL: 0.733,       // masses volumiques du solide et du liquide au point triple (g/cm³)
};
// pente de la courbe de fusion (Clapeyron) : dp/dT = ΔfusH / (T ΔV), en bar/K (positive : le solide est plus dense que le liquide)
export const penteFusion = (() => { const dV = NH3.M * (1 / NH3.rhoL - 1 / NH3.rhoS) * 1e-6; return NH3.dfus / (NH3.Tt * dV) / 1e5; })();

// Antoine (tables usuelles) : log10(p / kPa) = 6.67956 − 1002.711 / (T − 25.215), valable de 190 K à 333 K.
const pAntoine = T => Math.pow(10, 6.67956 - 1002.711 / (T - 25.215)) / 100;
// Raccord : facteur correctif nul dans le domaine de validité, qui fait passer la courbe exactement par le point triple et le point critique.
const fT = NH3.pt / pAntoine(NH3.Tt), fC = NH3.pc / pAntoine(NH3.Tc);
export function pSat(T) {
  let f = 1;
  if (T < 215) { const s = Math.max(0, (215 - T) / (215 - NH3.Tt)); f = 1 + (fT - 1) * s * s; }
  if (T > 333) { const s = Math.min(1, (T - 333) / (NH3.Tc - 333)); f = 1 + (fC - 1) * s * s; }
  return pAntoine(T) * f;
}
export const pSub = T => NH3.pt * Math.exp(-NH3.dsub / R * (1 / T - 1 / NH3.Tt));
export const TSub = p => 1 / (1 / NH3.Tt - Math.log(p / NH3.pt) * R / NH3.dsub);      // réciproque de pSub
export const TFus = p => NH3.Tt + (p - NH3.pt) / penteFusion;
// température d'ébullition sous la pression p (réciproque de pSat, par dichotomie)
export function TEb(p) { let a = NH3.Tt, b = NH3.Tc; if (p <= NH3.pt) return NH3.Tt; if (p >= NH3.pc) return NH3.Tc; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (pSat(m) < p) a = m; else b = m; } return (a + b) / 2; }

export const ETATS = { solide: 'solide', liquide: 'liquide', gaz: 'gaz', super: 'fluide supercritique' };
// état de l'ammoniac à T (K) et p (bar)
export function etat(T, p) {
  if (p < NH3.pt) return T < NH3.Tt && p > pSub(T) ? 'solide' : 'gaz';
  if (T < TFus(p)) return 'solide';
  if (T >= NH3.Tc && p >= NH3.pc) return 'super';
  if (T >= NH3.Tc) return 'gaz';
  return p > pSat(T) ? 'liquide' : 'gaz';
}
// point proche d'une courbe d'équilibre (écart relatif sur log p ou en température) : deux états coexistent
export function surCourbe(T, p, tolLog = 0.035, tolT = 1.5) {
  const lp = Math.log10(p);
  if (T < NH3.Tt && Math.abs(lp - Math.log10(pSub(T))) < tolLog) return 'sublimation';
  if (p >= NH3.pt && Math.abs(T - TFus(p)) < tolT) return 'fusion';
  if (T >= NH3.Tt && T <= NH3.Tc && Math.abs(lp - Math.log10(pSat(T))) < tolLog) return 'vaporisation';
  return null;
}

// ---------- Changements d'état ----------
// [départ, arrivée, signe de ΔH (+1 : énergie reçue par le corps, −1 : énergie cédée)]
export const CHANGEMENTS = {
  fusion: ['solide', 'liquide', 1], solidification: ['liquide', 'solide', -1],
  vaporisation: ['liquide', 'gaz', 1], liquefaction: ['gaz', 'liquide', -1],
  sublimation: ['solide', 'gaz', 1], condensation: ['gaz', 'solide', -1],
};
export const NOM_CH = { fusion: 'fusion', solidification: 'solidification', vaporisation: 'vaporisation', liquefaction: 'liquéfaction', sublimation: 'sublimation', condensation: 'condensation' };
export const changement = (a, b) => Object.keys(CHANGEMENTS).find(k => CHANGEMENTS[k][0] === a && CHANGEMENTS[k][1] === b) || null;

// ---------- Cyclohexane : courbe de chauffe sous 1,013 bar ----------
export const CY = {
  nom: 'cyclohexane', M: 84.16,
  Tfus: 6.5, Teb: 80.7,            // °C
  Lfus: 31.8e3, Lvap: 356e3,       // J/kg (2,68 kJ/mol et 29,97 kJ/mol divisés par M)
  c: 1850,                         // J·kg⁻¹·K⁻¹, liquide, supposée constante
};
// énergies (J) des trois étapes pour une masse m (kg) : fusion, chauffage du liquide, vaporisation
export const etapesChauffe = m => [m * CY.Lfus, m * CY.c * (CY.Teb - CY.Tfus), m * CY.Lvap];
// état du système après avoir reçu l'énergie E (J) : température (°C), fractions de solide, liquide et gaz, étape (0, 1, 2, 3 = fini)
export function chauffe(m, E) {
  const [E1, E2, E3] = etapesChauffe(m);
  if (E <= 0) return { T: CY.Tfus, s: 1, l: 0, g: 0, etape: 0 };
  if (E < E1) return { T: CY.Tfus, s: 1 - E / E1, l: E / E1, g: 0, etape: 0 };
  if (E < E1 + E2) return { T: CY.Tfus + (E - E1) / (m * CY.c), s: 0, l: 1, g: 0, etape: 1 };
  if (E < E1 + E2 + E3) { const x = (E - E1 - E2) / E3; return { T: CY.Teb, s: 0, l: 1 - x, g: x, etape: 2 }; }
  return { T: CY.Teb, s: 0, l: 0, g: 1, etape: 3 };
}
// énergie (J) pour passer d'un état A à un état B du cyclohexane, entre Tfus et Teb ; positions : {phase:'s'|'l'|'g', T}
export function energieEntre(m, A, B) {
  const pos = X => X.phase === 's' ? 0 : X.phase === 'g' ? m * (CY.Lfus + CY.c * (CY.Teb - CY.Tfus) + CY.Lvap) : m * (CY.Lfus + CY.c * (X.T - CY.Tfus));
  return pos(B) - pos(A);
}

// ---------- Tirages des défis ----------
const tire = (t, r = Math.random) => t[Math.floor(r() * t.length)];
// défi « état » : un point (T en °C entier, p en bar d'une échelle ronde) assez loin des courbes pour être lu sans ambiguïté
export const P_DEFI = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
export function tirageDefiEtat(r = Math.random) {
  for (;;) {
    const p = tire(P_DEFI, r), Tc = Math.round(-110 + r() * 350), T = Tc + K0, e = etat(T, p);
    const loin = !surCourbe(T, p, 0.25, 8) && Math.abs(T - NH3.Tc) > 6 && !(Math.abs(Math.log10(p / NH3.pc)) < 0.15 && T > NH3.Tc - 10);
    if (loin) return { Tc, p, etat: e };
  }
}
// défi « énergie » : transformation du cyclohexane, ΔH (kJ) avec son signe
export const CAS_ENERGIE = [
  { id: 'fondre-chauffer', A: { phase: 's' }, B: { phase: 'l', T: 0 }, txt: (T) => `du solide à ${CY.Tfus.toString().replace('.', ',')} °C au liquide à ${T} °C` },
  { id: 'chauffer-vaporiser', A: { phase: 'l', T: 0 }, B: { phase: 'g' }, txt: (T) => `du liquide à ${T} °C à la vapeur à ${CY.Teb.toString().replace('.', ',')} °C` },
  { id: 'liquefier-refroidir', A: { phase: 'g' }, B: { phase: 'l', T: 0 }, txt: (T) => `de la vapeur à ${CY.Teb.toString().replace('.', ',')} °C au liquide à ${T} °C` },
  { id: 'refroidir-solidifier', A: { phase: 'l', T: 0 }, B: { phase: 's' }, txt: (T) => `du liquide à ${T} °C au solide à ${CY.Tfus.toString().replace('.', ',')} °C` },
];
export function tirageDefiEnergie(r = Math.random) {
  const cas = tire(CAS_ENERGIE, r), m = tire([50, 80, 100, 120, 150, 200, 250, 300], r), T = tire([15, 20, 25, 30, 40, 50, 60, 70], r);
  const fix = X => X.phase === 'l' ? { ...X, T } : X;
  const A = fix(cas.A), B = fix(cas.B);
  return { cas, m, T, A, B, dH: energieEntre(m / 1000, A, B) / 1000 };
}
