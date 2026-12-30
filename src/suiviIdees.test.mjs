import assert from 'node:assert/strict';
import { IDEES, suivre, tendance, suivante } from './suiviIdees.js';
import { BILANS, coderBilan } from './encoreModele.js';
import { SELON, exemplesSelon } from './selonModele.js';

const av = BILANS.find(b => b.cle === 'bilan-forces-avant-doigt'), ap = BILANS.find(b => b.cle === 'bilan-forces-apres-doigt');
const rep = (a, n, k) => Array.from({ length: n }, (_, i) => coderBilan(a, a.sujets.map((_, j) => (j === 0 && i < k ? 1 : 0))));
const palet = SELON.find(a => a.cle === 'selon-palet-doigt');
const s = suivre([
  { date: '2027-03-02T10:00:00Z', cle: ap.cle, traces: rep(ap, 20, 4) },
  { date: '2027-01-05T08:00:00Z', cle: av.cle, traces: rep(av, 12, 9) },
  { date: '2027-01-05T10:00:00Z', cle: av.cle, traces: rep(av, 14, 9) },   // l'autre demi-groupe
  { date: '2027-01-12T10:00:00Z', cle: palet.cle, traces: exemplesSelon(palet) },
  { date: '2027-01-12T10:00:00Z', cle: 'inconnue', traces: [[0.5, 0.5]] },
]);
assert.equal(s.length, 5);
const force = s.find(x => x.id === 'force');
assert.deepEqual(force.points.map(p => [p.moment, p.nb, p.total]), [['avant', 18, 26], ['selon', 13, 24], ['apres', 4, 20]]);
assert.equal(tendance(force.points).code, 'recule');
assert.equal(tendance(force.points.slice(0, 1)).code, 'une');
assert.equal(suivante(force, [av.cle, palet.cle]), 'selon-balle-doigt');
assert.equal(IDEES.length, 13);
assert.ok(IDEES.every(x => x.activites.length));
console.log('suiviIdees : ok');
