// Modèle de la simulation 512 « TP : célérité des ultrasons, transmission et guide d’onde » (première STI2D).
// Capacités : mesurer les grandeurs d’une onde ultrasonore (célérité, période, longueur d’onde) ; observer transmission,
// réflexion et absorption ; mettre en œuvre un guide d’onde. Amplitudes reçues inventées, en ordres de grandeur.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const C_AIR = 340, F = 40000;                                   // m/s, Hz
export const delaiMs = d_cm => (d_cm / 100) / C_AIR * 1000;            // ms
export const lambdaMm = C_AIR / F * 1000;                              // 8,5 mm
// Part de l’amplitude : réfléchie, transmise (le reste est absorbé), en % de l’amplitude sans obstacle.
export const OBSTACLES = {
  'aucun': { r: 0, t: 100 }, 'plaque de métal': { r: 90, t: 2 }, 'plaque de mousse': { r: 10, t: 12 }, 'tissu fin': { r: 8, t: 85 },
};
export const absorbe = o => Math.max(0, 100 - OBSTACLES[o].r - OBSTACLES[o].t);
export const dominant = (r, t) => (r >= 50 ? 'réflexion' : t >= 50 ? 'transmission' : 'absorption');
export const recu = (d_cm, tube) => Math.round(tube ? Math.max(30, 100 - 0.3 * (d_cm - 10)) : 100 * 10 / Math.max(10, d_cm));  // % (réf. 10 cm)
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'delai') { const dist = choisir([34, 51, 68, 85, 102], rnd); d = { genre, dist, dt: delaiMs(dist), vrai: C_AIR }; }
    else if (genre === 'lambda') { const f = choisir([25, 40], rnd), c = choisir([340, 345], rnd), n = choisir([10, 20], rnd); d = { genre, f, n, total: Math.round(n * c / f) / 1000 * 1000, vrai: Math.round(n * c / f) / n * f }; }
    else if (genre === 'echo') { const dt = choisir([2, 3, 4, 5, 6], rnd); d = { genre: 'echo', dt, vrai: C_AIR * dt / 1000 / 2 * 100 }; }
    else { const [r, t] = choisir([[85, 5], [70, 10], [10, 80], [5, 90], [10, 15], [15, 10]], rnd); d = { genre: 'obstacle', r, t, vrai: dominant(r, t) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
