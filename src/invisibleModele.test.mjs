// Modèle de « Dessine l'invisible ». Lancer : node src/invisibleModele.test.mjs
import assert from 'node:assert';
import * as M from './invisibleModele.js';

const E = (f, q, plus) => ({ f, q, couleur: '#000', ...plus });
// acide fort + soude (Tle), acide faible + soude, précipitation, diiode + thiosulfate : la même brique doit tout savoir faire
const FORT = { especes: { h: E('H₃O⁺', 1), cl: E('Cl⁻', -1), na: E('Na⁺', 1), ho: E('HO⁻', -1) }, depart: { h: 4, cl: 4 }, goutte: { na: 1, ho: 1 }, reactifs: { h: 1, ho: 1 }, titrant: 'la soude', regle: 'Chaque ion HO⁻ versé consomme un ion H₃O⁺.', eau: '2 H₂O' };
const FAIBLE = { especes: { ah: E('AH', 0, { molecule: true }), a: E('A⁻', -1), na: E('Na⁺', 1), ho: E('HO⁻', -1) }, depart: { ah: 4 }, goutte: { na: 1, ho: 1 }, reactifs: { ah: 1, ho: 1 }, produits: { a: 1 }, titrant: 'la soude', regle: 'R.', eau: 'H₂O' };
const PRECI = { especes: { na: E('Na⁺', 1), cl: E('Cl⁻', -1), ag: E('Ag⁺', 1), no: E('NO₃⁻', -1), s: E('AgCl', 0, { molecule: true }) }, depart: { na: 4, cl: 4 }, goutte: { ag: 1, no: 1 }, reactifs: { cl: 1, ag: 1 }, produits: { s: 1 }, titrant: 'le nitrate d’argent', regle: 'R.' };
const IODE = { especes: { i2: E('I₂', 0, { molecule: true }), th: E('S₂O₃²⁻', -2), na: E('Na⁺', 1), i: E('I⁻', -1), te: E('S₄O₆²⁻', -2) }, depart: { i2: 2 }, goutte: { na: 2, th: 1 }, reactifs: { i2: 1, th: 2 }, produits: { i: 2, te: 1 }, titrant: 'la solution', regle: 'R.' };

// composition attendue
assert.deepEqual(M.attendu(FORT, 2), { h: 2, cl: 4, na: 2, ho: 0 });
assert.deepEqual(M.attendu(FORT, 4), { h: 0, cl: 4, na: 4, ho: 0 });
assert.deepEqual(M.attendu(FORT, 6), { h: 0, cl: 4, na: 6, ho: 2 });
assert.deepEqual(M.attendu(FAIBLE, 3), { ah: 1, a: 3, na: 3, ho: 0 });
assert.deepEqual(M.attendu(PRECI, 5), { na: 4, cl: 0, ag: 1, no: 5, s: 4 });
assert.deepEqual(M.attendu(IODE, 4), { i2: 0, th: 0, na: 8, i: 4, te: 2 });
assert.deepEqual(M.attendu(IODE, 1), { i2: 2, th: 1, na: 2, i: 0, te: 0 });   // un seul ion versé attend son partenaire
assert.deepEqual([M.spectateurs(FORT), M.apportes(FORT)], [['cl'], ['na']]);

for (const [nom, D, max] of [['fort', FORT, 6], ['faible', FAIBLE, 6], ['préci', PRECI, 6], ['iode', IODE, 5]]) for (let a = 0; a <= max; a++) {
  const att = M.attendu(D, a);
  assert.equal(M.charge(D, att), 0, `${nom} ${a} : solution neutre`);
  assert(M.total(att) <= M.NB_PLACES);
  // le bécher attendu est toujours jugé réussi, sans réserve
  const r = M.retours(D, a, att);
  if (!(D === IODE && a === 1 || D === IODE && a === 3)) assert(r.every(j => j.code === 'juste'), `${nom} ${a} : ${JSON.stringify(r)}`);
  // le film finit sur la composition attendue, sans image où deux entités visibles sont au même endroit
  const im = M.film(D, a).images, fin = M.compositionImage(im.at(-1));
  for (const k of Object.keys(D.especes)) assert.equal(fin[k] || 0, att[k], `${nom} ${a} ${k}`);
  for (const x of im) {
    assert.equal(x.ents.length, im[0].ents.length);
    const v = x.ents.filter(e => e.vu).map(e => `${e.x.toFixed(1)};${e.y.toFixed(1)}`);
    assert.equal(new Set(v).size, v.length, `${nom} ${a} : superposition`);
  }
}

// critères : tous les béchers possibles de l'acide fort reçoivent une phrase complète
const code = (a, c, cle) => M.juger(FORT, a, c).find(j => j.cle === cle).code, ok = (a, c) => M.reussi(M.juger(FORT, a, c));
for (const a of [2, 4, 6]) for (let h = 0; h <= 6; h++) for (let cl = 0; cl <= 6; cl++) for (let na = 0; na <= 8; na++) for (let ho = 0; ho <= 6; ho++) {
  const c = { h, cl, na, ho }, att = M.attendu(FORT, a);
  for (const j of M.retours(FORT, a, c)) assert(j.txt && !/undefined|NaN|null/.test(j.txt), JSON.stringify([a, c, j]));
  if (ok(a, c)) {   // tolérant, mais jamais une idée fausse : bons ions présents, bons ions absents, à une entité près, solution neutre
    assert.equal(h + na - cl - ho, 0);
    for (const k of ['h', 'cl', 'na', 'ho']) { assert(Math.abs(c[k] - att[k]) <= 1); assert.equal(c[k] > 0, att[k] > 0); }
  }
}
// erreurs classiques
assert.equal(code(4, {}, 'spectateurs'), 'absent'); assert.equal(code(4, {}, 'neutralite'), 'vide'); assert(!ok(4, {}));   // « tout a réagi »
assert.equal(code(2, { h: 4, cl: 4, na: 2, ho: 2 }, 'reaction'), 'ensemble');                                               // simple mélange
assert.equal(code(4, { h: 4, ho: 4 }, 'verses'), 'absent');
assert.equal(code(6, { cl: 4, na: 4 }, 'reaction'), 'epuise');                                                              // arrêt à l'équivalence
assert.equal(code(2, { cl: 4, na: 4 }, 'reaction'), 'epuise');
assert.equal(code(6, { h: 2, cl: 4, na: 2 }, 'reaction'), 'intrus');
assert.equal(code(2, { h: 2, cl: 4, na: 1 }, 'neutralite'), 'charge');
assert(ok(6, { cl: 3, na: 5, ho: 2 }));                                                                                     // une paire oubliée : l'idée est là

// ranger et retirer
let l = M.vide(); for (let i = 0; i < 25; i++) l = M.ajouter(l, 'h');
assert.equal(M.compter(l).h, M.NB_PLACES); assert(M.listeValide(FORT, l)); assert(!M.listeValide(FORT, [1])); assert(!M.listeValide(FORT, l.map(() => 'zz')));
l = M.enlever(M.ajouter(M.ajouter(M.vide(), 'h'), 'cl'), 'h'); assert.deepEqual(M.compter(l), { cl: 1 }); assert.equal(M.enlever(l, 'na'), l);
assert.equal(new Set(M.ORDRE).size, M.NB_PLACES);
console.log('invisibleModele : OK');
