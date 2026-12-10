// node src/simulations/lentille1Modele.test.mjs
import * as M from './lentille1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

// conjugaison
t(proche(M.conj(-30, 10), 15), 'conj -30/10');
t(proche(M.conj(-40, 10), 40 / 3), 'conj -40/10');
t(proche(M.conj(-6, 10), -15), 'conj virtuelle');
t(proche(M.conj(-5, 10), -10), 'conj -5');
t(M.conj(-10, 10) >= M.INF, 'objet au foyer');
for (let f = 2; f <= 30; f += 0.5) for (let OA = -95; OA <= -0.5; OA += 0.5) {
  if (Math.abs(OA + f) < 1e-9) continue;
  const OAp = M.conj(OA, f);
  t(proche(1 / OAp - 1 / OA, 1 / f, 1e-9), `relation ${OA} ${f}`);
  t(proche(M.focale(OA, OAp), f, 1e-9), `focale inverse ${OA} ${f}`);
  t((OAp > 0) === (-OA > f), `nature ${OA} ${f}`);
  if (OAp > 0) { t(M.nette(OA, f, OAp), `nette au point ${OA} ${f}`); t(M.gamma(OA, OAp) < 0, 'réelle renversée'); }
  else t(M.gamma(OA, OAp) > 1, `virtuelle droite agrandie ${OA} ${f}`);
  t(Number.isFinite(M.flou(OA, f, 20)) && M.flou(OA, f, 20) >= 0, 'flou fini');
}
// autocollimation : image dans le plan de l'objet seulement si x = f
for (const f of [5, 10, 12.5, 20]) {
  t(proche(M.retourAutocol(f, f), f), `autocol ${f}`);
  t(M.netteAutocol(f, f), 'autocol nette');
  t(!M.netteAutocol(f * 1.1, f) && !M.netteAutocol(f * 0.9, f), 'autocol floue hors foyer');
}
// Bessel
for (const f of [5, 10, 12.5, 15, 20]) for (let D = 4 * f; D <= 100; D += 3) {
  const p = M.besselPositions(D, f);
  t(p && proche(M.conj(-p[0], f), D - p[0], 1e-9) && proche(M.conj(-p[1], f), D - p[1], 1e-9), `Bessel positions ${D} ${f}`);
  t(proche(M.focaleBessel(D, M.besselD(D, f)), f, 1e-9), `Bessel formule ${D} ${f}`);
}
t(M.besselPositions(30, 10) === null, 'Bessel impossible D < 4f');
// séries du parcours
t(M.SERIE_AUTO.length === 10 && M.SERIE_BESSEL.length === 10, 'séries de 10');
t(M.ecartType(M.SERIE_BESSEL) < M.ecartType(M.SERIE_AUTO), 'Bessel moins dispersé');
t(Math.abs(M.moyenne(M.SERIE_AUTO) - 12.5) < 0.4 && Math.abs(M.moyenne(M.SERIE_BESSEL) - 12.5) < 0.2, 'moyennes proches');
console.log('séries', M.SERIE_AUTO.join(' '), '|', M.SERIE_BESSEL.join(' '), 's', M.ecartType(M.SERIE_AUTO).toFixed(3), M.ecartType(M.SERIE_BESSEL).toFixed(3));
// statistiques sur beaucoup de tirages : Bessel toujours moins dispersé en moyenne
let sa = 0, sb = 0; const r = M.graine(7);
for (let k = 0; k < 400; k++) { sa += M.ecartType(M.serieAutocol(12.5, r)); sb += M.ecartType(M.serieBessel(12.5, 60, r)); }
t(sb < sa * 0.7, 'Bessel nettement moins dispersé en moyenne');
// rayons : les trois rayons concourent en B′
for (const [OA, f] of [[-30, 10], [-40, 10], [-6, 10], [-25, 12.5], [-15, 5]]) {
  const OAp = M.conj(OA, f), yB = M.gamma(OA, OAp) * M.AB;
  for (const ry of M.rayonsB(OA, f)) t(proche(M.yRayon(ry, OAp), yB, 1e-9), `rayon ${ry.nom} ${OA}`);
}
// défis
const rnd = M.graine(99);
for (let k = 0; k < 3000; k++) {
  const d = M.tirageDefiImage(rnd);
  t(d.OA < 0 && Math.abs(d.OA + d.f) >= 0.5 && Number.isFinite(d.OAp) && Math.abs(d.OAp) < 500, `tirage image ${d.OA} ${d.f}`);
  t(M.diagDefiImage({ ...d, rOAp: String(d.OAp), rG: String(d.g) }).ok, 'défi image juste');
  t(M.diagDefiImage({ ...d, rOAp: d.OAp.toFixed(2).replace('.', ','), rG: d.g.toFixed(3).replace('.', ',') }).ok, 'défi image arrondi');
  t(!M.diagDefiImage({ ...d, rOAp: String(-d.OAp), rG: String(d.g) }).ok, 'défi signe faux refusé');
  t(!M.diagDefiImage({ ...d, rOAp: 'abc', rG: '1' }).ok, 'saisie non numérique');
  const e = M.tirageDefiFocale(rnd);
  t(e.f >= 7 && e.f <= 22, 'focale bornée');
  // un élève qui règle l'écran au pas de 0,5 cm (lentille à 50 cm) trouve la focale dans la tolérance
  const OA = -50, OAp = M.conj(OA, e.f), s = Math.round(OAp * 2) / 2;
  const fm = M.focale(OA, s);
  t(Math.abs(fm - e.f) <= M.TOL_FOCALE * e.f, `pointé au demi-cm ${e.f}`);
}
console.log(`lentille1Modele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
