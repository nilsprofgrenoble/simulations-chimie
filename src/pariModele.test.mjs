import assert from 'node:assert';
import * as P from './pariModele.js';
import * as M from './simulations/titragePhModele.js';
const X = 25, tr = f => Array.from({ length: P.N }, (_, i) => f(i / (P.N - 1) * X));
// peindre : dans les deux sens, repasser remplace, une colonne seule
let t = P.peindre(P.traceVide(), [0, 2], [25, 12], X);
assert(P.complet(t)); assert.equal(t[0], 2); assert.equal(t[100], 12); assert.equal(t[50], 7);
assert.deepEqual(P.peindre(P.traceVide(), [25, 12], [0, 2], X), t);
t = P.peindre(t, [10, 1], [10, 9], X); assert.equal(t[40], 9); assert.equal(t[39], 5.9);
// combler et trous
let u = P.peindre(P.traceVide(), [0.75, 3], [10, 3], X); assert.equal(u[0], null); u = P.combler(u); assert.equal(u[0], 3); assert.equal(u[60], null);
assert.deepEqual(P.trous(u, X), [[10, 25]]); assert(P.vide(P.combler(P.traceVide()))); assert(!P.complet(u));
assert(P.traceValide(u) && !P.traceValide([1]) && !P.traceValide(null));
// analyse
const p = { acide: 'etha', C0: 0.080, V0: 20, Cb: 0.100 }, o = { ref: v => M.pHa(p, v), VE: M.volumeEq(p), xMax: X };
const codes = f => P.analyserPariPH(tr(f), o).map(c => c.code).join(',');
assert.equal(codes(o.ref), 'juste,juste,juste');
assert.equal(codes(v => 3 + v * 0.38), 'juste,aucun,juste');
assert.equal(codes(v => (v < 8 ? 3 : 12)), 'juste,tot,juste');
assert.equal(codes(v => (v < 21 ? 3 : 12)), 'juste,tard,juste');
assert.equal(codes(v => 12 - v * 0.3), 'pas-acide,descend,bas');
assert.equal(codes(v => (v < 16 ? 1 : 14)), 'bas,juste,haut');
assert.equal(codes(() => 7), 'pas-acide,descend,bas');
for (const x of [15, 16, 17]) assert.equal(codes(v => (v < x ? 3 : 12)), 'juste,juste,juste');
// concentration inconnue : la place du saut n'est pas jugée
assert.equal(P.analyserPariPH(tr(v => (v < 6 ? 3 : 12)), { ...o, VE: null }).map(c => c.code).join(','), 'juste,juste,juste');
assert.equal(P.analyserPariPH(tr(v => 3 + v * 0.38), { ...o, VE: null }).map(c => c.code)[1], 'aucun');

// conductimétrie (précipitation)
const C = await import('./simulations/conductimetrieTstlModele.js');
const ref = v => C.sigma({ cation: 'Na', cA: 0.040, VB: v }), so = { ref, VE: C.volumeEquivalent(0.040), xMax: 25, yMax: 100 };
const cs = f => P.analyserPariSigma(tr(f), so).map(c => c.code).join(',');
assert.equal(so.VE, 16); assert.equal(cs(ref), 'juste,juste,juste');
assert(Math.abs(P.coude(tr(v => (v < 9 ? 50 : 50 + 6 * (v - 9))), 25) - 9) < 0.5);
assert.equal(cs(v => (v < 8 ? 50 : 50 + 4 * (v - 8))), 'juste,monte,tot');
assert.equal(cs(v => (v < 21 ? 50 : 50 + 12 * (v - 21))), 'juste,juste,tard');
assert.equal(cs(() => 50), 'juste,juste,plat');
assert.equal(cs(v => 2 + v), 'nul,monte,plat');
assert.equal(cs(v => 120 - 4 * v), 'haut,descend,descend');
assert.equal(cs(v => (v < 16 ? 50 - 2.5 * v : 10 + 6 * (v - 16))), 'juste,descend,juste');

// potentiométrie
const T = await import('./simulations/tptModele.js');
const sit = T.situation(T.SIT_GUIDE), E = v => T.etat(sit, v).E, po = { ref: E, xMax: 25 };
const cp = f => P.analyserPariPot(tr(f), po).map(c => c.code).join(',');
assert.equal(cp(E), 'juste,juste,juste');
assert.equal(cp(v => (v < 5 ? 0.6 : 1.4)), 'juste,juste,juste');
assert.equal(cp(v => 0.6 + v * 0.03), 'juste,aucun,juste');
assert.equal(cp(v => 1.4 - v * 0.03), 'haut,descend,bas');
assert.equal(cp(() => 0.1), 'bas,aucun,bas');
// ---------- BTS : les courbes exactes passent, des dessins approximatifs aussi, les idées fausses non ----------
const sur = (xMax, f) => Array.from({ length: P.N }, (_, i) => f(i / (P.N - 1) * xMax));
const tremble = t => t.map((v, i) => v + Math.sin(i * 1.7) * 0.015 * Math.max(...t));
const juge = (fn, o, xMax, f) => { const r = fn(sur(xMax, f), o).map(c => c.code).join(','); assert.equal(fn(tremble(sur(xMax, f)), o).map(c => c.code).join(','), r, 'un trait tremblé change le verdict : ' + r); return r; };

const K = await import('./simulations/bcinModele.js');
const { a, b } = K.PARC, k = K.parcK(), ho = x => K.ho(a, b, k, x) * 1000, ci = f => juge(P.analyserPariCinetique, { c0: 5, xMax: 400 }, 400, f);
assert.equal(ci(ho), 'juste,juste,juste');
assert.equal(ci(x => 4.6 * Math.exp(-x / 130)), 'juste,juste,juste');
assert.equal(ci(x => 5 - x / 90), 'juste,droite,juste');
assert.equal(ci(x => 5 * (1 - (x / 400) ** 2)), 'juste,inverse,juste');
assert.equal(ci(() => 5), 'juste,monte,haut');
assert.equal(ci(x => x / 100), 'bas,monte,haut');
assert.equal(ci(x => 2.5 + 2.5 * Math.exp(-x / 60)), 'juste,juste,haut');

const R = await import('./simulations/rheoCourbesModele.js');
const eta = g => R.etaHB(Math.max(g, 1), R.PRODUITS.shampooing), vi = f => juge(P.analyserPariViscosite, { xMax: 300, yMax: 3 }, 300, f);
assert.equal(vi(eta), 'juste,juste');
assert.equal(vi(g => 0.3 + 2 * Math.exp(-g / 60)), 'juste,juste');
assert.equal(vi(() => 1.5), 'monte,juste');
assert.equal(vi(g => 2.5 - g / 150), 'droite,juste');
assert.equal(vi(g => 0.5 + g / 200), 'monte,juste');

const S = await import('./simulations/tensioactifsModele.js');
const xc = Math.log10(8) + 2, gam = x => 100 * S.tensionRel(10 ** (x - 2) / 8), te = f => juge(P.analyserPariTension, { xCMC: xc, xMax: 4 }, 4, f);
const casse = (x0, haut = 98, bas = 50) => x => (x < x0 ? haut - (haut - bas) * x / x0 : bas);
assert.equal(te(gam), 'juste,juste,juste,juste');
for (const x0 of [2.65, 2.9, 3.15]) assert.equal(te(casse(x0, 90, 35)), 'juste,juste,juste,juste');
assert.equal(te(casse(1.8)), 'juste,juste,tot,juste');
// dessin en S (plat, puis chute, puis palier) : c'est le début du palier qui compte
assert.equal(te(x => (x < 1.2 ? 95 - 8 * x : x < 2.85 ? 85.4 - 27 * (x - 1.2) : 41 + 3 * (x - 2.85))), 'juste,juste,juste,juste');
assert.equal(te(casse(3.7)), 'juste,juste,tard,juste');
assert.equal(te(x => 98 - 18 * x), 'juste,juste,aucune,descend');
assert.equal(te(() => 95), 'juste,plat,aucune,juste');

const Q = await import('./simulations/rmatModele.js');
const q = Q.etat('pvc', 20), sig = x => Q.sigma(q, x / 100), tr2 = f => juge(P.analyserPariTraction, { xMax: 40 }, 40, f);
assert.equal(tr2(sig), 'juste,juste,juste');
assert.equal(tr2(x => (x < 6 ? 8 * x : 48 - (x - 6) * 0.4)), 'juste,juste,juste');
assert.equal(tr2(x => x * 1.4), 'juste,lente,monte');
assert.equal(tr2(x => (x < 8 ? 6 * x : 48)), 'juste,juste,plat');
assert.equal(tr2(x => 50 - x), 'haut,lente,juste');
// les titrages aussi résistent à un trait tremblé
assert.equal(juge(P.analyserPariPH, o, 25, o.ref), 'juste,juste,juste');
assert.equal(juge(P.analyserPariPH, o, 25, v => (v < 16.5 ? 3 + v * 0.1 : 12)), 'juste,juste,juste');
assert.equal(juge(P.analyserPariSigma, so, 25, ref), 'juste,juste,juste');
assert.equal(juge(P.analyserPariSigma, so, 25, v => (v < 17.5 ? 52 - v * 0.3 : 47 + 4 * (v - 17.5))), 'juste,juste,juste');
assert.equal(juge(P.analyserPariPot, po, 25, E), 'juste,juste,juste');
console.log('pariModele : OK');

// Conductimétrie d'un acide fort (forme seule)
{
  const sig = v => (v < 10 ? 213 - 15 * v : 63 + 11.4 * (v - 10));
  const tr = Array.from({ length: P.N }, (_, i) => sig(i / (P.N - 1) * 20));
  const code = t => P.analyserPariConductimetrie(t, { yMax: 250 }).map(c => c.code).join(',');
  assert.equal(code(tr), 'juste,juste');
  assert.equal(code(tr.map((v, i) => v + (i % 2 ? 4 : -4))), 'juste,juste');           // trait tremblé
  assert.equal(code(tr.map((_, i) => 60 + i)), 'monte,juste');
  assert.equal(code(tr.map(() => 100)), 'plat,plat');
  assert.equal(code(tr.map((_, i) => 200 - i)), 'plat,descend');
}
console.log('pariModele conductimétrie : OK');

// ---------- DSC et test 3ITT ----------
{
  const { analyserPariDsc, analyserPari3itt } = await import('./pariModele.js');
  const M = await import('./simulations/dscModele.js');
  const trace = f => Array.from({ length: 101 }, (_, i) => f(i / 100));
  const codes = l => l.map(c => c.code).join(',');
  const lin = pts => trace(u => { const x = u * pts[pts.length - 1][0]; let i = 1; while (x > pts[i][0]) i++; const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); });
  const vrai = trace(u => 3 + M.flux(M.polymere('pet-t'), Math.max(20, u * 300)));
  assert.equal(codes(analyserPariDsc(vrai)), 'juste,juste,juste');
  // dessin approximatif et décalé en température
  assert.equal(codes(analyserPariDsc(lin([[0, 3], [60, 3], [70, 4], [110, 4], [125, 2], [140, 4], [200, 4.2], [220, 8], [240, 4.5], [300, 4.8]]))), 'juste,juste,juste');
  assert.equal(codes(analyserPariDsc(trace(() => 3))), 'aucun,aucun,aucun');
  assert.equal(codes(analyserPariDsc(lin([[0, 3], [120, 3], [135, 6], [150, 3], [235, 3], [250, 0.5], [265, 3], [300, 3]]))), 'pic,sens,sens');
  const itt = lin([[0, 16], [20, 16], [21, 1], [40, 1], [50, 6], [70, 11], [90, 13], [120, 14]]);
  assert.equal(codes(analyserPari3itt(itt)), 'juste,juste,juste');
  assert.equal(codes(analyserPari3itt(lin([[0, 10], [20, 10], [21, 2], [40, 2], [41, 10], [120, 10]]))), 'juste,immediate,juste');
  assert.equal(codes(analyserPari3itt(lin([[0, 5], [20, 5], [21, 15], [40, 15], [41, 5], [120, 5]]))), 'monte,absente,bas');
  console.log('pariModele DSC et 3ITT : OK');
}
