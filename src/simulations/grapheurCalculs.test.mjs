import { compilerFormule, evaluerColonnes, regressionParabole, regressionExponentielle, ajuster, echelleLog, penteLocale, penteFonction, serieDe } from './grapheurCalculs.js';
let ok = 0; const q = (c, m) => { if (!c) { console.error('ÉCHEC : ' + m); process.exit(1); } ok++; };
const pres = (a, b, t, m) => q(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} : ${a} ≠ ${b}`);
const ev = (f, v = {}) => { const c = compilerFormule(f, Object.keys(v)); q(c.ok, f + ' : ' + c.erreur); return c.evaluer(v); };

// Formules
pres(ev('2+3*4'), 14, 1e-12, 'priorité'); pres(ev('(2+3)*4'), 20, 1e-12, 'parenthèses');
pres(ev('-2^2'), -4, 1e-12, 'moins unaire et puissance'); pres(ev('2^3^2'), 512, 1e-12, 'puissance associative à droite');
pres(ev('2^-1'), 0.5, 1e-12, 'puissance négative'); pres(ev('10/4'), 2.5, 1e-12, 'division');
pres(ev('1,5*2'), 3, 1e-12, 'virgule décimale'); pres(ev('2,5e-3*1000'), 2.5, 1e-12, 'notation e');
pres(ev('-log(A)', { A: 0.1 }), 1, 1e-12, 'log décimal'); pres(ev('ln(exp(2))'), 2, 1e-12, 'ln exp');
pres(ev('sqrt(U^2+V^2)', { U: 3, V: 4 }), 5, 1e-12, 'sqrt'); pres(ev('2×π'), 2 * Math.PI, 1e-12, 'pi et ×');
pres(ev('m*g*h', { m: 2, g: 9.8, h: 3 }), 58.8, 1e-12, 'variables'); pres(ev('t_1 + t', { t_1: 1, t: 2 }), 3, 1e-12, 'nom avec _');
pres(ev('A − 1', { A: 5 }), 4, 1e-12, 'signe moins typographique');
for (const mauvais of ['', '2+', '(2', '2 $ 3', 'foo(2)', 'x+1', '2 3']) q(!compilerFormule(mauvais, ['A']).ok, 'doit refuser « ' + mauvais + ' »');
q(!compilerFormule('process.exit(1)', []).ok && !compilerFormule('constructor', []).ok, 'aucune exécution de code');
// colonnes calculées : division par zéro et cellules vides → NaN
const cols = [{ nom: 'T', unite: '' }, { nom: 'A', unite: '', formule: '-log(T)' }, { nom: 'B', unite: '', formule: '1/(T-1)' }, { nom: 'C', unite: '', formule: 'D*2' }];
const r = evaluerColonnes(cols, [['0,1'], ['1'], ['']]);
pres(r.valeurs[1][0], 1, 1e-12, 'colonne calculée'); q(Number.isNaN(r.valeurs[2][1]), 'division par zéro → NaN'); q(Number.isNaN(r.valeurs[1][2]), 'cellule vide → NaN');
q(r.erreurs[3].includes('D'), 'colonne inconnue signalée');
const sd = serieDe(r.valeurs, 0, 1); q(sd.x.length === 2 && sd.lig[1] === 1, 'séries : lignes incomplètes ignorées');

// Parabole : données exactes
let x = [0, 1, 2, 3, 4, 5, 6], y = x.map(v => 2 * v * v - 3 * v + 1);
let p = regressionParabole(x, y);
pres(p.p[0], 2, 1e-10, 'a'); pres(p.p[1], -3, 1e-10, 'b'); pres(p.p[2], 1, 1e-10, 'c'); q(p.sr < 1e-8, 'sr nul');
// x grand devant son étendue (stabilité)
x = [1000, 1001, 1002, 1003, 1004]; y = x.map(v => 0.5 * (v - 1002) ** 2 + 7);
p = regressionParabole(x, y); pres(p.f(1002), 7, 1e-6, 'stabilité x grand'); pres(p.p[0], 0.5, 1e-6, 'a stabilité');
q(regressionParabole([1, 2, 3], [1, 4, 9]) === null, 'moins de 4 points refusé');

// Exponentielles : récupération exacte
x = [0, 1, 2, 3, 4, 5, 6, 8]; y = x.map(v => 5 * Math.exp(-0.4 * v));
let e = regressionExponentielle(x, y, false);
pres(e.A, 5, 1e-6, 'A'); pres(e.k, -0.4, 1e-6, 'k'); pres(e.tau, 2.5, 1e-6, 'tau');
y = x.map(v => 12 - 12 * Math.exp(-v / 2.5));            // charge d'un condensateur : 12 (1 − e^(−t/τ))
e = regressionExponentielle(x, y, true);
pres(e.y0, 12, 1e-6, 'asymptote'); pres(e.A, -12, 1e-6, 'amplitude'); pres(e.tau, 2.5, 1e-6, 'tau charge');
// x décalé (t0 grand) : le résultat doit rester juste
x = [100, 101, 102, 103, 104, 105]; y = x.map(v => 3 * Math.exp(-0.7 * (v - 100)));
e = regressionExponentielle(x, y, false); pres(e.k, -0.7, 1e-6, 'k décalé'); pres(e.f(102), 3 * Math.exp(-1.4), 1e-6, 'f décalé');
// croissance
x = [0, 1, 2, 3, 4, 5]; y = x.map(v => 0.2 * Math.exp(0.9 * v)); e = regressionExponentielle(x, y, false); pres(e.k, 0.9, 1e-6, 'croissance');
q(ajuster('affine', [1, 2, 3, 4], [2, 4, 6, 8.1]).f(5) > 9.9, 'affine au même format');
q(ajuster('inconnu', [1, 2], [1, 2]) === null, 'modèle inconnu');

// Échelle log
const l = echelleLog(3, 800); q(l.min === 0 && l.max === 3, 'bornes log'); q(l.graduations.some(g => g.v === 5 && !g.principale) && l.graduations.some(g => g.v === 100 && g.principale), 'graduations 1-2-5');
q(echelleLog(0, 5) === null && echelleLog(-1, 5) === null, 'log refuse ≤ 0');
// Tangente
pres(penteLocale([0, 1, 2, 3], [0, 1, 4, 9], 1), 2, 1e-12, 'pente locale (x²) en 1 = (4−0)/2'); pres(penteFonction(v => v * v, 3), 6, 1e-6, 'dérivée');

// Courbes : segments, courbe lissée, plage de points
{
  const { valeurSegments, courbeLissee, restreindre, trierPoints } = await import('./grapheurCalculs.js');
  const t = trierPoints([3, 1, 2], [30, 10, 20]); q(t.x.join() === '1,2,3' && t.y.join() === '10,20,30', 'tri des points');
  pres(valeurSegments([0, 2, 4], [0, 4, 0], 1), 2, 1e-12, 'segments : milieu du premier intervalle');
  pres(valeurSegments([4, 0, 2], [0, 0, 4], 3), 2, 1e-12, 'segments : points non triés');
  q(valeurSegments([0, 2], [0, 4], 3) === null && valeurSegments([0, 2], [0, 4], -1) === null, 'segments : null hors de la plage');
  // lissée : passe par les points, ne dépasse pas (monotone) et ne déraille pas sur un palier
  const X = [0, 1, 2, 3, 4], Y = [0, 1, 1, 5, 6];
  const L = courbeLissee(X, Y, 10);
  X.forEach((xv, i) => q(L.some(p => Math.abs(p.x - xv) < 1e-12 && Math.abs(p.y - Y[i]) < 1e-9), 'lissée : passe par le point ' + i));
  q(L.every((p, k) => k === 0 || p.y >= L[k - 1].y - 1e-9), 'lissée : reste croissante pour des données croissantes');
  q(L.every(p => p.y >= -1e-9 && p.y <= 6 + 1e-9), 'lissée : pas de dépassement');
  q(courbeLissee([1, 2], [3, 4]).length === 2, 'lissée : moins de 3 points → les points eux-mêmes');
  // plage : bornes dans le désordre, bornes absentes
  const s = { x: [1, 2, 3, 4, 5], y: [1, 2, 3, 4, 5], u: [0, 0, 0, 0, 0], lig: [0, 1, 2, 3, 4] };
  let r = restreindre(s, 2, 4); q(r.sous.x.join() === '2,3,4' && r.dedans.join() === 'false,true,true,true,false' && r.active, 'plage [2 ; 4]');
  r = restreindre(s, 4, 2); q(r.sous.x.join() === '2,3,4', 'plage : bornes inversées');
  r = restreindre(s, NaN, 3); q(r.sous.x.join() === '1,2,3', 'plage : seulement une borne haute');
  r = restreindre(s, NaN, NaN); q(r.sous.x.length === 5 && !r.active, 'plage : aucune borne = tous les points');
  r = restreindre(s, 2, 4); q(r.sous.lig.join() === '1,2,3', 'plage : indices de lignes conservés');
}

// Fonctions de colonne : dérivée, intégrale, cumul, moyenne…
{
  const col = (formule, cols, lig) => evaluerColonnes([...cols, { nom: 'R', unite: '', formule }], lig).valeurs[cols.length];
  const base = [{ nom: 't', unite: 's' }, { nom: 'y', unite: '' }];
  // y = t² : dérivée centrée exacte à l'intérieur (2t), différence avant / arrière aux extrémités ; intégrale trapèzes
  const lig = [0, 1, 2, 3, 4].map(t => [String(t), String(t * t)]);
  const d = col('deriv(y ; t)', base, lig);
  [2, 4, 6].forEach((v, k) => pres(d[k + 1], v, 1e-12, 'dérivée centrée de t²'));
  pres(d[0], 1, 1e-12, 'dérivée : différence avant au début'); pres(d[4], 7, 1e-12, 'dérivée : différence arrière à la fin');
  const d2 = col('deriv2(y ; t)', base, lig); pres(d2[2], 2, 1e-12, 'dérivée seconde de t²'); q(Number.isNaN(d2[0]) && Number.isNaN(d2[4]), 'dérivée seconde : extrémités vides');
  const I = col('integ(y ; t)', base, lig); pres(I[0], 0, 1e-12, 'intégrale : 0 au départ'); pres(I[2], 0.5 + 2.5, 1e-12, 'intégrale trapèzes de t² entre 0 et 2'); pres(I[4], 0.5 + 2.5 + 6.5 + 12.5, 1e-12, 'intégrale jusqu\'à 4');
  // lignes dans le désordre, séparateur « , » et lignes vides
  const desordre = col('deriv(y,t)', base, [['2', '4'], ['0', '0'], ['', ''], ['1', '1']]);
  pres(desordre[0], 3, 1e-12, 'dérivée : tri par x'); q(Number.isNaN(desordre[2]), 'dérivée : ligne vide ignorée');
  pres(col('integ(2*y ; t)', base, lig)[4], 2 * 22, 1e-12, 'argument = expression');
  pres(col('deriv(integ(y ; t) ; t)', base, lig)[2], 4.5, 1e-9, 'fonctions imbriquées (dérivée centrée de l\'intégrale = moyenne des demi-sommes voisines)');
  pres(col('cumul(y)', base, lig)[4], 30, 1e-12, 'cumul'); pres(col('moy(y)', base, lig)[0], 6, 1e-12, 'moyenne'); pres(col('y - moy(y)', base, lig)[4], 10, 1e-12, 'écart à la moyenne');
  pres(col('ecart(y)', base, lig)[0], Math.sqrt(174 / 4), 1e-12, 'écart-type expérimental'); pres(col('max(y)-min(y)', base, lig)[0], 16, 1e-12, 'étendue');
  pres(col('lisse(y)', base, lig)[2], 14 / 3, 1e-12, 'moyenne sur 3 points'); pres(col('lisse(y)', base, lig)[0], 0.5, 1e-12, 'lissage au bord');
  q(!compilerFormule('deriv(y)', ['y', 't']).ok && !compilerFormule('deriv(y ; t ; t)', ['y', 't']).ok, 'mauvais nombre d\'arguments refusé');
  q(!compilerFormule('moy(z)', ['y']).ok, 'colonne inconnue dans une fonction de colonne refusée');
  q(Number.isNaN(compilerFormule('moy(y)', ['y']).evaluer({ y: 1 })), 'sans tableau, une fonction de colonne ne renvoie rien');
}

// Lissage : moyenne glissante, médiane, Savitzky-Golay
{
  const col = (formule, cols, lig) => evaluerColonnes([...cols, { nom: 'R', unite: '', formule }], lig).valeurs[cols.length];
  const base = [{ nom: 't', unite: 's' }, { nom: 'y', unite: '' }];
  const lig = [0, 1, 2, 3, 4].map(t => [String(t), String(t * t)]);
  pres(col('lisse(y ; 5)', base, lig)[2], 6, 1e-12, 'moyenne glissante sur 5 points'); pres(col('lisse(y ; 2)', base, lig)[2], 14 / 3, 1e-12, 'fenêtre paire augmentée de 1 (3 points)');
  pres(col('lisse(y ; 1)', base, lig)[3], 9, 1e-12, 'fenêtre de 1 point : données inchangées');
  const bruit = [['0', '1'], ['1', '2'], ['2', '100'], ['3', '4'], ['4', '5']];
  pres(col('mediane(y)', base, bruit)[2], 4, 1e-12, 'médiane : une valeur aberrante est écartée'); pres(col('mediane(y ; 5)', base, bruit)[2], 4, 1e-12, 'médiane sur 5 points');
  // Savitzky-Golay : reproduit exactement une parabole, même avec un pas irrégulier ; réduit le bruit d'une droite
  const irr = [0, 0.3, 1, 1.4, 2.5, 3, 4.2].map(t => [String(t), String(2 * t * t - t + 1)]);
  const sg = col('savgol(y ; t ; 5)', base, irr); irr.forEach((l, i) => pres(sg[i], 2 * Number(l[0]) ** 2 - Number(l[0]) + 1, 1e-9, 'savgol exact sur une parabole, point ' + i));
  const droite = Array.from({ length: 21 }, (_, i) => [String(i), String(3 * i + (i % 2 ? 0.5 : -0.5))]);
  const brut = droite.map(l => Number(l[1]) - 3 * Number(l[0])), lisseSg = col('savgol(y ; t ; 7)', base, droite).map((v, i) => v - 3 * i);
  const rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
  q(rms(lisseSg) < 0.5 * rms(brut), 'savgol : le bruit est réduit');
  q(Number.isNaN(col('savgol(y ; t ; 5)', base, [['0', '1'], ['1', '2']])[0]), 'savgol : trop peu de points');
  q(!compilerFormule('savgol(y)', ['y', 't']).ok && !compilerFormule('lisse(y ; 3 ; 3)', ['y']).ok, 'mauvais nombre d\'arguments refusé (lissage)');
}
console.log(`grapheurCalculs : ${ok} vérifications réussies`);

// ── Intersection de deux droites ──
{
  const { intersectionDroites, ajuster } = await import('./grapheurCalculs.js');
  let n2 = 0, ko2 = 0; const v2 = (nom, ok, extra = '') => { n2++; if (!ok) { ko2++; console.log('ÉCHEC :', nom, extra); } };
  // droites exactes : y = −0,3 x + 4,2 et y = 0,42 x − 3  →  x* = 7,2/0,72 = 10, y* = 1,2
  const mA = ajuster('affine', [0, 2, 4, 6, 8], [4.2, 3.6, 3.0, 2.4, 1.8]), mB = ajuster('affine', [12, 14, 16, 18, 20], [2.04, 2.88, 3.72, 4.56, 5.4]);
  const I = intersectionDroites(mA, mB);
  v2('intersection exacte', I && Math.abs(I.x - 10) < 1e-9 && Math.abs(I.y - 1.2) < 1e-9 && I.ux < 1e-6, JSON.stringify(I));
  v2('parallèles stricts', intersectionDroites({ type: 'affine', a: 2, b: 0, ua: 0, ub: 0, xb: 0 }, { type: 'affine', a: 2, b: 1, ua: 0, ub: 0, xb: 0 }).parallele === true);
  v2('modèle non linéaire refusé', intersectionDroites(ajuster('parabole', [0, 1, 2, 3], [0, 1, 4.1, 9]), mA) === null);
  // vérification de l'incertitude par simulation (générateur pseudo-aléatoire à graine fixe) : u(x*) calculée ≈ écart-type des x* simulés
  let graine = 12345; const alea = () => { graine = (graine * 1664525 + 1013904223) % 4294967296; return graine / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(2 * Math.PI * alea());
  const xa = [0, 2, 4, 6, 8], xb = [12, 14, 16, 18, 20], sigma = 0.03;
  const bruite = (x, f) => x.map(v => f(v) + sigma * gauss());
  const tirages = [], ux = [], uy = [], ys = [];
  for (let k = 0; k < 4000; k++) {
    const I2 = intersectionDroites(ajuster('affine', xa, bruite(xa, v => 4.2 - 0.3 * v)), ajuster('affine', xb, bruite(xb, v => -3 + 0.42 * v)));
    tirages.push(I2.x); ys.push(I2.y); ux.push(I2.ux); uy.push(I2.uy);
  }
  const moy = t => t.reduce((a, b) => a + b, 0) / t.length, sd = t => { const m = moy(t); return Math.sqrt(t.reduce((a, b) => a + (b - m) ** 2, 0) / (t.length - 1)); };
  v2('u(x*) ≈ dispersion simulée', Math.abs(moy(ux) / sd(tirages) - 1) < 0.08, `calculée ${moy(ux).toFixed(4)} simulée ${sd(tirages).toFixed(4)}`);
  v2('u(y*) ≈ dispersion simulée', Math.abs(moy(uy) / sd(ys) - 1) < 0.08, `calculée ${moy(uy).toFixed(4)} simulée ${sd(ys).toFixed(4)}`);
  v2('x* non biaisé', Math.abs(moy(tirages) - 10) < 0.01, String(moy(tirages)));
  // modèle proportionnel : y = 3x et y = −x + 8 → x* = 2
  const I3 = intersectionDroites(ajuster('proportionnel', [0.5, 1, 1.5], [1.5, 3, 4.5]), ajuster('affine', [3, 4, 5, 6], [5, 4, 3, 2]));
  v2('proportionnel × affine', I3 && Math.abs(I3.x - 2) < 1e-9 && Math.abs(I3.y - 6) < 1e-9, JSON.stringify(I3));
  console.log(`intersection : ${n2 - ko2} vérifications réussies sur ${n2}`); if (ko2) process.exit(1);
}
