import assert from 'node:assert/strict';
import * as M from './sti1MatModele.js';

assert.ok(Math.abs(M.densite(270, 100) - 2.7) < 1e-12);
assert.ok(Math.abs(M.resistance(1.7e-8, 10, 1e-6) - 0.17) < 1e-12);
assert.equal(M.rSurfacique(0.1, 0.04), 2.5);
assert.ok(Math.abs(M.indice(40, M.refraction(40, 1.5)) - 1.5) < 1e-12);
assert.ok(M.flotte('pe') && !M.flotte('pvc') && M.conducteur('cuivre') && !M.conducteur('pvc'));
// Chaque cahier des charges a exactement une réponse parmi les matériaux proposés
for (const c of M.CAHIERS) {
  const ok = c.parmi.filter(k => c.criteres.every(x => M.CRITERES[x].ok(M.MATERIAUX[k], k)));
  assert.equal(ok.length, 1, `${c.nom} : ${ok}`);
}
// Les densités utilisées en défi sont toutes distinctes, pour identifier sans ambiguïté
const d = M.DENSITES_DEFI.map(k => M.MATERIAUX[k].rho).sort((a, b) => a - b);
for (let i = 1; i < d.length; i++) assert.ok(d[i] - d[i - 1] > 0.19);
for (const g of ['densite', 'thermique', 'electrique', 'choix']) for (let i = 0; i < 500; i++) { const t = M.tirageDefi(g); assert.ok(typeof t.vrai === 'number' ? t.vrai > 0 && Number.isFinite(t.vrai) : t.vrai.length); }
console.log('OK sti1MatModele');
