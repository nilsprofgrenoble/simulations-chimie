// node src/corrigeModele.test.mjs — le corrigé envoyé au serveur juge comme le site
import assert from 'node:assert';
import { ACTIVITES_SIM, coderCompo, coderRate, jugerRate } from './directModele.js';
import { attendu } from './invisibleModele.js';
import { corrigeSim } from './corrigeModele.js';
import * as R from './robotModele.js';
import * as C from './chargeModele.js';
import { coderSelon } from './selonModele.js';

const dedans = ([x, y], p) => x >= p[0][0] && x <= p[2][0] && y >= p[0][1] && y <= p[2][1];
const arrondi = t => t.map(v => Math.round(v * 1e6) / 1e6);
const juste = (c, t) => c.ok.some(p => dedans(arrondi(t), p));
for (const a of ACTIVITES_SIM) {
  const c = corrigeSim(a);
  assert(c.ok.length > 0 && JSON.stringify(c).length < 30000, `${a.cle} : ${c.ok.length} zones`);
  if (a.type === 'rate') {
    for (const e of a.jeu.erreurs) e.tailles.forEach((_, i) => assert.equal(juste(c, coderRate(a, { id: e.id, i })), jugerRate(a, { id: e.id, i }).erreur, a.cle));
  } else if (a.type === 'robot') {
    const k = R.cartesDe(a.P); assert(juste(c, R.coderProgramme(a.P, a.P.bon)), a.cle); assert(!juste(c, R.coderProgramme(a.P, a.P.panne)), a.cle);
    for (let i = 0; i < 3000; i++) {   // deux cartes du bon programme échangées, ou une carte enlevée : même verdict que le site
      const p = [...a.P.bon], u = Math.floor(Math.random() * p.length), v = Math.floor(Math.random() * p.length);
      if (i % 2) [p[u], p[v]] = [p[v], p[u]]; else p.splice(u, 1, ...(i % 4 ? [] : [k[i % 10]].filter(x => !p.includes(x))));
      assert.equal(juste(c, R.coderProgramme(a.P, p)), R.juger(a.P, p).ok, p.join('>'));
    }
  } else if (a.type === 'selon') {
    a.options.forEach((q, o) => { for (const r of [0, 3]) assert.equal(juste(c, coderSelon(a, { o, r, s: 1 })), !!q.ok, a.cle); });
  } else if (a.type === 'charge') {
    for (const inverse of a.masse ? [1] : [1, -1]) { const r = a.charges.map(x => ({ ...x, s: x.s * inverse })); assert.equal(juste(c, C.coderReperes(r, a)), inverse === 1, a.cle); }
    if (a.pareils) assert(juste(c, C.coderReperes([...a.charges].reverse(), a)), a.cle);
  } else {
    assert(juste(c, coderCompo(a.D, attendu(a.D, a.moment.ajouts))), a.cle);
    assert(!juste(c, coderCompo(a.D, {})), a.cle);
  }
}
console.log('corrigeModele : OK');
