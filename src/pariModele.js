// ====================================================
//  MODÈLE DU « PARI DESSINÉ » : l'élève trace la courbe qu'il prévoit AVANT de voir la vraie.
//  Un tracé est une liste de N valeurs de y (ou null) : une par colonne, x = xMax · i / (N − 1).
//  Repasser sur une partie du tracé la remplace. Aucune dépendance à React ni au dessin (testé par node).
// ====================================================
export const N = 101;
const arr = v => Math.round(v * 100) / 100;
export const traceVide = () => Array(N).fill(null);
export const traceValide = t => Array.isArray(t) && t.length === N && t.every(v => v === null || Number.isFinite(v));
const col = (x, xMax) => Math.max(0, Math.min(N - 1, Math.round(x / xMax * (N - 1))));

// Un trait de crayon entre deux points [x, y] : remplit toutes les colonnes traversées
export function peindre(trace, p0, p1, xMax) {
  const t = [...trace], a = col(p0[0], xMax), b = col(p1[0], xMax);
  if (a === b) { t[b] = arr(p1[1]); return t; }
  const s = b > a ? 1 : -1;
  for (let i = a; i !== b + s; i += s) t[i] = arr(p0[1] + (p1[1] - p0[1]) * (i - a) / (b - a));
  return t;
}

// Petits trous comblés : au plus `max` colonnes, bords compris (le doigt part rarement pile du bord)
export function combler(trace, max = 4) {
  const t = [...trace];
  for (let i = 0; i < N;) {
    if (t[i] !== null) { i++; continue; }
    let j = i; while (j < N && t[j] === null) j++;
    if (j - i <= max && !(i === 0 && j === N)) {
      const g = i > 0 ? t[i - 1] : t[j], d = j < N ? t[j] : t[i - 1];
      for (let k = i; k < j; k++) t[k] = arr(g + (d - g) * (k - i + 1) / (j - i + 1));
    }
    i = j;
  }
  return t;
}
// Zones [x début, x fin] encore vides
export function trous(trace, xMax) {
  const z = [];
  for (let i = 0; i < N;) {
    if (trace[i] !== null) { i++; continue; }
    let j = i; while (j < N && trace[j] === null) j++;
    z.push([Math.max(0, i - 1) / (N - 1) * xMax, Math.min(N - 1, j) / (N - 1) * xMax]);
    i = j;
  }
  return z;
}
export const complet = trace => trace.every(v => v !== null);
export const vide = trace => trace.every(v => v === null);

// Plus forte montée du tracé sur une largeur donnée (en unités de x) : { hausse, x } où x est le milieu de la montée
export function plusForteMontee(trace, xMax, largeur) {
  const l = Math.max(1, Math.round(largeur / xMax * (N - 1)));
  let hausse = -Infinity;
  for (let i = 0; i + l < N; i++) hausse = Math.max(hausse, trace[i + l] - trace[i]);
  // plusieurs fenêtres contiennent le même saut : on prend le milieu de celles qui valent le maximum
  const bons = [];
  for (let i = 0; i + l < N; i++) if (trace[i + l] - trace[i] >= hausse - 0.05) bons.push(i + l / 2);
  const milieu = bons.reduce((s, v) => s + v, 0) / bons.length;
  return { hausse, x: milieu / (N - 1) * xMax };
}

// ---------- titrage d'un acide par une base forte, suivi au pH-mètre ----------
// Compare le tracé à la vraie courbe et renvoie 3 constats { cle, ok, code } ; les phrases sont écrites par la simulation.
// ref : fonction x → pH ; VE : volume équivalent (mL)
export function analyserPariPH(trace, { ref, VE, xMax }) {
  const d = trace[0] - ref(0), f = trace[N - 1] - ref(xMax), m = plusForteMontee(trace, xMax, 0.06 * xMax);
  const depart = Math.abs(d) <= 1 ? 'juste' : trace[0] >= 6.5 ? 'pas-acide' : d > 0 ? 'haut' : 'bas';
  const ecart = m.x - VE;
  const saut = trace[N - 1] <= trace[0] ? 'descend' : m.hausse < 3 ? 'aucun' : Math.abs(ecart) <= 0.06 * xMax ? 'juste' : ecart < 0 ? 'tot' : 'tard';
  const fin = Math.abs(f) <= 1 ? 'juste' : f > 0 ? 'haut' : 'bas';
  return [['depart', depart], ['saut', saut], ['fin', fin]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}
