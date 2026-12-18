// node src/simulations/cmesModele.test.mjs
import * as M from './cmesModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
// premier ordre : à t = t90, 90 % de l’écart parcouru
for (const s of M.ORDRE_SONDES) { const S = M.SONDES[s]; const T = M.reponse(20, 60, S.t90, S.t90); ok(Math.abs((T - 20) / 40 - 0.9) < 1e-9, `t90 ${s}`); }
ok(M.reponse(20, 60, 0, 25) === 20 && Math.abs(M.reponse(20, 60, 1e4, 25) - 60) < 1e-9, 'limites');
// immersion : à l’immersion minimale de la notice, erreur < exactitude
for (const s of M.ORDRE_SONDES) { const S = M.SONDES[s]; ok(Math.abs(M.tSensible(60, S.imm, S.lambda) - 60) < S.exact, `immersion minimale ${s}`); }
ok(M.tSensible(60, 20, 10) < 56, 'Pt100 immergée de 20 mm : erreur nette');
// affichage
ok(M.affichage(37.04, 'pt100').txt === '37,0' && M.affichage(37.6, 'tck').txt === '38', 'résolution');
ok(M.affichage(450, 'pt100').txt === 'OL' && M.affichage(-5, 'ctn').txt === 'OL', 'hors étendue');
ok(M.lectureSonde({ s: 'ctn', Tbain: 60, p: 50, t: 0, panne: 'coupure' }).txt === 'Err', 'coupure');
ok(Math.abs(M.lectureSonde({ s: 'pt100', Tbain: 0, p: 80, t: 600, panne: 'decalage' }).val - 2.4) < 0.051, 'décalage');
// cahiers des charges : un seul choix, toutes les sondes représentées
ok(M.CAHIERS.length >= 6, 'cahiers : ' + M.CAHIERS.length);
for (const c of M.CAHIERS) ok(M.ORDRE_SONDES.filter(s => M.convient(s, c)).length === 1, 'unique ' + c.quoi);
for (const s of M.ORDRE_SONDES) ok(M.CAHIERS.some(c => c.bonne === s), 'représentée ' + s);
// électrode et étalonnage
const N = M.ELECTRODES.neuve, cal = M.etalonner(M.eElectrode(N, 7), M.eElectrode(N, 4.01));
ok(Math.abs(cal.pct - N.p) < 1e-9 && Math.abs(cal.off - N.e7) < 1e-9, 'étalonnage retrouve l’électrode');
ok(Math.abs(M.phMesure(cal, M.eElectrode(N, 10.01)) - 10.01) < 1e-9, 'pH mesuré');
ok(M.verdictEtal(cal).ok, 'neuve acceptée');
ok(M.verdictEtal(M.etalonner(M.eElectrode(M.ELECTRODES.vieillie, 7), M.eElectrode(M.ELECTRODES.vieillie, 4.01))).cle === 'pente', 'vieillie : pente');
ok(M.verdictEtal(M.etalonner(M.eElectrode(M.ELECTRODES.encrassee, 7), M.eElectrode(M.ELECTRODES.encrassee, 4.01))).cle === 'decalage', 'encrassée : décalage');
// parcours : E7 = −6 mV, E4 = +165 mV → 57,2 mV ; 96,7 %
const cp = M.etalonner(-6, 165); ok(Math.abs(cp.s - 57.19) < 0.01 && Math.abs(cp.pct - 96.67) < 0.05 && M.verdictEtal(cp).ok, 'parcours accepté');
const cb = M.etalonner(31, 189); ok(cb.pct < 95 && M.verdictEtal(cb).cle === 'deux', 'parcours électrode B refusée : ' + cb.pct);
// tirages du défi : verdict conforme, loin des seuils, nombres finis
const r = M.hasard(7); const vus = new Set();
for (let i = 0; i < 3000; i++) {
  const d = M.tirageEtal(r); const v = M.verdictEtal(M.etalonner(d.e7, d.e4)); vus.add(d.cle);
  ok(v.cle === d.cle && Number.isFinite(d.cal.pct), 'tirage étal ' + JSON.stringify(d));
  ok(Math.min(Math.abs(d.cal.pct - 95), Math.abs(d.cal.pct - 102)) > 0.5 && Math.abs(Math.abs(d.e7) - 20) > 3, 'loin des seuils ' + JSON.stringify(d));
  const c = M.tirageCahier(r); ok(!!c && M.convient(c.bonne, c), 'cahier');
}
ok(vus.size === 4, 'quatre verdicts tirés');
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
