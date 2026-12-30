import assert from 'node:assert/strict';
import { activiteCartes, complet } from './activitesCartes.js';
import { BILANS, decoderBilan } from '../encoreModele.js';
import { SELON, decoderSelon } from '../selonModele.js';

for (const b of BILANS) {
  const a = activiteCartes(b.cle);
  assert.equal(a.etapes.length, 5);
  for (let l = 0; l < 3; l++) {
    const d = decoderBilan(b, a.coder(Array(5).fill(l)));
    d.forEach((c, i) => assert.equal(a.etapes[i].choix[l], [b.sujets[i][b.moment].ok, b.sujets[i][b.moment].idee, 'Je ne sais pas'][c]));
  }
}
for (const s of SELON) {
  const a = activiteCartes(s.cle);
  for (let o = 0; o < s.options.length; o++) for (let r = 0; r < s.raisons.length; r++) for (const c of [0, 1])
    assert.deepEqual(decoderSelon(s, a.coder([o, r, c])), { o, r, s: c === 0 ? 1 : 0 });
  assert.ok(a.etapes.every(e => e.choix.length >= 2 && e.choix.length <= 4));
}
assert.equal(activiteCartes('fusion-doigt'), null);
assert.equal(complet(activiteCartes(SELON[0].cle), [0, 1]), false);
console.log('activitesCartes : ok');
