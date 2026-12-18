// ====================================================
//  Modèle de la simulation 455 « Extraction solide-liquide et chromatographie sur colonne » (BTS Métiers de la chimie, Synthèse).
//  MODÈLE ILLUSTRATIF, valeurs FICTIVES (ordres de grandeur) :
//   • Soxhlet : à chaque cycle, le solvant pur condensé remplit la chambre, se charge en huile puis siphonne ;
//     une fraction f de l’huile encore présente dans les graines passe dans le solvant : il reste (1 − f)ⁿ après n cycles ;
//     f dépend du broyage (surface de contact) et du pouvoir dissolvant du solvant pour les triglycérides ;
//     macération : un seul contact, l’extraction plafonne (équilibre entre le solide imprégné et le solvant).
//   • Graines de tournesol : teneur en huile prise égale à 44 % (valeur arrondie choisie, les graines décortiquées en contiennent 40 à 50 %).
//   • Chromatographie sur colonne de silice (phase stationnaire polaire) : un composé sort après un volume d’éluant
//     d’environ V₀ / Rf (V₀ : volume mort de la colonne, Rf mesuré en CCM avec le même éluant) ;
//     largeur des bandes croissante avec le trajet et avec la charge déposée.
//   • Rf du ferrocène et de l’acétylferrocène sur silice selon la proportion d’acétate d’éthyle dans l’heptane : valeurs choisies,
//     cohérentes avec l’ordre observé (le ferrocène, peu polaire, migre le plus).
// ====================================================
export const NB = '\u00a0';
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const nbs = v => {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v), d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  const t = Number(v.toFixed(d)).toString().replace('.', ',');
  const [ent, dec] = t.split(',');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (dec ? `,${dec}` : '');
};

// ---------- extraction solide-liquide ----------
export const TENEUR = 0.44;          // teneur en huile des graines (fraction massique)
export const M_GRAINES = 20;         // g de graines dans la cartouche
// s : pouvoir dissolvant pour l’huile (0 à 1) ; Teb (°C) ; dangers résumés (pictogrammes et mentions principales)
export const SOLVANTS = {
  heptane: { nom: 'heptane', s: 1, Teb: 98, eau: 'non miscible', dangers: 'inflammable, nocif, toxique pour les milieux aquatiques' },
  cyclo: { nom: 'cyclohexane', s: 1, Teb: 81, eau: 'non miscible', dangers: 'inflammable, nocif, toxique pour les milieux aquatiques' },
  dcm: { nom: 'dichlorométhane', s: 1, Teb: 40, eau: 'non miscible', dangers: 'susceptible de provoquer le cancer' },
  ethanol: { nom: 'éthanol', s: 0.3, Teb: 78, eau: 'miscible', dangers: 'inflammable' },
  eau: { nom: 'eau', s: 0, Teb: 100, eau: '—', dangers: 'aucun' },
};
export const ORDRE_SOLV = ['heptane', 'cyclo', 'dcm', 'ethanol', 'eau'];
export const fCycle = (broye, solv) => SOLVANTS[solv].s * (broye ? 0.6 : 0.2);
export const fMaceration = (broye, solv) => SOLVANTS[solv].s * (broye ? 0.7 : 0.3);
export const extraitApres = (n, broye, solv) => 1 - (1 - fCycle(broye, solv)) ** n;   // fraction de l’huile extraite après n cycles
export const restantApres = (n, f) => (1 - f) ** n;
export const masseHuile = (n, broye, solv, m = M_GRAINES) => m * TENEUR * extraitApres(n, broye, solv);
export const teneur = (mHuile, mGraines) => mHuile / mGraines;
export const MAX_CYCLES = 12;

// ---------- chromatographie sur colonne ----------
export const V0 = 15;                // volume mort de la colonne (mL)
export const V_TUBE = 5;             // volume d’une fraction (mL)
export const V_MAX = 120;            // volume d’éluant prévu (mL)
export const ELUANTS = [
  { x: 0, nom: 'heptane pur', court: 'heptane pur' },
  { x: 0.1, nom: 'heptane / acétate d’éthyle 90 : 10', court: 'mélange 90 : 10' },
  { x: 0.3, nom: 'heptane / acétate d’éthyle 70 : 30', court: 'mélange 70 : 30' },
  { x: 0.5, nom: 'heptane / acétate d’éthyle 50 : 50', court: 'mélange 50 : 50' },
];
export const COMPOSES = {
  fc: { nom: 'ferrocène', court: 'ferrocène', couleur: '#f59e0b', rf: { 0: 0.60, 0.1: 0.68, 0.3: 0.78, 0.5: 0.86 } },
  afc: { nom: 'acétylferrocène', court: 'acétylferrocène', couleur: '#b91c1c', rf: { 0: 0.04, 0.1: 0.13, 0.3: 0.31, 0.5: 0.49 } },
};
export const rf = (c, x) => COMPOSES[c].rf[x];
// plan d’élution : [{ V: 0, x }, { V: 40, x }, …] trié ; x de l’éluant qui passe au volume v
export const xA = (plan, v) => { let x = plan[0].x; for (const p of plan) if (p.V <= v + 1e-9) x = p.x; return x; };
// position du centre de la bande (0 = haut de la silice, 1 = sortie) après un volume V
export function position(c, plan, V) {
  let z = 0, v = 0; const pas = 0.25;
  while (v < V - 1e-9) { const dv = Math.min(pas, V - v); z += rf(c, xA(plan, v)) * dv / V0; v += dv; }
  return z;
}
// volume d’élution (centre de la bande à la sortie), ou Infinity si non sorti avant Vmax
export function volumeElution(c, plan, Vmax = 400) {
  let z = 0, v = 0; const pas = 0.05;
  while (v < Vmax) { const r = rf(c, xA(plan, v)); if (z + r * pas / V0 >= 1) return v + (1 - z) * V0 / r; z += r * pas / V0; v += pas; }
  return Infinity;
}
export const largeurBande = (Ve, charge) => V0 * 0.18 * (charge === 'forte' ? 2.2 : 1) * Math.sqrt(Math.max(1, Ve / V0)); // écart-type (mL)
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
// part (0 à 1) de chaque composé recueillie dans le tube k (volumes [k·V_TUBE, (k+1)·V_TUBE])
export function contenuTube(k, plan, charge) {
  const a = k * V_TUBE, b = a + V_TUBE, r = {};
  for (const c of Object.keys(COMPOSES)) {
    const Ve = volumeElution(c, plan); if (!Number.isFinite(Ve)) { r[c] = 0; continue; }
    const s = largeurBande(Ve, charge); r[c] = Math.max(0, Phi((b - Ve) / s) - Phi((a - Ve) / s));
  }
  return r;
}
export const SEUIL_TACHE = 0.02;      // part minimale visible en CCM
export const NB_TUBES = V_MAX / V_TUBE;
// tubes purs : un seul composé visible
export function bilanTubes(plan, charge) {
  const tubes = Array.from({ length: NB_TUBES }, (_, k) => contenuTube(k, plan, charge));
  const purs = c => tubes.map((t, k) => (t[c] >= SEUIL_TACHE && Object.keys(t).every(o => o === c || t[o] < SEUIL_TACHE) ? k : -1)).filter(k => k >= 0);
  const recupere = c => purs(c).reduce((s, k) => s + tubes[k][c], 0);
  return { tubes, purs, recupere };
}
// résolution entre les deux bandes (≥ 1 : bien séparées)
export function resolution(plan, charge) {
  const a = volumeElution('fc', plan), b = volumeElution('afc', plan);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.abs(b - a) / (2 * (largeurBande(a, charge) + largeurBande(b, charge)));
}

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « bilan » : pesées du ballon vide et du ballon avec l’huile après évaporation ; teneur en huile des graines (%)
export function tirageBilan(r) {
  const nom = pick(r, [['graines de tournesol', 0.44], ['graines de colza', 0.42], ['amandes', 0.50], ['noix de muscade', 0.36], ['graines de lin', 0.38]]);
  const m = pick(r, [10.0, 12.5, 15.0, 20.0, 25.0]);
  const vide = Math.round((95 + r() * 30) * 100) / 100;
  const huile = Math.round(m * nom[1] * pick(r, [0.92, 0.95, 0.97]) * 100) / 100;
  const plein = Math.round((vide + huile) * 100) / 100;
  const mH = Math.round((plein - vide) * 100) / 100;
  return { nom: nom[0], m, vide, plein, mH, vrai: 100 * mH / m };
}
// défi « éluant » : Rf mesurés en CCM pour deux composés A (le moins polaire) et B dans quatre éluants ; choisir l’éluant pour éluer B
// après A : Rf(B) entre 0,20 et 0,35 (règle usuelle de la chromatographie sur colonne) et Rf(A) − Rf(B) ≥ 0,15
export function tirageEluant(r) {
  for (let k = 0; k < 200; k++) {
    const b0 = 0.01 + r() * 0.15, pente = 0.35 + r() * 1.05, ecart = 0.2 + r() * 0.3;   // plages larges : la bonne réponse change de place d’un tirage à l’autre
    const rows = ELUANTS.map(e => { const B = Math.min(0.9, b0 + pente * e.x); const A = Math.min(0.95, B + ecart * (1 - 0.6 * e.x)); return { nom: e.nom, A: Math.round(A * 100) / 100, B: Math.round(B * 100) / 100 }; });
    const bons = rows.map((w, i) => (w.B >= 0.2 && w.B <= 0.35 && w.A - w.B >= 0.15 ? i : -1)).filter(i => i >= 0);
    if (bons.length === 1) return { rows, bonne: bons[0] };
  }
  return { rows: ELUANTS.map((e, i) => ({ nom: e.nom, A: [0.55, 0.62, 0.70, 0.80][i], B: [0.04, 0.12, 0.28, 0.45][i] })), bonne: 2 };
}
