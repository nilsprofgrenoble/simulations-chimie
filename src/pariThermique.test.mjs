// node src/pariThermique.test.mjs : chaque vraie courbe réussit, des tracés faux échouent, des tracés tremblés passent.
import assert from 'node:assert/strict';
import { N } from './pariModele.js';
import * as P from './pariThermique.js';

const tracer = (p, f, bruit = 0) => Array.from({ length: N }, (_, i) => f(i / (N - 1) * p.xMax) + bruit * p.yMax * Math.sin(i * 1.7));
const faux = { PARI_MUR: x => 20 - 2 * x / 3, PARI_ISOLANT: x => 500 - 25 * x, PARI_EAU: x => 20 + 12 * x, PARI_CONTRE: x => 20 + 3 * x };
for (const [nom, f] of Object.entries(faux)) {
  const p = P[nom], ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)), `${nom} : la vraie courbe doit réussir`);
  assert(ok(tracer(p, p.reference, 0.015)), `${nom} : un tracé tremblé doit réussir`);
  assert(!ok(tracer(p, f)), `${nom} : un tracé faux doit échouer`);
  for (const t of [p.reference, f, () => 0, () => p.yMax]) assert(p.retours(tracer(p, t)).every(r => r.titre && r.txt), `${nom} : phrase manquante`);
}
console.log('pariThermique : OK');
