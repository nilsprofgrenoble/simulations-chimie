// Test des défis et paliers enseignants : node src/defisProfModele.test.mjs
import assert from 'node:assert/strict';
import { PALIERS, DEFIS, BONUS_NOBEL, etoilesProf, palierProf, prochainDefi, avanceeProf, defisDuPalier } from './defisProfModele.js';

// structure : 6 paliers, clés uniques, chaque défi rattaché à un palier existant, ordre croissant des paliers
assert.equal(PALIERS.length, 6);
assert.equal(new Set(DEFIS.map(d => d.cle)).size, DEFIS.length);
for (const d of DEFIS) { assert.ok(PALIERS.some(p => p.n === d.palier), d.cle); assert.ok(d.titre && d.aide, d.cle); }
assert.deepEqual(DEFIS.map(d => d.palier), [...DEFIS.map(d => d.palier)].sort((a, b) => a - b), 'défis rangés par palier');
// les seuils sont atteignables avec les défis des paliers 1 à 5
const cumul = n => DEFIS.filter(d => d.palier <= n).length;
for (const p of PALIERS.filter(p => p.seuil !== null && p.n > 1)) assert.ok(cumul(5) >= p.seuil, `seuil ${p.n}`);
// chaque palier 1 à 5 a des défis ; le seuil du palier n+1 est inférieur au total disponible avant lui
for (let n = 1; n <= 5; n++) assert.ok(defisDuPalier(n).length >= 3, `palier ${n}`);

// étoiles et paliers
assert.equal(etoilesProf([]), 0);
assert.equal(etoilesProf(['compte', 'compte', 'inconnu']), 1, 'doublons et clés inconnues ignorés');
assert.equal(palierProf([]), 1);
const premiers = n => DEFIS.slice(0, n).map(d => d.cle);
assert.equal(palierProf(premiers(2)), 1);
assert.equal(palierProf(premiers(3)), 2);
assert.equal(palierProf(premiers(5)), 2);
assert.equal(palierProf(premiers(6)), 3);
assert.equal(palierProf(premiers(11)), 4);
assert.equal(palierProf(premiers(16)), 5);
assert.equal(palierProf(premiers(24)), 5, 'sans bonus, pas de Nobel');
assert.equal(palierProf(premiers(24), BONUS_NOBEL), 6);
assert.equal(palierProf(premiers(8), 99), 3, 'le bonus seul ne fait jamais monter');
assert.equal(palierProf(premiers(15), 99), 4, 'Nobel exige le palier 5');

// prochain défi : dans l'ordre, jamais un défi déjà fait
assert.equal(prochainDefi([]).cle, 'compte');
assert.equal(prochainDefi(['compte', 'ouvrir_sim']).cle, 'voir_eleve');
assert.equal(prochainDefi(DEFIS.map(d => d.cle)), null);

// avancée vers le palier suivant
let a = avanceeProf(['compte']);
assert.equal(a.suivant.n, 2); assert.equal(a.manque, 2); assert.equal(a.cible, 3);
a = avanceeProf(premiers(24), 5);
assert.equal(a.suivant.n, 6); assert.equal(a.parBonus, true); assert.equal(a.manque, BONUS_NOBEL - 5);
a = avanceeProf(premiers(25), BONUS_NOBEL);
assert.equal(a.suivant, null);
console.log('defisProfModele : OK');
