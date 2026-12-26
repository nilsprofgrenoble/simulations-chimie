// Lancer : node src/tpRateModele.test.mjs
import assert from 'node:assert';
import * as T from './tpRateModele.js';
const pres = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, `${m || ''} ${a} ≠ ${b}`);
// équivalences attendues, calculées à la main
const saut = (jeu, id, t) => T.volumeSaut(T.courbeDe(jeu, id, t), jeu.xMax);
for (const jeu of [T.JEU_1STL, T.JEU_TSTL, T.JEU_BTS_POT]) {
  const VE = jeu.VE, s = (id, t) => saut(jeu, id, t);
  pres(T.volumeSaut(jeu.calcul(), jeu.xMax), VE, 0.06, jeu.cle);
  pres(s('bulle', 3), VE + 2, 0.06); pres(s('burette', 2), VE / 0.8, 0.06); pres(s('eau', 2), VE, 0.06);
  if (jeu !== T.JEU_BTS_POT) { pres(s('pipette', 2), VE * 0.8, 0.06); pres(s('ph', 0), VE, 0.06); }
}
const creux = (id, t) => T.volumeCreux(T.courbeDe(T.JEU_TG_COND, id, t), 20);
pres(T.volumeCreux(T.JEU_TG_COND.calcul(), 20), 10, 0.06); pres(creux('bulle', 3), 12, 0.06); pres(creux('pipette', 2), 8, 0.06); pres(creux('burette', 2), 12.5, 0.06); pres(creux('eau', 1), 10, 0.06); pres(creux('cell', 1), 10, 0.06);
pres(saut(T.JEU_BTS_POT, 'oxy', 2), 8, 0.06); pres(saut(T.JEU_BTS_POT, 'ref', 0), 10, 0.06);
// pH et potentiel aux repères connus
const f1 = T.JEU_1STL.calcul(); pres(f1(5), 3.8, 0.05, 'demi-équivalence'); pres(f1(0), 2.77, 0.03, 'départ'); assert(f1(20) > 12 && f1(20) < 12.3);
const fe = T.JEU_BTS_POT.calcul(); pres(fe(5), 0.68, 0.003, 'demi-équivalence Fe'); pres(fe(20), 1.44, 0.003, 'double équivalence'); pres(fe(10), 1.06, 0.01, 'équivalence');
// étalonnage
const A = T.JEU_BTS_ETAL.calcul(); pres(A(0), 0, 1e-9); pres(A(100), 1.52, 1e-9);
const par = T.courbeDe(T.JEU_BTS_ETAL, 'par', 3); pres(par(0), 0, 1e-9); assert(par(100) < 1.2 && par(20) > 0.27);
for (const jeu of T.JEUX) {
  assert.equal(new Set(jeu.dossiers.map(d => d[0])).size, jeu.dossiers.length);
  for (const e of jeu.erreurs) { if (e.sansEffet) continue; assert(e.options.length === 3 && e.bonne in e.options && e.aide && e.expl && e.geste, e.id); assert(jeu.dossiers.some(d => d[0] === e.id), `${jeu.cle} ${e.id} : jamais posée`); }
  jeu.dossiers.forEach(([id, t], k) => {
    const g = T.courbeDe(jeu, id, t);
    assert(T.comparer(jeu, g, g).every(r => r.ok));
    assert(T.comparer(jeu, jeu.calcul(), g).some(r => !r.ok), `${jeu.cle} ${id} : ressemble à la courbe normale`);
    // une seule solution : tout autre essai a au moins un repère faux, donc l'élève n'est jamais refusé sans raison visible
    for (const e of jeu.erreurs) e.tailles.forEach((_, i) => { if (e.id === id && i === t) return; assert(T.comparer(jeu, T.courbeDe(jeu, e.id, i), g).some(r => !r.ok), `${jeu.cle} : ${id} ${t} confondu avec ${e.id} ${i}`); });
    for (const [x, y] of T.mesures(jeu, k)) assert(Number.isFinite(y) && y > -0.01 * jeu.yMax && y < jeu.yMax, `${jeu.cle} ${id} ${x} ${y}`);
  });
  // toutes les courbes possibles tiennent dans le graphique
  for (const e of jeu.erreurs) e.tailles.forEach((_, i) => { const f = T.courbeDe(jeu, e.id, i); for (let x = 0; x <= (jeu.xs ? 100 : jeu.xMax); x += 1) assert(f(x) >= -1e-9 && f(x) < jeu.yMax, `${e.id} sort du graphique`); });
}
// place de la bonne réponse : pas toujours la même
const b = T.JEUX.flatMap(j => j.erreurs.filter(e => !e.sansEffet).map(e => e.bonne)); for (const i of [0, 1, 2]) assert(b.filter(x => x === i).length <= b.length * 0.55);
console.log('tpRateModele : OK');
