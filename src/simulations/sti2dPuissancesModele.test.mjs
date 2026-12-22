import assert from 'node:assert/strict';
import * as M from './sti2dPuissancesModele.js';
const pres = (a, b, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const { radiateur: rad, moteur: mot } = M.APPAREILS;
const moyenne = (f, n = 20000) => { let s = 0; for (let i = 0; i < n; i++) s += f((i + 0.5) * M.T / n); return s / n; };
// Le tableau du prompt
for (const [a, s, p, k, mn, mx] of [[rad, 920, 920, 1, 0, 1840], [mot, 920, 460, 0.5, -460, 1380]]) {
  pres(M.S(a), s); pres(M.P(a), p); pres(M.facteur(a), k); pres(M.pMin(a), mn); pres(M.pMax(a), mx);
  pres(moyenne(t => M.p(a, t)), p, 2e-3);
  pres(Math.sqrt(moyenne(t => M.intensite(a, t) ** 2)), a.I);
  pres(M.p(a, 0.0013), M.p(a, 0.0113), 2e-3);                        // p(t) a une période de 10 ms
  pres(M.tableur(a).moyenne, p, 3e-3);
}
pres(Math.sqrt(moyenne(t => M.u(t) ** 2)), 230, 2e-3); pres(mot.retard * 1000, 3.333, 1e-3);
pres(M.courantLigne(M.P_LIGNE, 1), 8); pres(M.courantLigne(M.P_LIGNE, 0.8), 10); pres(M.pertes(8), 32); pres(M.pertes(10), 50);
pres(M.u(0.005) * M.intensite(rad, 0.005), 1840, 2e-3);
for (const g of ['lire', 'facteur', 'choisir']) for (let n = 0; n < 3000; n++) {
  const d = M.tirageDefi(g); assert.ok(Number.isFinite(d.vrai) && d.vrai > 0, g);
  if (g === 'facteur') assert.ok(d.vrai <= 1.0001);
  if (g === 'lire') assert.ok(M.pMax(d.a) <= 3000 && M.pMin(d.a) >= -1500);
  if (g === 'choisir') assert.ok(M.ABONNEMENTS.includes(d.vrai) && Math.abs(d.S / 1000 - d.vrai) > 0.01 || d.S / 1000 <= d.vrai);
}
console.log('sti2dPuissancesModele : OK');
