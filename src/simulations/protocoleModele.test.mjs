// Test du modèle de la simulation 362 : node src/simulations/protocoleModele.test.mjs
import * as M from './protocoleModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };

// table attendue (gants, hotte, source) des huit produits
const att = { acetone: [0, 0, 1], cyclohexane: [0, 0, 1], methanol: [1, 1, 1], dcm: [1, 1, 0], hcl: [1, 1, 0], ethac: [1, 0, 1], kmno4: [1, 0, 0], citrique: [1, 0, 0] };
for (const k of M.SCENE_PRODUITS) {
  const e = M.exig(k); ok(e.gants === !!att[k][0] && e.hotte === !!att[k][1] && e.source === !!att[k][2], `exigences ${k}`);
  ok(M.anomalies(k, M.etatConforme(k)).length === 0, `état conforme ${k}`);
  ok(M.anomalies(k, M.etatDepart()).includes('blouse'), `départ ${k}`);
  for (const m of ['gants', 'hotte', 'source']) ok(M.raisonMesure(k, m).length > 10, `raison ${k} ${m}`);
  ok(!M.exigHotte(k) || M.lignesHotte(k).length > 0, `lignes hotte ${k}`);
  ok(!M.exigGants(k) || M.ligneGants(k), `ligne gants ${k}`);
  // chaque violation simple est détectée
  for (const id of ['blouse', 'lunettes', 'cheveux', 'chaussures', 'boisson']) ok(M.anomalies(k, M.violer(k, M.etatConforme(k), id)).includes(id), `violation ${id} ${k}`);
  if (M.exigGants(k)) ok(M.anomalies(k, M.violer(k, M.etatConforme(k), 'gants')).includes('gants'), `gants ${k}`);
  else ok(!M.anomalies(k, { ...M.etatConforme(k), gants: false }).includes('gants'), `gants non exigés ${k}`);
  if (M.exigHotte(k)) { for (let i = 0; i < 30; i++) ok(M.anomalies(k, M.violer(k, M.etatConforme(k), 'hotte')).includes('hotte'), `hotte ${k}`); }
  else ok(!M.anomalies(k, { ...M.etatConforme(k), place: 'loin', fenetre: 'levee' }).includes('hotte'), `hotte inutile ${k}`);
  if (M.exigSource(k)) ok(M.anomalies(k, M.violer(k, M.etatConforme(k), 'plaque')).includes('plaque'), `plaque ${k}`);
  else ok(!M.anomalies(k, { ...M.etatConforme(k), plaque: 'allumee', place: 'pres' }).includes('plaque'), `plaque non inflammable ${k}`);
  // plaque allumée loin du flacon : pas d’anomalie ; sous la hotte aussi
  ok(!M.anomalies(k, { ...M.etatConforme(k), plaque: 'allumee' }).includes('plaque'), `plaque allumée mais loin ${k}`);
}
// conséquences
ok(M.consequences('methanol', { ...M.etatConforme('methanol'), fenetre: 'levee' }).vapeursDangereuses, 'vapeurs hotte levée');
ok(!M.consequences('methanol', M.etatConforme('methanol')).vapeursDangereuses, 'vapeurs captées');
ok(M.consequences('hcl', { ...M.etatConforme('hcl'), gants: false }).peau, 'peau exposée');
ok(M.consequences('acetone', { ...M.etatConforme('acetone'), plaque: 'allumee', place: 'pres' }).inflammation, 'inflammation');
ok(!M.consequences('kmno4', { ...M.etatConforme('kmno4'), plaque: 'allumee', place: 'pres' }).inflammation, 'pas d’inflammation (solide non inflammable)');
ok(!M.consequences('kmno4', M.etatConforme('kmno4')).vapeurs, 'solide sans vapeurs');

// tirages
const vus = new Set(); let combos = new Set();
for (let i = 0; i < 4000; i++) {
  const d = M.tirageAnomalies(); vus.add(d.k);
  ok(d.bonnes.length >= 1 && d.bonnes.length <= 4, 'nombre d’anomalies');
  ok(JSON.stringify(d.bonnes) === JSON.stringify(M.anomalies(d.k, d.e)), 'cohérence tirage');
  ok(M.diagAnomalies(d, d.bonnes).ok, 'bonne réponse acceptée');
  ok(!M.diagAnomalies(d, []).ok, 'réponse vide refusée');
  ok(!M.diagAnomalies(d, [...d.bonnes, 'x']).ok, 'faux ajout refusé');
  if (d.e.plaque === 'allumee' && d.e.place === 'pres' && !M.exigSource(d.k)) ok(!d.bonnes.includes('plaque'), 'faux ami plaque');
  const m = M.tirageMesures(); combos.add(m.bonnes.join()); ok(M.diagMesures(m, m.bonnes).ok, 'mesures juste'); ok(!M.diagMesures(m, ['gants', 'hotte', 'source'].filter(x => !m.bonnes.includes(x))).ok, 'mesures inverses');
}
ok(vus.size === M.SCENE_PRODUITS.length, 'tous les produits tirés');
ok(combos.size >= 5, 'variété des mesures : ' + combos.size);
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1); else console.log('OK');
