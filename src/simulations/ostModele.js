// Modèle pur de la simulation 327 « Onde stationnaire : superposition d’une onde qui va et d’une onde qui revient » (TSTL, SPCL, Ondes, séquence 5).
// Corde tendue, secouée à la main en x = 0 (petite amplitude a) et attachée à un mur en x = L (extrémité fixe).
// Régime permanent, onde transversale non dispersive de célérité v, atténuation spatiale constante (pertes d’énergie) qui borne l’amplitude à la résonance.
//  - Onde progressive (corde très longue, bout absorbant) : y(x, t) = a cos(ωt − kx).
//  - Corde limitée : y(x, t) = a Re[ sin(κ(L − x)) / sin(κL) · e^{iωt} ], κ = k − iδ/L, k = 2πf/v.
//    Elle se décompose exactement en une onde incidente (vers x croissants) et une onde réfléchie (vers x décroissants) :
//    incidente R(x) = e^{iκ(L − x)} / (2i sin κL) ; réfléchie S(x) = − e^{−iκ(L − x)} / (2i sin κL).
// |sin(u − iδ)|² = sin²u + sinh²δ : le maximum d’amplitude, pour u = kL = nπ, vaut a / sinh δ quel que soit n.
export const REGLAGES = { L: 2, v: 10, a: 1.8, delta: 0.1, fMin: 0.5, fMax: 13, pas: 0.05 };
export const F1 = (L = REGLAGES.L, v = REGLAGES.v) => v / (2 * L);               // fréquence du premier pic (mode fondamental)
export const fMode = (n, L = REGLAGES.L, v = REGLAGES.v) => n * v / (2 * L);
export const lambdaDe = (f, v = REGLAGES.v) => v / f;                              // longueur d’onde, en m
export const nbModes = (L = REGLAGES.L, v = REGLAGES.v, fMax = REGLAGES.fMax) => Math.floor(fMax / F1(L, v) + 1e-9);

// ---------- petits calculs complexes ----------
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = z => { const m = Math.exp(z[0]); return [m * Math.cos(z[1]), m * Math.sin(z[1])]; };
const csin = z => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])];
const kappa = (f, L, v, delta) => [2 * Math.PI * f / v, -delta / L];
const reel = (c, wt) => c[0] * Math.cos(wt) - c[1] * Math.sin(wt);               // Re[c e^{iωt}]

// Facteurs complexes de l’onde résultante, incidente et réfléchie en x (a = 1).
export function facteurs(x, f, L = REGLAGES.L, v = REGLAGES.v, delta = REGLAGES.delta) {
  const K = kappa(f, L, v, delta), S = csin(cmul(K, [L, 0])), d = L - x;
  const iK = cmul([0, 1], cmul(K, [d, 0]));                                          // iκ(L − x)
  const deuxiS = cmul([0, 2], S);                                                    // 2i sin κL
  const inc = cdiv(cexp(iK), deuxiS), ref = cdiv(cexp([-iK[0], -iK[1]]), deuxiS);
  return { res: cdiv(csin(cmul(K, [d, 0])), S), inc, ref: [-ref[0], -ref[1]] };
}
// Élongations (cm) à l’instant t.
export function elongations(x, t, f, o = {}) {
  const { L = REGLAGES.L, v = REGLAGES.v, a = REGLAGES.a, delta = REGLAGES.delta } = o, wt = 2 * Math.PI * f * t;
  const c = facteurs(x, f, L, v, delta);
  return { res: a * reel(c.res, wt), inc: a * reel(c.inc, wt), ref: a * reel(c.ref, wt) };
}
export const progressive = (x, t, f, o = {}) => { const { v = REGLAGES.v, a = REGLAGES.a } = o; return a * Math.cos(2 * Math.PI * f * (t - x / v)); };
// Enveloppe : amplitude de vibration du point d’abscisse x (cm).
export const enveloppe = (x, f, o = {}) => { const { L = REGLAGES.L, v = REGLAGES.v, a = REGLAGES.a, delta = REGLAGES.delta } = o, r = facteurs(x, f, L, v, delta).res; return a * Math.hypot(r[0], r[1]); };
// Amplitude maximale de la corde (cm) en fonction de f : courbe de résonance (échantillon régulier de x).
const cache = new Map();
export function ampMax(f, o = {}) {
  const { L = REGLAGES.L, v = REGLAGES.v, a = REGLAGES.a, delta = REGLAGES.delta } = o, cle = `${f.toFixed(4)}|${L}|${v}|${a}|${delta}`;
  if (cache.has(cle)) return cache.get(cle);
  let m = 0; for (let i = 0; i <= 160; i++) m = Math.max(m, enveloppe(L * i / 160, f, o));
  if (cache.size > 6000) cache.clear(); cache.set(cle, m); return m;
}
export const ampPic = (o = {}) => { const { a = REGLAGES.a, delta = REGLAGES.delta } = o; return a / Math.sinh(delta); };
export const SEUIL_RES = 0.8;
// Mode de résonance le plus proche de f : { n, ok } (ok : l’amplitude atteint 80 % de celle du pic).
export function modeProche(f, o = {}) {
  const { L = REGLAGES.L, v = REGLAGES.v } = o, f1 = F1(L, v), n = Math.max(1, Math.round(f / f1));
  return { n, ok: ampMax(f, o) >= SEUIL_RES * ampMax(fMode(n, L, v), o) - 1e-9, fn: fMode(n, L, v) };
}
// Positions (en m, depuis la main) des nœuds et des ventres de la corde en résonance sur le mode n.
export const noeuds = (n, L = REGLAGES.L) => Array.from({ length: n + 1 }, (_, k) => L * k / n);
export const ventres = (n, L = REGLAGES.L) => Array.from({ length: n }, (_, k) => L * (k + 0.5) / n);

// ---------- défi 1 : obtenir un nombre de ventres donné (fréquence fondamentale cachée) ----------
export const F1_DEFI = [1.6, 1.8, 2, 2.2, 2.5, 2.8, 3, 3.2, 3.5, 4];
export const COMBOS_VENTRES = F1_DEFI.flatMap(f1 => [2, 3, 4].filter(n => n * f1 <= 12.5).map(n => ({ f1, n })));
export function tirageVentres() { const { f1, n } = COMBOS_VENTRES[Math.floor(Math.random() * COMBOS_VENTRES.length)]; return { f1, n, L: REGLAGES.L, v: 2 * REGLAGES.L * f1, cle: Math.random() }; }
export function diagVentres(d, f) {
  const o = { L: d.L, v: d.v }, m = modeProche(f, o);
  if (m.ok && m.n === d.n) return { ok: true, msg: '' };
  if (m.ok) return { ok: false, msg: `Vous obtenez ${m.n} ${m.n > 1 ? 'ventres' : 'ventre'}, pas ${d.n}. ${m.n < d.n ? 'Augmentez' : 'Diminuez'} la fréquence jusqu’à la prochaine grande amplitude et comptez à nouveau.` };
  return { ok: false, msg: 'La corde n’est pas dans une situation où elle vibre fortement : l’onde stationnaire est peu marquée. Cherchez des fréquences pour lesquelles l’amplitude devient grande, puis comptez les ventres.' };
}

// ---------- défi 2 : mesurer la distance entre deux nœuds puis calculer la longueur d’onde ----------
export const L_DEFI = [1.2, 1.5, 1.8, 2, 2.4];
export const TOL_LAMBDA = 0.12;
export function tirageLambda() { const L = L_DEFI[Math.floor(Math.random() * L_DEFI.length)], n = [2, 3, 4][Math.floor(Math.random() * 3)], d = Math.round(L * 100 / n), lam = 2 * d; return { L, Lcm: L * 100, n, d, lam, cle: Math.random() }; }
const nombre = s => { const t = String(s).replace(',', '.').replace(/\s/g, ''); return t === '' ? NaN : Number(t); };
export function diagLambda(d, saisie, x1, x2) {
  const v = nombre(saisie);
  if (!Number.isFinite(v)) return { ok: false, msg: 'Saisissez un nombre : la longueur d’onde λ en centimètres.' };
  if (v <= 0) return { ok: false, msg: 'La longueur d’onde est un nombre positif.' };
  if (Math.abs(v - d.lam) / d.lam <= TOL_LAMBDA) return { ok: true, msg: '' };
  const dm = Math.abs(x2 - x1);
  if (dm > 0 && Math.abs(v - dm) / dm <= 0.08) return { ok: false, msg: 'Vous avez donné la distance entre vos deux repères. Entre deux nœuds consécutifs il y a une demi-longueur d’onde : λ vaut le double de cette distance.' };
  if (dm > 0 && Math.abs(v - 2 * dm) / (2 * dm) <= 0.05) return { ok: false, msg: 'Votre calcul λ = 2d est juste avec vos repères, mais vos repères ne sont pas bien placés : ils doivent être sur deux nœuds consécutifs (points de la corde qui ne bougent pas).' };
  if (dm > 0 && Math.abs(v - dm / 2) / (dm / 2) <= 0.08) return { ok: false, msg: 'Vous avez divisé par 2 : la distance entre deux nœuds est la moitié de λ, donc λ est le double de cette distance.' };
  return { ok: false, msg: v < d.lam ? 'Valeur trop petite : placez les repères sur deux nœuds consécutifs, mesurez la distance d, puis calculez λ = 2d.' : 'Valeur trop grande : vérifiez que vos repères sont sur deux nœuds consécutifs (et non sur deux nœuds éloignés), puis calculez λ = 2d.' };
}
