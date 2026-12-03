import assert from 'node:assert';
import * as M from './ccmPurModele.js';
// Rf dans ]0,1[, croissant avec l'éluant, décroissant avec la polarité du composé
for (const c of ['A', 'B', 'C']) { let prev = 0; for (const e of M.ORDRE_ELUANTS) { const r = M.RfDe(c, e); assert(r > 0 && r < 1 && r > prev); prev = r; } }
for (const e of M.ORDRE_ELUANTS) assert(M.RfDe('A', e) > M.RfDe('B', e) && M.RfDe('B', e) > M.RfDe('C', e));
// éluant de référence : h50 sépare bien A, B, C
assert(M.qualite(['A', 'B', 'C'], 'h50').bien); assert(!M.qualite(['A', 'B', 'C'], 'heptane').bien); assert(!M.qualite(['A', 'B', 'C'], 'acetone').bien);
// tirages du défi 1 : une seule bonne réponse, vérifiée indépendamment
for (let i = 0; i < 300; i++) { const d = M.tirageEluant(); const bons = M.ORDRE_ELUANTS.filter(e => M.qualite(['A', 'B', 'C'], e, d.table).bien); assert.deepEqual(bons, [d.bonne]); assert(M.diagEluant(d, d.bonne).ok); for (const e of M.ORDRE_ELUANTS) if (e !== d.bonne) assert(!M.diagEluant(d, e).ok); }
// défi 2
for (let i = 0; i < 50; i++) { const d = M.tirageConclusion(); assert(M.diagConclusion(d, d.k).ok); for (const k of Object.keys(M.CONCLUS)) if (k !== d.k) assert(!M.diagConclusion(d, k).ok);
  // les scénarios sont cohérents avec le modèle : A et B séparés avec h80 et h50
  assert(M.separes('A', 'B', d.el)); }
// distances
assert(Math.abs(M.distSpot('A', 'h50') / M.distFront - M.RfDe('A', 'h50')) < 1e-12);
console.log('ccmPurModele : OK', JSON.stringify(Object.fromEntries(M.ORDRE_ELUANTS.map(e => [e, ['A', 'B', 'C'].map(c => +M.RfDe(c, e).toFixed(2))]))));
