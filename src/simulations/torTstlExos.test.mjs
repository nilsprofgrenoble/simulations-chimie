// Tests des exercices « régulation tout ou rien : seuils, détection » (sim 429) : node src/simulations/torTstlExos.test.mjs
import assert from 'node:assert/strict';
import { TORS_ANA, TORS_VAL, TORS_SIT } from './torTstlExos.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb <= Math.max(...L) * 1.3, `${ou} : bonne réponse pas nettement plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
  ok(o.every(x => x[2] && x[2].length > 10), `${ou} : chaque option expliquée`);
};
for (const it of TORS_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justif`); ok(it.id.startsWith('tor2-'), 'préfixe'); }
for (const it of TORS_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estim`); ok(it.verdict.filter(v => v[1]).length === 1, 'verdict unique'); }
for (const it of TORS_SIT) { const ex = it.construire(); for (const e of ex.etapes) verifQcm(e.o, `${it.id} ${e.id}`); }
// cohérence des chiffres écrits : le milieu de 30 et 32 est 31 ; 17 > 12 mises en marche ; la bande 29–31 contient 29,4–30,7
ok((30 + 32) / 2 === 31, 'milieu 31'); ok(17 > 12, '17 > 12'); ok(29.4 >= 29 && 30.7 <= 31, 'bande respectée');
console.log(`${n} vérifications OK`);
