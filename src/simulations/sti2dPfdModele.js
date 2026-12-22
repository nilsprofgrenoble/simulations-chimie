// Sim 470 « Principe fondamental de la dynamique : accélération et résistance de l'air » (terminale STI2D, « Énergie mécanique »).
// Capacités (BO, annexe 3, « Énergie mécanique ») : résultante des forces à partir de l'accélération et accélération à partir des forces
// (mouvement rectiligne) ; validation numérique du modèle de la chute libre ; modélisation d'une résistance aérodynamique à partir de mesures,
// à vitesse constante ; variation d'énergie cinétique et travaux pour déterminer une force de frottement solide supposée constante.
// Ni équation différentielle ni méthode d'Euler pour l'élève (hors capacités) : les courbes v(t) avec air sont seulement montrées.
// Modèle : voiture = point de masse M ; résistances = F_ROUL (roulement, constante) + K_AIR·v² ; toboggan = frottement constant ;
// chute = poids + résistance de l'air k·v² (formule exacte v = v_lim·tanh(g·t/v_lim)). Testé par sti2dPfdModele.test.mjs.
export { NB, nbf, nbc, G } from './sti1ForcesModele.js';
const G0 = 9.81;
export const M = 1200, V_DEM = 20, T_DEM = 8, A_DEM = V_DEM / T_DEM, F_RES = 300, F_FREIN = 6000, F_ROUL = 140, K_AIR = 0.40;
// Soufflerie : résistance de l'air mesurée sur la voiture (vent de vitesse v)
export const MESURES_AIR = [[10, 41], [15, 89], [20, 162], [25, 248], [30, 359]];
export const fAir = (v, k = K_AIR) => k * v * v;
export const resistances = v => F_ROUL + fAir(v);
export const vMax = F => Math.sqrt(Math.max(0, F - F_ROUL) / K_AIR);
// Voiture partant arrêtée avec une force motrice constante (pour l'exploration) : [t, v, a] toutes les secondes
export function courbeVoiture(F, m = M, duree = 120) {
  const pts = []; let v = 0; const dt = 0.05;
  for (let i = 0; i <= duree / dt; i++) {
    const a = v <= 0 && F <= F_ROUL ? 0 : (F - resistances(v)) / m;
    if (i % 20 === 0) pts.push([i * dt, v, a]);
    v = Math.max(0, v + a * dt);
  }
  return pts;
}
// Toboggan à colis
export const COLIS = { m: 8, h: 1.5, L: 4, v: 3, f: 20.4 };
export const wPoids = (m, h) => m * G0 * h;
export const ec = (m, v) => 0.5 * m * v * v;
export const frottSolide = (m, h, L, v) => (wPoids(m, h) - ec(m, v)) / L;
export function toboggan(f, { m, h, L } = COLIS) {
  const force = m * G0 * h / L - f, a = Math.max(0, force / m), v = Math.sqrt(2 * a * L), T = a > 0 ? Math.sqrt(2 * L / a) : 0;
  return { f, m, h, L, a, v, T };
}
// Chute : objets réels ; vLim : vitesse limite dans l'air (ordre de grandeur), Infinity = sans air
export const OBJETS = {
  bille: { nom: 'bille d’acier', vLim: 53, coul: '#475569' },
  volant: { nom: 'volant de badminton', vLim: 6.8, coul: '#b45309' },
  pingpong: { nom: 'balle de ping-pong', vLim: 8.7, coul: '#ea580c' },
};
export const vChute = (t, vLim = Infinity) => vLim === Infinity ? G0 * t : vLim * Math.tanh(G0 * t / vLim);
export const zChute = (t, vLim = Infinity) => vLim === Infinity ? G0 * t * t / 2 : vLim * vLim / G0 * Math.log(Math.cosh(G0 * t / vLim));
// Mesures (pointage vidéo), vitesse en m/s toutes les 0,1 s
export const T_MES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
export const MES_BILLE = [0, 0.99, 1.95, 2.96, 3.91, 4.92, 5.87];
export const MES_VOLANT = [0, 0.97, 1.91, 2.77, 3.54, 4.20, 4.76];
export const accelerations = v => v.slice(1).map((x, i) => (x - v[i]) / (T_MES[i + 1] - T_MES[i]));

// Défis : valeurs tirées dans des listes ; les lectures tombent sur le quadrillage (1 s ; 1 m/s)
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'resultante') {
    const [a, T] = choisir([[1.5, 8], [2, 10], [2.5, 8], [3, 6]], r), m = choisir([900, 1200, 1500, 1800], r);
    return { genre, a, T, m, vrai: m * a, unite: 'N' };
  }
  if (genre === 'air') {
    const [v1, f1] = choisir([[10, 30], [10, 50], [20, 100], [20, 200]], r), v2 = choisir([15, 30, 40], r);
    const k = f1 / (v1 * v1);
    return { genre, v1, f1, v2, k, vrai: k * v2 * v2, unite: 'N' };
  }
  const m = choisir([5, 8, 10, 12], r), h = choisir([1.2, 1.5, 2], r), L = choisir([4, 5, 6], r), v = choisir([2, 2.5, 3], r);
  return { genre: 'toboggan', m, h, L, v, vrai: frottSolide(m, h, L, v), unite: 'N' };
}
