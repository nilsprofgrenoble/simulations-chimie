// Modèle pur de la simulation 336 « Réfractométrie : indice et concentration » (TSTL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  Réfractomètre (type Abbe) : la limite entre la zone claire et la zone sombre du champ correspond à l’angle limite de réfraction entre l’échantillon et le prisme ; on la pointe sur un réticule et on lit n.
//  Modèle de l’échantillon : solution aqueuse de chlorure de sodium, n(c, T) = B + A·c + (dn/dT)·(T − 20 °C), linéaire sur 0–100 g/L, à 589 nm (raie D du sodium).
//  Les valeurs A, B, dn/dT sont choisies pour la simulation (ordre de grandeur réaliste) ; elles sont annoncées dans le panneau d’hypothèses.
//  Incertitudes : lecture à la demi-graduation (type B, loi rectangulaire), répétabilité (type A, s/√N), composition quadratique, propagation u(c) = u(n)/A ; compatibilité par le score z.
import { zScore } from './indModele.js';
export { zScore };

export const A = 1.45e-4;          // pente d’étalonnage, en L/g (indice par g/L)
export const B = 1.3330;           // indice de l’eau pure à 20 °C
export const DNDT = -1.0e-4;       // variation d’indice avec la température, par kelvin (modèle)
export const RES = 0.0005;         // graduation de la lecture du réfractomètre
export const C_MAX = 100;          // domaine d’étalonnage : 0 à 100 g/L
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const nSol = (c, T = 20) => B + A * c + DNDT * (T - 20);
export const lireN = (n, res = RES) => Math.round(n / res) * res;
export const concentration = (n, a = A, b = B) => (n - b) / a;
export const uB = (res = RES) => (res / 2) / Math.sqrt(3);
export const uA = (s, N) => s / Math.sqrt(N);
export const uComb = (a, b) => Math.hypot(a, b);
export const uConc = (un, a = A) => un / a;
export const ETALONS = [0, 20, 40, 60, 80, 100].map(c => ({ c, n: Math.round(nSol(c) * 1e4) / 1e4 }));

// ---------- Défi 1 : doser un échantillon inconnu ----------
export const TOL_POINTE = 0.0008;   // écart toléré entre la limite clair/sombre et le réticule au moment de la vérification
export function tirageDefiDosage() {
  const c = 8 + Math.floor(Math.random() * 85);   // 8 à 92 g/L
  return { c, cle: Math.random() };
}
export function diagDefiDosage(d, nBouton, cSaisi, uSaisi, okC, okU) {
  const nVrai = nSol(d.c);
  if (Math.abs(nBouton - nVrai) > TOL_POINTE) return { ok: false, etape: 'pointe', msg: 'La limite entre la zone claire et la zone sombre n’est pas sur le réticule : réglez d’abord la lecture, puis calculez.' };
  const nLu = lireN(nBouton), c = concentration(nLu), u = uConc(uB());
  if (!isFinite(cSaisi) || !okC(cSaisi, c, 0.03)) {
    if (isFinite(cSaisi) && Math.abs(cSaisi - nLu / A) < 0.02 * (nLu / A)) return { ok: false, etape: 'c', msg: 'Il faut retrancher l’indice de l’eau pure : c = (n − b) / a.', nLu, c, u };
    return { ok: false, etape: 'c', msg: 'La concentration ne correspond pas à votre lecture : c = (n − b) / a, avec b = 1,3330 et a = 1,45 × 10⁻⁴ L/g.', nLu, c, u };
  }
  if (!isFinite(uSaisi) || !okU(uSaisi, u, 0.12)) return { ok: false, etape: 'u', msg: 'L’incertitude u(c) n’est pas correcte : u(n) = demi-graduation / √3, puis u(c) = u(n) / a.', nLu, c, u };
  return { ok: true, etape: '', msg: '', nLu, c, u };
}

// ---------- Défi 2 : une solution est-elle conforme à son étiquette ? ----------
export function tirageDefiConforme() {
  for (let k = 0; k < 300; k++) {
    const cRef = [20, 30, 40, 50, 60, 70, 80][Math.floor(Math.random() * 7)], uRef = [0.5, 1.0][Math.floor(Math.random() * 2)];
    const n = nSol(cRef), nLu = lireN(n + (Math.random() - 0.5) * 8e-4), c = Math.round(concentration(nLu) * 10) / 10, u = Math.round(uConc(uB()) * 10) / 10;
    const dec = Math.random() < 0.5 ? 0 : [-1, 1][Math.floor(Math.random() * 2)] * (3 + Math.floor(Math.random() * 4));   // écart supplémentaire (solution mal préparée), en g/L
    const cMes = Math.round((c + dec) * 10) / 10, z = zScore(cMes, u, cRef, uRef);
    if (z < 1.5 || z > 3) return { cRef, uRef, c: cMes, u, z, cle: Math.random() };
  }
  return { cRef: 40, uRef: 0.5, c: 40.4, u: 1.0, z: zScore(40.4, 1.0, 40, 0.5), cle: Math.random() };
}
export const diagDefiConforme = (d, rep) => {
  const ok = (d.z <= 2) === (rep === 'oui');
  return ok ? { ok: true, msg: '' } : { ok: false, msg: d.z <= 2 ? `z = ${fr(d.z, 2)} ≤ 2 : l’écart est assez petit devant les incertitudes, la mesure est compatible avec l’étiquette.` : `z = ${fr(d.z, 2)} > 2 : l’écart est trop grand devant les incertitudes, la mesure n’est pas compatible avec l’étiquette.` };
};
