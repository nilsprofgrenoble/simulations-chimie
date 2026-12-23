// Modèle de la simulation 69 « Loi d'Ohm, caractéristique et capteur résistif » (2GT), pur et testé par node.
//  Générateur idéal réglable, appareils parfaits. Résistor : I = U/R. Lampe « 6 V ; 100 mA » : la même loi que la simulation 68 (circuits2gtModele.js).
//  Thermistance et photorésistance : elecModele.js (la formule n'est pas au programme, seule la courbe d'étalonnage est exploitée).
//  Unités : volts, milliampères, ohms.
import { courant } from './circuits2gtModele.js';
import { ctn, ctnInverse, ldr, regression } from './elecModele.js';
export { nbf, NB } from './circuits2gtModele.js';

export const VALEURS = [47, 100, 150, 220, 330, 470, 680, 1000];
export const INCONNUS = [120, 180, 270, 390, 560];
export const U_MAX = 6, U_PAS = 0.5;
export const borneU = u => Math.min(U_MAX, Math.max(0, Math.round(u / U_PAS) * U_PAS));
// dip : 'lampe' ou une résistance en ohms (nombre)
export const intensite = (dip, U) => dip === 'lampe' ? courant('l100', U) : (1000 * U) / dip;
export const courbeLampe = Array.from({ length: 71 }, (_, k) => [intensite('lampe', k * 0.1), k * 0.1]);

// ---------- point de fonctionnement : dipôle en série avec un résistor R, sur un générateur de tension ug ----------
export const uDispo = (ug, R, I) => ug - (R * I) / 1000;              // tension laissée au dipôle par le générateur et le résistor
export const uDip = (dip, I) => dip === 'lampe' ? 6 * Math.pow(Math.max(I, 0) / 100, 1.72) : (dip * I) / 1000;
export function fonctionnement(ug, R, dip) {
  let a = 0, b = (1000 * ug) / R;
  for (let k = 0; k < 60; k++) { const i = (a + b) / 2; if (uDip(dip, i) > uDispo(ug, R, i)) b = i; else a = i; }
  return { I: a, U: uDip(dip, a) };
}

// ---------- capteurs ----------
export const TH_MIN = 10, TH_MAX = 70;
export const rCtn = th => ctn(th) / 1000;                              // kΩ
export const thDe = r => ctnInverse(r * 1000);
export const COURBE_CTN = Array.from({ length: 61 }, (_, k) => [10 + k, rCtn(10 + k)]);
// Lampe à la hauteur h (cm) au-dessus de la photorésistance : éclairement en 1/h², 1 000 lux à 10 cm (valeurs choisies pour la simulation)
export const H_MIN = 10, H_MAX = 50;
export const lux = h => Math.round(100000 / (h * h));
export const rLdr = e => ldr(e) / 1000;
export const COURBE_LDR = Array.from({ length: 97 }, (_, k) => [40 + k * 10, rLdr(40 + k * 10)]);

// ---------- modélisation d'un nuage de points [I en mA, U en V] : U = k·I (kind 'lin') ou U = a·I + b ('aff') ; pente en ohms ----------
export function modeliser(pts, kind) {
  if (kind === 'lin') { const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0); return sxx > 0 ? { a: 1000 * pts.reduce((s, p) => s + p[0] * p[1], 0) / sxx, b: 0 } : null; }
  if (new Set(pts.map(p => p[0])).size < 2) return null;
  const r = regression(pts); return { a: r.a * 1000, b: r.b };
}
export function codePython(pts, kind) {
  const l = i => pts.map(p => (i ? p[1] : p[0] / 1000).toFixed(i ? 1 : 4)).join(', ');
  return `import numpy as np
import matplotlib.pyplot as plt

I = np.array([${l(0)}])   # intensité en A
U = np.array([${l(1)}])   # tension en V

plt.plot(I, U, "o")
${kind === 'aff' ? `a, b = np.polyfit(I, U, 1)       # modèle U = a × I + b
plt.plot(I, a * I + b)
print("a =", a, "ohms ; b =", b, "V")` : `k = np.sum(I * U) / np.sum(I ** 2)   # modèle U = k × I
plt.plot(I, k * I)
print("k =", k, "ohms")`}
plt.xlabel("I (A)")
plt.ylabel("U (V)")
plt.show()`;
}

// ---------- défis ----------
const parmi = (l, rnd) => l[Math.floor(rnd() * l.length)];
const a1 = (x, n = 10) => Math.round(x * n) / n;
export const ALIM = 5;                                                // tension du circuit du capteur (V)
export function tirageDefi(type, rnd = Math.random) {
  if (type === 'res') { const R = parmi([100, 150, 220, 330, 470], rnd), U = parmi([3, 4, 5, 6], rnd), I = a1((1000 * U) / R); return { R, U, I, vrai: (1000 * U) / I, tol: 0.05 }; }
  if (type === 'courant') { const R = parmi([100, 150, 220, 330, 470], rnd), U = parmi([3, 4, 5, 6], rnd); return { R, U, I: (1000 * U) / R, vrai: (1000 * U) / R, tol: 0.05 }; }
  if (type === 'fonct') { const ug = parmi([4, 5, 6], rnd), R = parmi([47, 68, 100], rnd), f = fonctionnement(ug, R, 'lampe'); return { ug, R, I: f.I, U: f.U, vrai: f.I, tol: Math.max(0.08, 4 / f.I) }; }
  const th = parmi([15, 20, 25, 30, 35, 40, 45], rnd), I = a1(ALIM / rCtn(th), 100); return { I, r: ALIM / I, vrai: thDe(ALIM / I), tolAbs: 4 };
}
