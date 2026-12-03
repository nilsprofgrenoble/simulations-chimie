import assert from 'node:assert/strict';
import * as H from './hygroModele.js';
const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

// capteur : affine jusqu'à 76 %, s'incurve au-delà
close(H.tension(0), 0.80); close(H.tension(50), 2.35); close(H.tension(76), 0.80 + 0.031 * 76);
assert.ok(H.tension(97.3) < 0.80 + 0.031 * 97.3 - 0.12 && H.tension(97.3) > 0.80 + 0.031 * 97.3 - 0.15);   // ≈ 4 % HR sous la droite
for (let h = 0; h < 100; h += 0.5) assert.ok(H.tension(h + 0.5) > H.tension(h), 'croissante');
// étalons : ordre croissant, valeurs de référence
assert.deepEqual(H.SELS.map(s => s.hr), [11.3, 32.8, 43.2, 52.9, 75.3, 84.3, 97.3]);
for (const s of H.SELS) { const u = H.mesureSel(s); close(u, Math.round(u * 1000) / 1000, 1e-12); assert.ok(Math.abs(u - H.tension(s.hr)) <= 0.0105); }
// modèles du parcours
assert.deepEqual(H.M1, { a: 0.0308, b: 0.809 });
assert.deepEqual(H.M2, { a: 0.0247, b: 1.284 });
close(H.hrDeU(H.M1, H.U_SALLE), (2.05 - 0.809) / 0.0308);
assert.ok(Math.abs(H.hrDeU(H.M1, H.U_SALLE) - 40.3) < 0.05);
assert.ok(Math.abs(H.hrDeU(H.M1, H.mesureSel(H.sel('mgcl2'))) - 32.47) < 0.01);
close(H.uHR(H.U_U, H.M1.a), 0.006 / 0.0308);
const er = H.ecarts(H.M1, H.ETALONS_1).map(e => e.er);
assert.ok(er.some(x => x > 0.006 / 0.0308) && er.every(x => x < 0.5), `écarts ${er}`);   // certains écarts dépassent u(HR) : d'autres sources d'erreur
assert.ok(Math.abs(H.hrDeU(H.M1, H.U_HUMIDE) - 90.6) < 0.05);       // extrapolation : 90,6 %
assert.ok(Math.abs(H.hrDeU(H.M2, H.U_HUMIDE) - 93.77) < 0.05);      // modèle local : 93,8 %
let vrai = 0; for (let h = 80; h < 99; h += 0.01) if (Math.abs(H.tension(h) - 3.60) < 0.0003) vrai = h;
assert.ok(Math.abs(vrai - 93.2) < 0.3, `vraie HR ${vrai}`);        // le modèle local (93,8) est bien plus proche que l'extrapolation (90,6)
assert.ok(H.ecarts(H.M1, ['k2so4'])[0].er > 4);                      // hors gamme, le modèle affine se trompe d'environ 4 %
assert.equal(H.equation(H.M1), 'U = 0,0308 × HR + 0,809');
assert.deepEqual(H.gammeDe(H.ETALONS_1), [11.3, 75.3]);
assert.ok(H.dansGamme([11.3, 75.3], 40) && !H.dansGamme([11.3, 75.3], 90));

// défi 1
const N = Number(process.env.TIRAGES_N || 5000);
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
let nDedans = 0;
for (let i = 0; i < N; i++) {
  const t = H.tirageDefiMesure(rnd);
  assert.ok(t.u > 0 && t.u < 5 && t.hr > 0 && t.hr < 100, JSON.stringify(t));
  if (t.fiable) nDedans++;
  const r3 = v => String(Number(v.toPrecision(3)));
  assert.ok(H.diagDefiMesure({ ...t, rep: { hr: r3(t.hr) } }, 'hr').ok, `hr ${t.hr}`);
  assert.ok(H.diagDefiMesure({ ...t, rep: { uhr: r3(t.uhr) } }, 'uhr').ok);
  assert.ok(H.diagDefiMesure({ ...t, rep: { fiable: t.fiable } }, 'fiable').ok && !H.diagDefiMesure({ ...t, rep: { fiable: !t.fiable } }, 'fiable').ok);
  assert.ok(!H.diagDefiMesure({ ...t, rep: { hr: String(t.u / t.a) } }, 'hr').ok);
  assert.ok(!H.diagDefiMesure({ ...t, rep: { uhr: String(t.uU * t.a) } }, 'uhr').ok);
  // le résultat juste n'est pas « à cheval » sur une borne de la gamme (pas d'ambiguïté d'arrondi)
  assert.ok(Math.abs(t.hr - t.g[0]) > 0.5 && Math.abs(t.hr - t.g[1]) > 0.5, `borne ${t.hr} ${t.g}`);
}
assert.ok(nDedans > N * 0.35 && nDedans < N * 0.65, `répartition ${nDedans}`);
// défi 2 : la sélection type est acceptée ; des sélections fausses sont refusées
for (let i = 0; i < 200; i++) {
  const t = H.tirageDefiGamme(rnd);
  const bons = H.bonsEtalons(t).map(x => x.id);
  const avec3 = bons.length >= 3 ? bons : H.SELS.filter(x => x.hr <= t.lo).slice(-2).map(x => x.id).concat(bons.slice(1));
  assert.ok(H.diagDefiGamme({ ...t, choix: avec3 }).ok, `${t.lo}-${t.hi} ${avec3}`);
  assert.ok(!H.diagDefiGamme({ ...t, choix: avec3.slice(1) }).ok || H.SELS.filter(x => avec3.slice(1).includes(x.id))[0].hr <= t.lo);
  assert.ok(!H.diagDefiGamme({ ...t, choix: avec3.slice(0, 2) }).ok);
}
console.log('hygroModele : OK');
