import * as D from './deflocModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.log('ÉCHEC :', m); process.exitCode = 1; } };
const pr = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

for (const p of D.PIGMENTS) {
  // adsorption : bilan de matière, recouvrement croissant et borné
  let prevT = -1;
  for (let x = 0; x <= 2; x += 0.01) {
    const { a, c, theta } = D.adsorption(p, x);
    ok(Math.abs(a + c - x) < 1e-9 && a >= -1e-12 && c >= -1e-12, `${p.id} bilan ${x}`);
    ok(theta >= prevT - 1e-12 && theta <= 1 + 1e-9, `${p.id} θ croissant et ≤ 1 (${x})`);
    prevT = theta;
  }
  ok(D.adsorption(p, p.G * 0.5).c < 0.01, `${p.id} : sous la saturation, presque tout s’adsorbe`);
  ok(D.adsorption(p, p.G * 2).c > 0.9 * p.G, `${p.id} : au double, l’excès reste libre`);
  // viscosité : croît avec l'extrait sec
  for (const x of [0, 0.3, 0.6, 1]) { let pv = 0; for (let w = 0.3; w < 0.85; w += 0.01) { const v = D.viscosite(p, w, x); ok(v >= pv - 1e-9, `${p.id} η croît avec w`); pv = v; } }
  // courbe au coulis de référence : hors échelle sans dispersant, chute, minimum unique à l'intérieur, palier puis remontée modérée
  const c = D.courbe(p);
  ok(c[0].eta === null, `${p.id} : sans dispersant, hors échelle`);
  const fp = D.flowPointSerie(c), ex = D.flowPointExact(p);
  ok(fp && fp.x > 0.2 && fp.x < 1.0, `${p.id} FP dans la série ${fp?.x}`);
  ok(Math.abs(fp.x - ex.x) <= D.PAS, `${p.id} FP lu ${fp.x} ≈ exact ${ex.x}`);
  ok(c.filter(q => q.eta === fp.eta).every(q => Math.abs(q.x - fp.x) <= D.PAS + 1e-9), `${p.id} minimum sans ex æquo éloigné`);
  const mes = c.filter(q => q.eta !== null);
  for (let i = 1; i < mes.length; i++) if (mes[i].x <= fp.x) ok(mes[i].eta <= mes[i - 1].eta, `${p.id} décroissante avant le FP`);
  for (let i = 1; i < mes.length; i++) if (mes[i - 1].x >= fp.x) ok(mes[i].eta >= mes[i - 1].eta, `${p.id} croissante après le FP`);
  const der = c[c.length - 1].eta;
  ok(der > fp.eta * 1.1 && der < fp.eta * 2.5, `${p.id} remontée modérée en surdosage (${fp.eta} → ${der})`);
  // pente raide sous le FP, plate au-dessus (asymétrie)
  const sous = c.find(q => Math.abs(q.x - (fp.x - 0.2)) < 1e-9).eta ?? Infinity, sur = c.find(q => Math.abs(q.x - (fp.x + 0.2)) < 1e-9).eta;
  ok(sous > 1.5 * sur, `${p.id} asymétrie : ${sous} sous le FP contre ${sur} au-dessus`);
  // extrait sec : le dispersant permet de concentrer davantage
  ok(D.extraitSecMax(p, fp.x) > D.extraitSecMax(p, 0) + 0.12, `${p.id} extrait sec gagné`);
  ok(Math.abs(D.viscosite(p, D.extraitSecMax(p, fp.x), fp.x) - D.ETA_POMPE) < 1, `${p.id} bissection extrait sec`);
}
// valeurs du parcours
const CA = D.courbe(D.pigment('caco3')), TI = D.courbe(D.pigment('tio2'));
const fca = D.flowPointSerie(CA), fti = D.flowPointSerie(TI);
ok(Math.abs(fca.x - 0.65) < 1e-9 && fca.eta === 142, `FP CaCO₃ 0,65 % (${fca.x}, ${fca.eta})`);
ok(Math.abs(fti.x - 0.30) < 1e-9 && TI.filter(q => q.eta === fti.eta).length === 1, `FP TiO₂ 0,30 % unique (${fti.x})`);
ok(Math.abs(fca.x - fti.x) > 0.12, 'FP distincts (piège de l’étape TiO₂)');
ok(CA.find(q => q.eta !== null).x === 0.35, 'première mesure du CaCO₃ à 0,35 %');
const ca = D.pigment('caco3');
ok(Math.abs(D.extraitSecMax(ca, 0.65) - 0.734) < 0.004 && Math.abs(D.extraitSecMax(ca, 0) - 0.543) < 0.004, 'extraits secs 73 % et 54 %');
ok(D.viscosite(ca, 0.72, 0.65) <= D.ETA_POMPE && D.viscosite(ca, 0.74, 0.65) > D.ETA_POMPE, 'étape extrait sec atteignable');
// défis
const N = Number(process.env.TIRAGES_N || 3000);
for (let k = 0; k < N; k++) {
  const d = D.tirageDefloc(pr);
  const xmax = d.pts[d.pts.length - 1].x;
  ok(d.pts.some(q => q.eta !== null) && d.vrai < xmax - 0.1, `défi : FP ${d.vrai} intérieur (max ${xmax})`);
  ok(d.pts.filter(q => q.eta === d.etaMin).every(q => Math.abs(q.x - d.vrai) <= D.PAS + 1e-9), 'défi : minimum non ambigu');
  ok(D.reponseOk(d, d.vrai) && !D.reponseOk(d, d.vrai + 0.15) && !D.reponseOk(d, xmax), 'défi : correction');
}
console.log(`deflocModele : ${n} vérifications, ${process.exitCode ? 'ÉCHEC' : 'OK'}`);
