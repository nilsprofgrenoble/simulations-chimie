// Test du mémo de séance (élève sans compte) : node src/simulations/memoDirect.test.mjs
import assert from 'node:assert/strict';
import { CLE_MEMO, finDeJournee, lireMemo, effacerMemo, nettoyerMemoDirect, memoriserQuestion, changerDeSeance, questionsRatees, resumeQuestion } from './memoDirect.js';

// Faux stockage (comme localStorage)
const faux = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, _m: m }; };
const refuse = { getItem: () => { throw new Error('refusé'); }, setItem: () => { throw new Error('refusé'); }, removeItem: () => { throw new Error('refusé'); } };

const T0 = new Date(2026, 11, 16, 10, 30).getTime();      // 16 déc. 2026, 10 h 30 (heure locale)
const SEANCE = { cle: 'abcd1234', titre: 'Séance express', numero: 7 };
const qcm = (id, juste, ma = { choix: 1 }) => ({ id, etat: 'corrigee', type: 'qcm', enonce: `Question ${id} ?`, choix: ['a', 'b', 'c'], unite: null, figure: null, donnee: null, bonne: 0, explication: 'Parce que.', ma_reponse: ma, juste });
const num = (id, juste) => ({ id, etat: 'corrigee', type: 'num', enonce: `Calcul ${id}`, choix: null, unite: 'mol', figure: 'fig-x', donnee: 'n = 2 mol', attendue: 0.5, explication: 'n = m / M', ma_reponse: juste === null ? null : { choix: null, valeur: 0.4 }, juste });

// écriture, relecture, une seule entrée
let st = faux();
assert.equal(memoriserQuestion(SEANCE, qcm('q1', true), T0, st), true);
assert.equal(memoriserQuestion(SEANCE, qcm('q2', false), T0 + 1000, st), true);
assert.equal(memoriserQuestion(SEANCE, num('q3', null), T0 + 2000, st), true);
assert.equal(st._m.size, 1, 'une seule entrée');
let m = lireMemo(T0 + 5000, st);
assert.equal(m.cle, 'abcd1234'); assert.equal(m.questions.length, 3);
assert.deepEqual(questionsRatees(m).map(q => q.id), ['q2', 'q3'], 'ratées + sans réponse, dans l’ordre');
assert.deepEqual(m.questions[1].ma, { choix: 1 }); assert.equal(m.questions[0].bonne, 0); assert.deepEqual(m.questions[0].choix, ['a', 'b', 'c']);
assert.equal(m.questions[2].attendue, 0.5); assert.equal(m.questions[2].donnee, 'n = 2 mol'); assert.equal(m.questions[2].figure, 'fig-x'); assert.equal(m.questions[2].ma, null);
// pas de jeton, pas de nom : seulement le contenu des questions
assert.ok(!/jeton/i.test(st.getItem(CLE_MEMO)));
// même question deux fois : mise à jour, pas de doublon
memoriserQuestion(SEANCE, qcm('q2', false, { choix: 2 }), T0 + 6000, st);
m = lireMemo(T0 + 7000, st); assert.equal(m.questions.length, 3); assert.deepEqual(m.questions[1].ma, { choix: 2 });

// seules les questions corrigées sont gardées
assert.equal(memoriserQuestion(SEANCE, { ...qcm('q9', true), etat: 'ouverte' }, T0, st), false);
assert.equal(lireMemo(T0 + 7000, st).questions.length, 3);

// effacement le soir même
const soir = finDeJournee(T0);
assert.equal(new Date(soir).getHours(), 23); assert.ok(lireMemo(soir, st), 'encore là à 23 h 59');
assert.equal(lireMemo(soir + 1000, st), null, 'effacé après minuit'); assert.equal(st._m.size, 0, 'et vraiment supprimé');

// jamais plus de 24 h, même si l'horloge a reculé : entrée trop ancienne
st = faux(); memoriserQuestion(SEANCE, qcm('q1', true), T0, st);
const e = JSON.parse(st.getItem(CLE_MEMO)); e.expire = T0 + 3 * 24 * 3600 * 1000; st.setItem(CLE_MEMO, JSON.stringify(e));
assert.equal(lireMemo(T0 + 25 * 3600 * 1000, st), null, 'plus de 24 h');

// nettoyage au chargement : périmé effacé, valide gardé
st = faux(); memoriserQuestion(SEANCE, qcm('q1', true), T0, st);
nettoyerMemoDirect(T0 + 3600 * 1000, st); assert.equal(st._m.size, 1);
nettoyerMemoDirect(soir + 1, st); assert.equal(st._m.size, 0);
// entrée illisible ou mal formée : effacée sans erreur
for (const bruit of ['pas du json', '{"cle":1}', '[]', '{"cle":"x","questions":"non","cree":1,"expire":2}']) { st = faux(); st.setItem(CLE_MEMO, bruit); assert.equal(lireMemo(T0, st), null); assert.equal(st._m.size, 0, bruit); }

// une autre séance remplace l'entrée
st = faux(); memoriserQuestion(SEANCE, qcm('q1', false), T0, st);
memoriserQuestion({ cle: 'autre999', titre: 'Autre', numero: 2 }, qcm('z1', true), T0 + 1000, st);
m = lireMemo(T0 + 2000, st); assert.equal(m.cle, 'autre999'); assert.deepEqual(m.questions.map(q => q.id), ['z1']);
changerDeSeance('abcd1234', T0 + 3000, st); assert.equal(st._m.size, 0, 'rejoindre une autre séance efface l’ancienne entrée');
memoriserQuestion(SEANCE, qcm('q1', false), T0, st); changerDeSeance('abcd1234', T0 + 3000, st); assert.equal(st._m.size, 1, 'même séance : rien d’effacé');

// navigation privée / stockage refusé : rien ne plante, rien n'est gardé
assert.equal(memoriserQuestion(SEANCE, qcm('q1', false), T0, refuse), false);
assert.equal(lireMemo(T0, refuse), null); effacerMemo(refuse); nettoyerMemoDirect(T0, refuse); changerDeSeance('x', T0, refuse);
assert.equal(memoriserQuestion(SEANCE, qcm('q1', false), T0, null), false);
assert.deepEqual(questionsRatees(null), []);

// pas plus de 40 questions
st = faux(); for (let k = 0; k < 55; k++) memoriserQuestion(SEANCE, qcm(`k${k}`, false), T0 + k, st);
assert.equal(lireMemo(T0 + 100, st).questions.length, 40);

// résumé : la réponse attendue d'un QCM n'est pas gardée pour un calcul et inversement
const r = resumeQuestion(num('n1', false)); assert.equal(r.bonne, null); assert.equal(r.choix, null); assert.equal(r.type, 'num');
console.log('memoDirect : OK');
