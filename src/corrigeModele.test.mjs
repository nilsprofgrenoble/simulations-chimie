// node src/corrigeModele.test.mjs — le corrigé envoyé au serveur juge comme le site
import assert from 'node:assert';
import { ACTIVITES_SIM, coderCompo, coderRate, jugerRate } from './directModele.js';
import { attendu } from './invisibleModele.js';
import { corrigeSim } from './corrigeModele.js';

const dedans = ([x, y], p) => x >= p[0][0] && x <= p[2][0] && y >= p[0][1] && y <= p[2][1];
const arrondi = t => t.map(v => Math.round(v * 1e6) / 1e6);
const juste = (c, t) => c.ok.some(p => dedans(arrondi(t), p));
for (const a of ACTIVITES_SIM) {
  const c = corrigeSim(a);
  assert(c.ok.length > 0 && JSON.stringify(c).length < 30000, `${a.cle} : ${c.ok.length} zones`);
  if (a.type === 'rate') {
    for (const e of a.jeu.erreurs) e.tailles.forEach((_, i) => assert.equal(juste(c, coderRate(a, { id: e.id, i })), jugerRate(a, { id: e.id, i }).erreur, a.cle));
  } else {
    assert(juste(c, coderCompo(a.D, attendu(a.D, a.moment.ajouts))), a.cle);
    assert(!juste(c, coderCompo(a.D, {})), a.cle);
  }
}
console.log('corrigeModele : OK');
