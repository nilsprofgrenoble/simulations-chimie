// ====================================================
//  MODÈLE DES « PARIS DE LA CLASSE » : ce que l'on calcule à partir des tracés superposés (sans aucun nom).
//  Un tracé : N valeurs de y (voir pariModele.js). Aucune dépendance à React ni au serveur (testé par node).
// ====================================================
import { N } from './pariModele.js';

export const MIN_AFFICHE = 3;      // même seuil que le serveur (supabase/86) : en dessous, un tracé désignerait son auteur

// Tracés reçus du serveur : on ne garde que les listes complètes, ramenées dans le graphique
export const nettoyer = (traces, yMax) => (Array.isArray(traces) ? traces : [])
  .filter(t => Array.isArray(t) && t.length === N && t.every(Number.isFinite)).map(t => t.map(v => Math.max(0, Math.min(yMax, v))));

// Tendance de la classe : à chaque abscisse, autant de paris au-dessus qu'au-dessous (peu sensible à un tracé farfelu)
export function mediane(traces) {
  if (!traces.length) return null;
  return Array.from({ length: N }, (_, i) => {
    const c = traces.map(t => t[i]).sort((a, b) => a - b), m = c.length >> 1;
    return c.length % 2 ? c[m] : (c[m - 1] + c[m]) / 2;
  });
}

// Bilan par constat (« Le départ », « La forme »…) avec les mêmes critères tolérants que pour l'élève :
// [{ cle, titre, ok, total, frequente: { txt, nb } ou null }]
export function bilan(traces, retours) {
  const m = new Map();
  traces.forEach(t => retours(t).forEach(r => {
    if (!m.has(r.cle)) m.set(r.cle, { cle: r.cle, titre: r.titre, ok: 0, total: 0, rates: new Map() });
    const b = m.get(r.cle);
    b.total++;
    if (r.ok) b.ok++; else b.rates.set(r.txt, (b.rates.get(r.txt) || 0) + 1);
  }));
  return [...m.values()].map(({ rates, ...b }) => {
    const [txt, nb] = [...rates].sort((x, y) => y[1] - x[1])[0] || [];
    return { ...b, frequente: txt ? { txt, nb } : null };
  });
}

// Élèves fictifs pour l'exemple : saut trop tôt, trop tard ou trop mou, droites, courbes à l'envers… (toujours les mêmes)
export function parisExemple(reference, xMax, yMax, nombre = 24) {
  let g = 20261226;
  const r = () => { g = (g + 0x6d2b79f5) >>> 0; let t = g; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const centre = () => (r() + r() + r()) / 1.5 - 1;       // entre −1 et 1, plutôt vers 0
  const borne = (v, max) => Math.max(0, Math.min(max, v));
  return Array.from({ length: nombre }, (_, k) => {
    const genre = k % 6 === 4 ? 'droite' : k % 12 === 9 ? 'envers' : 'proche';
    const decale = 0.13 * centre(), haut = 1 + 0.1 * centre(), bas = 0.05 * centre() * yMax, mou = Math.round(1 + 7 * r() * r()), f = 1 + 2 * r(), ph = 6 * r(), a0 = 0.02 * r() * yMax;
    const vrai = i => reference(borne((i / (N - 1) - decale * Math.sin(Math.PI * i / (N - 1))) * xMax, xMax));
    const y0 = reference(0), y1 = reference(xMax);
    return Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1);
      let y;
      if (genre === 'droite') y = y0 + (y1 - y0) * u;
      else if (genre === 'envers') y = vrai(N - 1 - i);
      else { const l = Math.min(mou, i, N - 1 - i); let s = 0, n = 0; for (let j = i - l; j <= i + l; j++) { s += vrai(j); n++; } y = s / n; }
      return Math.round(borne(y * haut + bas + a0 * Math.sin(2 * Math.PI * f * u + ph), yMax) * 100) / 100;
    });
  });
}
