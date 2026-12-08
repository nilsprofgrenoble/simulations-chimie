import assert from 'node:assert/strict';
import { grapheurVersClasseur } from './grapheurVersTableur.js';
import { calculerClasseur } from './tableurCalculs.js';
import { calculerGraphique } from './tableurGraphiques.js';
const e = { colonnes: [{ nom: 't', unite: 's' }, { nom: 'U', unite: 'V' }, { nom: 'u', unite: 'V' }, { nom: 'lnU', unite: '', formule: 'ln(U)' }],
  lignes: [['0', '5', '0,1', ''], ['1', '3', '0,1', ''], ['2', '1,8', '0,1', '']], ix: 0, iy: 1, iu: 2, modele: 'exponentielle', bmin: '', bmax: '', logy: true,
  courbes: [{ iy: 3, place: 'd' }] };
const cl = grapheurVersClasseur(e), o = cl.o[cl.ordre[0]];
assert.equal(o.c.A1, 't (s)'); assert.equal(o.c.B3, '3'); assert.equal(o.c.C2, '0,1');
assert.ok(Math.abs(Number(o.c.D2.replace(',', '.')) - Math.log(5)) < 1e-5);
assert.ok(o.c.A6.includes('ln(U)'));
const g = o.gx[0]; assert.equal(g.px, 'A1:A4'); assert.equal(g.s[0].p, 'B1:B4'); assert.equal(g.s[0].pu, 'C1:C4'); assert.equal(g.s[0].ms[0].modele, 'exponentielle'); assert.equal(g.s[1].axe, 'd'); assert.ok(g.logy);
const res = calculerClasseur([{ nom: o.nom, c: o.c }]);
const calc = calculerGraphique(g, Object.values(res)[0]);
assert.deepEqual(calc.series[0].s.x, [0, 1, 2]); assert.deepEqual(calc.series[0].s.u, [0.1, 0.1, 0.1]); assert.ok(calc.series[0].modeles[0].m);
console.log('grapheurVersTableur : tout est juste');
