// Tests du modèle écrit par l'élève (analyse de l'expression, ajustement)
import { analyserModele, ajusterLibre } from './modeleLibre.js';
import { DONNEES_3ITT } from './itt3Donnees.js';
let n = 0; const ok = (c, m) => { if (!c) { console.error('ÉCHEC : ' + m); process.exit(1); } n++; };
ok(JSON.stringify(analyserModele('a*exp(-k*x)+b').noms) === '["a","k","b"]', 'paramètres lus dans l’ordre');
ok(analyserModele('A(1−exp(−x/τ))').noms.join() === 'A,τ', 'multiplication implicite, signe −, lettre grecque');
ok(analyserModele('2,5x²+c').noms.join() === 'c', 'virgule décimale, ², 2x');
for (const [e, msg] of [['a*', 'incomplète'], ['a*(x+1', 'parenthèse'], ['a+b', 'contenir x'], ['3*x', 'paramètre'], ['a*x$', 'non reconnu']]) { let err = ''; try { analyserModele(e); } catch (z) { err = z.message; } ok(err.includes(msg), `${e} → ${err}`); }
// exponentielle décroissante avec asymptote, k petit (départ par défaut loin de la solution)
const xs = Array.from({ length: 30 }, (_, i) => i * 20), bruit = i => [0.003, -0.002, 0.004, -0.001, 0, 0.002, -0.003][i % 7];
const ys = xs.map((x, i) => 1.2 * Math.exp(-0.004 * x) + 0.1 + bruit(i));
const m = ajusterLibre('a*exp(-k*x)+b', xs, ys);
ok(!m.erreur && Math.abs(m.params[1].val - 0.004) < 1e-4 && Math.abs(m.params[0].val - 1.2) < 0.01 && Math.abs(m.params[2].val - 0.1) < 0.01, 'exponentielle retrouvée : ' + JSON.stringify(m.params));
ok(m.params.every(p => p.u > 0 && p.u < Math.abs(p.val)) && m.r2 > 0.999 && m.ddl === 27, 'incertitudes et R² cohérents');
// une droite écrite à la main donne le même résultat que la régression affine (pente, ordonnée)
const xl = [0, 1, 2, 3, 4, 5], yl = [0.1, 2.05, 3.9, 6.1, 8.0, 9.95];
const d = ajusterLibre('a*x+b', xl, yl), mx = 2.5, my = yl.reduce((s, v) => s + v, 0) / 6, a = xl.reduce((s, x, i) => s + (x - mx) * (yl[i] - my), 0) / xl.reduce((s, x) => s + (x - mx) ** 2, 0);
ok(Math.abs(d.params[0].val - a) < 1e-6 && Math.abs(d.params[1].val - (my - a * mx)) < 1e-6, 'droite : mêmes valeurs que les moindres carrés');
// mesures réelles 3ITT (viscosimètre Lamy), phase de reconstruction : η = η∞ − (η∞ − η0)·exp(−t/τ)
const B = DONNEES_3ITT.A.filter(p => p[0] > 60).map(p => [p[0] - 60, p[1]]);
const r = ajusterLibre('einf-(einf-e0)*exp(-x/tau)', B.map(p => p[0]), B.map(p => p[1]), { einf: '20000', e0: '2000', tau: '10' });
ok(!r.erreur && r.r2 > 0.9 && r.params[2].val > 0, 'mesures réelles 3ITT : reconstruction ajustée, R² = ' + (r.r2 || 0).toFixed(3) + ' τ = ' + (r.params ? r.params[2].val.toFixed(2) : '?'));
ok(ajusterLibre('a*ln(x)', [-1, -2, -3], [1, 2, 3]).erreur, 'calcul impossible signalé');
console.log(`modeleLibre : ${n} vérifications réussies`);
