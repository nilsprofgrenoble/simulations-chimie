import assert from 'node:assert';
import * as M from './recristModele.js';
// sP : valeurs aux bornes
assert(Math.abs(M.sP('eau', 20) - 2) < 1e-9 && Math.abs(M.sP('eau', 100) - 60) < 1e-9);
// volume minimal de l'eau : 5/60 L
assert(Math.abs(M.Vmin('eau') - 83.33) < 0.1);
// jugements : seule l'eau convient
const j = Object.fromEntries(M.ORDRE.map(s => [s, M.jugement(s)]));
assert(j.eau.ok && !j.ethanol.ok && !j.cyclohexane.ok && !j.toluene.ok);
assert.equal(j.ethanol.cle, 'trop'); assert.equal(j.cyclohexane.cle, 'peu'); assert.equal(j.toluene.cle, 'imp');
// bilan eau : rendement élevé, solide pur
const b = M.bilan('eau', 1, 0); assert(b.rendement > 0.9 && b.puretes > 0.999, JSON.stringify(b));
// excès de solvant → rendement qui baisse, monotone
let prev = 2; for (const f of [1, 1.5, 2, 3, 5]) { const r = M.bilan('eau', f, 20).rendement; assert(r < prev); prev = r; }
assert(M.bilan('eau', 8, 20).rendement < 0.8, 'beaucoup trop de solvant');
// conservation de la masse
for (const s of M.ORDRE) for (const T of [0, 20, 60]) { const e = M.etat(s, T, 100); assert(Math.abs(e.dP + e.cP - M.M_P) < 1e-9 && Math.abs(e.dI + e.cI - M.M_I) < 1e-9); }
// à froid, le toluène laisse cristalliser l'impureté
assert(M.bilan('toluene', 1, 20).impur > 0.4);
// tirages
for (let i = 0; i < 50; i++) { const d = M.tirageCause(); assert(M.diagCause(d, d.k).ok); const s = M.tirageSolvant(); assert(M.diagSolvant(s, 'eau').ok && !M.diagSolvant(s, 'ethanol').ok); }
console.log('recristModele : OK', JSON.stringify(Object.fromEntries(M.ORDRE.map(s => [s, [Math.round(M.Vmin(s)), +M.bilan(s, 1, 20).rendement.toFixed(2), +M.bilan(s, 1, 20).puretes.toFixed(2)]]))));
