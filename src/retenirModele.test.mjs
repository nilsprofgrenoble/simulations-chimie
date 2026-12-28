// node src/retenirModele.test.mjs
import assert from 'node:assert/strict';
import { aRetenir, resumeClasse, nomActivite } from './retenirModele.js';
import { activiteDe } from './directModele.js';
import * as E from './encoreModele.js';
import { coderSelon } from './selonModele.js';

assert.equal(nomActivite('selon-palet-doigt'), 'Le palet qui glisse');
assert.equal(aRetenir('bilan-forces-avant-doigt'), null);
assert.equal(aRetenir('bilan-forces-apres-doigt').liste.length, 5);
assert.ok(aRetenir('selon-palet-doigt').texte);
const s = activiteDe('selon-palet-doigt'), bon = coderSelon(s, { o: s.options.findIndex(x => x.ok), r: s.raisons.findIndex(x => x.ok), s: 1 });
assert.equal(resumeClasse('selon-palet-doigt', [bon, bon, [0, 0]]), '2 sur 3 ont le bon schéma et la bonne raison.');
const av = activiteDe('bilan-forces-avant-doigt'), idee = E.coderBilan(av, av.sujets.map((_, i) => (i ? 0 : 1)));
assert.match(resumeClasse('bilan-forces-avant-doigt', [idee, idee, idee]), /^Idée la plus répandue : « .+ » \(3 sur 3\)\.$/);
assert.equal(resumeClasse('bilan-forces-apres-doigt', [idee, idee]), 'En moyenne 4 bonnes réponses sur 5.');
assert.equal(resumeClasse('selon-palet-doigt', []), null);
console.log('retenirModele : OK');
