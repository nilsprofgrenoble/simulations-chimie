// node src/simulations/emecModele.test.mjs
import * as M from './emecModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// choc
ok(proche(M.energie(1, 0.5), 4.905), 'E = m g h');
ok(proche(M.hauteurPour(M.energie(2, 0.3), 2), 0.3), 'h = E / (m g)');
for (const id of M.ORDRE_FILMS) for (const a of Object.keys(M.ADDITIFS)) {
  const f = M.film(id, a);
  ok(f.eR > 0 && f.eR <= 0.6 && f.taber > 0 && f.humide > 0, `film ${id} ${a}`);
  ok(M.seuilChoc(f, true) < M.seuilChoc(f, false), `choc inversé plus sévère ${id}`);
  ok(!M.fissureChoc(f, M.seuilChoc(f, true) * 0.99, true) && M.fissureChoc(f, M.seuilChoc(f, true) * 1.01, true), `seuil choc ${id}`);
  const D = M.resultatPliage(f);
  ok(D === null || M.MANDRINS.includes(D), `pliage ${id} ${a}`);
  if (D !== null) ok(!M.fissurePliage(f, D), `pliage réussi ${id}`);
  const d = M.profondeurFissure(f);
  ok(d > 0 && d <= M.D_RUPT_TOLE, `emboutissage ${id}`);
  if (d < M.D_RUPT_TOLE) ok(proche(M.defEmbout(d), f.eR, 1e-6), `fissure à εR ${id}`);
}
// ordres attendus : le film le plus ductile passe le plus petit mandrin et le plus profond emboutissage
const fe = M.film('epoxy'), fp = M.film('pu'), fa = M.film('acryl'), fk = M.film('alkyde');
ok(M.resultatPliage(fe) === 16 && M.resultatPliage(fp) === 2 && M.resultatPliage(fa) === 2 && M.resultatPliage(fk) === 32, 'pliage des 4 films');
ok(M.profondeurFissure(fa) > M.profondeurFissure(fp) && M.profondeurFissure(fp) > M.profondeurFissure(fe) && M.profondeurFissure(fe) > M.profondeurFissure(fk), 'emboutissage croissant avec εR');
ok(M.film('epoxy', 'plastifiant').eR > fe.eR && M.film('epoxy', 'silice').taber < fe.taber, 'additifs');
// abrasion
ok(proche(M.indiceTaber(23.5, 500), 47), 'indice Taber');
ok(M.classeHumide(4.9) === 1 && M.classeHumide(5) === 2 && M.classeHumide(19.9) === 2 && M.classeHumide(20) === 3 && M.classeHumide(70) === 4, 'classes EN 13300');
// texture
for (const p of M.ORDRE_PRODUITS) for (const T of M.TEMP_TEXTURE) {
  const P = M.PRODUITS[p], pts = M.courbeTexture(P, T, M.T_TOT, 400);
  const max = Math.max(...pts.map(q => q[1])), min = Math.min(...pts.map(q => q[1]));
  ok(pts.every(q => Number.isFinite(q[1])), `texture finie ${p} ${T}`);
  ok(proche(max, M.fermete(P, T), 1e-6), `fermeté = max ${p} ${T}`);
  ok(proche(-min, M.adhesivite(P, T), 1e-3), `adhésivité = min ${p} ${T}`);
  ok(Math.abs(pts[pts.length - 1][1]) < 1e-9, `retour à 0 ${p}`);
}
ok(M.fermete(M.PRODUITS.baume, 35) < M.fermete(M.PRODUITS.baume, 20) && M.fermete(M.PRODUITS.baume, 5) > M.fermete(M.PRODUITS.baume, 20), 'fermeté baisse avec T');
// défis
for (let g = 1; g < 3000; g++) {
  const r = M.hasard(g * 7919);
  const c = M.tirageChoc(r);
  ok(c.serie.some(s => s.h === c.hOk && !s.fissure) && c.serie.every(s => s.h > 0) && c.vrai > 0 && c.vrai < 10, `défi choc ${g}`);
  const t = M.tirageTaber(r);
  ok(t.m1 < t.m0 && t.dm > 0 && Number.isFinite(t.vrai) && t.vrai > 5 && t.vrai < 200, `défi taber ${g}`);
  ok(proche(t.dm, Math.round((t.m0 - t.m1) * 10000) / 10, 1e-9), `pesées cohérentes ${g}`);
}
for (let g = 1; g < 3000; g++) {
  const r = M.hasard(g * 104729);
  const e = M.tirageEssai(r); ok(e.choix.length === 4 && new Set(e.choix).size === 4 && e.choix.includes(e.bonne), `défi essai ${g}`);
  const t = M.tirageTrois(r); const dms = t.films.map(f => f.dm);
  ok(t.films.every(f => f.m1 < f.m0 && f.dm > 0) && new Set(dms).size === 3 && dms[t.bonne] === Math.min(...dms), `défi trois films ${g}`);
}
console.log(ko ? `${ko} échec(s) sur ${n}` : `OK : ${n} vérifications`);
process.exit(ko ? 1 : 0);
