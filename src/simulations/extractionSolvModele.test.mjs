import assert from 'node:assert/strict';
import * as M from './extractionSolvModele.js';

// Chaque dossier a exactement un solvant valable.
for (const e of ['diiode', 'cafeine']) assert.equal(M.bons(e).length, 1, `un seul bon solvant pour ${e}`);
assert.deepEqual(M.bons('diiode'), ['cyclohexane']);
assert.deepEqual(M.bons('cafeine'), ['dichloromethane']);

// Miscibles : jamais valables, K indéfini.
assert.equal(M.K('diiode', 'ethanol'), null);
assert.equal(M.convient('cafeine', 'ethanol'), false);
// Interdit : chimiquement valable pour le diiode mais écarté.
const c = M.criteres('diiode', 'tetrachloromethane');
assert.equal(c.nonMiscible && c.plusSoluble, true);
assert.equal(c.sur, false);
assert.equal(M.convient('diiode', 'tetrachloromethane'), false);
// Cyclohexane pour la caféine : peu soluble.
assert.equal(M.criteres('cafeine', 'cyclohexane').plusSoluble, false);

// Phases : cyclohexane en haut, dichlorométhane en bas.
assert.deepEqual(M.phases('cyclohexane'), { haut: 'cyclohexane', bas: 'eau' });
assert.deepEqual(M.phases('dichloromethane'), { haut: 'eau', bas: 'dichloromethane' });
assert.equal(M.phases('ethanol'), null);

// Extractions multiples : plus on fractionne, plus on extrait ; n = 1 cohérent.
const k = M.K('cafeine', 'dichloromethane');
const f1 = M.fractionExtraite(k, 1), f3 = M.fractionExtraite(k, 3), f6 = M.fractionExtraite(k, 6);
assert.ok(f1 < f3 && f3 < f6 && f6 < 1);
assert.ok(Math.abs(f1 - (1 - 1 / (1 + k * 0.3))) < 1e-12);
assert.ok(f1 > 0.6 && f1 < 0.7, `f1 ${f1}`);

// Tirages : 500 tirages de chaque défi, diagnostics cohérents.
for (let i = 0; i < 500; i++) {
  const d = M.tirageSolvant();
  assert.equal(d.options.length, 4);
  assert.ok(d.options.includes(d.bonne));
  assert.equal(M.diagSolvant(d, d.bonne).ok, true);
  for (const o of d.options) if (o !== d.bonne) assert.equal(M.diagSolvant(d, o).ok, false);
  const p = M.tiragePhase(), b = M.bonnePhase(p);
  assert.ok(b === 'eau' || !M.miscible(b));
  assert.equal(M.diagPhase(p, b).ok, true);
}
console.log('extractionSolvModele : OK');
