// Modèle de la simulation 413 « Identifier une espèce : tests d'ions, témoins, température d'ébullition et masse volumique » (première STL, SPCL).
// Tests de reconnaissance par précipitation (banque de données simplifiée) ; un précipité n'est visible qu'au-dessus d'un seuil de concentration (limite de détection).
export const NB = ' ';
export const nbf = (v, d) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const IONS = [
  { id: 'cl', nom: 'ion chlorure', f: 'Cl⁻', reactif: 'ag', obs: 'précipité blanc qui noircit à la lumière', coul: '#f8fafc', seuil: 2e-4 },
  { id: 'so4', nom: 'ion sulfate', f: 'SO₄²⁻', reactif: 'ba', obs: 'précipité blanc', coul: '#ffffff', seuil: 2e-4 },
  { id: 'cu', nom: 'ion cuivre(II)', f: 'Cu²⁺', reactif: 'oh', obs: 'précipité bleu', coul: '#38bdf8', seuil: 5e-4 },
  { id: 'fe2', nom: 'ion fer(II)', f: 'Fe²⁺', reactif: 'oh', obs: 'précipité vert', coul: '#65a30d', seuil: 5e-4 },
  { id: 'fe3', nom: 'ion fer(III)', f: 'Fe³⁺', reactif: 'oh', obs: 'précipité rouille', coul: '#c2410c', seuil: 5e-4 },
  { id: 'ca', nom: 'ion calcium', f: 'Ca²⁺', reactif: 'ox', obs: 'précipité blanc', coul: '#ffffff', seuil: 3e-4 },
];
export const ion = id => IONS.find(i => i.id === id);
export const REACTIFS = [
  { id: 'ag', nom: 'nitrate d’argent', f: 'Ag⁺ + NO₃⁻' },
  { id: 'ba', nom: 'chlorure de baryum', f: 'Ba²⁺ + 2 Cl⁻' },
  { id: 'oh', nom: 'soude (hydroxyde de sodium)', f: 'Na⁺ + HO⁻' },
  { id: 'ox', nom: 'oxalate d’ammonium', f: '2 NH₄⁺ + C₂O₄²⁻' },
];
export const reactif = id => REACTIFS.find(r => r.id === id);

// Solutions (concentrations en mol/L des ions testables) : échantillons inventés et solutions connues (témoins)
export const SOLUTIONS = [
  { id: 'eau', nom: 'eau distillée', ions: {}, temoin: true },
  { id: 'robinet', nom: 'eau du robinet (exemple inventé)', ions: { cl: 4e-4, so4: 5e-4, ca: 1.5e-3 } },
  { id: 'cuivrage', nom: 'eau de rinçage d’un bain de cuivrage', ions: { cu: 4e-3, so4: 4e-3 } },
  { id: 'source', nom: 'eau d’une source ferrugineuse (inventée)', ions: { fe3: 2e-3, cl: 1e-3 } },
  { id: 'deneigement', nom: 'saumure de déneigement diluée', ions: { cl: 2e-2, ca: 1e-2 } },
  { id: 'trace', nom: 'eau très peu chargée', ions: { cl: 5e-5 } },
  { id: 'nacl', nom: 'chlorure de sodium', ions: { cl: 0.05 }, temoin: true },
  { id: 'na2so4', nom: 'sulfate de sodium', ions: { so4: 0.05 }, temoin: true },
  { id: 'cuno3', nom: 'nitrate de cuivre(II)', ions: { cu: 0.05 }, temoin: true },
  { id: 'feso4', nom: 'sulfate de fer(II)', ions: { fe2: 0.05, so4: 0.05 }, temoin: true },
  { id: 'fecl3', nom: 'chlorure de fer(III)', ions: { fe3: 0.05, cl: 0.15 }, temoin: true },
  { id: 'cano3', nom: 'nitrate de calcium', ions: { ca: 0.05 }, temoin: true },
];
export const solution = id => SOLUTIONS.find(s => s.id === id);

// Résultat d'un test : précipités visibles [{ion, coul, obs, abondance 0-1}]
export function tester(sol, reac) {
  const S = typeof sol === 'string' ? solution(sol) : sol;
  return IONS.filter(i => i.reactif === reac && (S.ions[i.id] || 0) >= i.seuil)
    .map(i => ({ ion: i.id, coul: i.coul, obs: i.obs, abondance: Math.min(1, Math.log10(S.ions[i.id] / i.seuil + 1) / 2) }));
}
export const ionsDetectables = sol => { const S = typeof sol === 'string' ? solution(sol) : sol; return IONS.filter(i => (S.ions[i.id] || 0) >= i.seuil).map(i => i.id); };

// ---------- propriétés physiques (valeurs des tables, 1 bar, 20 °C pour ρ) ----------
export const LIQUIDES = [
  { id: 'propanone', nom: 'propanone (acétone)', teb: 56, rho: 0.784 },
  { id: 'methanol', nom: 'méthanol', teb: 65, rho: 0.792 },
  { id: 'ethanol', nom: 'éthanol', teb: 78, rho: 0.789 },
  { id: 'butanone', nom: 'butanone', teb: 80, rho: 0.805 },
  { id: 'cyclohexane', nom: 'cyclohexane', teb: 81, rho: 0.779 },
  { id: 'eau', nom: 'eau', teb: 100, rho: 0.998 },
];
export const liquide = id => LIQUIDES.find(l => l.id === id);
// Chauffage d'un liquide pur (température lue en °C au thermomètre, toutes les 20 s) : montée puis palier à Téb (léger bruit)
export function chauffage(L, tFin = 600, pas = 20, decalage = 0) {
  const P = typeof L === 'string' ? liquide(L) : L, Teb = P.teb + decalage, T0 = 20, tau = 150;
  const pts = []; let k = 0;
  for (let t = 0; t <= tFin; t += pas) { const Tm = T0 + (Teb + 25 - T0) * (1 - Math.exp(-t / tau)); const b = [0, 0.2, -0.1, 0.1, -0.2, 0.1][k++ % 6]; pts.push([t, Tm >= Teb ? Teb + b : Tm]); }
  return pts;
}
export const masseVolumique = (m, V) => (V > 0 ? m / V : NaN);

// Défi : une eau inconnue contenant 1 ou 2 ions détectables (un seul ion par réactif)
export function tirageDefi(r = Math.random) {
  const parReactif = {}; for (const i of IONS) (parReactif[i.reactif] = parReactif[i.reactif] || []).push(i.id);
  const reacs = Object.keys(parReactif).sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 2));
  const ions = {}; for (const re of reacs) { const L = parReactif[re]; const id = L[Math.floor(r() * L.length)]; ions[id] = ion(id).seuil * (5 + r() * 40); }
  return { ions };
}
