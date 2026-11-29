// Tests de la banque de questions en direct : node src/simulations/directBanque.test.mjs
// Chaque valeur numérique est RECALCULÉE (jamais écrite de mémoire) ; chaque QCM est vérifié ; le balisage des formules aussi.
import assert from 'node:assert/strict';
import { BANQUE_DIRECT, versQuestion } from './directBanque.js';
import { decouperTexte } from './directCalculs.js';
import { separerDonnee } from './directBanque.js';
import { CLES_FIGURES } from './directFiguresListe.js';
import { sousThemesDe } from '../sousThemes.js';

// balisage des formules : aucun reste de balise dans le texte affiché
const propre = (t, ou) => {
  for (const p of decouperTexte(t)) {
    if (p.k === 'txt') assert.ok(!/[\\_^{}]/.test(p.v), `${ou} : balise mal formée dans « ${p.v} »`);
    if (p.k === 'frac') { propre(p.num, ou); propre(p.den, ou); }
  }
};
assert.deepEqual(decouperTexte('P_atm').map(p => p.k), ['txt', 'sub']);
assert.equal(decouperTexte('P_atm')[1].v, 'atm');
const f = decouperTexte('\\frac{P_{hyd}}{P_{abs}}')[0];
assert.equal(f.k, 'frac'); assert.equal(f.num, 'P_{hyd}'); assert.equal(f.den, 'P_{abs}');
assert.deepEqual(decouperTexte('H_2O').map(p => p.v), ['H', '2', 'O']);
assert.equal(decouperTexte('SO_4^{2-}').at(-1).v, '2−');
assert.equal(decouperTexte('\\vec{F}')[0].k, 'vec');

let nbQ = 0;
for (const [chap, B] of Object.entries(BANQUE_DIRECT)) {
  const themes = new Set(B.themes.map(x => x[0])); B.capacites.forEach(c => assert.ok(themes.has(c[2]), `${chap} : sous-thème inconnu pour ${c[0]}`)); B.themes.forEach(x => assert.ok(B.capacites.some(c => c[2] === x[0]), `${chap} : sous-thème « ${x[0]} » vide`));
  const stSite = new Set(sousThemesDe(chap).map(x => x.id)); assert.ok(stSite.size > 0, `${chap} : chapitre sans sous-thèmes sur le site`);
  B.capacites.forEach(c => assert.ok(stSite.has(c[3]), `${chap} : la capacité ${c[0]} doit pointer vers un sous-thème du site (reçu : ${c[3]})`));
  const caps = new Set(B.capacites.map(c => c[0])), vus = new Set(), couvertes = new Set();
  let plusLongue = 0, nbQcm = 0;
  for (const q of B.questions) {
    const ou = `${chap}/${q.id}`; nbQ++;
    assert.ok(!vus.has(q.id), `${ou} : identifiant en double`); vus.add(q.id);
    assert.ok(caps.has(q.cap), `${ou} : capacité inconnue`); couvertes.add(q.cap);
    assert.ok([1, 2, 3].includes(q.niv), `${ou} : niveau`);
    assert.ok(q.enonce.length > 10 && q.enonce.length <= 700, `${ou} : énoncé trop court ou trop long pour le tableau (${q.enonce.length})`);
    assert.ok(q.explication && q.explication.length > 40 && q.explication.length <= 1200, `${ou} : explication`);
    propre(q.enonce, ou); propre(q.explication, ou);
    if (q.figure) assert.ok(CLES_FIGURES.has(q.figure), `${ou} : schéma inconnu « ${q.figure} »`);
    if (q.type === 'num') assert.ok(/On donne/.test(q.enonce), `${ou} : la relation doit être donnée dans l’énoncé (« On donne : … »)`);
    assert.ok(q.explication.split('\n').length >= 2 || q.explication.length < 200, `${ou} : explication longue à aérer (une idée par ligne, séparées par un retour à la ligne)`);
    assert.ok(!/Torricelli/.test(q.enonce), `${ou} : question trop difficile pour un sondage en direct`);
    if (q.type === 'qcm') {
      nbQcm++;
      assert.ok(q.choix.length >= 2 && q.choix.length <= 6, `${ou} : nombre de propositions`);
      assert.equal(new Set(q.choix).size, q.choix.length, `${ou} : propositions en double`);
      assert.ok(Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < q.choix.length, `${ou} : bonne réponse`);
      q.choix.forEach(c => { assert.ok(c.length <= 120, `${ou} : proposition trop longue`); propre(c, ou); });
      if (q.choix.every((c, i) => i === q.bonne || c.length < q.choix[q.bonne].length)) plusLongue++;
      // le mélange à l'ajout garde la bonne réponse
      for (let k = 0; k < 20; k++) { const r = versQuestion(q); assert.equal(r.choix[r.bonne], q.choix[q.bonne]); assert.equal(r.type, 'qcm'); }
    } else {
      assert.equal(q.type, 'num');
      const v = q.calcul();
      assert.ok(Math.abs(v - q.attendue) / Math.abs(v) < 0.005, `${ou} : valeur attendue ${q.attendue} ≠ valeur recalculée ${v}`);
      assert.ok(q.tol_rel >= 0.01 && q.tol_rel <= 0.05, `${ou} : tolérance`);
      assert.ok(q.sansUnite ? !q.unite : (q.unite && q.unite.length <= 20), `${ou} : unité (ou sansUnite pour une grandeur sans unité)`);
      const r = versQuestion(q); assert.equal(r.chapitre, chap); if (/On donne/.test(q.enonce)) { assert.ok(r.donnee && !/On donne/.test(r.enonce), `${q.id} : relation à séparer`); } assert.ok(!/On donne/.test(r.enonce)); assert.ok(stSite.has(r.theme)); assert.equal(r.attendue, q.attendue); assert.equal(r.unite, q.unite || null);
    }
  }
  caps.forEach(c => assert.ok(couvertes.has(c), `${chap} : aucune question pour la capacité « ${c} »`));
  assert.ok(plusLongue <= Math.ceil(nbQcm / 2), `${chap} : la bonne réponse est trop souvent la plus longue (${plusLongue}/${nbQcm})`);
}
console.log(`directBanque.test.mjs : OK (${nbQ} questions)`);

assert.deepEqual(separerDonnee('A.\nOn donne : x = 1.\nB ?'), { enonce: 'A.\nB ?', donnee: 'x = 1.' });
assert.deepEqual(separerDonnee('Sans relation'), { enonce: 'Sans relation', donnee: null });
console.log('séparation de la relation OK');
