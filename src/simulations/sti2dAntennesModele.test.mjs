import assert from 'node:assert/strict';
import * as M from './sti2dAntennesModele.js';
const s = x => x.replace(/\u00a0/g, ' '), pres = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) <= t * Math.abs(b), `${a} ≠ ${b}`);
// Relation et valeurs citées à l'écran
pres(M.lambda(100e6), 3); pres(M.quart(100e6), 0.75); pres(M.quart(200e6), 0.375); pres(M.demi(500e6), 0.3); pres(M.lambda(434e6), 0.6912, 1e-3); pres(M.quart(434e6), 0.1728, 1e-3);
pres(M.lambda(2400e6), 0.125); pres(M.quart(1000), 75000); pres(M.quart(162e3), 463, 1e-3);
assert.equal(s(M.longueur(3)), '3,00 m'); assert.equal(s(M.longueur(0.125)), '12,5 cm'); assert.equal(s(M.longueur(75000)), '75,0 km'); assert.equal(s(M.freq(2.4e9, 2)), '2,4 GHz'); assert.equal(s(M.freq(434e6)), '434 MHz'); assert.equal(s(M.longueur(940e-9)), '940 nm');
// Réception : maximum exactement au quart d'onde, croissante avant, décroissante après, jamais plus de 1
for (const id of M.ORDRE) { const { f, bande } = M.SERVICES[id]; assert.ok(f >= bande[0] && f <= bande[1]); pres(M.reception(M.quart(f), f), 1);
  let av = 0; for (let x = 0.01; x <= 0.25; x += 0.01) { const n = M.reception(x * M.lambda(f), f); assert.ok(n > av && n <= 1 + 1e-12); av = n; }
  av = 1; for (let x = 0.26; x < 0.5; x += 0.01) { const n = M.reception(x * M.lambda(f), f); assert.ok(n < av && n >= 0); av = n; }
  assert.equal(M.reception(0.6 * M.lambda(f), f), null); assert.equal(M.reception(0, f), 0); }
assert.equal(M.etatAntenne(0.75, 100e6).etat, 'accord'); assert.equal(M.etatAntenne(0.3, 100e6).etat, 'courte'); assert.equal(M.etatAntenne(1, 100e6).etat, 'longue'); assert.equal(M.etatAntenne(0.75, 2.4e9).etat, 'hors');
// Tige courte : résistance proche du résultat classique 40 π² (l/λ)²
pres(36.5 * Math.tan(Math.PI * 0.05) ** 2, 40 * Math.PI ** 2 * 0.0025, 0.1);
// Domaines contigus
for (let i = 1; i < M.DOMAINES.length; i++) assert.equal(M.DOMAINES[i].f0, M.DOMAINES[i - 1].f1);
assert.equal(M.domaine(3e8 / 940e-9).id, 'ir'); assert.equal(M.domaine(3e8 / 550e-9).id, 'vis'); assert.equal(M.domaine(434e6).id, 'radio');
for (const g of ['antenne', 'service', 'canal']) { let av = null; for (let i = 0; i < 3000; i++) { const d = M.tirageDefi(g, av); assert.notDeepEqual(d, av); av = d;
  if (g === 'antenne') assert.ok(d.vrai > 3 && d.vrai < 130);
  if (g === 'service') { const f = M.lambda(d.lam), dans = M.ORDRE.filter(k => f >= M.SERVICES[k].bande[0] && f <= M.SERVICES[k].bande[1]); assert.ok(dans.includes(d.id) && dans.every(k => k === d.id || k === 'objet' || k === 'sonde')); }
  if (g === 'canal') { assert.ok(d.libres.length >= 2, JSON.stringify(d)); assert.ok(d.occ.length === 4 && d.occ.includes(d.dep) && !d.libres.includes(d.dep)); for (const a of d.occ) for (const b of d.occ) assert.ok(a === b || !M.melange(a, b)); } } }
console.log('sti2dAntennesModele : OK');
