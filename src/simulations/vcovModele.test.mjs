// node src/simulations/vcovModele.test.mjs — tests du modèle de la simulation 444 (volatilité, séchage, COV)
import * as M from './vcovModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const proche = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.max(1, Math.abs(b));

// classes (seuils du manuel : légers E > 3, moyens 0,8 à 3, lourds E < 0,8)
ok(M.classe(6.1) === 'leger' && M.classe(3) === 'moyen' && M.classe(0.8) === 'moyen' && M.classe(0.7) === 'lourd', 'classes');
ok(M.classe(M.SOLVANTS.acetBu.E) === 'moyen', 'acétate de butyle = référence, moyen');
for (const [place, ids] of Object.entries(M.CHOIX)) for (const id of ids) ok(M.classe(M.SOLVANTS[id].E) === place, `${id} rangé en ${place}`);
// définition du taux d'évaporation
ok(proche(M.tauxEvap(480, 240), 2), 'E = 2');
ok(M.tauxEvap(480, 0) === Infinity, 'pas de division par zéro');
// Teb ne suffit pas : éthanol bout plus bas que le toluène mais s'évapore moins vite
ok(M.SOLVANTS.ethanol.Teb < M.SOLVANTS.toluene.Teb && M.SOLVANTS.ethanol.E < M.SOLVANTS.toluene.E, 'éthanol / toluène');

// COV : eau non organique, résine sans Teb, plastifiant à 340 °C exclus
const f = [{ nom: 'eau', m: 35, organique: false, Teb: 100 }, { nom: 'liant', m: 25, organique: true, Teb: null }, { nom: 'pigments', m: 30, organique: false, Teb: null },
  { nom: 'coalescent', m: 3, organique: true, Teb: 230 }, { nom: 'plastifiant', m: 2, organique: true, Teb: 340 }];
ok(M.masseCOV(f) === 3, 'seul le coalescent est un COV');
ok(proche(M.tauxCOV(f), 300 / 95), 'taux en %');
ok(proche(M.teneurCOV(f, 1.3), 3 / (95 / 1.3 / 1000)), 'teneur en g/L');
ok(M.estCOV({ organique: true, Teb: 250 }) && !M.estCOV({ organique: true, Teb: 251 }), 'limite 250 °C incluse');

// séchage : un solvant pur sans résine perd sa masse à vitesse constante, t90 ∝ 1/E
const pur = id => { const r = M.secher({ resine: 1e-9, solvants: [[id, 70]] }, { dt: 0.01 }); const i = r.images.findIndex(im => im.ms <= 7); return r.images[i].t; };
const t90Bu = pur('acetBu'), t90Ac = pur('acetone');
ok(Math.abs(t90Bu / t90Ac - M.SOLVANTS.acetone.E) / M.SOLVANTS.acetone.E < 0.02, `t90 ∝ 1/E (${t90Bu.toFixed(2)} / ${t90Ac.toFixed(2)})`);
ok(Math.abs(t90Bu - 63 / M.K_AIR) < 0.05, 't90 acétate de butyle ≈ 21 min');
// mélange : le léger part d'abord, le lourd domine à la fin, masses jamais négatives, épaisseur qui décroît
const mel = M.secher({ resine: 30, solvants: [['acetEt', 30], ['acetBu', 25], ['pma', 15]] });
for (const im of mel.images) { ok(im.m.every(x => x >= 0 && Number.isFinite(x)), 'masses ≥ 0'); ok(im.s >= 0 && im.s <= 1, 's dans [0, 1]'); }
for (let i = 1; i < mel.images.length; i++) { ok(mel.images[i].ms <= mel.images[i - 1].ms + 1e-12, 'masse de solvant décroissante'); ok(mel.images[i].e <= mel.images[i - 1].e + 1e-12, 'épaisseur décroissante'); }
const mi = mel.images.find(im => im.s < 0.4);
ok(mi && mi.m[0] / mi.ms < 0.05 && mi.m[2] / mi.ms > 0.5, 'à mi-séchage, le lourd domine');
ok(mel.tToucher > 0 && mel.tSec > mel.tToucher && !mel.trouble, 'temps de séchage ordonnés, film clair');
ok(mel.images.at(-1).e > 0.15 && mel.images.at(-1).e < 0.4, 'épaisseur sèche ≈ extrait sec volumique');
// lourd non solvant de la résine : film trouble
const tr = M.secher({ resine: 30, solvants: [['acetEt', 30], ['acetBu', 25], ['butanol', 15]] });
ok(tr.trouble, 'butanol en queue : la résine précipite');
// ventilation : plus rapide
const v2 = M.secher({ resine: 30, solvants: [['acetEt', 30], ['acetBu', 25], ['pma', 15]] }, { air: 2 });
ok(v2.tToucher < mel.tToucher, 'ventilé plus rapide');
// toutes les combinaisons possibles de l'exploration : pas de NaN, fin avant tMax ou au plus tMax
for (const a of M.CHOIX.leger) for (const b of M.CHOIX.moyen) for (const c of M.CHOIX.lourd) for (const parts of [[10, 10, 50], [50, 10, 10], [23, 24, 23], [60, 5, 5], [5, 5, 60]]) {
  const r = M.secher({ resine: 30, solvants: [[a, parts[0]], [b, parts[1]], [c, parts[2]]] });
  ok(r.images.every(im => Number.isFinite(im.s) && Number.isFinite(im.e) && Number.isFinite(im.bon)), `fini ${a} ${b} ${c}`);
  ok(r.tFin <= 240 + 1e-9, 'tMax');
}
ok(M.viscRel(0.7) === 1 && M.viscRel(0.2) > M.viscRel(0.5), 'viscosité croissante');

// défis
const rnd = M.mulberry32(7);
for (let i = 0; i < 3000; i++) {
  const d = M.tirageEvap(rnd);
  ok(Number.isFinite(d.vrai) && d.vrai > 0 && d.t90 > 0, 'défi évap fini');
  // 2 CS sur t90 : écart avec E tabulé ≤ 5 %
  ok(Math.abs(d.vrai - M.SOLVANTS[d.id].E) / M.SOLVANTS[d.id].E < 0.05, `E affiché cohérent ${d.id}`);
  // classe : la valeur arrondie ne doit pas changer de classe par rapport au solvant
  ok(d.classe === M.classe(M.SOLVANTS[d.id].E), `classe stable ${d.id} ${d.vrai}`);
  const c = M.tirageCOV(rnd);
  ok(Number.isFinite(c.vrai) && c.vrai > 0, 'COV fini');
  ok(c.cible === 'pct' ? c.vrai < 100 : c.vrai < c.rho * 1000, 'COV borné');
}
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
