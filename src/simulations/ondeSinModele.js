// ====================================================
//  MODÈLE — SIM 383 : onde progressive sinusoïdale à une dimension (TSTL, SPCL, Ondes, séquence 3 « Les ondes périodiques »).
//  Signal s(x, t) = A sin(2π (t/T − x/λ)) pour t ≥ x/v (l'onde est arrivée en x), s = 0 avant : le point au repos attend l'onde.
//  Une fois l'onde établie, la même fonction est périodique de période T en t (x fixé) et de période λ en x (t fixé) : double périodicité.
//  Hypothèses : milieu non dispersif et sans atténuation, célérité v fixée par le milieu (λ = v·T = v/f), fréquence fixée par la source.
// ====================================================
export const H = 6.63e-34;   // J·s, constante de Planck (donnée)
export const C = 3.00e8;     // m/s, célérité de la lumière dans le vide
export const EV = 1.60e-19;  // J, un électronvolt
export const PI2 = 2 * Math.PI;
export const MU = 0.050;     // kg/m, masse linéique de la corde (valeur choisie pour la simulation)
export const V_CORDE = 2.0;  // m/s, célérité de l'onde dans la corde du parcours (valeur choisie)

export const periode = f => 1 / f;
export const frequence = T => 1 / T;
export const longueurOnde = (v, f) => v / f;
export const celerite = (lam, T) => lam / T;
export const retard = (x, v) => x / v;
export const energiePhoton = f => H * f;
export const enEV = E => E / EV;

// signal en x à l'instant t (A en cm ou toute autre unité)
export const signal = (A, T, lam, x, t) => (t < x * T / lam ? 0 : A * Math.sin(PI2 * (t / T - x / lam)));

// positions des crêtes sur [0, L] à l'instant t (seulement là où l'onde est arrivée), de la plus proche de la source à la plus éloignée
export function cretes(T, lam, t, L) {
  const out = [];
  for (let n = 0; n < 200; n++) {
    const x = lam * (t / T - 0.25 - n);
    if (x < 0) break;
    if (x <= L) out.push(x);
  }
  return out.reverse();
}
// instants des crêtes en x entre 0 et tMax
export function cretesTemps(T, lam, x, tMax) {
  const out = [], t0 = x * T / lam;
  for (let n = 0; n < 400; n++) {
    const t = t0 + T * (n + 0.25);
    if (t > tMax) break;
    out.push(t);
  }
  return out;
}

// moyenne de s² sur une période (calculée numériquement : vaut A²/2) ; la puissance moyenne transportée lui est proportionnelle
export function moyenneCarre(A, N = 4000) {
  let s = 0;
  for (let i = 0; i < N; i++) { const u = A * Math.sin(PI2 * (i + 0.5) / N); s += u * u; }
  return s / N;
}
export const rapportPuissance = (A, A1) => (A / A1) ** 2;
// puissance moyenne transportée par une onde sinusoïdale sur une corde tendue : P = ½ μ v ω² A² (formule non exigible ; A en m, résultat en W)
export const puissanceCorde = (A, f, v) => 0.5 * MU * v * (PI2 * f) ** 2 * A * A;

export const domaineSon = f => (f < 20 ? 'infrason' : f <= 20000 ? 'son audible' : 'ultrason');
// distance x en nombre de longueurs d'onde, et état vibratoire du point par rapport à la source
export const nbLongueurs = (x, lam) => x / lam;
export function etatRelatif(x, lam) {
  const r = x / lam, d = r - Math.floor(r);
  if (d < 0.02 || d > 0.98) return 'en phase';
  if (Math.abs(d - 0.5) < 0.02) return 'en opposition';
  return 'décalé';
}

export const MILIEUX = [
  { id: 'air', nom: 'l’air (20 °C)', v: 343 },
  { id: 'eau', nom: 'l’eau', v: 1480 },
  { id: 'acier', nom: 'l’acier', v: 5900 },
];

// ---------- tirages des défis ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
// défi « lire T et λ » : valeurs lisibles sur les graphes, vitesse raisonnable
export function tirageDefiLecture() {
  let T, lam;
  do { T = tire([0.20, 0.40, 0.60, 0.80, 1.00]); lam = tire([0.20, 0.40, 0.60, 0.80, 1.20]); } while (lam / T < 0.4 || lam / T > 4.01);
  const A = tire([1.0, 1.5, 2.0, 2.5]), k = tire([0, 1, 2, 3]);
  return { T, lam, A, k, v: lam / T, f: 1 / T };
}
// défi « puissance et amplitude » : P2 connaissant P1, A1, A2 (sens direct) ou A2 connaissant P2 (sens inverse)
export function tirageDefiPuissance() {
  const A1 = tire([1.0, 1.5, 2.0, 2.5]), P1 = tire([0.8, 1.2, 2.4, 3.0, 4.5]);
  const n = tire([0.5, 1.5, 2, 2.5, 3, 4]), sens = tire(['direct', 'inverse']);
  const A2 = A1 * n, P2 = P1 * n * n;
  return { A1, P1, A2: Math.round(A2 * 100) / 100, P2: Math.round(P2 * 1000) / 1000, n, sens };
}
