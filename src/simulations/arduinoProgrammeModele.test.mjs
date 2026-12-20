// Test du modèle de la sim 465 « Arduino sans peur (3) : lire et modifier le programme » : node src/simulations/arduinoProgrammeModele.test.mjs
import * as P from './arduinoProgrammeModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const eq = (a, b, m) => ok(a === b, `${m} (obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)})`);

// programme de référence
eq(P.PROG_REF.length, 14, 'référence : 14 lignes');
eq(P.PROG_REF[10], '  delay(500);', 'ligne 11 : delay(500)');
const c0 = P.compiler(P.PROG_REF);
ok(c0.ok, 'référence compile');
eq(c0.prog.setup.instr.length, 2, 'setup : 2 instructions');
eq(c0.prog.loop.instr.length, 6, 'loop : 6 instructions');
eq(c0.prog.loop.ligne, 6, 'loop() ligne 7');
eq(c0.prog.loop.fin, 13, 'accolade de loop ligne 14');

// N lu sur A0 (montage de la 462 : CTN côté 5 V, 10 kΩ côté GND) : vers 455 à 20 °C, plus grand si la CTN chauffe
const N20 = P.nA0(20), N32 = P.nA0(32);
ok(N20 > 400 && N20 < 500, `N à 20 °C vers 455 (${N20})`);
ok(N32 > N20, 'N augmente quand la CTN chauffe');

// toutes les variantes du générateur compilent
for (const cfg of [{ d1: 100, d2: 100 }, { broche: 7 }, { broche: 13 }, { titre: 'setup' }, { titre: 'loop' }, { sansPinMode: true }, { comPrint: true }, { comDelay2: true }, { deuxHigh: true }, { baud: 115200 }, { ln: false }, { d1: 1, d2: 1 }])
  ok(P.compiler(P.textes(P.generer(cfg))).ok, `variante compile : ${JSON.stringify(cfg)}`);

// messages des bogues de syntaxe (forme du vrai compilateur), lignes signalées et fautives
const attendu = {
  'pv-high': [9, "expected ';' before 'Serial'"],
  'pv-delay': [12, "expected ';' before 'digitalWrite'"],
  'pv-fin': [14, "expected ';' before '}' token"],
  'pv-pinmode': [4, "expected ';' before 'Serial'"],
  'frappe-dw': [12, "'digitalWrit' was not declared in this scope"],
  'frappe-pinmode': [3, "'pinmode' was not declared in this scope"],
  'frappe-output': [3, "'OUTPOUT' was not declared in this scope"],
  'accolade-setup': [6, "a function-definition is not allowed here before '{' token"],
  'accolade-loop': [13, "expected '}' at end of input"],
  'pv-entete': [7, "expected unqualified-id before '{' token"],
};
for (const b of P.BOGUES) {
  const c = P.compiler(b.lignes);
  if (b.type === 'syntaxe') {
    ok(!c.ok, `${b.id} : ne compile pas`);
    if (!c.ok) {
      eq(c.erreur.ligne, attendu[b.id][0], `${b.id} : ligne signalée`);
      eq(c.erreur.msg, attendu[b.id][1], `${b.id} : message`);
      ok(c.erreur.fautives.every(i => b.fautives.includes(i)) && c.erreur.fautives.length > 0, `${b.id} : fautives du compilateur cohérentes (${c.erreur.fautives})`);
    }
  } else ok(c.ok, `${b.id} : bogue de logique, compile`);
  ok(b.fautives.every(i => i >= 0 && i < b.lignes.length), `${b.id} : index valides`);
  ok(b.expl && b.expl.length > 40, `${b.id} : explication`);
}
eq(P.compiler(P.bogue('frappe-dw').lignes).erreur.note, "suggested alternative: 'digitalWrite'", 'suggestion pour digitalWrit');
eq(P.compiler(P.bogue('frappe-pinmode').lignes).erreur.note, "suggested alternative: 'pinMode'", 'suggestion pour pinmode');
eq(P.compiler(P.bogue('frappe-output').lignes).erreur.note, null, 'pas de suggestion inventée pour OUTPOUT');
// point-virgule en trop sur une instruction : sans effet
ok(P.compiler(P.PROG_REF.map((x, j) => (j === 10 ? '  delay(500);;' : x))).ok, '« ;; » après une instruction compile');
// commentaire en fin de ligne ignoré, « // » dans une chaîne gardé
ok(P.compiler(P.PROG_REF.map((x, j) => (j === 10 ? '  delay(500); // attend' : x))).ok, 'commentaire de fin de ligne');
eq(P.sansCommentaire('Serial.print("a//b"); // x'), 'Serial.print("a//b"); ', 'chaîne avec //');
eq(P.messagesErreur(P.compiler(P.bogue('pv-delay').lignes).erreur)[0], "Clignote_et_mesure.ino:12:3: error: expected ';' before 'digitalWrite'", 'ligne du message');

// exécution ligne à ligne : setup puis loop, retour en haut de loop
const E = P.etapes(c0.prog);
let m = P.MACHINE0; const lignesVues = [];
for (let k = 0; k < P.nbPasPremierTour(E) + 2; k++) { m = P.pas(m, E, () => 455); lignesVues.push(m.ligne); }
eq(lignesVues.slice(0, 4).join(','), '1,2,3,4', 'setup : en-tête, pinMode, begin, accolade');
eq(lignesVues[4], 6, 'puis void loop()');
eq(lignesVues[P.nbPasPremierTour(E)], 6, 'retour en haut de loop()');
eq(m.iter, 2, 'deuxième tour commencé');
eq(m.t, 1000, 'un tour de loop dure 1000 ms');
eq(m.sortie, 'A0 = 455\n', 'une ligne envoyée par tour');
// LED : haut après digitalWrite(8, HIGH)
let m2 = P.MACHINE0; for (let k = 0; k < 6; k++) m2 = P.pas(m2, E);
eq(P.etatBroche(m2.etat, 'D8'), 'haut', 'D8 haut après la ligne 8');

// temps réel
const rt = t => P.etatAuTemps(c0.prog, t, () => 455);
eq(P.etatBroche(rt(250).etat, 'D8'), 'haut', 't = 250 ms : LED allumée');
eq(P.etatBroche(rt(750).etat, 'D8'), 'bas', 't = 750 ms : LED éteinte');
eq(rt(750).ligne, 12, 't = 750 ms : dans le second delay');
eq(P.dernieresLignes(rt(3200).sortie).length, 4, '4 lignes reçues après 3,2 s');
ok(!rt(100).rapide && Math.abs(rt(100).dutyD8 - 0.5) < 1e-9, 'référence : clignotement visible, 50 % du temps allumée');
const prog = cfg => P.compiler(P.textes(P.generer(cfg))).prog;
// delay(1) : bascules invisibles, LED allumée la moitié du temps
const r1 = P.etatAuTemps(prog({ d1: 1, d2: 1 }), 5000.3, () => 455);
ok(r1.rapide, 'delay(1) : bascules trop rapides pour l’œil');
// « A0 = 455\n » : 10 caractères, 10,4 ms à 9600 bauds > 2 ms de delay : la liaison limite la boucle, print attend
const pl = P.periodeLoop(prog({ d1: 1, d2: 1 }), () => 455);
ok(pl.bloquant && Math.abs(pl.P - (2 + 10 * P.MS_PAR_CARACTERE)) < 1e-9, `delay(1) : un tour dure 2 ms + l’envoi de 10 caractères (${pl.P})`);
ok(r1.dutyD8 > 0.9, `delay(1) : LED allumée plus de 90 % du temps (${r1.dutyD8})`);
// sans envoi série : 50 %
const sansSerie = P.compiler(P.PROG_REF.map((x, j) => (j === 8 || j === 9 ? '' : j === 10 || j === 12 ? '  delay(1);' : x))).prog;
ok(Math.abs(P.etatAuTemps(sansSerie, 5000.3).dutyD8 - 0.5) < 1e-9, 'delay(1) sans Serial : 50 %');
ok(!P.periodeLoop(P.compiler(P.PROG_REF).prog, () => 455).bloquant, 'référence : la liaison ne limite pas la boucle');
// second delay en commentaire : allumée presque tout le temps
const r2 = P.etatAuTemps(prog({ comDelay2: true }), 3000);
eq(r2.dutyD8, 1, 'sans le second delay : allumée en continu');
eq(r2.P, 500, 'sans le second delay : un tour dure 500 ms');
// sans pinMode : résistance de tirage
eq(P.etatBroche(P.etatAuTemps(prog({ sansPinMode: true }), 200).etat, 'D8'), 'pullup', 'sans pinMode : pull-up');
// broche 7 : D8 jamais haute
eq(P.etatBroche(P.etatAuTemps(prog({ broche: 7 }), 200).etat, 'D8'), 'libre', 'broche 7 : rien sur D8');
eq(P.etatBroche(P.etatAuTemps(prog({ broche: 7 }), 200).etat, 'D7'), 'haut', 'broche 7 haute');
// broche 13 : LED L
eq(P.etatBroche(P.etatAuTemps(prog({ broche: 13 }), 200).etat, 'D13'), 'haut', 'broche 13 haute (LED L)');
// titre dans setup : une seule fois ; dans loop : à chaque tour
const sS = P.etatAuTemps(prog({ titre: 'setup' }), 3500, () => 455).sortie, sL = P.etatAuTemps(prog({ titre: 'loop' }), 3500, () => 455).sortie;
eq(sS.split('Mesure de A0').length - 1, 1, 'titre dans setup : une fois');
eq(sL.split('Mesure de A0').length - 1, 4, 'titre dans loop : à chaque tour');
// print sans ln : tout sur une ligne
eq(P.dernieresLignes(P.etatAuTemps(prog({ ln: false }), 3500, () => 455).sortie).length, 1, 'Serial.print : une seule ligne');
// mauvaise vitesse : illisible
const sb = P.etatAuTemps(prog({ baud: 115200 }), 3500, () => 455).sortie;
ok(sb.length > 0 && !sb.includes('A0'), 'mauvaise vitesse : caractères illisibles');
// délai 250 : clignote 2 fois plus vite
eq(P.periodeLoop(prog({ d1: 250, d2: 250 })).P, 500, 'delay(250) ×2 : période 0,5 s');
// tirage du défi
const vus = new Set(); for (let k = 0; k < 3000; k++) vus.add(P.tirageBogue());
eq(vus.size, P.BOGUES.length, 'tous les bogues peuvent sortir');
ok(P.tirageBogue(() => 0, 'pv-high') !== 'pv-high', 'tirage évite le précédent');
// explications : jamais vides, sans « / »
for (const l of P.PROG_REF) { const x = P.expliquer(l); ok(x.length > 10 && !/\s\/\s/.test(x), `explication de « ${l} »`); }

console.log(`${n - ko}/${n} vérifications réussies`);
if (ko) process.exit(1);
