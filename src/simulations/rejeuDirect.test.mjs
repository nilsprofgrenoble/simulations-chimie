// Test du rejeu après une séance avec code : node src/simulations/rejeuDirect.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT, separerDonnee, versQuestion } from './directBanque.js';
import { estJuste } from './directCalculs.js';
import { selectionExpress } from './directExpress.js';
import { resumeQuestion } from './memoDirect.js';
import { indexBanque, apparier, chapitreDominant, choisirEncore, questionRejeuMemo, questionRejeuBanque, NB_ENCORE_MAX, TOL_REL_DEFAUT } from './rejeuDirect.js';

const hasard = (() => { let s = 12345; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
const idx = indexBanque(BANQUE_DIRECT, separerDonnee);
// Ce que le serveur renverrait (direct_courante_invite) pour une question de la banque ajoutée à une séance, corrigée, avec la réponse de l'élève
const vuParLEleve = (bq, juste = false) => {
  const v = versQuestion(bq, hasard);
  const q = { id: `u-${bq.id}`, etat: 'corrigee', type: v.type, enonce: v.enonce, donnee: v.donnee, choix: v.choix || null, unite: v.unite || null, figure: v.figure, explication: v.explication, bonne: v.bonne ?? null, attendue: v.attendue ?? null };
  q.ma_reponse = v.type === 'qcm' ? { choix: juste ? v.bonne : (v.bonne + 1) % v.choix.length } : { valeur: juste ? v.attendue : v.attendue * 10 };
  q.juste = juste;
  return resumeQuestion(q);
};

const chapId = '2gt-microscopique', B = BANQUE_DIRECT[chapId];
const cinq = selectionExpress(B, { hasard }).filter(q => q.type === 'qcm');      // une vraie séance express de ce chapitre
const memoQ = cinq.map((bq, i) => vuParLEleve(bq, i % 2 === 0));

// 1) appariement : chaque question de la séance est retrouvée dans la banque, avec son chapitre et son thème
const app = apparier(memoQ, idx, BANQUE_DIRECT, B.titre);
assert.equal(app.length, 5);
assert.equal(cinq.length, 5);
app.forEach((a, i) => { assert.equal(a.bq.id, cinq[i].id); assert.equal(a.bq.chapitre, chapId); assert.ok(a.bq.theme); });
assert.equal(chapitreDominant(app), chapId);
assert.equal(chapitreDominant(app, () => false), null, 'chapitre inconnu du site : pas de bouton');
assert.equal(chapitreDominant([]), null);

// 2) question écrite à la main : pas retrouvée ; mélange : seules celles de la banque comptent
const main = { id: 'm1', type: 'qcm', enonce: 'Combien font deux et deux, selon le professeur ?', donnee: null, choix: ['3', '4', '5'], unite: null, figure: null, bonne: 1, attendue: null, explication: null, ma: { choix: 0 }, juste: false };
assert.deepEqual(apparier([main], idx, BANQUE_DIRECT, 'Séance'), []);
assert.equal(choisirEncore(BANQUE_DIRECT, [], {}).questions.length, 0, 'questions toutes écrites à la main : rien à proposer');
assert.equal(apparier([main, ...memoQ], idx, BANQUE_DIRECT, B.titre).length, 5);
// même énoncé mais propositions différentes : ce n'est pas la question de la banque
assert.equal(apparier([{ ...memoQ[0], choix: ['x', 'y', 'z'] }], idx, BANQUE_DIRECT, B.titre).length, 0);

// 3) « Encore quelques questions » : mêmes points, jamais une question déjà posée, entre 3 et 5
const themes = new Set(app.map(a => a.bq.theme));
const enc = choisirEncore(BANQUE_DIRECT, app, { hasard });
const restantes = B.questions.filter(q => themes.has(q.theme) && !app.some(a => a.bq.id === q.id));
assert.equal(enc.questions.length, Math.min(NB_ENCORE_MAX, restantes.length), '5 au plus, moins s’il en reste moins');
const ids = new Set(app.map(a => a.bq.id));
for (const q of enc.questions) { assert.ok(!ids.has(q.id), 'déjà posée'); assert.ok(themes.has(q.theme), 'hors des points traités'); assert.equal(q.chapitre, chapId); }
assert.equal(new Set(enc.questions.map(q => q.id)).size, enc.questions.length);
// offertes exclues : on épuise le chapitre en retirant les lots déjà offerts
const offertes = new Set(); let lots = 0, total = 0;
for (;;) { const r = choisirEncore(BANQUE_DIRECT, app, { hasard, offertes }); if (!r.questions.length) break; lots++; total += r.questions.length; r.questions.forEach(q => { assert.ok(!offertes.has(`${q.chapitre}/${q.id}`)); offertes.add(`${q.chapitre}/${q.id}`); }); assert.ok(lots < 50); }
const attendu = B.questions.filter(q => themes.has(q.theme) && !ids.has(q.id)).length;
assert.equal(total, attendu, 'toutes les questions restantes des points traités sont offertes une fois, pas plus');
// s'il en reste moins de 3 : on montre celles qui restent
const quasiTout = new Set(B.questions.filter(q => themes.has(q.theme) && !ids.has(q.id)).slice(2).map(q => `${q.chapitre}/${q.id}`));
assert.equal(choisirEncore(BANQUE_DIRECT, app, { hasard, offertes: quasiTout }).questions.length, 2);

// 4) rejeu des ratées : même question, mêmes propositions (mélangées), la bonne réponse suit
const ratees = memoQ.filter(q => q.juste !== true);
assert.equal(ratees.length, 2);
for (const mq of ratees) {
  const bq = app.find(a => a.mq.id === mq.id).bq;
  const r = questionRejeuMemo(mq, bq, hasard);
  assert.deepEqual([...r.choix].sort(), [...mq.choix].sort());
  assert.equal(r.choix[r.bonne], mq.choix[mq.bonne], 'la bonne proposition reste la bonne');
  assert.ok(estJuste(r, { choix: r.bonne }) && !estJuste(r, { choix: (r.bonne + 1) % r.choix.length }));
  assert.equal(r.enonce, mq.enonce); assert.equal(r.explication, mq.explication);
}
const sansBq = questionRejeuMemo(ratees[0], null, hasard);
assert.deepEqual(sansBq.choix, ratees[0].choix, 'question écrite à la main : ordre inchangé');

// 5) question numérique ratée : valeur attendue et tolérance (celle de la banque, sinon 2 %)
const bn = BANQUE_DIRECT['2gt-solutions'].questions.find(q => q.type === 'num');
const mn = vuParLEleve(bn, false);
const rn = questionRejeuMemo(mn, bn, hasard), rd = questionRejeuMemo(mn, null, hasard);
assert.equal(rn.attendue, bn.attendue); assert.equal(rn.tol_rel, bn.tol_rel); assert.equal(rd.tol_rel, TOL_REL_DEFAUT);
assert.ok(estJuste(rn, { valeur: bn.attendue }) && estJuste(rn, { valeur: bn.attendue * 1.01 }) && !estJuste(rn, { valeur: bn.attendue * 10 }));
assert.equal(rn.unite, bn.unite || null);

// 6) question de la banque proposée en « encore » : prête pour l'écran de question
for (const bq of enc.questions) {
  const r = questionRejeuBanque(bq, versQuestion, hasard);
  assert.ok(r.enonce && r.explication && (r.type === 'qcm' ? r.choix.length >= 2 && r.bonne >= 0 : Number.isFinite(r.attendue) && r.tol_rel > 0));
  assert.ok(String(r.id).startsWith(`${chapId}/`));
}

// 7) toutes les questions de toute la banque sont retrouvées par leur énoncé (sauf les 3 énoncés en double, retrouvés quand même)
let n = 0, perdus = 0;
for (const [chap, C] of Object.entries(BANQUE_DIRECT)) for (const bq of C.questions) { n++; const a = apparier([vuParLEleve(bq, false)], idx, BANQUE_DIRECT, C.titre); if (!a.length) perdus++; else assert.equal(a[0].bq.enonce, bq.enonce); }
assert.equal(perdus, 0, `${perdus} question(s) de la banque non retrouvées`);
console.log(`rejeuDirect : OK (${n} questions de la banque retrouvées par leur énoncé)`);
