// ====================================================
//  MODÈLE — SIM 380 : enthalpie standard de réaction (loi de Hess) et pouvoir calorifique (TSTL, PCM, séquence 12).
//  Enthalpies standard de formation à 298 K (kJ/mol), valeurs des tables (NIST Chemistry WebBook) arrondies au dixième.
// ====================================================
export const ESP = {
  C2H2: { f: 'C₂H₂(g)', nom: 'éthyne', dfH: 226.7, M: 26.04 },
  C5H12: { f: 'C₅H₁₂(l)', nom: 'pentane', dfH: -173.5, M: 72.15 },
  H2: { f: 'H₂(g)', nom: 'dihydrogène', dfH: 0, M: 2.016 },
  O2: { f: 'O₂(g)', nom: 'dioxygène', dfH: 0, M: 32.00 },
  N2: { f: 'N₂(g)', nom: 'diazote', dfH: 0, M: 28.02 },
  CO2: { f: 'CO₂(g)', nom: 'dioxyde de carbone', dfH: -393.5, M: 44.01 },
  H2Og: { f: 'H₂O(g)', nom: 'eau (vapeur)', dfH: -241.8, M: 18.02 },
  H2Ol: { f: 'H₂O(l)', nom: 'eau (liquide)', dfH: -285.8, M: 18.02 },
  CaCO3: { f: 'CaCO₃(s)', nom: 'carbonate de calcium', dfH: -1206.9, M: 100.09 },
  CaO: { f: 'CaO(s)', nom: 'oxyde de calcium', dfH: -634.9, M: 56.08 },
  NH3: { f: 'NH₃(g)', nom: 'ammoniac', dfH: -45.9, M: 17.03 },
  AcOH: { f: 'CH₃COOH(l)', nom: 'acide éthanoïque', dfH: -484.5, M: 60.05 },
  EtOH: { f: 'C₂H₅OH(l)', nom: 'éthanol', dfH: -277.7, M: 46.07 },
  AcOEt: { f: 'CH₃COOC₂H₅(l)', nom: 'éthanoate d’éthyle', dfH: -479.0, M: 88.11 },
};
// réactions : réactifs et produits [espèce, coefficient] ; combustible : espèce dont on calcule le pouvoir calorifique
export const REACTIONS = [
  { id: 'ethyne', titre: 'combustion de l’éthyne (chalumeau)', R: [['C2H2', 1], ['O2', 2.5]], P: [['CO2', 2], ['H2Og', 1]], comb: 'C2H2' },
  { id: 'pentane', titre: 'combustion du pentane', R: [['C5H12', 1], ['O2', 8]], P: [['CO2', 5], ['H2Og', 6]], comb: 'C5H12' },
  { id: 'hydrogene', titre: 'combustion du dihydrogène', R: [['H2', 1], ['O2', 0.5]], P: [['H2Og', 1]], comb: 'H2' },
  { id: 'calcaire', titre: 'décomposition du carbonate de calcium (four à chaux)', R: [['CaCO3', 1]], P: [['CaO', 1], ['CO2', 1]] },
  { id: 'ammoniac', titre: 'synthèse de l’ammoniac', R: [['N2', 1], ['H2', 3]], P: [['NH3', 2]] },
  { id: 'ester', titre: 'estérification de l’acide éthanoïque par l’éthanol', R: [['AcOH', 1], ['EtOH', 1]], P: [['AcOEt', 1], ['H2Ol', 1]] },
];
export const REAC = Object.fromEntries(REACTIONS.map(r => [r.id, r]));
export const somme = L => L.reduce((s, [e, n]) => s + n * ESP[e].dfH, 0);
export const drH = r => somme(r.P) - somme(r.R);
// caractère thermique : |ΔrH°| < 10 kJ/mol est considéré comme pratiquement athermique (choix annoncé dans les hypothèses)
export const SEUIL_ATHERMIQUE = 10;
export const caractere = h => Math.abs(h) < SEUIL_ATHERMIQUE ? 'athermique' : h < 0 ? 'exothermique' : 'endothermique';
// pouvoir calorifique (MJ/kg) = |ΔrH°| (kJ/mol) / M (g/mol), pour une mole de combustible
export const pc = r => { const n = r.R.find(([e]) => e === r.comb)[1]; return Math.abs(drH(r)) / n / ESP[r.comb].M; };
const frac2 = n => n === 0.5 ? '½' : n === 2.5 ? '5/2' : n === 1 ? '' : String(n);
export const ecrireCote = L => L.map(([e, n]) => `${frac2(n)}${n === 1 ? '' : ' '}${ESP[e].f}`).join(' + ');
export const ecrire = r => `${ecrireCote(r.R)} → ${ecrireCote(r.P)}`;

// ---------- Expérience : estimation du pouvoir calorifique d'une bougie ----------
export const BOUGIE = { PCref: 42, debit: 0.12 / 60, rend: 0.32, rendEcran: 0.55 };   // MJ/kg, g/s brûlés, part de l'énergie reçue par l'eau
export const C_EAU = 4.18;   // kJ·kg⁻¹·K⁻¹
// t en s, m eau en kg ; renvoie la masse brûlée (g), l'énergie reçue par l'eau (kJ), la température de l'eau et le PC estimé (MJ/kg)
export function experience(t, mEau, T0, ecran = false) {
  const dm = BOUGIE.debit * t, Elib = dm * BOUGIE.PCref, Q = (ecran ? BOUGIE.rendEcran : BOUGIE.rend) * Elib;
  const T = T0 + Q / (mEau * C_EAU);
  return { dm, Elib, Q, T, PC: dm > 0 ? Q / dm : 0 };
}

// ---------- Tirages des défis ----------
const tire = (t, r = Math.random) => t[Math.floor(r() * t.length)];
export function tirageDefiHess(r = Math.random) { const R = tire(REACTIONS, r); return { r: R, dH: drH(R) }; }
export function tirageDefiPc(r = Math.random) {
  const mEau = tire([0.150, 0.200, 0.250, 0.300], r), T0 = tire([15.0, 17.5, 18.0, 19.5, 20.0], r), dm = tire([0.80, 0.95, 1.10, 1.25, 1.40], r), rend = tire([0.28, 0.32, 0.36, 0.40], r);
  const dT = Math.round(rend * dm * BOUGIE.PCref / (mEau * C_EAU) * 10) / 10;   // ΔT affichée au dixième de degré : c'est elle qui sert au corrigé
  const Q = mEau * C_EAU * dT;
  return { mEau, T0, T1: Math.round((T0 + dT) * 10) / 10, dT, dm, Q, PC: Q / dm, ecart: (BOUGIE.PCref - Q / dm) / BOUGIE.PCref };
}
