// Modèle de la simulation 499 « Faire tourner : moment d’une force et moteur » (terminale STI2D, Énergie mécanique).
// Capacités : moment d’une force et d’un couple ; relation vitesse linéaire / vitesse angulaire ;
// point de fonctionnement d’un ensemble moteur-charge à partir de la caractéristique mécanique.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const C0 = 40, W0 = 150, R_TAMBOUR = 0.02;       // couple à l’arrêt (N·m), vitesse à vide (rad/s), rayon du tambour (m)
export const moment = (F, d, angle = 90) => F * d * Math.sin(angle * Math.PI / 180);
export const coupleMoteur = w => Math.max(0, C0 * (1 - w / W0));
export const fonctionnement = Cr => (Cr >= C0 ? { w: 0, C: C0 } : { w: W0 * (1 - Math.max(0, Cr) / C0), C: Math.max(0, Cr) });
export const vitesse = (R, w) => R * w;
export const puissance = (C, w) => C * w;

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'moment') { const F = choisir([40, 60, 100, 150, 200], rnd), l = choisir([0.1, 0.15, 0.25, 0.3, 0.4], rnd); d = { genre, F, l, vrai: F * l }; }
    else if (genre === 'vitesse') { const R = choisir([0.02, 0.05, 0.1, 0.3], rnd), w = choisir([10, 20, 50, 75, 100], rnd); d = { genre, R, w, vrai: R * w }; }
    else if (genre === 'point') { const Cr = choisir([8, 12, 16, 24, 28, 32], rnd); d = { genre, Cr, vrai: fonctionnement(Cr).w }; }
    else { const C = choisir([5, 8, 12, 20, 30], rnd), w = choisir([20, 40, 75, 100, 150], rnd); d = { genre: 'puissance', C, w, vrai: C * w }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
