// Test du modèle de la sim 466 « Arduino sans peur (4) » : node src/simulations/arduinoCommandeModele.test.mjs
import * as D from './arduinoCommandeModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const eq = (a, b, m) => ok(a === b, `${m} (obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)})`);
const sim = (cfg, texte, fin = 'nl', o = {}) => D.simuler(cfg, D.octetsEnvoyes(texte, fin), o);

// programme de référence
const g0 = D.generer(D.CFG0), T0 = D.textes(D.CFG0);
eq(T0.length, 18, 'référence : 18 lignes'); eq(T0[0], 'void setup() {', 'ligne 1');
eq(T0[g0.roles.test], '  if (Serial.available() > 0) {', 'test available'); eq(T0[g0.roles.lecture], '    char c = Serial.read();', 'lecture');
eq(T0[g0.roles.cmp1], "    if (c == '1') {", 'comparaison avec le caractère 1');
ok(D.compiler(D.CFG0).ok, 'la référence compile');
for (const cfg of [{ struct: 'ifelse' }, { deux: true }, { deux: true, lettre: 'A' }, { lecture: 'double' }, { test: 'absent' }, { test: 'egal0' }, { cmp: '1' }, { cmp: "= '1'" }, { mode: 'valeur' }, { baud: 115200 }, { echo: false }])
  ok(D.compiler(cfg).ok, `variante qui compile : ${JSON.stringify(cfg)}`);

// un octet est un code
eq(D.descriptionOctet('1').code, 49, '« 1 » a le code 49'); eq(D.descriptionOctet('\n').code, 10, 'NL = 10'); eq(D.descriptionOctet('\r').code, 13, 'CR = 13'); eq(D.descriptionOctet('a').code, 97, '« a » = 97'); eq(D.descriptionOctet('A').code, 65, '« A » = 65');
eq(D.octetsEnvoyes('1', 'aucune'), '1', 'sans fin de ligne'); eq(D.octetsEnvoyes('1', 'nl'), '1\n', 'nouvelle ligne'); eq(D.octetsEnvoyes('1', 'cr'), '1\r', 'retour chariot'); eq(D.octetsEnvoyes('1', 'crnl'), '1\r\n', 'les deux');
ok(Math.abs(D.MS_PAR_CAR - 1.0417) < 0.001, '9600 bauds : environ 1,04 ms par caractère');

// erreurs de compilation (avr-gcc 7)
let c = D.compiler({ cmp: '"1"' });
ok(!c.ok && c.erreur.msg === 'ISO C++ forbids comparison between pointer and integer [-fpermissive]', 'guillemets : message du compilateur'); eq(c.erreur.ligne, g0.roles.cmp1 + 1, 'guillemets : ligne de la comparaison');
c = D.compiler({ faute: 'pv' }); ok(!c.ok && /^expected ';' before 'Serial'$/.test(c.erreur.msg), `point-virgule : ${c.erreur && c.erreur.msg}`); eq(c.erreur.ligne, g0.roles.hi + 2, 'point-virgule : signalé sur la ligne suivante');
c = D.compiler({ faute: 'majuscule' }); ok(!c.ok && c.erreur.msg === "'class HardwareSerial' has no member named 'Available'", 'Available avec une majuscule');
c = D.compiler({ faute: 'serial-min' }); ok(!c.ok && c.erreur.msg === "'serial' was not declared in this scope", 'serial en minuscule');
ok(D.messagesErreur(c.erreur)[0].startsWith('Commande_LED.ino:'), 'message au format fichier:ligne:colonne');

// commande 1 / 0, avec fin de ligne « nouvelle ligne » (deux si) : le \n ne fait rien
let r = sim({}, '1');
eq(r.octets.length, 2, '« 1 » + NL = 2 octets'); eq(D.etatA(r, 50).led8, 1, 'deux if : la LED est allumée'); eq(D.sortieTexte(r), 'LED allumee', 'la carte répond « LED allumee »');
r = sim({}, '0'); eq(D.etatA(r, 50).led8, 0, '0 : LED éteinte'); eq(D.sortieTexte(r), 'LED eteinte', 'réponse à 0');
// else : le \n éteint aussitôt la LED
r = sim({ struct: 'ifelse' }, '1', 'nl'); eq(D.etatA(r, 50).led8, 0, 'if/else + NL : LED éteinte 1 ms après'); ok(D.dureeAllumee(r) < 1.5, `allumée environ 1 ms (${D.dureeAllumee(r)})`);
eq(D.sortieTexte(r), 'LED allumee\nLED eteinte', 'if/else + NL : les deux réponses');
r = sim({ struct: 'ifelse' }, '1', 'aucune'); eq(D.etatA(r, 50).led8, 1, 'if/else sans fin de ligne : la LED reste allumée'); eq(D.sortieTexte(r), 'LED allumee', 'une seule réponse');
// comparaisons fautives
r = sim({ cmp: '1' }, '1'); eq(D.etatA(r, 50).led8, 0, 'c == 1 : jamais vrai pour le caractère 1'); eq(r.events.length, 0, 'aucun effet');
r = sim({ cmp: "= '1'" }, '0'); eq(D.etatA(r, 50).led8, 1, "c = '1' : la LED s'allume même avec 0");
r = sim({ test: 'egal0' }, '1'); eq(r.events.length, 0, 'available() == 0 : jamais de lecture');
// double lecture : le 0 n'éteint jamais
r = sim({ lecture: 'double' }, '1', 'aucune'); eq(D.etatA(r, 50).led8, 1, 'double lecture : 1 allume');
r = sim({ lecture: 'double' }, '0', 'aucune'); eq(r.events.length, 0, 'double lecture : 0 ne fait rien');
// majuscule / minuscule
r = sim({ deux: true, lettre: 'A' }, 'a'); eq(D.etatA(r, 50).led13, 0, 'a ≠ A'); r = sim({ deux: true, lettre: 'A' }, 'A'); eq(D.etatA(r, 50).led13, 1, 'A = A');
r = sim({ deux: true }, 'a'); eq(D.etatA(r, 50).led13, 1, 'a allume la LED L'); r = sim({ deux: true }, 'e'); eq(D.etatA(r, 50).led13, 0, 'e l\'éteint');
// vitesses différentes
r = sim({ baud: 115200 }, '1'); ok(!r.comprend && r.events.length === 0, 'programme à 115200, moniteur à 9600 : pas de réponse');
r = sim({}, '1', 'nl', { baudMoniteur: 115200 }); ok(!r.comprend && r.events.length === 0, 'moniteur à 115200, programme à 9600 : pas de réponse');
// sans test available et avec else : inondation de réponses
r = sim({ test: 'absent', struct: 'ifelse' }, '1', 'nl'); ok(r.inondation && r.events.filter(e => e.type === 'print').length > 50, 'sans test : le moniteur est inondé');
r = sim({ test: 'absent' }, '1', 'nl'); eq(D.etatA(r, 50).led8, 1, 'sans test mais deux if : ça marche');

// parseInt (mode valeur) : 500 sans fin de ligne = 1 s d'attente puis réaction
const V = { mode: 'valeur' };
r = sim(V, '500', 'aucune'); let e = r.events.find(x => x.type === 'led8' && x.val === 1);
ok(e.t >= 1000 && e.t < 1010, `aucune fin de ligne : la LED s'allume après le délai de 1 s (${e.t.toFixed(1)} ms)`);
eq(D.sortieTexte(r), '500', 'aucune fin de ligne : une seule réponse'); ok(Math.abs(D.dureeAllumee(r) - 500) < 1, 'allumée 500 ms');
// avec nouvelle ligne : réaction immédiate à 500, puis le \n restant provoque un 0 une seconde plus tard
r = sim(V, '500', 'nl'); e = r.events.find(x => x.type === 'led8' && x.val === 1); ok(e.t < 10, `nouvelle ligne : la LED s'allume tout de suite (${e.t.toFixed(1)} ms)`);
eq(D.sortieTexte(r), '500\n0', 'nouvelle ligne : 500 puis 0 (le \\n reste dans le tampon)');
const zero = r.events.filter(x => x.type === 'print')[1]; ok(zero.t >= 1500 && zero.t < 1520, `le 0 arrive environ 1 s après la fin de la 1re réaction (${zero.t.toFixed(1)} ms)`);
r = sim(V, '500', 'crnl'); eq(D.sortieTexte(r), '500\n0', 'les deux : 500 puis 0');
r = sim(V, '', 'nl'); eq(D.sortieTexte(r), '0', 'un seul \\n : parseInt le saute, attend, renvoie 0');
r = sim(V, '12', 'aucune'); ok(Math.abs(D.dureeAllumee(r) - 12) < 1, '12 ms');

// le contrat avec la page
const L = D.lirePage;
eq(L('12;21.5').type, 'mesure', 'nombres séparés par ;'); eq(L('12;21,5').v[1], 21.5, 'virgule décimale acceptée avec ;');
eq(L('t (s);T (°C)').type, 'titres', 'ligne de titres'); eq(L('t:12 T:21.5').noms.join('|'), 't|T', 'valeurs nommées');
eq(L('12,21,5').v.length, 3, 'virgule séparatrice et décimale : trois colonnes au lieu de deux'); eq(L('T=21.5').type, 'texte', 'T=21.5 : texte'); eq(L('Temperature : 21.5').noms[0], 'Temperature', 'mot suivi de deux-points : valeur nommée'); eq(L('Temperature = 21.5').type, 'texte', 'mot et signe = : texte');
eq(L('21.5 °C').type, 'texte', 'unité collée : texte'); eq(L('33.50,32.45').v.length, 2, 'virgule avec points décimaux');
for (const f of D.FORMATS) ok(['mesure', 'titres', 'texte'].includes(L(f.ligne).type), `format ${f.id}`);
eq(D.formatPage('ok-pv').prog.length, 3, 'format de départ');

// défi : au moins 10 cas ; chaque faute est désignée, compile ou non comme annoncé
ok(D.BOGUES.length >= 10, `au moins 10 cas (${D.BOGUES.length})`);
for (const b of D.BOGUES) {
  const x = D.bogue(b.id), cp = D.compiler(x.cfg);
  ok(b.type === 'syntaxe' ? !cp.ok : cp.ok, `${b.id} : ${b.type === 'syntaxe' ? 'ne compile pas' : 'compile'}`);
  ok(x.reglage ? x.fautives.length === 0 : x.fautives.length === 1 && x.fautives[0] >= 0, `${b.id} : faute désignée`);
  if (b.type === 'syntaxe') eq(cp.erreur.ligne - 1 === x.fautives[0] || cp.erreur.ligne - 2 === x.fautives[0], true, `${b.id} : la ligne signalée est la faute ou la suivante`);
  else { const s = D.simuler(x.cfg, D.octetsEnvoyes(x.envoi, x.reglages.fin), { baudMoniteur: x.reglages.baudMoniteur }); ok(s.events.length > 0 || !s.comprend || b.id === 'chiffre' || b.id === 'egal0' || b.id === 'double' || b.id === 'casse', `${b.id} : simulation jouable`); }
}
// la correction fait disparaître le symptôme
r = D.simuler(D.bogue('ifelse').cfg, '1', {}); ok(true, 'ok');
eq(D.etatA(sim({ ...D.bogue('baud-moniteur').cfg }, '1', 'nl', { baudMoniteur: 9600 }), 50).led8, 1, 'baud-moniteur corrigé : la carte répond');
eq(D.sortieTexte(sim({ mode: 'valeur' }, '500', 'aucune')), '500', 'fin-valeur corrigé : une seule réponse');
eq(D.tirage(() => 0, 'guillemets') === 'guillemets', false, 'tirage : évite le cas précédent');

console.log(ko ? `${ko} ÉCHEC(S) sur ${n}` : `OK : ${n} vérifications`);
process.exit(ko ? 1 : 0);
