// Modèle de la simulation 426 « Forces et chute verticale : lois de Newton, frottements, puissance » (première STL, PCM).
// Toutes les valeurs sont inventées pour la simulation (ordres de grandeur réalistes). g = 9,8 N/kg.
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const G = 9.8;
export const GU = 6.67e-11, MT = 5.97e24, RT = 6.37e6;     // gravitation (valeurs usuelles)
export const gravitation = (mA, mB, d) => GU * mA * mB / (d * d);

// ---------- 1. chariot poussé sur un sol horizontal ----------
// forces horizontales : poussée F (sens du mouvement), frottement f (opposé au mouvement tant que v > 0)
export function chariot({ m = 30, F = 50, f = 20, v0 = 0, dt = 0.02, tFin = 8 } = {}) {
  const pts = [[0, v0]]; let v = v0;
  for (let t = dt; t <= tFin + 1e-9; t += dt) {
    const frott = v > 1e-9 ? f : Math.min(f, F);            // à l'arrêt, le frottement compense au plus la poussée
    const a = (F - frott) / m; v = Math.max(0, v + a * dt); pts.push([t, v]);
  }
  return pts;
}
export const dv = (F, f, m, dt) => (F - f) / m * dt;        // Δv ≈ (ΣF / m) × Δt

// ---------- 2. chute verticale (axe Oz vers le bas) ----------
// milieux : vide (chute libre), air (frottement quadratique), huile (Stokes + poussée d'Archimède)
export const OBJETS = {
  bille: { nom: 'bille d’acier', m: 0.0330, r: 0.010, rho: 7880 },
  balle: { nom: 'balle en mousse', m: 0.0040, r: 0.035, rho: 22 },
  verre: { nom: 'bille de verre', m: 8.38e-5, r: 0.0020, rho: 2500 },
};
export const MILIEUX = {
  vide: { nom: 'vide (chute libre)', rho: 0, eta: 0, cx: 0 },
  air: { nom: 'air', rho: 1.2, eta: 0, cx: 0.47 },
  huile: { nom: 'huile de silicone', rho: 970, eta: 1.0, cx: 0 },
};
export function forcesChute(o, mi, v) {
  const V = 4 / 3 * Math.PI * o.r ** 3, P = o.m * G, Pi = mi.rho * V * G;
  const S = Math.PI * o.r * o.r;
  const f = mi.eta > 0 ? 6 * Math.PI * mi.eta * o.r * v : 0.5 * mi.cx * mi.rho * S * v * v;
  return { P, Pi, f, a: (P - Pi - f) / o.m };
}
export function chute(o, mi, tFin = 2, dt = 0.0005) {
  const pts = [[0, 0, 0]]; let v = 0, z = 0;
  for (let t = dt; t <= tFin + 1e-9; t += dt) { const { a } = forcesChute(o, mi, v); v += a * dt; z += v * dt; pts.push([t, v, z]); }
  return pts;
}
export const vLibre = t => G * t, zLibre = t => G * t * t / 2, tChute = h => Math.sqrt(2 * h / G);
export function vLimite(o, mi) {      // vitesse pour laquelle les forces se compensent
  const V = 4 / 3 * Math.PI * o.r ** 3, net = o.m * G - mi.rho * V * G;
  if (net <= 0) return 0;
  if (mi.eta > 0) return net / (6 * Math.PI * mi.eta * o.r);
  if (mi.cx > 0) return Math.sqrt(2 * net / (mi.cx * mi.rho * Math.PI * o.r * o.r));
  return Infinity;
}
// viscosité déduite d'une vitesse limite (bille dans un liquide, loi de Stokes) : η = (P − Π) / (6π r v_lim)
export const viscosite = (m, r, rhoL, vlim) => (m * G - rhoL * 4 / 3 * Math.PI * r ** 3 * G) / (6 * Math.PI * r * vlim);

// ---------- 3. énergie et puissance (cycliste + vélo) ----------
export const ec = (m, v) => m * v * v / 2;
export const puissanceAcceleration = (m, v1, v2, dt) => (ec(m, v2) - ec(m, v1)) / dt;     // sans frottement
export const puissanceMaintien = (f, v) => f * v;                                        // P = f × v à vitesse constante
export const fAir = (k, v) => k * v * v;                                                 // frottement de l'air (modèle quadratique)

// ---------- défis ----------
export function tirageNewton(R = Math.random) {
  const m = [20, 25, 40, 50][Math.floor(R() * 4)], F = [60, 80, 100, 120][Math.floor(R() * 4)], f = [10, 20, 30][Math.floor(R() * 3)], dt = [1, 2, 3][Math.floor(R() * 3)];
  return { m, F, f, dt, rep: '' };
}
export const attenduNewton = d => dv(d.F, d.f, d.m, d.dt);
// Réponse acceptée : à 2 % de la valeur exacte, ou cette valeur correctement arrondie à 2 ou 3 chiffres significatifs (ex. 2,3 pour 2,25 ; 130 pour 125).
const juste = (x, v) => Math.abs(x - v) <= 0.02 * Math.abs(v) || [2, 3].some(n => Math.abs(x - Number(v.toPrecision(n))) <= 1e-9 * Math.abs(v));
export function diagNewton(d, x) {
  const v = attenduNewton(d);
  if (!Number.isFinite(x)) return { ok: false, msg: 'Entrez une variation de vitesse en m/s.' };
  if (juste(x, v)) return { ok: true, msg: `✓ Δv ≈ (${d.F} − ${d.f}) divisé par ${d.m}, fois ${d.dt} s = ${nbf(v, 2)} m/s.` };
  if (Math.abs(x - d.F / d.m * d.dt) <= 0.02 * d.F / d.m * d.dt) return { ok: false, msg: 'Le frottement s’oppose à la poussée : la somme des forces vaut F − f.' };
  if (Math.abs(x - (d.F - d.f) / d.m) <= 0.02 * (d.F - d.f) / d.m) return { ok: false, msg: 'C’est l’accélération : multipliez par la durée Δt.' };
  if (Math.abs(x - (d.F + d.f) / d.m * d.dt) <= 0.02 * (d.F + d.f) / d.m * d.dt) return { ok: false, msg: 'Le frottement est opposé au mouvement : on soustrait, on n’ajoute pas.' };
  return { ok: false, msg: 'Faites la somme des forces horizontales (poussée moins frottement), divisez par la masse, puis multipliez par Δt.' };
}
export function tiragePuissance(R = Math.random) {
  const genre = R() < 0.5 ? 'accel' : 'maintien';
  if (genre === 'accel') { const m = [70, 80, 90][Math.floor(R() * 3)], v = [4, 5, 6][Math.floor(R() * 3)], dt = [5, 8, 10][Math.floor(R() * 3)]; return { type: genre, m, v, dt, rep: '' }; }
  const f = [12, 15, 20, 25][Math.floor(R() * 4)], v = [5, 6, 8][Math.floor(R() * 3)]; return { type: genre, f, v, rep: '' };
}
export const attenduPuissance = d => (d.type === 'accel' ? puissanceAcceleration(d.m, 0, d.v, d.dt) : puissanceMaintien(d.f, d.v));
export function diagPuissance(d, x) {
  const p = attenduPuissance(d);
  if (!Number.isFinite(x)) return { ok: false, msg: 'Entrez une puissance en W.' };
  if (juste(x, p)) return { ok: true, msg: `✓ 𝒫 ≈ ${nbf(p, 0)} W.` };
  if (d.type === 'accel') {
    if (Math.abs(x - d.m * d.v / d.dt) <= 0.02 * d.m * d.v / d.dt) return { ok: false, msg: 'L’énergie cinétique vaut ½ m v² : n’oubliez ni le carré ni le ½.' };
    if (Math.abs(x - ec(d.m, d.v)) <= 0.02 * ec(d.m, d.v)) return { ok: false, msg: 'C’est l’énergie transférée : divisez par la durée pour obtenir une puissance.' };
    if (Math.abs(x - 2 * p) <= 0.02 * 2 * p) return { ok: false, msg: 'Énergie cinétique : ½ m v², le facteur ½ manque.' };
  } else if (Math.abs(x - d.f / d.v) <= 0.02 * d.f / d.v) return { ok: false, msg: '𝒫 = f × v : on multiplie, on ne divise pas.' };
  return { ok: false, msg: d.type === 'accel' ? 'Calculez la variation d’énergie cinétique (½ m v²), puis divisez par la durée.' : 'À vitesse constante, la puissance compense le frottement : 𝒫 = f × v.' };
}
