// Modèle de la simulation 514 « TP : pointer un film, mesurer vitesses et accélérations » (première et terminale STI2D).
// Capacités : mesurer des vitesses et des accélérations dans le cas d’un mouvement rectiligne.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
export const DT = 0.2, N = 6;                                          // images toutes les 0,2 s ; 6 images
export const CAS = {
  'piste inclinée': { v0: 0, a: 1 }, 'plus inclinée': { v0: 0, a: 1.5 }, 'piste horizontale': { v0: 0.5, a: 0 }, 'freinage': { v0: 1.2, a: -0.8 },
};
export const position = (t, cas) => { const { v0, a } = CAS[cas]; return (v0 * t + a * t * t / 2) * 100; };          // cm
export const positions = cas => Array.from({ length: N }, (_, i) => Math.round(position(i * DT, cas) * 10) / 10);
export const vitesse = (x, i, dt = DT) => (x[i + 1] - x[i - 1]) / 100 / (2 * dt);                                  // m/s
export const nature = a => (a > 0 ? 'accéléré' : a < 0 ? 'ralenti' : 'uniforme');
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'vitesse') { const x1 = choisir([4, 8, 10, 14, 20], rnd), dx = choisir([8, 12, 16, 24, 30], rnd), dt = choisir([0.1, 0.2], rnd); d = { genre, x1, x2: x1 + dx, dt, vrai: dx / 100 / (2 * dt) }; }
    else if (genre === 'accel') { const v1 = choisir([0.2, 0.4, 0.6, 1], rnd), dv = choisir([0.3, 0.4, 0.6, 0.8, 1.2], rnd), t = choisir([0.4, 0.5, 0.8], rnd); d = { genre, v1, v2: Math.round((v1 + dv) * 100) / 100, t, vrai: dv / t }; }
    else if (genre === 'distance') { const v = choisir([0.3, 0.5, 0.8, 1.2], rnd), t = choisir([0.4, 0.6, 1, 1.5], rnd); d = { genre, v, t, vrai: v * t * 100 }; }
    else { const k = choisir(['accéléré', 'uniforme', 'ralenti'], rnd), p = choisir([3, 4, 5], rnd); const e = k === 'accéléré' ? [p, p + 3, p + 6, p + 9] : k === 'ralenti' ? [p + 9, p + 6, p + 3, p] : [p + 4, p + 4, p + 4, p + 4]; d = { genre: 'nature', e, vrai: k }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
