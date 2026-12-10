// Tests du classeur à plusieurs onglets
import assert from 'node:assert/strict';
import * as K from './tableurClasseur.js';
import { calculerClasseur, cleFeuille } from './tableurCalculs.js';
import { fusionner } from '../grapheurFusion.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// ancien format → un onglet, rien de perdu
const vieux = { c: { A1: '2' }, f: { A1: { b: 1 } }, nl: 40, nc: 9, cs: 3 };
let cl = K.normaliser(vieux);
ok(cl.ordre.length === 1 && cl.o[cl.ordre[0]].nom === 'Feuille 1' && cl.o[cl.ordre[0]].c.A1 === '2' && cl.o[cl.ordre[0]].nl === 40 && cl.cs === 3, 'ancien format converti');
ok(K.normaliser(cl) === cl || JSON.stringify(K.normaliser(cl)) === JSON.stringify(cl), 'nouveau format inchangé');
ok(K.estVideClasseur(K.classeurVide()) && !K.estVideClasseur(cl), 'classeur vide / non vide');

// ajouter, nommer, renommer avec mise à jour des formules
const id1 = cl.ordre[0];
let r = K.ajouterOnglet(cl, 'Mesures'); cl = r.cl; const id2 = r.id;
ok(K.noms(cl).join('|') === 'Feuille 1|Mesures', 'ajout d’un onglet');
cl = K.ecrireVue(cl, id2, { ...K.vueDe(cl, id2), c: { A1: '5', A2: '7' } });
cl = K.ecrireVue(cl, id1, { ...K.vueDe(cl, id1), c: { A1: '=SOMME(Mesures!A1:A2)', B1: "=Mesures!A1*2" } });
let calc = calculerClasseur(K.liste(cl));
ok(calc[cleFeuille('Feuille 1')].A1.v === 12 && calc[cleFeuille('Feuille 1')].B1.v === 10, 'formules entre onglets');
r = K.renommerOnglet(cl, id2, 'Étalonnage des mesures'); cl = r.cl;
ok(!r.erreur && cl.o[id1].c.A1 === "=SOMME('Étalonnage des mesures'!A1:A2)" && K.noms(cl)[1] === 'Étalonnage des mesures', 'renommage : formules mises à jour');
calc = calculerClasseur(K.liste(cl)); ok(calc[cleFeuille('Feuille 1')].A1.v === 12, 'le calcul marche toujours après renommage');
ok(K.renommerOnglet(cl, id2, 'feuille 1').erreur && K.renommerOnglet(cl, id2, '').erreur && K.renommerOnglet(cl, id2, 'a/b').erreur, 'noms refusés (déjà pris, vide, caractère interdit)');
// suppression : #REF!
const sup = K.supprimerOnglet(cl, id2); calc = calculerClasseur(K.liste(sup.cl));
ok(calc[cleFeuille('Feuille 1')].A1.e === '#REF!', 'onglet supprimé : #REF! dans les formules qui le citaient');
ok(K.supprimerOnglet(sup.cl, id1).erreur, 'le dernier onglet ne se supprime pas');
// dupliquer, déplacer, limite
r = K.dupliquerOnglet(cl, id1); ok(K.noms(r.cl)[1] === 'Feuille 1 (copie)' && r.cl.ordre.length === 3 && r.cl.ordre[1] === r.id, 'duplication juste après l’original');
ok(K.deplacerOnglet(cl, id2, -1).ordre[0] === id2 && K.deplacerOnglet(cl, id1, -1).ordre[0] === id1, 'déplacement');
let g = K.classeurVide(); for (let k = 0; k < 20; k++) g = K.ajouterOnglet(g).cl; ok(g.ordre.length === K.ONGLETS_MAX && K.ajouterOnglet(g).erreur, 'limite du nombre d’onglets');
// import
const imp = K.depuisFeuilles([{ nom: 'Titrage', c: { A1: '1' }, nl: 30, nc: 8 }, { nom: 'titrage', c: {}, nl: 30, nc: 8 }]);
ok(K.noms(imp).join('|') === 'Titrage|titrage 2', 'import : noms rendus uniques');
const aj = K.ajouterFeuilles(cl, [{ nom: 'Feuille 1', c: { A1: '9' }, nl: 30, nc: 8 }]); ok(K.noms(aj.cl)[2] === 'Feuille 1 2' && aj.premier, 'ajout à la suite');
// fusion de deux élèves : onglets différents → tout est gardé
const base = cl, moi = K.ecrireVue(base, id1, { ...K.vueDe(base, id1), c: { ...base.o[id1].c, C3: 'moi' } }), lui = K.ecrireVue(base, id2, { ...K.vueDe(base, id2), c: { ...base.o[id2].c, A9: 'lui' } });
const f = fusionner(base, moi, lui);
ok(f.o[id1].c.C3 === 'moi' && f.o[id2].c.A9 === 'lui' && f.ordre.length === 2, 'fusion : modifications d’onglets différents combinées');
{
  const x = K.ecrireVue(cl, id1, { ...K.vueDe(cl, id1), w: { 1: 160 }, g: 1 });
  ok(K.vueDe(x, id1).w[1] === 160 && K.vueDe(x, id1).g === 1 && K.vueDe(x, id2).w === undefined, 'largeurs de colonnes et 1re ligne figée : gardées par onglet'); }
{
  const x = K.ecrireVue(cl, id1, { ...K.vueDe(cl, id1), h: { 2: 60, 4: -1 }, w: { 1: -1 } });
  ok(K.vueDe(x, id1).h[2] === 60 && K.vueDe(x, id1).h[4] === -1 && K.vueDe(x, id1).w[1] === -1 && K.vueDe(x, id2).h === undefined, 'hauteurs de lignes et colonnes / lignes masquées : gardées par onglet'); }
console.log(`tableurClasseur : ${n} vérifications réussies`);
