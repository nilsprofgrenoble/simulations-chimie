import assert from 'node:assert/strict';
import * as CR from './compteRendu.js';
import { fusionner } from './grapheurFusion.js';
const doc = CR.trame(['Objectif', 'Mesures', 'Conclusion']);
const [tObj, , tMes, pMes, tCcl] = doc.ordre;
const fig = { k: 'tab', rows: [['V', 'pH'], ['1', '3']], ent: true, leg: 'T' };
// parties
assert.deepEqual(CR.parties(doc).map(p => p.titre), ['Objectif', 'Mesures', 'Conclusion']);
// insertion dans « Mesures » : avant la ligne vide, rien d'ajouté (la ligne vide reste dessous)
let r = CR.insererFigure(doc, tMes, fig);
assert.equal(r.doc.ordre.indexOf(r.ids[0]), r.doc.ordre.indexOf(tMes) + 1);
assert.equal(r.doc.ordre[r.doc.ordre.indexOf(r.ids[0]) + 1], pMes);
assert.equal(r.ids.length, 1);
// deuxième figure : sous la première, toujours avant la ligne vide
const r2 = CR.insererFigure(r.doc, tMes, fig);
const i1 = r2.doc.ordre.indexOf(r.ids[0]), i2 = r2.doc.ordre.indexOf(r2.ids[0]);
assert.equal(i2, i1 + 1); assert.equal(r2.doc.ordre[i2 + 1], pMes);
assert.equal(CR.parties(r2.doc).find(p => p.id === tMes).figures, 2);
// à la fin d'un document sans ligne vide finale : une ligne vide est ajoutée après la figure
const sansVide = { ordre: ['a'], b: { a: { t: 'p', h: 'Bonjour' } } };
r = CR.insererFigure(sansVide, CR.FIN, fig);
assert.deepEqual(r.doc.ordre.slice(0, 2), ['a', r.ids[0]]); assert.equal(r.ids.length, 2); assert.equal(r.doc.b[r.ids[1]].t, 'p');
// destination supprimée : à la fin
r = CR.insererFigure(doc, 'inconnu', fig); assert.ok(r.doc.ordre.indexOf(r.ids[0]) > r.doc.ordre.indexOf(tCcl));
assert.equal(CR.destValide(doc, 'inconnu'), false); assert.equal(CR.destValide(doc, tMes), true);
// annuler : retour au document d'origine
r = CR.insererFigure(sansVide, CR.FIN, fig);
assert.deepEqual(CR.annulerAjout(r.doc, r.ids), sansVide);
// annuler garde une ligne que l'élève a remplie entre-temps
const rempli = CR.majFigure(r.doc, r.ids[0], fig); rempli.b = { ...rempli.b, [r.ids[1]]: { t: 'p', h: 'ma phrase' } };
assert.ok(CR.annulerAjout(rempli, r.ids).ordre.includes(r.ids[1]));
// texte : échappé, une ligne = un paragraphe
r = CR.insererTexte(doc, tObj, 'Doser <HCl>\nDeuxième ligne');
assert.equal(r.ids.length, 2); assert.equal(r.doc.b[r.ids[0]].h, 'Doser &lt;HCl&gt;');
assert.equal(CR.insererTexte(doc, tObj, '   ').ids.length, 0);
// nouvelle partie à la fin, en réutilisant les lignes vides finales
r = CR.ajouterPartie(doc, 'Annexe');
assert.equal(CR.parties(r.doc).at(-1).titre, 'Annexe'); assert.equal(r.doc.ordre.at(-1), r.ids[1]);
assert.equal(r.doc.ordre.filter(id => r.doc.b[id].t === 'p' && !r.doc.b[id].h).length, 3);
// déplacer une figure vers une autre partie
r = CR.insererFigure(doc, tMes, fig);
const dep = CR.deplacerFigure(r.doc, r.ids[0], tCcl);
assert.ok(dep.ordre.indexOf(r.ids[0]) > dep.ordre.indexOf(tCcl));
assert.equal(CR.parties(dep).find(p => p.id === tMes).figures, 0);
// aperçu
const ap = CR.apercu(r2.doc); assert.equal(ap.length, 3); assert.equal(ap[1].blocs.length, 2);
// compacter un SVG
assert.equal(CR.compacterSvg('<svg> <path d="M1.23456 2.5"/> </svg>'), '<svg><path d="M1.23 2.5"/></svg>');
// empreinte
assert.equal(CR.empreinte('abc'), CR.empreinte('abc')); assert.notEqual(CR.empreinte('abc'), CR.empreinte('abd'));
// fusion : l'élève ajoute une figure depuis le tableur pendant qu'il écrit un paragraphe dans le traitement de texte
const base = doc;
const local = CR.insererFigure(base, tMes, fig).doc;              // le tiroir
const nP = 'bNOUVEAU'; const distant = { ordre: [...base.ordre.slice(0, 2), nP, ...base.ordre.slice(2)], b: { ...base.b, [nP]: { t: 'p', h: 'objectif écrit' } } };   // le traitement de texte
const f = fusionner(base, local, distant);
assert.equal(new Set(f.ordre).size, f.ordre.length, 'pas de doublon');
assert.ok(f.ordre.includes(nP) && f.ordre.some(id => f.b[id]?.t === 'fig'), 'les deux ajouts sont gardés');
assert.ok(f.ordre.indexOf(nP) < f.ordre.indexOf(tMes) && f.ordre.indexOf(tMes) < f.ordre.findIndex(id => f.b[id]?.t === 'fig'));
// fusion : suppression d'un côté, ajout de l'autre
const supp = { ordre: base.ordre.filter(id => id !== tObj), b: base.b };
const f2 = fusionner(base, local, supp);
assert.ok(!f2.ordre.includes(tObj) && f2.ordre.some(id => f2.b[id]?.t === 'fig'));
// partie conseillée
const tr = CR.trame();
assert.equal(CR.titrePartie(tr, CR.partieConseillee(tr, 'tab')), '« Mesures »');
assert.equal(CR.titrePartie(tr, CR.partieConseillee(tr, 'img')), '« Exploitation »');
assert.equal(CR.partieConseillee(CR.trame(['Intro', 'Fin']), 'tab'), CR.FIN);
console.log('compteRendu : OK');
