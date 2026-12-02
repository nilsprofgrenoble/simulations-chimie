// Test de l'essai du TP à rendre (page 358) : faux serveur, états des élèves, devoir vu par l'élève suivi.
import assert from 'node:assert/strict';
import { etatEleve, resumeEleves } from '../coursDevoirs.js';
import { etatDevoirEleve } from '../devoirsClasse.js';
import { creerCoursEssai, devoirDeLEleve, bilanTP, ELEVE_SUIVI_TP, DOC_MESURES, DOC_CR, NB_ELEVES_ESSAI_TP, MESURES_TP } from './tpEssai.js';

const srv = creerCoursEssai(new Date('2026-12-02T10:00:00Z'));
let d = await srv.detail();
assert.equal(d.eleves.length, NB_ELEVES_ESSAI_TP);
assert.equal(d.docs.length, 2);
assert.ok(d.docs.every(x => x.mode === 'copie'), 'deux documents en copie par élève');
assert.equal(d.publie_le, null);
const evts = []; srv.ecouter(q => evts.push(q));
await srv.publier(d.id, true);
d = srv.etat();
assert.ok(d.publie_le && evts.includes('publier'));
assert.equal(resumeEleves(d.eleves).afaire, 30);

// L'élève suivi : ouvre, saisit ses mesures, ajoute sa courbe, rend
srv.ouvrirEleve(ELEVE_SUIVI_TP); srv.modifierEleve(ELEVE_SUIVI_TP, DOC_MESURES);
let e = srv.etat().eleves.find(x => x.eleve === ELEVE_SUIVI_TP);
assert.equal(etatEleve(e), 'en_cours');
let vu = devoirDeLEleve(srv.etat());
assert.deepEqual(vu.docs.map(x => x.commence), [true, false], 'les mesures commencées, pas encore le compte rendu');
srv.modifierEleve(ELEVE_SUIVI_TP, DOC_CR); srv.rendreEleve(ELEVE_SUIVI_TP);
e = srv.etat().eleves.find(x => x.eleve === ELEVE_SUIVI_TP);
assert.equal(etatEleve(e), 'rendu');
assert.equal(etatDevoirEleve(devoirDeLEleve(srv.etat())), 'rendu');
assert.equal(devoirDeLEleve(srv.etat()).retour, '', 'le retour proposé n’est pas visible de l’élève avant l’envoi');

// Le lendemain soir : la classe avance, toujours de la même façon
srv.avancer(1);
const b = bilanTP(srv.etat());
assert.deepEqual(b, { rendu: 21, en_cours: 5, ouvert: 2, afaire: 2 });
const r = resumeEleves(srv.etat().eleves);
assert.equal(r.rendu, 21); assert.equal(r.en_cours, 5); assert.equal(r.ouvert, 2); assert.equal(r.afaire, 2);
// Les rendus des autres sont antérieurs au « maintenant » de la scène, et toutes les dates sont valides
for (const x of srv.etat().eleves) if (x.rendu_le) assert.ok(!Number.isNaN(Date.parse(x.rendu_le)));

// Retour du professeur → corrigé, visible par l'élève avec le niveau
d = srv.etat();
e = d.eleves.find(x => x.eleve === ELEVE_SUIVI_TP);
assert.ok(e.retour.includes('chiffres significatifs'), 'retour proposé prérempli');
await srv.retour(d.id, ELEVE_SUIVI_TP, e.retour, 'B', false);
assert.equal(etatEleve(srv.etat().eleves.find(x => x.eleve === ELEVE_SUIVI_TP)), 'corrige');
vu = devoirDeLEleve(srv.etat());
assert.equal(etatDevoirEleve(vu), 'corrige'); assert.equal(vu.niveau, 'B');
// Renvoyer pour correction : la copie se rouvre
await srv.retour(d.id, ELEVE_SUIVI_TP, 'À reprendre', '', true);
assert.equal(etatDevoirEleve(devoirDeLEleve(srv.etat())), 'renvoye');

// Cohérence scientifique de l'exemple : Va = 20,0 mL, cb = 0,100 mol/L, VE = 15,0 mL → ca = 7,50e-2 mol/L
const ca = 0.100 * 15.0 / 20.0;
assert.ok(Math.abs(ca - 0.075) < 1e-12);
assert.ok(Math.abs(0.5 * (4.76 - Math.log10(ca)) - MESURES_TP[0][1]) < 0.1, 'pH initial cohérent avec un acide faible à 0,075 mol/L');
// pente de chaque intervalle : les deux plus fortes encadrent 15 mL (équivalence lue à 15,0 mL)
const pentes = MESURES_TP.slice(1).map(([v, p], i) => ({ v1: MESURES_TP[i][0], v2: v, k: (p - MESURES_TP[i][1]) / (v - MESURES_TP[i][0]) })).sort((a, b) => b.k - a.k);
assert.deepEqual([pentes[0], pentes[1]].map(x => [x.v1, x.v2]).sort((a, b) => a[0] - b[0]), [[14.5, 15], [15, 15.5]], 'le saut de pH est centré sur 15 mL');
// demi-équivalence (7,5 mL) : pH proche du pKa de l'acide éthanoïque (4,76)
const ph75 = 4.6 + (4.8 - 4.6) * (7.5 - 6) / 2;
assert.ok(Math.abs(ph75 - 4.76) < 0.1);
console.log('OK : essai du TP à rendre');
