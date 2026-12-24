// « Ajuster le modèle à mes mesures » (simulateur de titrages), sur le principe du château d'eau du labo (simulation 435) :
// le modèle cherche les réglages non bloqués qui collent le mieux aux points mesurés (moindres carrés).
// Réglages possibles : la concentration de chaque espèce du bécher, et un décalage constant de la grandeur mesurée
// (électrode de référence, potentiel formel du milieu, sonde pH). La burette et les volumes ne changent jamais.
import { pointUnique } from './simTitrageG.js';
import { potentiel } from './simTitrageExport.js';

export const MIN_POINTS = 8;
const MAX_POINTS = 40;   // assez pour caler une courbe de titrage, sans figer la page

// Points répartis sur toute la mesure (le premier et le dernier compris)
function echantillon(pts) {
  if (pts.length <= MAX_POINTS) return pts;
  return Array.from({ length: MAX_POINTS }, (_, i) => pts[Math.round(i * (pts.length - 1) / (MAX_POINTS - 1))]);
}

// p : réglages numériques du titrage ; mesures : [{ V, y }] ; grandeur : 'pH' ou 'E'
// libres : indices des espèces du bécher dont la concentration peut changer ; decaler : le décalage constant peut changer
// Retour : { c: concentrations (toutes), decalage, ecart (écart moyen), ecartAvant, incertaines: indices mal déterminés, bords: indices en butée }
export function ajuster(p, mesures, { grandeur, electrode = 'pt', ref = 'esh', exclus = [], libres = [], decaler = true }) {
  const pts = echantillon(mesures);
  const val = grandeur === 'E' ? q => potentiel(q, electrode, ref) : q => q.pH;
  const essai = c => ({ ...p, becher: p.becher.map((x, i) => ({ ...x, c: c[i] })) });
  // écart quadratique, le décalage (s'il est libre) étant calculé directement : la moyenne des différences
  const cout = c => {
    const q = essai(c), diff = [];
    let perdus = 0;
    for (const m of pts) { const v = val(pointUnique(q, m.V, exclus)); if (v == null || !Number.isFinite(v)) perdus++; else diff.push(m.y - v); }
    if (!diff.length) return { s: Infinity, decalage: 0 };
    const decalage = decaler ? diff.reduce((a, b) => a + b, 0) / diff.length : 0;
    const s = diff.reduce((a, d) => a + (d - decalage) ** 2, 0) / diff.length;
    return { s: perdus > pts.length / 5 ? Infinity : s, decalage };
  };
  const c0 = p.becher.map(x => x.c);
  const bas = c0.map(c => c / 10), haut = c0.map(c => Math.min(5, c * 10));
  let c = [...c0], meilleur = cout(c);
  const ecartAvant = Math.sqrt(cout0(p, pts, val, exclus));
  const tenter = (i, v) => {
    const t = [...c]; t[i] = Math.min(haut[i], Math.max(bas[i], v));
    const r = cout(t); if (r.s < meilleur.s) { c = t; meilleur = r; }
  };
  // balayage large (échelle logarithmique), puis resserrement autour du meilleur
  for (let tour = 0; tour < (libres.length > 1 ? 2 : 1); tour++) {
    for (const i of libres) for (let k = 0; k <= 20; k++) tenter(i, bas[i] * (haut[i] / bas[i]) ** (k / 20));
  }
  for (let facteur = 1.12; libres.length && facteur > 1.001; facteur = 1 + (facteur - 1) / 2) {
    for (const i of libres) { tenter(i, c[i] * facteur); tenter(i, c[i] / facteur); tenter(i, c[i] * Math.sqrt(facteur)); tenter(i, c[i] / Math.sqrt(facteur)); }
  }
  // mal déterminée : ±20 % sur la concentration ne change presque rien à l'écart (équivalence non atteinte par les mesures…)
  const incertaines = libres.filter(i => [1.2, 1 / 1.2].some(f => {
    const t = [...c]; t[i] *= f; return Math.sqrt(cout(t).s) < Math.sqrt(meilleur.s) * 1.1 + (grandeur === 'E' ? 0.003 : 0.03);
  }));
  const bords = libres.filter(i => c[i] <= bas[i] * 1.001 || c[i] >= haut[i] * 0.999);
  return { c, decalage: meilleur.decalage, ecart: Math.sqrt(meilleur.s), ecartAvant, incertaines, bords };
}

// écart avant ajustement : le modèle tel quel, sans décalage
function cout0(p, pts, val, exclus) {
  let s = 0, n = 0;
  for (const m of pts) { const v = val(pointUnique(p, m.V, exclus)); if (v != null && Number.isFinite(v)) { s += (m.y - v) ** 2; n++; } }
  return n ? s / n : NaN;
}
