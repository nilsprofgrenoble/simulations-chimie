// Test de la séance d'essai des questions en direct : node src/simulations/directEssai.test.mjs
import assert from 'node:assert/strict';
import { creerApiEssai, questionsEssai, ELEVES_FICTIFS, NB_ELEVES_ESSAI } from './directEssai.js';
import { etapeDirect, pointDeSeance, consigneBarre, ETAPES_DIRECT } from './directEtapes.js';

// les trois questions d'essai existent, sont des QCM sans schéma et ont une bonne réponse valide
const qs = questionsEssai();
assert.equal(qs.length, 3);
for (const q of qs) { assert.equal(q.type, 'qcm'); assert.ok(!q.figure); assert.ok(q.bonne >= 0 && q.bonne < q.choix.length); assert.ok(q.explication); }

// étapes du ruban
const q = etat => ({ etat });
assert.equal(etapeDirect(null, []), 0);
assert.equal(etapeDirect({}, []), 1);
assert.equal(etapeDirect({}, [q('prete'), q('prete')]), 2);
assert.equal(etapeDirect({}, [q('ouverte'), q('prete')]), 2);
assert.equal(etapeDirect({}, [q('fermee'), q('prete')]), 3);
assert.equal(etapeDirect({}, [q('corrigee'), q('prete')]), 2);
assert.equal(etapeDirect({}, [q('corrigee'), q('corrigee')]), 4);
assert.equal(ETAPES_DIRECT.length, 5);

// barre d'action : question en cours, rang, question à enchaîner
const Q = (id, etat) => ({ id, etat });
assert.equal(pointDeSeance([], null), null);
let pt = pointDeSeance([Q('a', 'prete'), Q('b', 'prete')], null);
assert.equal(pt.courante.id, 'a'); assert.equal(pt.rang, 0); assert.equal(pt.suivante, null);
pt = pointDeSeance([Q('a', 'corrigee'), Q('b', 'prete'), Q('c', 'prete')], 'a');
assert.equal(pt.courante.id, 'a'); assert.equal(pt.suivante.id, 'b', 'après la correction : la question suivante');
pt = pointDeSeance([Q('a', 'corrigee'), Q('b', 'corrigee')], 'b');
assert.equal(pt.suivante, null, 'dernière question corrigée : il reste à terminer');
pt = pointDeSeance([Q('a', 'corrigee'), Q('b', 'ouverte')], null);
assert.equal(pt.courante.id, 'b', 'sans focus : la question ouverte');
pt = pointDeSeance([Q('a', 'corrigee'), Q('b', 'corrigee')], null);
assert.equal(pt.courante.id, 'b', 'tout corrigé : la dernière');
for (const e of ['prete', 'ouverte', 'fermee', 'corrigee']) assert.ok(consigneBarre({ q: Q('x', e), nbRep: 3, nbEleves: 12, suivante: null }).length > 20);
assert.match(consigneBarre({ q: Q('x', 'ouverte'), nbRep: 12, nbEleves: 12, suivante: null }), /Tout le monde a répondu/);

// parcours complet avec un faux serveur : les élèves fictifs répondent, le classement est cohérent
const api = creerApiEssai({ alea: () => 0.3 });   // 0,3 < proba de réussite : tout le monde répond juste
assert.equal(await api.seanceActive(), null);
const s = await api.creerSeance('c', 'Essai');
for (const [i, x] of qs.entries()) await api.ajouterQuestion(s.id, { ...x, ordre: i + 1 });
const liste = await api.questionsDe(s.id);
assert.equal(liste.length, 3); assert.ok(liste.every(x => x.etat === 'prete'));
await api.majQuestion(liste[0].id, { etat: 'ouverte' });
assert.equal((await api.reponsesDe(liste[0].id)).length, 0, 'personne n’a répondu à l’instant de l’ouverture');
await new Promise(r => setTimeout(r, 3500));
const reps = await api.reponsesDe(liste[0].id);
assert.equal(reps.length, NB_ELEVES_ESSAI);
assert.ok(reps.every(r => r.choix === liste[0].bonne));
await api.majQuestion(liste[0].id, { etat: 'fermee' });
assert.equal((await api.questionsDe(s.id))[0].etat, 'fermee');
const top = await api.classementDe(s.id);
assert.equal(top.length, 5); assert.equal(top[0].rang, 1); assert.equal(top[0].nb_justes, 1);
await api.terminerSeance(s.id);
assert.equal(await api.seanceActive(), null);
assert.equal(ELEVES_FICTIFS.length, NB_ELEVES_ESSAI);
api.arreter();
console.log('directEssai : OK');
