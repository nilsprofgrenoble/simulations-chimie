// Sim 473 « Régime sinusoïdal : puissance active, puissance apparente et facteur de puissance » (Terminale STI2D, « Énergie électrique »).
// Capacités (BO, annexe 3) : puissance apparente S = U_eff·I_eff, grandeur de dimensionnement ; puissance active P = puissance moyenne ;
// mesurer P et S en régime sinusoïdal ; calculer P avec un outil numérique à partir de u(t) et i(t) ; calculer k = P/S ;
// relier qualitativement le facteur de puissance aux pertes dans les lignes.
// Modèle : tension et intensité parfaitement sinusoïdales, de même fréquence ; i(t) en retard d'une durée « retard » sur u(t).
// Le cosinus n'est utilisé qu'ici, pour calculer : il n'est jamais montré à l'élève (hors programme).
export const U = 230, F = 50, T = 0.02, UMAX = 325, R_LIGNE = 0.5, P_LIGNE = 1840;

export const APPAREILS = {
  radiateur: { nom: 'radiateur soufflant', court: 'radiateur', I: 4, retard: 0 },
  moteur: { nom: 'moteur du lave-linge', court: 'moteur', I: 4, retard: T / 6 },
};
export const u = t => UMAX * Math.sin(2 * Math.PI * t / T);
export const intensite = (a, t) => a.I * Math.SQRT2 * Math.sin(2 * Math.PI * (t - a.retard) / T);
export const p = (a, t) => u(t) * intensite(a, t);
export const facteur = a => Math.cos(2 * Math.PI * a.retard / T);
export const S = a => U * a.I;
export const P = a => S(a) * facteur(a);
export const pMax = a => P(a) + S(a);
export const pMin = a => P(a) - S(a);
export const trace = (f, tmax, n = 200) => Array.from({ length: n + 1 }, (_, i) => [i * tmax / n, f(i * tmax / n)]);
// Tableur : 20 instants espacés de 1 ms sur une période ; u arrondie au volt, i au centième d'ampère, p = u × i
export function tableur(a) {
  const lignes = Array.from({ length: 20 }, (_, n) => {
    const t = n / 1000, v = Math.round(u(t)) + 0, i = Math.round(intensite(a, t) * 100) / 100 + 0;
    return { t: n, u: v, i, p: Math.round(v * i) + 0 };
  });
  return { lignes, moyenne: lignes.reduce((s, l) => s + l.p, 0) / lignes.length };
}
// Ligne : intensité nécessaire pour recevoir la puissance active donnée, et pertes par effet Joule dans les fils
export const courantLigne = (puissance, k) => puissance / (U * k);
export const pertes = (I, r = R_LIGNE) => r * I * I;

const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export const ABONNEMENTS = [3, 6, 9, 12];
export const ATELIERS = [[2000, 0.8], [2100, 0.6], [4500, 0.7], [4800, 0.6], [6300, 0.6], [7000, 0.65], [5000, 0.9], [4000, 0.55], [2500, 0.95], [8000, 0.75], [1800, 0.5]];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'lire') {
    const I = choisir([2, 3, 4, 5], r), k = choisir([1, 0.9, 0.8, 0.6, 0.5], r);
    const a = { I, retard: Math.acos(k) * T / (2 * Math.PI) };
    return { genre, a, vrai: P(a), unite: 'W' };
  }
  if (genre === 'facteur') {
    const I = choisir([1.5, 2, 3, 4, 5, 6, 8], r), k = choisir([0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.6, 0.5], r);
    const s = U * I, puissance = Math.round(s * k / 10) * 10;
    return { genre, I, S: s, P: puissance, vrai: puissance / s, unite: '' };
  }
  const [puissance, k] = choisir(ATELIERS, r), s = puissance / k;
  return { genre: 'choisir', P: puissance, k, S: s, vrai: ABONNEMENTS.find(x => x * 1000 >= s) };
}
