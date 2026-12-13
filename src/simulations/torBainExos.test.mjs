// Tests des exercices « régulation tout ou rien d'un bain chauffé » : node src/simulations/torBainExos.test.mjs
import assert from 'node:assert/strict';
import { TORB_ANA, TORB_VAL, TORB_SIT } from './torBainExos.js';
import { temperature, marches, SEUIL_BAS, SEUIL_HAUT, T_MIN, T_MAX, CHAUFFE, CYCLE } from './torBainCourbe.js';
import { champOk, diagChamp } from './AtelierSituationsBanque.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const proche = (a, b, e = 1e-6) => Math.abs(a - b) < e;

// ── la courbe dessinée : seuils franchis aux instants de basculement, extrêmes, durées ──
const bon = marches('bon');
ok(bon.length === 2 && bon.every(([a, b]) => proche(b - a, CHAUFFE)), 'deux chauffes de 4 min');
ok(proche(bon[1][0] - bon[0][0], CYCLE), 'cycle de 7 min');
for (const [a, b] of bon) {
  ok(proche(temperature(a), SEUIL_BAS) && temperature(a + 0.05) < temperature(a), 'mise en marche : T franchit 48 °C en descendant');
  ok(proche(temperature(b), SEUIL_HAUT) && temperature(b + 0.05) > temperature(b), 'arrêt : T franchit 52 °C en montant (inertie)');
}
const ech = Array.from({ length: 1401 }, (_, i) => temperature(i / 100));
ok(proche(Math.min(...ech), T_MIN, 1e-3) && proche(Math.max(...ech), T_MAX, 1e-3), 'extrêmes 47 et 53 °C');
// la température ne franchit les seuils qu'aux basculements (aucun autre franchissement de 48 en descendant ni de 52 en montant)
let fr = 0; for (let i = 1; i < ech.length; i++) if ((ech[i - 1] > SEUIL_BAS && ech[i] <= SEUIL_BAS) || (ech[i - 1] < SEUIL_HAUT && ech[i] >= SEUIL_HAUT)) fr++;
ok(fr === 4, `4 franchissements utiles sur 14 min (trouvé ${fr})`);
// chronogramme « pendant la montée » (distracteur A) différent du bon
ok(!proche(marches('monte')[0][0], bon[0][0], 0.3), 'le distracteur A bascule aux extrêmes, pas aux seuils');
// 50 °C atteint en montée et en descente (exercice « même température ») : la courbe passe deux fois par 50 °C par cycle
let p50 = 0; for (let i = 1; i < 701; i++) if ((ech[i - 1] - 50) * (ech[i] - 50) < 0) p50++;
ok(p50 === 2, 'deux passages par 50 °C sur un cycle');

// ── QCM : une seule bonne réponse, jamais la plus longue (strictement plus courte que la plus longue) ──
const verifQcm = (o, ou) => {
  ok(o.filter(x => x[1]).length === 1, `${ou} : une seule bonne réponse`);
  const L = o.map(x => x[0].length), lb = o.find(x => x[1])[0].length;
  ok(lb < Math.max(...L), `${ou} : bonne réponse strictement plus courte que la plus longue`);
  ok(new Set(o.map(x => x[0])).size === o.length, `${ou} : pas d’option en double`);
};
for (const it of TORB_ANA) { verifQcm(it.options, it.id); verifQcm(it.justification.options, `${it.id} justification`); }
for (const it of TORB_VAL) { verifQcm(it.options, it.id); verifQcm(it.estimation.options, `${it.id} estimation`); }

// ── S'APP : saisies avec unité au choix ──
const ex = TORB_SIT[0].construire();
for (const e of ex.etapes) if (e.o) verifQcm(e.o, `${TORB_SIT[0].id} ${e.id}`);
const ch = Object.fromEntries(ex.etapes.filter(e => e.type === 'saisie').flatMap(e => e.champs).map(c => [c.id, c]));
const essai = (c, v, u) => champOk(c, { [c.id]: v, [`${c.id}_u`]: u });
const diag = (c, v, u) => diagChamp(c, { [c.id]: v, [`${c.id}_u`]: u });
ok(essai(ch.chauffe, '4', 'min') && essai(ch.chauffe, '240', 's') && essai(ch.chauffe, '4,5', 'min') && essai(ch.chauffe, '3,5', 'min'), 'chauffe : 4 min, 240 s, lecture décalée d’une demi-graduation');
ok(!essai(ch.chauffe, '4', '') && /unité/.test(diag(ch.chauffe, '4', '')), 'chauffe : unité oubliée → refusé, message');
ok(!essai(ch.chauffe, '4', '°C') && /température/.test(diag(ch.chauffe, '4', '°C')), 'chauffe : °C refusé avec message');
ok(!essai(ch.chauffe, '4', 's') && /min/.test(diag(ch.chauffe, '4', 's')), 'chauffe : 4 s → « avec min ce serait juste »');
ok(!essai(ch.chauffe, '5', 'min') && /date/.test(diag(ch.chauffe, '5', 'min')), 'chauffe : date de fin → message');
ok(!essai(ch.chauffe, '3', 'min') && /arrêt/.test(diag(ch.chauffe, '3', 'min')), 'chauffe : durée de l’arrêt → message');
ok(!essai(ch.chauffe, '7', 'min') && /cycle/.test(diag(ch.chauffe, '7', 'min')), 'chauffe : cycle → message');
ok(essai(ch.cycle, '7', 'min') && essai(ch.cycle, '420', 's') && essai(ch.cycle, '6,5', 'min') && essai(ch.cycle, '7,5', 'min'), 'cycle : 7 min, 420 s, ±0,5 min');
ok(!essai(ch.cycle, '4', 'min') && /chauffe/.test(diag(ch.cycle, '4', 'min')), 'cycle : chauffe seule → message');
ok(!essai(ch.cycle, '8', 'min') && /date/.test(diag(ch.cycle, '8', 'min')), 'cycle : date → message');
ok(essai(ch.dep, '1', '°C') && essai(ch.dep, '1,5', '°C') && essai(ch.dep, '0,5', '°C'), 'dépassement : 1 °C, ±0,5 °C (lecture décalée d’une demi-graduation)');
ok(!essai(ch.dep, '53', '°C') && /maximum/.test(diag(ch.dep, '53', '°C')), 'dépassement : maximum recopié → message');
ok(!essai(ch.dep, '3', '°C') && /50/.test(diag(ch.dep, '3', '°C')), 'dépassement : compté depuis la consigne → message');
ok(!essai(ch.dep, '1', 'min') && /durée/.test(diag(ch.dep, '1', 'min')), 'dépassement : unité de durée refusée');
// cohérence des valeurs attendues avec la courbe
ok(ch.chauffe.vrai === CHAUFFE && ch.cycle.vrai === CYCLE && ch.dep.vrai === T_MAX - SEUIL_HAUT, 'valeurs attendues = courbe dessinée');
// une valeur exacte, juste à côté d'un piège, reste acceptée (le piège ne masque jamais une bonne réponse)
for (const c of Object.values(ch)) for (const [p] of c.pieges) ok(Math.abs(p - c.vrai) > c.tolAbs, `${c.id} : piège ${p} hors de la zone acceptée`);

console.log(`torBainExos : ${n} vérifications OK`);
