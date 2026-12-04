// Modèle du parcours « La courbe de défloculation » de la simulation 225 (BTS MDC, Formulation › Propriétés rhéologiques).
// Capacité visée (jamais affichée à l'élève) : « Évaluer la dosologie optimale d'un dispersant à partir de sa courbe de défloculation »
// (notions : influence des agents dispersants ; courbe de défloculation et « flow point »).
// Vocabulaire : celui du manuel de formulation du portail national (Éduscol) : le minimum de viscosité de la courbe de défloculation
// correspond à la dosologie optimale, on l'appelle le flow point ; on observe ensuite un palier, puis parfois une remontée (surdosage).
//
// Modèle QUALITATIF, mais cohérent d'un bout à l'autre (aucune valeur plaquée) :
//  - adsorption du dispersant sur les grains : isotherme de Langmuir à forte affinité, avec bilan de matière
//    x = a + c (x : dose de dispersant sec en % de la masse de pigment sec ; a : part adsorbée ; c : part libre, restée dans l'eau) ;
//    taux de recouvrement θ = a / Γ (Γ : quantité qui sature la surface du pigment, en % sec/sec) ;
//  - les amas floculés emprisonnent de l'eau : la fraction volumique d'empilement maximal φm passe de φ0 (floculé) à φd (défloculé)
//    quand θ passe de 0 à 1 ; le dispersant libre, en excès, la diminue un peu (effet de surdosage) ;
//  - viscosité de la suspension (loi de Quemada) : η = ηL × (1 − φ/φm)^(−2), avec ηL viscosité de la phase liquide,
//    qui augmente avec le dispersant libre ;
//  - φ, fraction volumique du solide, se calcule à partir de l'extrait sec w (fraction massique de solide) et des masses volumiques.

export const PIGMENTS = [
  { id: 'caco3', nom: 'carbonate de calcium (charge)', court: 'CaCO₃', rho: 2.7, G: 0.50, p0: 0.32, pd: 0.54, es: 0.70, couleur: '#1d4ed8' },
  { id: 'tio2', nom: 'dioxyde de titane (pigment blanc)', court: 'TiO₂', rho: 4.0, G: 0.17, p0: 0.30, pd: 0.50, es: 0.75, couleur: '#b45309' },
  { id: 'kaolin', nom: 'kaolin (charge lamellaire)', court: 'kaolin', rho: 2.6, G: 0.80, p0: 0.26, pd: 0.46, es: 0.62, couleur: '#15803d' },
];
export const pigment = id => PIGMENTS.find(p => p.id === id);

export const K_ADS = 200;        // affinité de l'adsorption (par % de dispersant libre) : forte, presque tout s'adsorbe tant que la surface n'est pas saturée
export const ETA_L = 2;          // mPa·s : viscosité de la phase liquide sans dispersant libre (eau et petites molécules dissoutes)
export const BETA = 1.0;         // augmentation relative de ηL par % de dispersant libre (le polymère libre épaissit un peu l’eau)
export const KAPPA = 0.012;      // baisse de φm par % de dispersant libre (léger effet de surdosage : la viscosité remonte un peu après le palier)
export const LIMITE = 20000;     // mPa·s : au-delà, la pâte est hors de l'échelle du viscosimètre (mobile et vitesse choisis)
export const PAS = 0.05;         // % : pas des ajouts de dispersant
export const DOSE_MAX = 1.2;     // % : dernière dose de la série
export const ETA_POMPE = 1000;   // mPa·s : viscosité maximale choisie pour qu'un slurry se pompe facilement (seuil illustratif)

// Partage de la dose x entre dispersant adsorbé (a) et libre (c) : x = a + c et a = Γ K c ÷ (1 + K c)
export function adsorption(p, x, K = K_ADS) {
  if (x <= 0) return { a: 0, c: 0, theta: 0 };
  const B = 1 + K * p.G - K * x;
  const c = (-B + Math.sqrt(B * B + 4 * K * x)) / (2 * K);
  const a = x - c;
  return { a, c, theta: a / p.G };
}
export const phiMax = (p, x) => { const { c, theta } = adsorption(p, x); return p.p0 + (p.pd - p.p0) * theta - KAPPA * c; };
export const etaLiquide = (p, x) => ETA_L * (1 + BETA * adsorption(p, x).c);
export const phiDeW = (p, w) => (w / p.rho) / (w / p.rho + (1 - w));   // eau : 1 g/cm³ ; le dispersant (moins de 1 %) est négligé dans le volume
// Viscosité (mPa·s) ; Infinity si la suspension est une pâte qui ne s'écoule pas (φ trop proche de φm)
export function viscosite(p, w, x) {
  const r = phiDeW(p, w) / phiMax(p, x);
  if (r >= 0.999) return Infinity;
  return etaLiquide(p, x) * Math.pow(1 - r, -2);
}
export const mesurable = v => Number.isFinite(v) && v <= LIMITE;
export const arrondiLecture = v => (v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v));   // lecture affichée : 3 ou 4 chiffres
export const dosesSerie = (max = DOSE_MAX) => Array.from({ length: Math.round(max / PAS) + 1 }, (_, i) => Math.round(i * PAS * 100) / 100);
// Courbe mesurée : [{ x, eta (lecture arrondie) ou null si hors échelle }]
export const courbe = (p, w = p.es, max = DOSE_MAX) => dosesSerie(max).map(x => { const v = viscosite(p, w, x); return { x, eta: mesurable(v) ? arrondiLecture(v) : null }; });
// Flow point lu sur une série de mesures : la dose de la plus petite lecture (première rencontrée en cas d'égalité)
export function flowPointSerie(pts) {
  let best = null;
  for (const q of pts) if (q.eta !== null && (best === null || q.eta < best.eta)) best = q;
  return best;
}
// Flow point « exact » du modèle (grille fine)
export function flowPointExact(p, w = p.es) {
  let bx = 0, bv = Infinity;
  for (let x = 0; x <= 2 + 1e-9; x += 0.001) { const v = viscosite(p, w, x); if (v < bv) { bv = v; bx = x; } }
  return { x: bx, eta: bv };
}
// Extrait sec maximal pour lequel la viscosité reste ≤ etaMax, à la dose x (bissection : η croît avec w)
export function extraitSecMax(p, x, etaMax = ETA_POMPE) {
  let lo = 0.2, hi = 0.95;
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (viscosite(p, m, x) <= etaMax) lo = m; else hi = m; }
  return lo;
}

// ---------- Défi : lire le flow point d'une courbe de défloculation mesurée ----------
const choix = (L, r) => L[Math.floor(r() * L.length) % L.length];
export function tirageDefloc(r = Math.random) {
  const base = choix(PIGMENTS, r), facteur = choix([0.8, 0.9, 1.0, 1.1, 1.2], r);
  const p = { ...base, G: base.G * facteur };
  const lot = choix(['A', 'B', 'C', 'D'], r) + String(10 + Math.floor(r() * 80));
  const max = Math.min(1.6, Math.max(1.0, Math.ceil((p.G * 1.8) / PAS) * PAS));
  const pts = courbe(p, p.es, Math.round(max * 100) / 100);
  const fp = flowPointSerie(pts);
  return { p, lot, pts, vrai: fp.x, etaMin: fp.eta };
}
// Réponse acceptée : à un pas près de la dose du minimum lu (le palier est plat autour du minimum)
export const reponseOk = (d, rep) => Number.isFinite(rep) && Math.abs(rep - d.vrai) <= PAS + 1e-9;
