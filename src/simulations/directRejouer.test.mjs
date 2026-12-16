// Test des questions gardées après une séance avec code : node src/simulations/directRejouer.test.mjs
import assert from 'node:assert/strict';
import { BANQUE_DIRECT, separerDonnee, versQuestion } from './directBanque.js';
import { selectionExpress } from './directExpress.js';
import { CLE_GARDEES, lireGardees, garderQuestion, effacerGardees, ratees, ouvrirRejeu, corrigerRejeu, indexerBanque, chapitreDeLaSeance, pointsDeLaSeance, encoreQuestions, finDeValidite } from './directRejouer.js';

// Faux stockage (comme localStorage) + faux stockage qui refuse d'écrire (navigation privée)
const faux = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; };
const refuse = () => ({ getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} });

// Une question « reçue corrigée » telle que la renvoie direct_courante_invite
const recue = (bq, rep, id) => {
  const q = versQuestion(bq, () => 0.5);
  const base = { id, type: q.type, enonce: q.enonce, donnee: q.donnee, figure: q.figure, unite: q.unite ?? null, etat: 'corrigee', explication: q.explication, ma_reponse: rep };
  return q.type === 'qcm'
    ? { ...base, choix: q.choix, bonne: q.bonne, juste: rep ? rep.choix === q.bonne : null }
    : { ...base, attendue: q.attendue, juste: rep ? Math.abs(rep.valeur - q.attendue) <= q.tol_rel * Math.abs(q.attendue) : null };
};

const index = indexerBanque(BANQUE_DIRECT, separerDonnee);
const [chapId, B] = Object.entries(BANQUE_DIRECT).find(([, c]) => c.questions.filter(q => q.type === 'qcm').length >= 14);
const qcm = B.questions.filter(q => q.type === 'qcm');
const seance = '123456-7', t0 = new Date(2026, 11, 16, 10, 0, 0).getTime();

// 1. Garder, relire, deux ratées sur cinq
{
  const s = faux();
  const cinq = selectionExpress(B, { hasard: () => 0.3 });
  cinq.forEach((bq, i) => {
    const qr = recue(bq, { choix: i < 3 ? versQuestion(bq, () => 0.5).bonne : (versQuestion(bq, () => 0.5).bonne + 1) % 4, valeur: null }, `q${i}`);
    assert.ok(garderQuestion(qr, seance, s, t0));
  });
  const e = lireGardees(s, t0 + 3600e3);
  assert.equal(e.questions.length, 5);
  assert.equal(ratees(e).length, 2, 'deux ratées sur cinq');
  // idempotent : regarder deux fois la même question ne la double pas
  garderQuestion(recue(cinq[0], { choix: 0, valeur: null }, 'q0'), seance, s, t0);
  assert.equal(lireGardees(s, t0).questions.length, 5);
  // une question sans réponse compte comme ratée
  garderQuestion(recue(cinq[1], null, 'q-sans'), seance, s, t0);
  assert.equal(ratees(lireGardees(s, t0)).length, 3);
  // une question seulement ouverte n'est jamais gardée (la bonne réponse n'est pas encore connue)
  assert.equal(garderQuestion({ ...recue(cinq[0], null, 'q-ouverte'), etat: 'ouverte' }, seance, s, t0), false);
  // une autre séance repart d'une entrée vide
  garderQuestion(recue(cinq[0], { choix: 0, valeur: null }, 'x'), '999999-1', s, t0);
  assert.equal(lireGardees(s, t0).questions.length, 1);
}

// 2. Péremption : effacée après 3 h le lendemain, abîmée → effacée sans erreur
{
  const s = faux();
  garderQuestion(recue(qcm[0], { choix: 0, valeur: null }, 'a'), seance, s, t0);
  assert.ok(lireGardees(s, new Date(2026, 11, 16, 23, 59).getTime()), 'le soir même : encore là');
  assert.ok(lireGardees(s, new Date(2026, 11, 17, 2, 59).getTime()), 'jusqu’à 3 h le lendemain');
  assert.equal(lireGardees(s, new Date(2026, 11, 17, 3, 1).getTime()), null, 'périmée');
  assert.equal(s.getItem(CLE_GARDEES), null, 'et effacée du téléphone');
  s.setItem(CLE_GARDEES, '{pas du json');
  assert.equal(lireGardees(s, t0), null);
  assert.equal(s.getItem(CLE_GARDEES), null);
  assert.ok(finDeValidite(t0) > t0);
}

// 3. Navigation privée : rien ne plante, rien n'est gardé
{
  const s = refuse();
  assert.equal(garderQuestion(recue(qcm[0], { choix: 0, valeur: null }, 'a'), seance, s, t0), false);
  assert.equal(lireGardees(s, t0), null);
  assert.equal(lireGardees(null, t0), null);
  assert.equal(garderQuestion(recue(qcm[0], null, 'a'), seance, null, t0), false);
  effacerGardees(null); effacerGardees(s);
}

// 4. Rejeu : correction immédiate, QCM et numérique (tolérance de la banque, sinon 2 %)
{
  const s = faux();
  const bq = qcm[0], q = recue(bq, { choix: 99, valeur: null }, 'r1');
  garderQuestion(q, seance, s, t0);
  const g = lireGardees(s, t0).questions[0];
  const ouv = ouvrirRejeu(g);
  assert.equal(ouv.etat, 'ouverte'); assert.equal(ouv.bonne, undefined, 'la bonne réponse ne fuit pas avant la réponse'); assert.equal(ouv.explication, undefined); assert.equal(ouv.donnee, null);
  assert.equal(corrigerRejeu(g, { choix: g.bonne, valeur: null }).juste, true);
  assert.equal(corrigerRejeu(g, { choix: (g.bonne + 1) % g.choix.length, valeur: null }).juste, false);
  const bn = B.questions.find(x => x.type === 'num') || Object.values(BANQUE_DIRECT).flatMap(c => c.questions).find(x => x.type === 'num');
  const qn = recue(bn, { choix: null, valeur: 0 }, 'n1');
  garderQuestion(qn, seance, s, t0);
  const gn = lireGardees(s, t0).questions.find(x => x.id === 'n1');
  const att = Number(gn.attendue);
  assert.equal(corrigerRejeu(gn, { choix: null, valeur: att }, bn.tol_rel).juste, true);
  assert.equal(corrigerRejeu(gn, { choix: null, valeur: att * 1.5 }, bn.tol_rel).juste, false);
  assert.equal(corrigerRejeu(gn, { choix: null, valeur: att * 1.015 }).juste, true, 'tolérance par défaut 2 %');
}

// 5. Encore quelques questions : mêmes points que la séance, jamais une question déjà vue, 5 au plus
{
  const s = faux();
  const trois = qcm.slice(0, 3);
  trois.forEach((bq, i) => garderQuestion(recue(bq, { choix: 0, valeur: null }, `e${i}`), seance, s, t0));
  const g = lireGardees(s, t0).questions;
  assert.equal(chapitreDeLaSeance(index, g), chapId);
  const pts = pointsDeLaSeance(BANQUE_DIRECT, index, g, chapId);
  const capTheme = Object.fromEntries(B.capacites.map(c => [c[0], c[2]]));
  assert.deepEqual([...pts].sort(), [...new Set(trois.map(q => capTheme[q.cap]))].sort());
  const r = encoreQuestions(BANQUE_DIRECT, index, g, { selection: selectionExpress, separer: separerDonnee, hasard: () => 0.2 });
  assert.ok(r.questions.length >= 1 && r.questions.length <= 5);
  for (const q of r.questions) {
    assert.ok(pts.has(capTheme[q.cap]), 'dans un point déjà traité');
    assert.ok(!trois.includes(q), 'jamais une question de la séance');
  }
  // on ne repose pas ce qu'on vient de faire
  const deja = new Set(r.questions.map(q => separerDonnee(q.enonce).enonce));
  const r2 = encoreQuestions(BANQUE_DIRECT, index, g, { deja, selection: selectionExpress, separer: separerDonnee });
  assert.ok(r2.questions.every(q => !deja.has(separerDonnee(q.enonce).enonce)));
  // tout épuisé → liste vide, donc pas de bouton
  const tout = new Set(B.questions.map(q => separerDonnee(q.enonce).enonce));
  assert.equal(encoreQuestions(BANQUE_DIRECT, index, g, { deja: tout, selection: selectionExpress, separer: separerDonnee }).questions.length, 0);
}

// 6. Questions écrites à la main : pas de chapitre, pas de bouton « encore » ni « exercices »
{
  const main = [{ id: 'h1', type: 'qcm', enonce: 'Combien de moles dans 18 g d’eau, écrit au tableau par le prof ?', choix: ['1', '2'], bonne: 0, juste: false }];
  assert.equal(chapitreDeLaSeance(index, main), null);
  assert.deepEqual(encoreQuestions(BANQUE_DIRECT, index, main, { selection: selectionExpress, separer: separerDonnee }).questions, []);
  assert.equal(ratees({ questions: main }).length, 1, 'mais « rejouer mes ratées » reste possible');
}
console.log('directRejouer : OK');
