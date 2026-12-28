// node src/verdictEleve.test.mjs
import assert from 'node:assert/strict';
import * as V from './verdictEleve.js';
import * as D from './directModele.js';
import * as E from './encoreModele.js';
import * as R from './robotModele.js';
import * as C from './chargeModele.js';
import { coderSelon } from './selonModele.js';
import { attendu } from './invisibleModele.js';

const bon = a => {
  if (a.type === 'selon') { const o = a.options.findIndex(x => x.ok), r = a.raisons.findIndex(x => x.ok); return coderSelon(a, { o, r, s: 1 }); }
  if (a.type === 'encore') return E.coderEncore(a, a.items.map(x => x.v));
  if (a.type === 'bilan') return E.coderBilan(a, a.sujets.map(() => 0));
  if (a.type === 'rate') return D.coderRate(a, { id: a.jeu.dossiers[a.k][0], i: a.jeu.dossiers[a.k][1] });
  if (a.type === 'invisible') return D.coderCompo(a.D, attendu(a.D, a.moment.ajouts));
  if (a.type === 'robot') return R.coderProgramme(a.P, a.P.bon);
  if (a.type === 'charge') return C.coderReperes(a.charges, a);
};
for (const a of D.ACTIVITES_SIM) {
  const v = V.verdict(a, bon(a).map(x => Math.round(x * 1e6) / 1e6));
  assert.equal(v.etat, a.moment === 'avant' ? 'avant' : 'juste', a.cle);
  assert.equal(V.verdict(a, null)?.etat ?? null, a.moment === 'avant' ? null : 'rien', a.cle);
}
const boite = new Map(), st = { getItem: k => boite.get(k) ?? null, setItem: (k, v) => boite.set(k, v), removeItem: k => boite.delete(k) };
V.garderInter('s1', { id: 'q1', activite: 'x' }, 1000, st);
V.garderInter('s1', { id: 'q1', activite: 'x', point: [0.1, 0.5] }, 1000, st);
V.garderInter('s1', { id: 'q1', activite: 'x' }, 1000, st);
assert.deepEqual(V.lireInter('s1', 1000, st), [{ id: 'q1', activite: 'x', point: [0.1, 0.5], t: 1000 }]);
assert.deepEqual(V.lireInter('s2', 1000, st), []);
assert.deepEqual(V.lireInter('s1', 1000 + 48 * 3600e3, st), []);
const bilan = D.ACTIVITES_SIM.find(a => a.cle === 'bilan-forces-apres-doigt');
const zero = V.verdict(bilan, E.coderBilan(bilan, bilan.sujets.map(() => 1)));
assert.equal(zero.detail, 'Aucune réponse juste sur 5.');
assert.equal(zero.retenir.length, 5);
assert.equal(V.verdict(bilan, E.coderBilan(bilan, bilan.sujets.map((_, i) => (i ? 1 : 0)))).detail, '1 réponse juste sur 5.');
console.log('verdictEleve : OK');
