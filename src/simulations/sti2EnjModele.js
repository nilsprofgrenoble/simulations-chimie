// Modèle de la simulation 496 « Puissance et énergie » (terminale STI2D, L'énergie et ses enjeux).
// Capacités : puissance instantanée (limite de la puissance moyenne, dérivée de l'énergie) ; énergie à partir de P(t) ;
// calcul numérique de P à partir de E et de E à partir de P ; durée de fonctionnement d'un système autonome ;
// puissance absorbée, utile, rendement ; conversion réversible ou non.
// Unités : t en minutes, P en watts, E en wattheures.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });

// Courbes P(t) affines par morceaux ; deux points au même instant = un saut.
export const PROFILS = {
  velo: { nom: 'vélo à assistance électrique', max: 350, min: -150, pts: [[0, 150], [20, 150], [20, 300], [30, 300], [30, -90], [40, -90], [40, 150], [60, 150]] },
  moteur: { nom: 'moteur qui démarre puis ralentit', max: 700, min: 0, pts: [[0, 0], [10, 600], [20, 400], [40, 400], [50, 200], [60, 0]] },
  four: { nom: 'four avec thermostat', max: 2400, min: 0, pts: [[0, 2000], [15, 2000], [15, 0], [25, 0], [25, 2000], [35, 2000], [35, 0], [45, 0], [45, 2000], [60, 2000]] },
};
export const DUREE = 60;

export function puissance(k, t) {
  const p = PROFILS[k].pts;
  for (let i = p.length - 1; i > 0; i--) { const [a, pa] = p[i - 1], [b, pb] = p[i]; if (b > a && t >= a && t <= b) return pa + (pb - pa) * (t - a) / (b - a); }
  return p[p.length - 1][1];
}
// Énergie (Wh) entre 0 et t : aire sous la courbe
export function energie(k, t) {
  const p = PROFILS[k].pts; let s = 0;
  for (let i = 1; i < p.length; i++) { const [a, pa] = p[i - 1], [b, pb] = p[i]; if (b <= a || t <= a) continue; const u = Math.min(t, b), pu = pa + (pb - pa) * (u - a) / (b - a); s += (pa + pu) / 2 * (u - a); }
  return s / 60;
}
export const puissanceMoyenne = (k, t1, t2) => (energie(k, t2) - energie(k, t1)) / ((t2 - t1) / 60);
// Méthode des rectangles : P lue au début de chaque intervalle de largeur pas (min)
export function rectangles(k, pas) {
  const l = []; let s = 0;
  for (let t = 0; t < DUREE - 1e-9; t += pas) { const P = puissance(k, t + 1e-6), dE = P * Math.min(pas, DUREE - t) / 60; s += dE; l.push({ t, P, dE, cumul: s }); }
  return l;
}
export const autonomie = (Wh, P) => Wh / P;                      // h
export const rendement = (utile, absorbee) => utile / absorbee;

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'aire') { const P1 = choisir([120, 180, 240, 300], rnd), t1 = choisir([10, 20, 30], rnd), P2 = choisir([60, 360, 420], rnd), t2 = choisir([10, 20, 30], rnd); d = { genre, P1, t1, P2, t2, vrai: (P1 * t1 + P2 * t2) / 60 }; }
    else if (genre === 'autonomie') { const Wh = choisir([300, 400, 500, 600, 900], rnd), P = choisir([50, 100, 150, 200, 300], rnd); d = { genre, Wh, P, vrai: Wh / P }; }
    else if (genre === 'pente') { const E1 = choisir([100, 200, 400, 500], rnd), dt = choisir([2, 4, 5, 10], rnd), P = choisir([50, 150, 200, 300], rnd); d = { genre, E1, E2: E1 + P * dt, dt, vrai: P }; }
    else { const abs = choisir([200, 250, 400, 500, 800], rnd), e = choisir([0.6, 0.7, 0.8, 0.85, 0.9], rnd); d = { genre: 'rendement', abs, utile: Math.round(abs * e), vrai: e * 100 }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
