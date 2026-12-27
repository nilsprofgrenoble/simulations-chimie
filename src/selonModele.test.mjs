// node src/selonModele.test.mjs
import assert from 'node:assert/strict';
import * as S from './selonModele.js';
import { iSerie, eclat, COURANT } from './selonCourant.js';
import { besoin, jetons } from './selonLimitant.js';
import { evolue, equilibre, quotient, K } from './selonEquilibre.js';
import { pH, tauAcide } from './simulations/acidesBasesModele.js';
const places = [];
for (const a of S.SELON) {
  assert.match(a.cle, /^[a-z0-9-]{1,110}-doigt$/);
  assert.equal(a.options.filter(o => o.ok).length, 1); assert.equal(a.raisons.filter(r => r.ok).length, 1); assert.equal(a.options.length, 3); assert.equal(a.raisons.length, 4);
  places.push(a.options.findIndex(o => o.ok));
  // chaque idée citée a son texte
  for (const i of [...a.options, ...a.raisons].filter(x => !x.ok)) { const d = a.idees[i.idee]; assert(d?.nom && d.marche && d.echoue, `${a.cle} ${i.idee}`); }
  // la bonne raison n'est ni la plus longue de loin, ni toujours à la même place
  for (const o of a.options) for (const f of o.forces || []) assert(S.FORCES[f]);
  // au plus une question par série où la bonne raison est la plus longue ; une seule option suivie, et sa raison seconde existe
  assert.equal(a.options.filter(o => o.suivi).length, 1); for (const o of a.options) for (const i of o.aussi || []) assert(a.raisons.some(r => r.idee === i) && a.idees[i], `${a.cle} ${i}`);
  // codage : on retrouve la réponse après l'arrondi du serveur, et la zone juste dit la même chose que le site
  const z = S.zoneSelon(a);
  for (let o = 0; o < 3; o++) for (let r = 0; r < 4; r++) for (const s of [0, 1]) {
    const t = S.coderSelon(a, { o, r, s }).map(v => Math.round(v * 1e6) / 1e6);
    assert.deepEqual(S.decoderSelon(a, t), { o, r, s });
    assert.equal(t[0] > z[0] && t[0] < z[2] && t[1] > z[1] && t[1] < z[3], !!a.options[o].ok);
    const l = S.lireSelon(a, { o, r }); assert.equal(l.idee === null, l.code === 'juste'); if (l.idee) assert(a.idees[l.idee]);
  }
  const b = S.bilanSelon(a, S.exemplesSelon(a).map(t => S.decoderSelon(a, t)));
  assert.equal(b.total, 24); assert.equal(b.options.reduce((x, y) => x + y), 24); assert.equal(b.juste + b.fragile + b.idees.reduce((x, i) => x + i.nb, 0), 24);
}
for (const k of [0, 3, 6, 9, 12]) assert.equal(new Set(places.slice(k, k + 3)).size, 3);
assert(S.SELON.filter(a => { const L = a.raisons.map(r => r.txt.length); return L[a.raisons.findIndex(r => r.ok)] === Math.max(...L); }).length <= 5);
// physique
const [palet, balle, sonde] = S.SELON, vit = (a, o, t) => S.mouvement(a, o, t).v, pos = (a, o, t) => S.mouvement(a, o, t).x;
const par = (a, i) => a.options.find(o => (i ? o.idee === i : o.ok));
for (const a of [palet, sonde]) { for (const t of [0, 1, 4]) assert.equal(vit(a, par(a), t), a.v0); assert(vit(a, par(a, 'force'), 4) > 2 * a.v0); }
assert.equal(S.accDe(palet, par(palet, 'aucune')), 0);
assert(Math.abs(S.accDe(balle, par(balle)) + 9.8) < 1e-9); assert(S.accDe(balle, par(balle, 'force')) > 0); assert.equal(vit(balle, par(balle, 'aucune'), 1), 6);
const haut = 6 / 9.8; assert(Math.abs(vit(balle, par(balle), haut)) < 1e-9); assert(Math.abs(pos(balle, par(balle), haut) - 36 / 19.6) < 1e-9); assert(pos(balle, par(balle), balle.duree) >= 0);
assert(Math.abs(vit(sonde, par(sonde, 'frein'), 4)) < 1e-9);
const [frein, pousse] = palet.plus; assert.equal(vit(palet, frein, 4), 0); assert.equal(pos(palet, frein, 4), pos(palet, frein, 3)); assert.equal(vit(palet, pousse, 4), 1);
// les flèches dessinées vont avec le mouvement : poids et soutien se compensent, main et frottements aussi
const somme = o => o.forces.reduce(([x, y], f) => { const F = S.FORCES[f]; return [x + F.d[0] * F.n, y + F.d[1] * F.n]; }, [0, 0]);
assert.deepEqual(somme(par(palet)), [0, 0]); assert.deepEqual(somme(pousse), [0, 0]); assert(somme(frein)[0] < 0 && somme(frein)[1] === 0);
// circuits
const [lampe, deux, res] = S.SELON.filter(a => a.serie === 'courant'); assert.equal(COURANT.length, 3);
for (const a of [lampe, deux, res]) {
  const v = a.options.find(o => o.ok); assert.equal(v.a1, v.a2); assert.equal(new Set(v.l).size, 1);
  assert(S.circuit(a, v, a.duree).a1 === v.a1 && S.circuit(a, v, a.duree).d1 > 0);
  if (a.change) assert.deepEqual(S.circuit(a, v, 0).l, [1]);
}
assert(Math.abs(iSerie(3.5, 1) - 0.2) < 1e-6 && Math.abs(iSerie(4.5, 1, 5) - 0.2) < 1e-6);      // états de départ
assert.equal(deux.options[2].a1, 0.14); assert.equal(res.options[0].a1, 0.14); assert(Math.abs(iSerie(3.5, 2) - 0.1366) < 1e-3);
assert(eclat(0.2) === 1 && eclat(0.14) < 0.5 && eclat(0.1) < eclat(0.14));
// réactif limitant : le bon schéma est le seul où rien ne manque et où un réactif s'épuise ; l'équation conserve atomes et charge
const compo = f => { const m = {}, n = f.replace(/[₀-₉]/g, c => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))); m.q = f.endsWith('²⁺') ? 2 : f.endsWith('⁺') ? 1 : 0; for (const [, x, k] of n.matchAll(/([A-Z][a-z]?)(\d*)/g)) m[x] = (m[x] || 0) + (+k || 1); return m; };
const bilan = l => l.reduce((m, { f, c }) => { for (const [x, n] of Object.entries(compo(f))) m[x] = (m[x] || 0) + n * c; return m; }, {});
for (const a of S.SELON.filter(b => b.serie === 'limitant')) {
  assert.deepEqual(bilan(a.produits), bilan(a.reactifs), a.cle);
  for (const o of a.options) {
    const { fois, manque } = besoin(a, o), l = jetons(a, o); assert.equal(manque.every(m => m === 0), !!o.ok, `${a.cle} ${o.nom}`); assert(fois >= 1 && fois <= 3);
    assert.equal(l.filter(j => j.absent).length, manque[0] + manque[1]); assert.deepEqual([0, 1].map(i => l.filter(j => j.i === i && j.lot < 0).length), o.reste);
    if (o.ok) assert(o.reste.includes(0));
  }
}
// équilibre : seul le bon schéma ne bouge plus ; tous évoluent vers la vraie composition ; matière conservée
const pres = (x, y, e = 0.006) => x.forEach((v, i) => assert(Math.abs(v - y[i]) < e, `${x} / ${y}`));
for (const a of S.SELON.filter(b => b.serie === 'equilibre')) {
  const fin = equilibre(a.depart); assert(Math.abs(quotient(fin) - K) < 1e-6);
  for (const o of a.options) {
    assert(Math.abs(o.fin[0] + o.fin[2] - a.depart[0] - a.depart[2]) < 1e-9 && Math.abs(o.fin[1] + o.fin[3] - a.depart[1] - a.depart[3]) < 1e-9, a.cle + o.nom);
    pres(evolue(o.fin, a.duree - 1), fin); if (o.ok) pres(o.fin, fin); else assert(Math.max(...o.fin.map((v, i) => Math.abs(v - fin[i]))) > 0.05);
  }
  pres(evolue(a.depart, a.duree - 1), fin);
}
// acides : pH affichés et parts de molécules qui réagissent
for (const a of S.SELON.filter(b => b.montage === 'ph')) {
  const o = S.vraie(a); assert(Math.abs(pH({ ca: a.c[0] }) - o.g.ph) < 0.05); assert(Math.abs(pH({ C: a.c[1], pKas: [4.76] }) - o.d.ph) < 0.05, a.cle);
}
assert(Math.abs(tauAcide(0.01, 4.76) - 0.04) < 0.002); assert(tauAcide(0.1, 4.76) < 0.02); assert(Math.abs(0.1 * tauAcide(0.1, 4.76) / 1e-4 - 13) < 0.5);
console.log('selonModele : OK');
