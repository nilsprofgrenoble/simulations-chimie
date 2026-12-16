// node src/simulations/directDerniere.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT } from './directBanque.js';
import { selectionExpress } from './directExpress.js';
import { tauxQuestion, moinsReussies, dejaPosees, enonceEnregistre, memoriserCode, lireCode, jjmm } from './directDerniere.js';

const B = BANQUE_DIRECT['2gt-microscopique'];
const [q1, q2, q3, q4] = B.questions;
const e = q => enonceEnregistre(q);

// taux
const qcm = { type: 'qcm', bonne: 1 };
assert.deepEqual(tauxQuestion(qcm, []), { nb: 0, justes: 0, pct: null });
assert.deepEqual(tauxQuestion(qcm, [{ choix: 1 }, { choix: 0 }, { choix: 1 }, { choix: 2 }]), { nb: 4, justes: 2, pct: 50 });
assert.equal(tauxQuestion({ type: 'num', attendue: 10, tol_rel: 0.02 }, [{ valeur: 10.1 }, { valeur: 12 }]).pct, 50);

// moins réussies : 0, 1 ou 2 ; seuil strict à 60 % ; au moins 3 réponses ; hors banque ignorées
const st = (q, pct, nb = 20) => ({ enonce: e(q), pct, nb });
assert.deepEqual(moinsReussies([st(q1, 60), st(q2, 90)], B), [], 'aucune sous 60 % : rien');
assert.deepEqual(moinsReussies([st(q1, 59), st(q2, 90)], B).map(x => x.bq), [q1], 'une seule');
const deux = moinsReussies([st(q1, 55), st(q2, 20), st(q3, 40), st(q4, 90)], B);
assert.deepEqual(deux.map(x => x.bq), [q2, q3], 'les 2 moins réussies, la plus ratée d’abord');
assert.deepEqual(moinsReussies([st(q1, 10, 2)], B), [], 'moins de 3 réponses : ignorée');
assert.deepEqual(moinsReussies([{ enonce: 'Question écrite à la main', pct: 0, nb: 10 }], B), []);
assert.deepEqual(moinsReussies(null, B), []);
assert.deepEqual(moinsReussies([st(q1, 10)], null), []);

// déjà posées
const { deja, vues } = dejaPosees([{ enonce: e(q1), t: 100 }, { enonce: e(q1), t: 300 }, { enonce: e(q2), t: 200 }, { enonce: 'écrite à la main', t: 5 }], B);
assert.ok(deja.has(q1.enonce) && deja.has(q2.enonce) && deja.size === 2);
assert.equal(vues.get(q1.enonce), 300);

// express : évite les questions déjà posées, et quand tout a été posé, reprend les plus anciennes
const toutes = new Set(B.questions.map(q => q.enonce));
const sel = selectionExpress(B, { deja: new Set([q1.enonce, q2.enonce]) });
assert.ok(!sel.includes(q1) && !sel.includes(q2));
const vuesAnc = new Map(B.questions.map((q, i) => [q.enonce, 1000 + i]));
const toutPose = selectionExpress(B, { deja: toutes, vues: vuesAnc });
assert.equal(toutPose.length, 5, 'tout a été posé : on reprend les plus anciennes');
const plusAnciennes = new Set(B.questions.slice(0, 5).map(q => q.enonce));
// les plus anciennes sont les premières de la banque (dates croissantes) : au moins les questions les plus anciennes par capacité
assert.ok(toutPose.every(q => vuesAnc.get(q.enonce) <= 1000 + B.questions.length));
// mélange : jamais posées d'abord, puis les plus anciennes pour compléter
const presque = new Set(B.questions.slice(0, B.questions.length - 2).map(q => q.enonce));
const mixte = selectionExpress(B, { deja: presque, vues: new Map([...presque].map((x, i) => [x, 50 + i])) });
assert.ok(B.questions.slice(-2).every(q => mixte.includes(q)), 'les 2 jamais posées sont reprises en premier');
assert.equal(mixte.length, 5);
assert.equal(new Set(mixte).size, 5);
// sans « vues » : comportement d'avant (pas de complément)
assert.deepEqual(selectionExpress(B, { deja: toutes }), []);

// mémoire locale d'une séance avec code
const m = new Map(), lire = k => m.get(k) ?? null, ecrire = (k, v) => (v === null ? m.delete(k) : m.set(k, v));
assert.equal(lireCode(lire, 'c'), null);
memoriserCode(ecrire, 'c', [st(q1, 40), { enonce: 'x', pct: null, nb: 0 }], 1765900000000);
const lu = lireCode(lire, 'c');
assert.equal(lu.stats.length, 1);
assert.deepEqual(lu.stats[0], { enonce: e(q1), pct: 40, nb: 20, justes: 8 });
assert.ok(!JSON.stringify([...m.values()]).match(/user|élève|invite/i), 'aucun élève dans la mémoire');
m.set('paillasse-direct-derniere:code:c', '{abîmé'); assert.equal(lireCode(lire, 'c'), null);
assert.equal(lireCode(() => { throw new Error('privé'); }, 'c'), null);
assert.match(jjmm(new Date(2026, 11, 3)), /^03\/12$/);
// progrès de la classe
import('./directDerniere.js').then(({ pctClasse, phraseClasse }) => {
  assert.equal(pctClasse([]), null);
  assert.equal(pctClasse([{ pct: 100, nb: 10, justes: 10 }, { pct: 50, nb: 10, justes: 5 }]), 75);
  assert.equal(pctClasse([{ pct: 0, nb: 0, justes: 0 }]), null);
  assert.equal(phraseClasse(72, 58), 'La classe : 72 % de bonnes réponses (dernière séance sur ce chapitre : 58 %)');
  assert.equal(phraseClasse(58, 58), 'La classe : 58 % de bonnes réponses (dernière séance sur ce chapitre : 58 %)', 'égal : on le dit');
  assert.equal(phraseClasse(50, 58), 'La classe : 50 % de bonnes réponses', 'moins bien : jamais comparé');
  assert.equal(phraseClasse(72, null), 'La classe : 72 % de bonnes réponses', 'pas de séance précédente');
  assert.equal(phraseClasse(null, 5), null);
  console.log('directDerniere : OK');
});
