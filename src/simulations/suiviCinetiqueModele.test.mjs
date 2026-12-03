// Test du modèle de la simulation 377 (suivi cinétique). Lancer : node src/simulations/suiviCinetiqueModele.test.mjs
import * as M from './suiviCinetiqueModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);

// Beer-Lambert et réciproque
ok(rel(M.absorbance(1.1e5, 1e-5), 1.1) < 1e-12 && rel(M.concDeA(1.1, 1.1e5), 1e-5) < 1e-12, 'Beer-Lambert');
// droites : données parfaites
const xs = [0, 1, 2, 3], ys = xs.map(x => 3 - 2 * x), d = M.droite(xs, ys);
ok(rel(d.a, -2) < 1e-12 && rel(d.b, 3) < 1e-12, 'droite affine');
ok(rel(M.droite(xs, xs.map(x => -0.5 * x), true).a, -0.5) < 1e-12, 'droite par l’origine');
// série sans bruit = loi exacte
const s0 = M.serie({ ordre: 1, c0: 1e-5, k: 0.04, eps: 1.1e5, tMax: 60, dt: 5, sigma: 0 });
ok(s0.every(p => Math.abs(p.A - Math.round(1.1 * Math.exp(-0.04 * p.t) * 1000) / 1000) < 1e-12), 'série sans bruit');
ok(rel(M.demiVieLue(s0), Math.LN2 / 0.04) < 0.03, 't½ lu par interpolation (sans bruit)');

// valeurs du parcours
const G = M.GUIDE;
console.log('A(0) =', G.pts[0].A, ' A(10) =', G.p10.A, ' c(10) =', G.c10.toExponential(3), ' A(30) =', G.p30.A, ' ln30 =', G.ln30.toFixed(3), ' k30 =', G.k30.toFixed(4),
  ' kLn =', G.kLn.toFixed(4), ' t½ lu =', G.thLu.toFixed(2), ' t½ lu (c0/2) =', G.thLu2.toFixed(2), ' kS =', G.kS.toExponential(3));
ok(rel(G.k30, 0.040) < 0.05, 'k à partir de deux points proche de 0,040');
ok(rel(G.kLn, 0.040) < 0.03, 'k ajusté proche de 0,040');
ok(rel(G.thLu, 17.33) < 0.06 && rel(G.thLu2, 17.33) < 0.08, 't½ lus proches de 17,3 min');
ok(rel(G.kS, 1.0e-6) < 0.05, 'k ordre 0 proche de 1,0e-6');
// test de linéarité : la série d'ordre 1 est nettement courbée en [A](t), la série d'ordre 0 non
const lin = pts => { const d1 = M.droite(pts.map(p => p.t), pts.map(p => p.c)); return M.ecartRelatif(pts.map(p => p.t), pts.map(p => p.c), d1); };
console.log('écart relatif à une droite : ordre 1 =', lin(G.pts).toFixed(3), ' ordre 0 =', lin(G.ptsS).toFixed(3), ' ordre 1 sur 5 min =', lin(G.court).toFixed(3));
ok(lin(G.pts) > 3 * lin(G.ptsS), 'ordre 1 plus courbé que ordre 0');

// défis : 3000 tirages chacun ; k retrouvé par la bonne méthode dans la tolérance
for (let i = 0; i < 3000; i++) {
  const x = M.tirageDefiOrdre();
  ok(x.pts.length >= 7 && x.pts.every(p => Number.isFinite(p.A) && p.A >= 0), 'défi ordre : mesures finies');
  let kEst;
  if (x.ordre === 0) kEst = -M.droite(x.pts.map(p => p.t), x.pts.map(p => p.c)).a;
  else { const l = M.pointsLn(x.pts); kEst = -M.droite(l.map(p => p.t), l.map(p => p.y), true).a; }
  ok(rel(kEst, x.k) < M.tolDefi.k && rel(x.kData, kEst) < 1e-9, `défi ordre : k des mesures proche du vrai (ordre ${x.ordre}, ${rel(kEst, x.k).toFixed(3)})`);
  ok(rel(x.kData * 1.05, x.kData) <= M.tolDefi.k, 'arrondi à 2 CS accepté');
  // la mauvaise méthode est visiblement mauvaise : l'ordre 1 n'est pas une droite en [A](t)
  if (x.ordre === 1) ok(lin(x.pts) > 0.02, 'défi ordre 1 : courbure visible');
  const y = M.tirageDefiDemi();
  ok(y.thLu && rel(y.thLu, y.th) < M.tolDefi.th && rel(y.kLu, Math.LN2 / y.thLu) < 1e-12, `défi t½ : t½ des mesures proche du vrai (${y.thLu && rel(y.thLu, y.th).toFixed(3)})`);
}
console.log(`${n} vérifications, ${ko} échec(s)`);
if (ko) process.exit(1);
