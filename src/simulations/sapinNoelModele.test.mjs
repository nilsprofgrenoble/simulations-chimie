// node src/simulations/sapinNoelModele.test.mjs
import assert from 'node:assert/strict';
import { SOURCES, diluer, pHde, preparerBoule, teinteIndicateur, PIPETTES, FIOLES, CIBLES, verifierBR, VERRES_A, verifierVerreA, attenduBR, lireNombre, verifierEtoile, fmtC } from './sapinNoelModele.js';

const proche = (a, b, e = 0.01) => Math.abs(a - b) <= e;
// pH des solutions mères et de l'eau
assert.ok(proche(pHde(SOURCES.acide), 1)); assert.ok(proche(pHde(SOURCES.base), 13)); assert.equal(pHde(SOURCES.eau), 7);
// dilution ×100 : 2 unités de pH ; très forte dilution : on tend vers 7 sans le dépasser
const a3 = diluer(SOURCES.acide, 1, 100); assert.ok(proche(pHde(a3), 3));
const a5 = diluer(a3, 1, 100); assert.ok(proche(pHde(a5), 5));
const b11 = diluer(SOURCES.base, 2, 200); assert.ok(proche(pHde(b11), 11));
const b9 = diluer(b11, 1, 100); assert.ok(proche(pHde(b9), 9));
let x = SOURCES.acide; for (let i = 0; i < 8; i++) { x = diluer(x, 1, 200); assert.ok(pHde(x) < 7 && pHde(x) > 0); }
let y = SOURCES.base; for (let i = 0; i < 8; i++) { y = diluer(y, 1, 200); assert.ok(pHde(y) > 7 && pHde(y) < 14); }
assert.equal(diluer(SOURCES.acide, 0, 100), null); assert.equal(diluer(SOURCES.acide, 200, 100), null);
// toutes les boules sont faisables avec la verrerie ; aucune combinaison ne réussit pH 5 directement depuis S0
const faisable = (cible, src) => PIPETTES.some(p => FIOLES.some(f => preparerBoule(cible, src, p, f).ok));
assert.ok(preparerBoule(1, SOURCES.acide, 'direct').ok); assert.ok(!faisable(1, SOURCES.acide)); assert.ok(!preparerBoule(3, null, 1, 100).ok);
assert.ok(faisable(3, SOURCES.acide)); assert.ok(faisable(5, a3)); assert.ok(!faisable(5, SOURCES.acide));
assert.ok(faisable(11, SOURCES.base)); assert.ok(faisable(9, b11)); assert.ok(!faisable(9, SOURCES.base));
assert.ok(preparerBoule(7, SOURCES.eau).ok); assert.ok(!faisable(7, SOURCES.acide));
assert.ok(/successives/.test(preparerBoule(5, SOURCES.acide, 1, 200).msg));
assert.ok(/soude/.test(preparerBoule(11, SOURCES.acide, 1, 100).msg));
assert.ok(/trop dilué/.test(preparerBoule(3, SOURCES.acide, 1, 200).msg));
// Teintes : chaîne rgb() valide pour tout pH, même NaN
for (const p of [-3, 0, 1, 2.5, 7, 13, 14, 20, NaN]) assert.match(teinteIndicateur(p), /^rgb\(\d+, \d+, \d+\)$/);
// Briggs-Rauscher
assert.ok(proche(attenduBR.A, 40.8, 0.05)); assert.ok(proche(attenduBR.B, 4.28, 0.005)); assert.ok(proche(attenduBR.C, 1.56, 0.005));
for (const [k, v] of [['A', '41'], ['A', '40,8'], ['B', '4,3'], ['B', '4.28 g'], ['C', '1,6'], ['C', '1,56']]) assert.ok(verifierBR(k, v).ok, k + v);
assert.match(verifierBR('B', '42,8').msg, /1 L/); assert.match(verifierBR('B', '0,02').msg, /quantité de matière/);
assert.match(verifierBR('B', '4280').msg, /litres/); assert.match(verifierBR('A', '0,041').msg, /millilitres/);
assert.match(verifierBR('A', '245').msg, /inversé/); assert.ok(!verifierBR('C', 'abc').ok); assert.ok(!verifierBR('C', '-1').ok);
assert.equal(lireNombre('2×10^-3'), 0.002); assert.equal(lireNombre('2e-3'), 0.002); assert.ok(Number.isNaN(lireNombre('')));
// Étoile
assert.ok(verifierEtoile({ broche: '8', d1: '250', d2: '250' }).ok);
assert.ok(!verifierEtoile({ broche: '13', d1: '250', d2: '250' }).allume);
assert.match(verifierEtoile({ broche: '8', d1: '500', d2: '500' }).msg, /1,0 fois/);
assert.match(verifierEtoile({ broche: '8', d1: '400', d2: '100' }).msg, /aussi longtemps/);
assert.match(verifierEtoile({ broche: '8', d1: '0,25', d2: '0,25' }).msg, /millisecondes/);
assert.ok(!verifierEtoile({ broche: '8', d1: '0', d2: '250' }).ok);
assert.equal(fmtC(0.001), '1,0 × 10⁻³'); assert.equal(fmtC(0.1), '0,1');
console.log('sapinNoelModele : OK', CIBLES.length, 'boules');

// Verrerie pour prélever 40,8 mL : une seule bonne réponse (l'éprouvette graduée), chaque erreur a son retour
assert.equal(VERRES_A.filter(v => verifierVerreA(v.id).ok).length, 1);
assert.ok(verifierVerreA('eprouvette').ok);
assert.match(verifierVerreA('pip50').msg, /50,0 mL/); assert.match(verifierVerreA('pip25x2').msg, /50,0 mL/); assert.match(verifierVerreA('becher').msg, /indicatives/);
assert.ok(!verifierVerreA('').ok);
assert.ok(new Set(VERRES_A.map(v => v.id)).size === VERRES_A.length);
assert.ok(preparerBoule(7, SOURCES.eau).ok && /déminéralisée/.test(preparerBoule(9, SOURCES.eau).msg));
console.log('verrerie A : OK');
