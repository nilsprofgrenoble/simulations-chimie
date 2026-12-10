// Plan du compte rendu : renommer, déplacer, sous-parties, supprimer un titre — sans jamais perdre de texte ni de figure
import assert from 'node:assert/strict';
import * as CR from './compteRendu.js';
const tit = d => d.ordre.filter(id => /^h/.test(d.b[id].t)).map(id => (d.b[id].t === 'h3' ? '-' : '') + d.b[id].h);
const tous = d => [...d.ordre].sort().join();
// trame avec sous-parties
const d0 = CR.trame(['Étalonnage', '- Protocole', '- Débit', 'Dosage manuel', 'Conclusion']);
assert.deepEqual(tit(d0), ['Étalonnage', '-Protocole', '-Débit', 'Dosage manuel', 'Conclusion']);
const id = t => d0.ordre.find(x => d0.b[x].h === t);
const [E, P, D, M, C] = ['Étalonnage', 'Protocole', 'Débit', 'Dosage manuel', 'Conclusion'].map(id);
// numéros
const n = CR.numeros(d0);
assert.deepEqual([n[E], n[P], n[D], n[M], n[C]], ['1', '1.1', '1.2', '2', '3']);
// une partie emporte ses sous-parties
assert.deepEqual(CR.bornesPartie(d0, E), [0, 6]);
let d = CR.deplacerPartie(d0, M, -1);
assert.deepEqual(tit(d), ['Dosage manuel', 'Étalonnage', '-Protocole', '-Débit', 'Conclusion']);
assert.equal(tous(d), tous(d0));
assert.equal(CR.peutDeplacer(d, M, -1), false);   // déjà la première
d = CR.deplacerPartie(d, M, +1);
assert.deepEqual(tit(d), tit(d0));
// sous-partie : descendre entre sœurs, puis vers la partie suivante (première sous-partie), puis remonter
d = CR.deplacerPartie(d0, P, +1);
assert.deepEqual(tit(d), ['Étalonnage', '-Débit', '-Protocole', 'Dosage manuel', 'Conclusion']);
d = CR.deplacerPartie(d, P, +1);
assert.deepEqual(tit(d), ['Étalonnage', '-Débit', 'Dosage manuel', '-Protocole', 'Conclusion']);
d = CR.deplacerPartie(d, P, -1);
assert.deepEqual(tit(d), ['Étalonnage', '-Débit', '-Protocole', 'Dosage manuel', 'Conclusion']);
assert.equal(tous(d), tous(d0));
// le texte sous un titre le suit
const avecTexte = { ...d0, b: { ...d0.b, [d0.ordre[d0.ordre.indexOf(M) + 1]]: { t: 'p', h: 'mon texte' } } };
d = CR.deplacerPartie(avecTexte, M, -1);
assert.equal(d.b[d.ordre[d.ordre.indexOf(M) + 1]].h, 'mon texte');
// la première sous-partie de la première partie ne monte pas (rien au-dessus)
assert.equal(CR.peutDeplacer(d0, P, -1), false);
assert.equal(CR.peutDeplacer(d0, C, +1), false);
// renommer (texte échappé, vide refusé)
assert.equal(CR.renommerPartie(d0, M, 'Dosage <manuel>').b[M].h, 'Dosage &lt;manuel&gt;');
assert.equal(CR.renommerPartie(d0, M, '  ').b[M].h, 'Dosage manuel');
// partie ↔ sous-partie
assert.equal(CR.changerNiveau(d0, M).b[M].t, 'h3');
assert.equal(CR.changerNiveau(d0, P).b[P].t, 'h2');
// ajouter une sous-partie (à la fin de la partie) et une partie après (depuis une sous-partie : après toute la partie)
let r = CR.ajouterSousPartie(d0, E, 'Résultats');
assert.deepEqual(tit(r.doc), ['Étalonnage', '-Protocole', '-Débit', '-Résultats', 'Dosage manuel', 'Conclusion']);
r = CR.ajouterPartieApres(d0, P, 'Dosage avec titrateur');
assert.deepEqual(tit(r.doc), ['Étalonnage', '-Protocole', '-Débit', 'Dosage avec titrateur', 'Dosage manuel', 'Conclusion']);
assert.equal(r.doc.b[r.ids[1]].t, 'p');   // une ligne pour écrire sous le nouveau titre
// supprimer un titre : seul le titre disparaît
d = CR.supprimerTitre(avecTexte, M);
assert.equal(d.ordre.length, avecTexte.ordre.length - 1);
assert.ok(Object.values(d.b).some(x => x.h === 'mon texte'));
assert.equal(CR.partieRemplie(avecTexte, M), true);
assert.equal(CR.partieRemplie(d0, C), false);
assert.equal(CR.partieRemplie(d0, E), true);   // a des sous-parties
assert.equal(CR.titreAuDessus(d0, M), 'Débit');
assert.equal(CR.titreAuDessus(d0, E), null);
// un document sans titre : rien ne casse
assert.deepEqual(CR.numeros({ ordre: ['a'], b: { a: { t: 'p', h: 'x' } } }), {});
console.log('comptePlan : OK');
