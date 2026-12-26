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
// ref : fonction x → pH ; VE : volume équivalent (mL), ou null si l'élève ne peut pas le connaître (concentration inconnue) :
// la place du saut n'est alors pas jugée
export function analyserPariPH(trace, { ref, VE, xMax }) {
  const d = trace[0] - ref(0), f = trace[N - 1] - ref(xMax), m = plusForteMontee(trace, xMax, 0.06 * xMax);
  const depart = Math.abs(d) <= 1 ? 'juste' : trace[0] >= 6.5 ? 'pas-acide' : d > 0 ? 'haut' : 'bas';
  const ecart = VE == null ? 0 : m.x - VE;
  const saut = trace[N - 1] <= trace[0] ? 'descend' : m.hausse < 3 ? 'aucun' : Math.abs(ecart) <= 0.06 * xMax ? 'juste' : ecart < 0 ? 'tot' : 'tard';
  const fin = Math.abs(f) <= 1 ? 'juste' : f > 0 ? 'haut' : 'bas';
  return [['depart', depart], ['saut', saut], ['fin', fin]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// ---------- titrage conductimétrique par précipitation : deux droites et un coude ----------
// Colonne du coude : celle qui sépare le mieux le tracé en deux droites (moindres carrés)
export function coude(trace, xMax) {
  const ecarts = (a, b) => {
    const n = b - a + 1; let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (let i = a; i <= b; i++) { sx += i; sy += trace[i]; sxx += i * i; sxy += i * trace[i]; syy += trace[i] * trace[i]; }
    const vx = sxx - sx * sx / n, c = sxy - sx * sy / n;
    return syy - sy * sy / n - (vx ? c * c / vx : 0);
  };
  let mieux = Infinity, k = 0;
  for (let i = 5; i <= N - 6; i++) { const e = ecarts(0, i) + ecarts(i, N - 1); if (e < mieux) { mieux = e; k = i; } }
  return k / (N - 1) * xMax;
}
// ref : fonction x → conductivité ; VE : volume équivalent ; yMax : haut de l'axe (les seuils en dépendent)
export function analyserPariSigma(trace, { ref, VE, xMax, yMax }) {
  const d = trace[0] - ref(0);
  const depart = Math.abs(d) <= 0.12 * yMax ? 'juste' : trace[0] <= 0.08 * yMax ? 'nul' : d > 0 ? 'haut' : 'bas';
  const pente1 = trace[col(0.9 * VE, xMax)] - trace[0];
  const avant = Math.abs(pente1) <= 0.1 * yMax ? 'juste' : pente1 > 0 ? 'monte' : 'descend';
  const hausse = trace[N - 1] - trace[col(VE, xMax)];
  const ecart = coude(trace, xMax) - VE;
  const apres = hausse < -0.1 * yMax ? 'descend' : hausse < 0.2 * yMax ? 'plat' : Math.abs(ecart) <= 0.1 * xMax ? 'juste' : ecart < 0 ? 'tot' : 'tard';
  return [['depart', depart], ['avant', avant], ['apres', apres]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// ---------- titrage potentiométrique : un saut de potentiel entre deux montées lentes ----------
// ref : fonction x → E (V). La place du saut n'est pas jugée : elle dépend de la concentration cherchée.
export function analyserPariPot(trace, { ref, xMax }) {
  const d = trace[0] - ref(0), f = trace[N - 1] - ref(xMax), m = plusForteMontee(trace, xMax, 0.08 * xMax);
  const depart = Math.abs(d) <= 0.15 ? 'juste' : d > 0 ? 'haut' : 'bas';
  const saut = trace[N - 1] < trace[0] - 0.05 ? 'descend' : m.hausse < 0.25 ? 'aucun' : 'juste';
  const fin = Math.abs(f) <= 0.15 ? 'juste' : f > 0 ? 'haut' : 'bas';
  return [['depart', depart], ['saut', saut], ['fin', fin]].map(([cle, code]) => ({ cle, code, ok: code === 'juste' }));
}

// Phrases communes aux titrages pH-métriques d'un acide de concentration inconnue (la place du saut n'est pas jugée)
export function retoursPH(trace, { ref, xMax }) {
  const fin = String(Math.round(ref(xMax))), TXT = {
    depart: ['Le départ', { juste: 'Avant tout ajout, l’acide n’a pas réagi : le pH est bien inférieur à 7.',
      'pas-acide': 'l’erlenmeyer ne contient que l’acide au départ, le pH est donc bien inférieur à 7.',
      haut: 'le pH de départ est plus bas : la solution est nettement acide.',
      bas: 'le pH de départ est moins bas : il s’agit d’un acide faible, qui réagit peu avec l’eau.' }],
    saut: ['La forme', { juste: 'Le pH change peu pendant un moment, puis il grimpe d’un coup.',
      aucun: 'le pH ne monte pas régulièrement. Il change peu pendant un moment, puis il grimpe d’un coup.',
      descend: 'on verse une base, le pH monte.' }],
    fin: ['La fin', { juste: 'À la fin, la soude est en excès et la solution est nettement basique.',
      haut: `à la fin, le pH se stabilise vers ${fin}.`, bas: `à la fin, la soude est en excès : le pH monte jusque vers ${fin}.` }],
  };
  return analyserPariPH(trace, { ref, VE: null, xMax }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT[c.cle][0], txt: TXT[c.cle][1][c.code] }));
}
