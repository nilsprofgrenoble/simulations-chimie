// Modèle écrit par l'élève (tableur) : une expression de x et de paramètres, ajustée par moindres carrés (Levenberg-Marquardt).
//
// Écriture acceptée : nombres (virgule ou point décimal), x, paramètres (lettres : a, b, k, tau, y0…), + − × * / ^ ² ³, parenthèses,
// fonctions exp, ln, log (base 10), sqrt, sin, cos, tan, abs ; constantes e et pi. Exemple : a*exp(-x/tau)+b, A*(1-exp(-k*x)), a*x^2+b.
// Aucune évaluation de texte par le navigateur : l'expression est lue par un petit analyseur, puis calculée sur son arbre.
//
// Hypothèses de l'ajustement (rappelées dans l'outil) : moindres carrés ordinaires, tous les points ont le même poids, x sans incertitude ;
// recherche itérative partant de plusieurs valeurs de départ (et de celles que l'élève donne) : la solution retenue est la meilleure trouvée,
// sans garantie que ce soit le meilleur ajustement possible ; incertitudes-types des paramètres par linéarisation autour de la solution
// (matrice de covariance s²·(JᵀJ)⁻¹, s² = somme des carrés des écarts / (n − nombre de paramètres)).

import { inverser } from './grapheurCalculs.js';

const FONCTIONS = { exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs };
const CONSTANTES = { e: Math.E, pi: Math.PI };

function jetons(texte) {
  const t = String(texte || '').replace(/[×·]/g, '*').replace(/[−–]/g, '-').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi');
  const L = []; let i = 0;
  while (i < t.length) {
    const c = t[i];
    if (/\s/.test(c)) { i++; continue; }
    const n = /^(\d+([.,]\d*)?|[.,]\d+)([eE][+-]?\d+)?/.exec(t.slice(i));
    if (n) { L.push({ k: 'n', v: Number(n[0].replace(',', '.')) }); i += n[0].length; continue; }
    const id = /^[A-Za-zÀ-ÿα-ωΑ-Ω_][A-Za-zÀ-ÿα-ωΑ-Ω_0-9₀-₉]*/.exec(t.slice(i));
    if (id) { L.push({ k: 'id', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^()'.includes(c)) { L.push({ k: c }); i++; continue; }
    throw new Error(`Caractère non reconnu : « ${c} ».`);
  }
  return L;
}

// Analyse descendante : somme > produit (avec multiplication implicite, « 2x », « a(x+1) ») > puissance > unaire > atome
export function analyserModele(texte) {
  const L = jetons(texte); let p = 0;
  const voir = () => L[p], prendre = k => { if (!L[p] || L[p].k !== k) throw new Error(k === ')' ? 'Une parenthèse fermante manque.' : `« ${k} » attendu.`); return L[p++]; };
  const somme = () => { let a = produit(); while (voir() && (voir().k === '+' || voir().k === '-')) { const o = L[p++].k; a = { o, a, b: produit() }; } return a; };
  const commenceAtome = j => j && (j.k === 'n' || j.k === 'id' || j.k === '(');
  const produit = () => { let a = puissance(); for (;;) { const j = voir(); if (j && (j.k === '*' || j.k === '/')) { p++; a = { o: j.k, a, b: puissance() }; } else if (commenceAtome(j)) a = { o: '*', a, b: puissance() }; else return a; } };
  const puissance = () => { const a = unaire(); if (voir() && voir().k === '^') { p++; return { o: '^', a, b: puissance() }; } return a; };
  const unaire = () => { if (voir() && voir().k === '-') { p++; return { o: 'neg', a: unaire() }; } if (voir() && voir().k === '+') { p++; return unaire(); } return atome(); };
  const atome = () => {
    const j = L[p++];
    if (!j) throw new Error('L’expression est incomplète.');
    if (j.k === 'n') return { o: 'n', v: j.v };
    if (j.k === '(') { const a = somme(); prendre(')'); return a; }
    if (j.k === 'id') {
      const nom = j.v;
      if (FONCTIONS[nom.toLowerCase()] && voir() && voir().k === '(') { p++; const a = somme(); prendre(')'); return { o: 'f', f: nom.toLowerCase(), a }; }
      if (nom === 'x') return { o: 'x' };
      if (CONSTANTES[nom]) return { o: 'n', v: CONSTANTES[nom] };
      return { o: 'p', nom };
    }
    throw new Error(`« ${j.k} » mal placé.`);
  };
  if (!L.length) throw new Error('Écrivez une expression, par exemple a*exp(-k*x)+b.');
  const arbre = somme();
  if (p < L.length) throw new Error(`« ${L[p].k === 'id' || L[p].k === 'n' ? L[p].v : L[p].k} » en trop ou mal placé.`);
  const noms = []; (function parcourir(n) { if (!n) return; if (n.o === 'p' && !noms.includes(n.nom)) noms.push(n.nom); parcourir(n.a); parcourir(n.b); })(arbre);
  if (!JSON.stringify(arbre).includes('"o":"x"')) throw new Error('L’expression doit contenir x (la grandeur en abscisse).');
  if (!noms.length) throw new Error('Il faut au moins un paramètre à ajuster (une lettre comme a, b ou k).');
  if (noms.length > 5) throw new Error('Cinq paramètres au plus.');
  return { arbre, noms };
}

function evaluer(n, x, P) {
  switch (n.o) {
    case 'n': return n.v;
    case 'x': return x;
    case 'p': return P[n.nom];
    case 'neg': return -evaluer(n.a, x, P);
    case 'f': return FONCTIONS[n.f](evaluer(n.a, x, P));
    case '+': return evaluer(n.a, x, P) + evaluer(n.b, x, P);
    case '-': return evaluer(n.a, x, P) - evaluer(n.b, x, P);
    case '*': return evaluer(n.a, x, P) * evaluer(n.b, x, P);
    case '/': return evaluer(n.a, x, P) / evaluer(n.b, x, P);
    case '^': return evaluer(n.a, x, P) ** evaluer(n.b, x, P);
    default: return NaN;
  }
}

// Levenberg-Marquardt à partir d'un point de départ ; renvoie { p, ssr } ou null
function lm(f, x, y, p0, iter = 200) {
  const m = p0.length, n = x.length;
  let p = p0.slice(), lambda = 1e-3;
  const resid = q => { const r = new Array(n); for (let i = 0; i < n; i++) { const v = f(x[i], q); if (!Number.isFinite(v)) return null; r[i] = y[i] - v; } return r; };
  const somme2 = r => r.reduce((s, v) => s + v * v, 0);
  let r = resid(p); if (!r) return null;
  let ssr = somme2(r);
  for (let it = 0; it < iter; it++) {
    const J = x.map(() => new Array(m));
    for (let j = 0; j < m; j++) {
      const h = 1e-6 * Math.max(Math.abs(p[j]), 1e-6), q = p.slice(); q[j] += h;
      for (let i = 0; i < n; i++) { const d = (f(x[i], q) - f(x[i], p)) / h; if (!Number.isFinite(d)) return null; J[i][j] = d; }
    }
    const A = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0)));
    const g = Array.from({ length: m }, (_, a) => J.reduce((s, row, i) => s + row[a] * r[i], 0));
    let progres = false;
    for (let essai = 0; essai < 12; essai++) {
      const N = A.map((row, a) => row.map((v, b) => (a === b ? v * (1 + lambda) + 1e-15 : v)));
      const inv = inverser(N); if (!inv) { lambda *= 10; continue; }
      const dp = inv.map(row => row.reduce((s, v, b) => s + v * g[b], 0)), q = p.map((v, j) => v + dp[j]);
      const rq = resid(q);
      if (rq) { const s2 = somme2(rq); if (s2 < ssr) { const gain = ssr - s2; p = q; r = rq; ssr = s2; lambda = Math.max(lambda / 10, 1e-12); progres = gain > 1e-14 * (1 + ssr); break; } }
      lambda *= 10;
    }
    if (!progres) break;
  }
  return { p, ssr };
}

// Ajuste l'expression sur les points (x, y). departs : { nom: valeur } donnés par l'élève (facultatif).
// Renvoie un modèle au format des autres ({ f, r2, sr, ddl, n, residus, nbp, params: [{ nom, val, u }] }) ou { erreur }.
export function ajusterLibre(texte, x, y, departs = {}) {
  let a;
  try { a = analyserModele(texte); } catch (e) { return { erreur: e.message }; }
  const { arbre, noms } = a, m = noms.length, n = x.length;
  if (n < m + 1) return { erreur: `Il faut au moins ${m + 1} points pour ${m} paramètre${m > 1 ? 's' : ''}.` };
  const f = (xx, q) => { const P = {}; noms.forEach((k, j) => { P[k] = q[j]; }); return evaluer(arbre, xx, P); };
  // valeurs de départ : celles de l'élève, puis des essais d'ordres de grandeur variés (signes compris)
  const donne = noms.map(k => { const v = Number(String(departs[k] ?? '').replace(',', '.')); return String(departs[k] ?? '').trim() !== '' && Number.isFinite(v) ? v : null; });
  const echelleY = Math.max(...y.map(Math.abs), 1e-12), echelleX = Math.max(...x.map(Math.abs), 1e-12);
  const candidats = [1, -1, 0.5, 2, echelleY, 1 / echelleX, -1 / echelleX, 0.1, 10, 0.01, -0.1, 100, 1e-3];
  let graine = 12345; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
  const departsListe = [noms.map((_, j) => donne[j] ?? 1)];
  for (let s = 0; s < 40; s++) departsListe.push(noms.map((_, j) => donne[j] ?? candidats[Math.floor(hasard() * candidats.length)] * (0.5 + hasard())));
  let meilleur = null;
  for (const p0 of departsListe) { const r = lm(f, x, y, p0); if (r && (!meilleur || r.ssr < meilleur.ssr)) meilleur = r; }
  if (!meilleur) return { erreur: 'Le calcul n’aboutit pas (valeur impossible, par exemple ln d’un nombre négatif) : donnez des valeurs de départ plausibles.' };
  const p = meilleur.p, ddl = n - m, residus = x.map((xx, i) => y[i] - f(xx, p));
  const moy = y.reduce((s, v) => s + v, 0) / n, sst = y.reduce((s, v) => s + (v - moy) ** 2, 0);
  const sr = ddl > 0 ? Math.sqrt(meilleur.ssr / ddl) : 0;
  let u = p.map(() => NaN);
  if (ddl > 0) {
    const J = x.map(xx => p.map((v, j) => { const h = 1e-6 * Math.max(Math.abs(v), 1e-6), q = p.slice(); q[j] += h; return (f(xx, q) - f(xx, p)) / h; }));
    const inv = inverser(Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0))));
    if (inv) u = inv.map((row, j) => Math.sqrt(Math.max(0, row[j] * sr * sr)));
  }
  return { f: xx => f(xx, p), r2: sst > 0 ? 1 - meilleur.ssr / sst : NaN, sr, ddl, n, residus, nbp: m, expr: String(texte).trim(), params: noms.map((nom, j) => ({ nom, val: p[j], u: u[j] })) };
}
