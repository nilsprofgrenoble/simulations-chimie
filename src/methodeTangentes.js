// Méthode des tangentes (titrage pH-métrique) — logique pure, testée dans methodeTangentes.test.mjs.
//  1. Tangente en A (pente = pente locale calculée avec A et ses deux voisins).
//  2. Tangente en B, parallèle à la première (même pente) : l'élève choisit B pour qu'elle touche la courbe.
//  3. Droite à égale distance des deux tangentes (parallèle, ordonnée à l'origine = moyenne).
//  4. Équivalence : intersection de cette droite avec la courbe (segments entre les points de mesure).
import { penteLocale } from './simulations/grapheurCalculs.js';

export function methodeTangentes(x, y, iA, iB) {
  if (!Array.isArray(x) || iA == null || !isFinite(x[iA]) || !isFinite(y[iA])) return null;
  const p = penteLocale(x, y, iA);
  if (p == null || !isFinite(p)) return null;
  const A = { x: x[iA], y: y[iA] }, r = { p, A, b1: A.y - p * A.x, B: null, b2: null, b: null, echelle: 0, ecart: null, penteB: null, eq: null };
  if (iB == null || iB === iA || !isFinite(x[iB]) || !isFinite(y[iB])) return r;
  r.B = { x: x[iB], y: y[iB] };
  r.b2 = r.B.y - p * r.B.x;
  r.b = (r.b1 + r.b2) / 2;
  r.ecart = Math.abs(r.b1 - r.b2);          // décalage vertical entre les deux tangentes
  r.penteB = penteLocale(x, y, iB);
  const xs = x.filter(isFinite), ys = y.filter(isFinite);
  r.echelle = Math.max(...xs) > Math.min(...xs) ? (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs)) : 0;   // pente moyenne de toute la courbe          // pente réelle de la courbe en B : sert à juger si la 2e tangente touche bien la courbe
  if (!(r.ecart > 1e-12)) return r;          // deux tangentes confondues : pas de droite intermédiaire
  const ordre = x.map((_, k) => k).filter(k => isFinite(x[k]) && isFinite(y[k])).sort((a, c) => x[a] - x[c]);
  const lo = Math.min(A.x, r.B.x), hi = Math.max(A.x, r.B.x);
  let meilleur = null;
  for (let k = 0; k + 1 < ordre.length; k++) {
    const x1 = x[ordre[k]], y1 = y[ordre[k]], x2 = x[ordre[k + 1]], y2 = y[ordre[k + 1]];
    if (x2 === x1 || x2 < lo || x1 > hi) continue;
    const f1 = y1 - (p * x1 + r.b), f2 = y2 - (p * x2 + r.b);
    if (f1 === 0 && f2 === 0) continue;
    if (f1 * f2 > 0) continue;
    const t = f1 === f2 ? 0 : f1 / (f1 - f2), xe = x1 + t * (x2 - x1);
    if (xe < lo - 1e-12 || xe > hi + 1e-12) continue;
    const raideur = Math.abs((y2 - y1) / (x2 - x1));
    if (!meilleur || raideur > meilleur.raideur) meilleur = { x: xe, y: y1 + t * (y2 - y1), raideur };
  }
  if (meilleur) r.eq = { x: meilleur.x, y: meilleur.y };
  return r;
}
// Texte d'alerte quand la 2e tangente ne semble pas tangente à la courbe (pente locale en B très différente de p)
export function ecartPenteB(r) {
  if (!r || r.penteB == null || !isFinite(r.penteB)) return null;
  const ref = Math.max(Math.abs(r.p), Math.abs(r.penteB), 0.15 * (r.echelle || 0));   // sur un palier presque plat, de petits écarts de pente ne comptent pas
  return ref > 0 ? Math.abs(r.penteB - r.p) / ref : 0;
}

// Construction enregistrée dans le document : on ne garde que les abscisses des deux points touchés (xa, xb), pas des numéros de ligne
// (ils resteraient justes même si l'on insère des lignes dans le tableau). Le point retenu est celui dont l'abscisse est la plus proche.
export function indexProche(x, v) {
  let m = null;
  x.forEach((xi, i) => { if (isFinite(xi) && (m === null || Math.abs(xi - v) < Math.abs(x[m] - v))) m = i; });
  return m;
}
export function construireTangentes(x, y, tg) {
  if (!tg || !isFinite(tg.xa) || !Array.isArray(x) || !x.length) return null;
  const iA = indexProche(x, tg.xa), iB = tg.xb == null || !isFinite(tg.xb) ? null : indexProche(x, tg.xb);
  return methodeTangentes(x, y, iA, iB);
}
