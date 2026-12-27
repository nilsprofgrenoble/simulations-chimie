// node src/pariThermique.test.mjs : chaque vraie courbe réussit, des tracés faux échouent, des tracés tremblés passent.
import assert from 'node:assert/strict';
import { N } from './pariModele.js';
import * as P from './pariThermique.js';

const tracer = (p, f, bruit = 0) => Array.from({ length: N }, (_, i) => f(i / (N - 1) * p.xMax) + bruit * p.yMax * Math.sin(i * 1.7));
const faux = { PARI_MUR: x => 20 - 2 * x / 3, PARI_ISOLANT: x => 500 - 25 * x, PARI_EAU: x => 20 + 12 * x, PARI_CONTRE: x => 20 + 3 * x };
for (const [nom, f] of Object.entries(faux)) {
  const p = P[nom], ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)), `${nom} : la vraie courbe doit réussir`);
  assert(ok(tracer(p, p.reference, 0.015)), `${nom} : un tracé tremblé doit réussir`);
  assert(!ok(tracer(p, f)), `${nom} : un tracé faux doit échouer`);
  for (const t of [p.reference, f, () => 0, () => p.yMax]) assert(p.retours(tracer(p, t)).every(r => r.titre && r.txt), `${nom} : phrase manquante`);
}
const { PARI: T } = await import('./pariTensio.js');
const okT = t => T.retours(t).every(r => r.ok);
assert(okT(tracer(T, T.reference)) && okT(tracer(T, T.reference, 0.015)), 'tensio : la vraie courbe doit réussir');
for (const f of [c => 60 * c, () => 500, c => (c < 8 ? 80 * c : 640), c => (c < 16 ? 50 * c : 800 + 10 * (c - 16))]) assert(!okT(tracer(T, f)), 'tensio : un tracé faux doit échouer');
const { PARI: S } = await import('./pariMilieux.js');
const okS = t => S.retours(t).every(r => r.ok);
assert(okS(tracer(S, S.reference)) && okS(tracer(S, S.reference, 0.015)), 'milieux : la vraie courbe doit réussir');
for (const f of [r => 2.18 * r, () => 5, r => 22 - 2 * r, r => 0.6 * r * r + 5]) assert(!okS(tracer(S, f)), 'milieux : un tracé faux doit échouer');
const { PARI: Z } = await import('./pariMouillage.js');
const okZ = t => Z.retours(t).every(r => r.ok);
assert(okZ(tracer(Z, Z.reference)) && okZ(tracer(Z, Z.reference, 0.015)), 'mouillage : la vraie courbe doit réussir');
for (const f of [() => 1, g => g / 80, g => 1.2 - g / 80, g => 0.5]) assert(!okZ(tracer(Z, f)), 'mouillage : un tracé faux doit échouer');
const { PARI: D } = await import('./pariSolubilite.js');
const okD = t => D.retours(t).every(r => r.ok);
assert(okD(tracer(D, D.reference)) && okD(tracer(D, D.reference, 0.015)), 'solubilité : la vraie droite doit réussir');
for (const f of [() => 5.9, x => 10.4 - 0.09 * x, x => 0.12 * x, x => 1.4 + 9 * (x / 100) ** 2]) assert(!okD(tracer(D, f)), 'solubilité : un tracé faux doit échouer');
const M = await import('./pariMatiere.js');
for (const [p, faux] of [[M.PARI_SEL, [x => x, () => 36, x => 0.6 * x, x => Math.max(0, 36 - x)]], [M.PARI_LIMITANT, [x => x, () => 0.8, x => 0.4 * x, x => Math.max(0, 0.8 - x)]]]) {
  const ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)) && ok(tracer(p, p.reference, 0.015)), p.cle + ' : la vraie courbe doit réussir');
  for (const f of faux) assert(!ok(tracer(p, f)), p.cle + ' : un tracé faux doit échouer');
}
const V = await import('./pariMouvement.js');
for (const [p, faux] of [[V.PARI_EBULLITION, [x => 20 + 12 * x, () => 100, () => 20, x => Math.max(20, 100 - 20 * x)]], [V.PARI_CHUTE, [() => 9.81, x => 9.81 * x * x, x => 9.81 * Math.sqrt(x), x => 10 - 9.81 * x]]]) {
  const ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)) && ok(tracer(p, p.reference, 0.015)), p.cle + ' : la vraie courbe doit réussir');
  for (const f of faux) assert(!ok(tracer(p, f)), p.cle + ' : un tracé faux doit échouer');
}
const G = await import('./pariSignaux.js');
for (const [p, faux] of [[G.PARI_OHM, [() => 11, x => 0.22 * x + 4, x => 0.0044 * x * x, x => 0.1 * x]], [G.PARI_REFRACTION, [x => x, x => x / 1.5, () => 30, x => 90 - x]]]) {
  const ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)) && ok(tracer(p, p.reference, 0.015)), p.cle + ' : la vraie courbe doit réussir');
  for (const f of faux) assert(!ok(tracer(p, f)), p.cle + ' : un tracé faux doit échouer');
}
const R = await import('./pariProcede.js');
for (const [p, faux] of [[R.PARI_PERTES, [x => 0.4 * x, () => 0.4, x => 1.6 - 0.1 * x * x, x => 0.8 * Math.sqrt(x)]], [R.PARI_ECHELON, [() => 70, t => 20 + 50 * t / 60, t => 70 - 50 * Math.exp(-t / 2), t => 20 + 50 * (1 - Math.exp(-t / 12) * Math.cos(t / 5))]]]) {
  const ok = t => p.retours(t).every(r => r.ok);
  assert(ok(tracer(p, p.reference)) && ok(tracer(p, p.reference, 0.015)), p.cle + ' : la vraie courbe doit réussir');
  for (const f of faux) assert(!ok(tracer(p, f)), p.cle + ' : un tracé faux doit échouer');
}
{ const { PARI_PAS } = await import('./pariProcede.js');
  for (const x of [{ f: q => 0.3 * q, ok: true }, { f: () => 200, ok: false }, { f: q => q * q / 3400, ok: false }]) {
    const r = PARI_PAS.retours(tracer(PARI_PAS, x.f, 0.005));
    if (r.every(y => y.ok) !== x.ok) throw new Error('pas-pari ' + JSON.stringify(r.map(y => [y.cle, y.ok])));
  } }
{ const { PARI_COMBUSTION: p } = await import('./pariCombustion.js');
  for (const x of [{ f: m => 50 * m, ok: true }, { f: () => 200, ok: false }, { f: m => 12.5 * m * m, ok: false }]) {
    const r = p.retours(tracer(p, x.f, 0.005));
    if (r.every(y => y.ok) !== x.ok) throw new Error('combustion-pari ' + JSON.stringify(r.map(y => [y.cle, y.ok])));
  } }
{ const R = await import('./pariPhysique1G.js');
  for (const [p, faux] of [[R.PARI_PRESSION, [h => h / 10, () => 4, h => 1 + h * h / 300]], [R.PARI_VITESSE, [() => 10, t => 0.4 * t * t, () => 0]], [R.PARI_SON, [() => 1700, t => 68 * t * t, t => 170 * t]], [R.PARI_GENERATEUR, [() => 4.5, i => 1.5 + 1.5 * i, i => 4.5 - 0.75 * i * i]]]) {
    const ok = t => p.retours(t).every(r => r.ok);
    if (!ok(tracer(p, p.reference, 0.005))) throw new Error(p.cle + ' : vraie courbe refusée ' + JSON.stringify(p.retours(tracer(p, p.reference)).map(r => [r.cle, r.ok])));
    for (const f of faux) if (ok(tracer(p, f))) throw new Error(p.cle + ' : faux tracé accepté');
  } }
{ const R = await import('./pariPhysiqueT.js');
  for (const [p, faux] of [[R.PARI_GAZ, [() => 2, T => T * T / 180000]], [R.PARI_CAFE, [() => 80, t => 80 - t]], [R.PARI_CHUTE, [() => 19.6, t => 4.9 * t * t]], [R.PARI_INTERFRANGE, [() => 9, D => D * D]], [R.PARI_EC, [() => 8, x => 2 * x]], [R.PARI_PENDULE, [l => 1.42 * l, () => 2.8]], [R.PARI_SOLUBILITE, [T => 2 * T, () => 100]], [R.PARI_FILM, [() => 60, x => 0.012 * x * x]]]) {
    const ok = t => p.retours(t).every(r => r.ok);
    if (!ok(tracer(p, p.reference, 0.005))) throw new Error(p.cle + ' : vraie courbe refusée ' + JSON.stringify(p.retours(tracer(p, p.reference)).map(r => [r.cle, r.ok])));
    for (const f of faux) if (ok(tracer(p, f))) throw new Error(p.cle + ' : faux tracé accepté');
  } }
{ const { PARIS_BANQUE } = await import('./pariBanque.js');
  for (const { pari: p } of PARIS_BANQUE) {
    const ok = f => p.retours(tracer(p, f, 0.005)).every(r => r.ok);
    if (!ok(p.reference)) throw new Error(p.cle + ' : vraie courbe refusée');
    for (let i = 0; i <= 20; i++) { const y = p.reference(i / 20 * p.xMax); if (!(y >= 0 && y <= p.yMax)) throw new Error(p.cle + ' : courbe hors cadre'); }
    const faux = [() => 0, () => p.yMax / 2, x => p.yMax * x / p.xMax, x => Math.max(0, p.yMax - p.reference(x))];
    if (faux.some(ok)) throw new Error(p.cle + ' : faux tracé accepté ' + faux.findIndex(ok));
  } }
console.log('paris sans simulation : OK');
