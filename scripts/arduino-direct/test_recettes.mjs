// Recettes de « Guidez-moi » : fiche produite valide et sûre, messages des trois feux. node scripts/arduino-direct/test_recettes.mjs
import { readFileSync, existsSync } from 'node:fs';
await import('../../public/experiences/recettes.js');
const { RECETTES, essai, brouillon } = globalThis.Recettes;
let ko = 0;
const test = (nom, ok) => { console.log((ok ? '  ok  ' : '  ÉCHEC  ') + nom); if (!ok) ko++; };

test('trois recettes : température, tension, lumière', RECETTES.map(r => r.id).join() === 'temperature,tension,lumiere');
for (const r of RECETTES) {
  const prog = readFileSync(`public/programmes/${r.programme}.ino`, 'utf8');
  test(r.id + ' : le programme envoie les titres attendus', prog.includes(`"t (s);${r.colonne.nom} (${r.colonne.unite})"`));
  test(r.id + ' : un dessin large et un étroit par fil', r.cablage.every((_, i) => ['large', 'etroit'].every(f => existsSync(`public/experiences/dessins/${r.id}-${i + 1}-${f}.svg`))));
  test(r.id + ' : aucune pièce ni broche oubliée', r.cablage.every(e => e.piece.a && e.piece.b && e.titre && e.texte && e.pourquoi));
  const b = brouillon(r, prog);
  test(r.id + ' : brouillon à deux colonnes', b.colonnes.length === 2 && b.colonnes[1].unite === r.colonne.unite && b.programme === prog);

  const titres = `t (s);${r.colonne.nom} (${r.colonne.unite})`;
  const e = o => essai(r, { branchee: true, muette: false, titres, nbColonnes: 2, valeurs: [], ...o });
  test(r.id + ' : sans carte, les trois feux attendent', Object.values(e({ branchee: false })).every(f => f.etat === 'attente'));
  test(r.id + ' : carte muette', e({ titres: '', nbColonnes: 0, muette: true }).carte.etat === 'non');
  test(r.id + ' : mauvaise vitesse', e({ titres: '', nbColonnes: 0, illisible: true }).programme.etat === 'non');
  test(r.id + ' : ancien programme (texte seul)', e({ titres: '', nbColonnes: 0, texteSeul: true }).programme.etat === 'non');
  test(r.id + ' : ancien programme (autres colonnes)', e({ titres: 'a;b;c', nbColonnes: 3, valeurs: [1, 1, 1] }).programme.etat === 'non');
  test(r.id + ' : bon programme', e({}).programme.etat === 'ok');
}
const [T, U, L] = RECETTES;
const juger = (r, v) => r.juger(v).etat;
test('température ambiante stable : on demande de pincer', juger(T, [21, 21.1, 21]) === 'action');
test('température qui monte quand on pince : vert', juger(T, [21, 21, 21.2, 22.4, 23]) === 'ok');
test('CTN débranchée (-139 °C) : rouge', juger(T, [-139, -139, -139]) === 'non');
test('résistance débranchée (111 °C) : rouge', juger(T, [111, 111, 111]) === 'non');
test('fil jaune en l’air (valeur absurde) : rouge', juger(T, [55, 55, 55]) === 'non');
test('lumière fixe : on demande de couvrir', juger(L, [3, 3, 3]) === 'action');
test('lumière qui baisse quand on couvre : vert', juger(L, [3, 3, 1.2]) === 'ok');
test('photorésistance débranchée : rouge', juger(L, [0, 0, 0]) === 'non');
test('résistance débranchée : rouge', juger(L, [5, 5, 5]) === 'non');
test('tension fixe : on demande de tourner', juger(U, [2.5, 2.5, 2.5]) === 'action');
test('tension qui varie de plus de 1 V : vert', juger(U, [0.2, 1.1, 2.6]) === 'ok');

// la fiche fabriquée à partir d'une recette passe par le même codage que la V1
await import('../../public/experiences/fiche-lien.js');
const F = globalThis.FicheLien;
for (const r of RECETTES) {
  const b = brouillon(r, readFileSync(`public/programmes/${r.programme}.ino`, 'utf8'));
  const D = { niveau: '', vitesse: 9600, fin: 'nl', boutons: [], part: 'rien', etal: [], joindre: false, exemple: null, ...b };
  const L = F.valider(F.compacter(D, true));
  test(r.id + ' : fiche valide, colonne et programme conservés', L && L.titre === b.titre && L.colonnes[1].unite === r.colonne.unite && L.programme.includes('Serial.begin(9600)'));
  const { lien, qr } = await F.lienEleve(L, 'https://exemple.fr/arduino-direct.html');
  const relu = F.lire(lien.split('#f=')[1]);
  test(r.id + ` : lien élève relu (${lien.length} caractères), QR code possible`, relu && relu.titre === b.titre && qr);
}
console.log(ko ? ko + ' ÉCHEC(S)' : 'TOUT EST BON'); process.exit(ko ? 1 : 0);
