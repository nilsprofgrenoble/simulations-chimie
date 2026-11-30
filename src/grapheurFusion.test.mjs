import { fusionner } from './grapheurFusion.js';
let ok = 0; const q = (c, m) => { if (!c) { console.error('ÉCHEC : ' + m); process.exit(1); } ok++; };
const j = JSON.stringify;
const base = { colonnes: [{ nom: 't', unite: 's' }, { nom: 'y', unite: '' }], lignes: [['1', '2'], ['2', '4'], ['3', '6']], modele: 'aucun', logx: false };
const copie = o => JSON.parse(JSON.stringify(o));

// deux cellules différentes : les deux modifications sont gardées
let a = copie(base), b = copie(base); a.lignes[0][1] = '2,1'; b.lignes[2][1] = '6,2';
let f = fusionner(base, a, b); q(f.lignes[0][1] === '2,1' && f.lignes[2][1] === '6,2', 'deux cellules différentes');
// même cellule : la mienne l'emporte
a = copie(base); b = copie(base); a.lignes[1][0] = '2,5'; b.lignes[1][0] = '2,6';
q(fusionner(base, a, b).lignes[1][0] === '2,5', 'même cellule : la mienne');
// un modifie une cellule, l'autre change le modèle
a = copie(base); b = copie(base); a.lignes[0][0] = '1,1'; b.modele = 'affine';
f = fusionner(base, a, b); q(f.lignes[0][0] === '1,1' && f.modele === 'affine', 'cellule + modèle');
// j'ajoute une ligne, l'autre modifie une cellule
a = copie(base); b = copie(base); a.lignes.push(['4', '8']); b.lignes[0][1] = '2,2';
f = fusionner(base, a, b); q(f.lignes.length === 4 && f.lignes[0][1] === '2,2' && j(f.lignes[3]) === j(['4', '8']), 'ajout de ligne + modification de cellule');
// l'autre ajoute une ligne, je modifie une cellule
a = copie(base); b = copie(base); a.lignes[1][1] = '4,4'; b.lignes.push(['4', '8']);
f = fusionner(base, a, b); q(f.lignes.length === 4 && f.lignes[1][1] === '4,4', 'ajout de ligne de l\'autre + ma modification');
// ajout d'une colonne d'un côté (colonnes et chaque ligne), modification d'une cellule de l'autre
a = copie(base); b = copie(base); a.colonnes.push({ nom: 'z', unite: '', formule: 'y*2' }); a.lignes = a.lignes.map(l => [...l, '']); b.lignes[0][0] = '1,5';
f = fusionner(base, a, b); q(f.colonnes.length === 3 && f.lignes.every(l => l.length === 3) && f.lignes[0][0] === '1,5', 'ajout de colonne + modification de cellule');
// les deux ajoutent une ligne : les deux ajouts sont gardés
a = copie(base); b = copie(base); a.lignes.push(['4', 'a']); b.lignes.push(['5', 'b']);
f = fusionner(base, a, b); q(f.lignes.length === 5 && f.lignes[3][1] === 'a' && f.lignes[4][1] === 'b', 'deux ajouts de ligne');
// rien de changé d'un côté
q(j(fusionner(base, copie(base), b)) === j(b) && j(fusionner(base, a, copie(base))) === j(a), 'un côté inchangé');
// une clé apparue d'un côté seulement (bornes du modèle)
a = copie(base); b = copie(base); a.bmin = '0,1'; b.bmax = '0,3';
f = fusionner(base, a, b); q(f.bmin === '0,1' && f.bmax === '0,3', 'nouvelles clés des deux côtés');
// suppression de ligne chez moi, modification chez l'autre : la mienne l'emporte (conflit documenté)
a = copie(base); b = copie(base); a.lignes.pop(); b.lignes[0][1] = '9';
f = fusionner(base, a, b); q(f.lignes.length === 2, 'suppression de ligne : la plus récente l\'emporte');
console.log(`grapheurFusion : ${ok} vérifications réussies`);
