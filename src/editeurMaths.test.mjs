import assert from 'node:assert/strict';
import { vide, inserer, insererTexte, fraction, puissance, racine, supprimer, deplacer, serialiser, depuisTexte, dixPuissance, operateur, estOperateur, finOperande } from './editeurMaths.js';
import { calculer } from './calculatrice.js';
const tape = (s, txt) => [...txt].reduce(inserer, s);
const ser = s => serialiser(s.t);
const val = s => calculer(ser(s));
// texte simple
let s = tape(vide(), '1+2*3'); assert.equal(ser(s), '1+2×3'); assert.equal(val(s), 7);
// fraction avec capture du numérateur : 1/3
s = tape(vide(), '1/3'); assert.deepEqual(s.t, ['FO', '1', 'FS', '3', 'FC']); assert.equal(s.c, 4); assert.ok(Math.abs(val(s) - 1 / 3) < 1e-12);
// 1+2/3 : seul « 2 » est capturé
s = tape(vide(), '1+2/3'); assert.ok(Math.abs(val(s) - (1 + 2 / 3)) < 1e-12);
// (1+2)/3 : parenthèse capturée
s = tape(vide(), '(1+2)/3'); assert.equal(val(s), 1); assert.deepEqual(s.t.slice(0, 2), ['FO', '(']);
// sin(30)/2 : nom de fonction capturé avec ses parenthèses
s = tape(vide(), 'sin(30)/2'); assert.ok(Math.abs(val(s) - 0.25) < 1e-12);
// fraction vide : curseur dans le numérateur, flèche bas = dénominateur
s = fraction(vide()); assert.equal(s.c, 1); s = inserer(s, '5'); s = deplacer(s, 'b'); s = inserer(s, '4'); assert.equal(val(s), 1.25); s = deplacer(s, 'h'); assert.equal(s.c, 1);
// exposant : 2^3 = 8, sortie avec la flèche droite puis suite du calcul
s = tape(vide(), '2^3'); assert.deepEqual(s.t, ['2', 'PO', '3', 'PC']); assert.equal(val(s), 8); s = deplacer(s, 'd'); s = tape(s, '+1'); assert.equal(val(s), 9);
// 6,02×10^23 / 12 : la fraction prend « 10^23 » ou seulement 12 selon l'endroit où l'on tape ; ici : ×10^(23) puis sortie puis ÷
s = tape(vide(), '6,02×10^23'); s = deplacer(s, 'd'); s = tape(s, '÷12'); assert.ok(Math.abs(val(s) - 6.02e23 / 12) / (6.02e23 / 12) < 1e-12);
// 10^(−3)
s = tape(vide(), '10^-3'); assert.ok(Math.abs(val(s) - 1e-3) < 1e-15);
// fraction avec exposant dans le numérateur : (2^3)/4 en tapant 2^3 puis flèche droite puis / (capture de la puissance entière)
s = tape(vide(), '2^3'); s = deplacer(s, 'd'); s = tape(s, '/4'); assert.equal(val(s), 2); assert.deepEqual(s.t.slice(0, 5), ['FO', '2', 'PO', '3', 'PC']);
// racine
s = racine(vide()); s = tape(s, '16'); assert.equal(val(s), 4);
// touche x² : exposant 2 et curseur sorti
s = tape(vide(), '5'); s = puissance(s, ['2'], true); s = tape(s, '+1'); assert.equal(val(s), 26);
// retour arrière
s = tape(vide(), '12'); s = supprimer(s); assert.equal(ser(s), '1');
s = fraction(vide()); s = supprimer(s); assert.deepEqual(s.t, [], 'fraction vide supprimée');
s = puissance(tape(vide(), '2')); s = supprimer(s); assert.deepEqual(s.t, ['2'], 'exposant vide supprimé');
s = tape(vide(), '1/3'); s = supprimer(s); assert.deepEqual(s.t, ['FO', '1', 'FS', 'FC']); assert.equal(s.c, 3); s = supprimer(s); assert.equal(s.c, 2, 'au début du dénominateur : on revient au bout du numérateur'); s = supprimer(s); assert.deepEqual(s.t, ['FO', 'FS', 'FC']); s = supprimer(s); assert.deepEqual(s.t, [], 'fraction entièrement vide supprimée');
s = tape(vide(), '1/3'); s = deplacer(s, 'd'); s = supprimer(s); assert.equal(s.c, 4, 'on entre dans la fraction');
// déplacements gauche / droite : bornes
s = tape(vide(), '12'); s = deplacer(s, 'd'); assert.equal(s.c, 2); s = deplacer(deplacer(deplacer(s, 'g'), 'g'), 'g'); assert.equal(s.c, 0);
// haut/bas hors fraction : rien
s = tape(vide(), '12'); assert.equal(deplacer(s, 'h'), s);
// exposant dans un dénominateur : bas/haut ne se trompent pas
s = tape(vide(), '1/2^3'); assert.ok(s.t.includes('PO')); s = deplacer(s, 'h'); assert.equal(s.c, 1, 'haut depuis l\'exposant du dénominateur → début du numérateur');
// depuisTexte / serialiser aller-retour
for (const x of ['6,02×10^(23)', '1,6×10^(-19)', '2×(3+4)^(2)+1']) assert.equal(serialiser(depuisTexte(x)).replace('−', '-'), x.replace('−', '-'));
assert.deepEqual(depuisTexte('1,2×10^(-3)').filter(x => x === 'PO' || x === 'PC').length, 2);
// parenthèses non fermées dans une fraction
s = tape(vide(), '(1+2'); s = tape(s, '/4'); assert.equal(val(s), 1.5);   // « 2 » seul est le numérateur
console.log('éditeur mathématique : tous les tests passent');
// ── Puissances de 10 : multiplication sous-entendue et sortie automatique de l'exposant ──
{
  const num = (s, v) => assert.ok(Math.abs(val(s) - v) <= 1e-12 * Math.abs(v), `${ser(s)} = ${val(s)}, attendu ${v}`);
  // 2 puis 10ˣ puis 3 : 2×10³, plus jamais 210³
  s = dixPuissance(tape(vide(), '2')); assert.equal(ser(s), '2×10^()'); s = tape(s, '3'); assert.equal(ser(s), '2×10^(3)'); num(s, 2000);
  // 10ˣ au début ou après un opérateur ou une parenthèse : pas de × en trop
  assert.equal(ser(dixPuissance(vide())), '10^()'); assert.equal(ser(dixPuissance(tape(vide(), '2+'))), '2+10^()'); assert.equal(ser(dixPuissance(tape(vide(), '3('))), '3(10^()');
  // après un nombre décimal, une parenthèse fermante, une puissance, une fraction : ×
  assert.equal(ser(dixPuissance(tape(vide(), '1,5'))), '1,5×10^()'); assert.equal(ser(dixPuissance(tape(vide(), '(1+2)'))), '(1+2)×10^()');
  assert.equal(ser(dixPuissance(tape(vide(), 'π'))), 'π×10^()');
  // ×10ⁿ force toujours le ×
  assert.equal(ser(dixPuissance(tape(vide(), '5'), true)), '5×10^()'); assert.equal(ser(dixPuissance(vide(), true)), '×10^()');
  // un nom de fonction tapé au clavier n'est pas un nombre : sin puis 10ˣ ne met pas de ×
  assert.equal(ser(dixPuissance(tape(vide(), 'sin'))), 'sin10^()');
  // un opérateur sort de l'exposant : 5×10^3 × 2 = 10 000 (et non 5×10^(3×2))
  s = dixPuissance(tape(vide(), '5'), true); s = tape(s, '3'); s = operateur(s, '×'); s = tape(s, '2'); assert.equal(ser(s), '5×10^(3)×2'); num(s, 10000);
  s = tape(dixPuissance(tape(vide(), '1,6'), true), '19'); s = tape(s, '+1'); assert.equal(ser(s), '1,6×10^(19)+1'); num(s, 1.6e19);
  // exposant négatif : le signe − reste dans l'exposant, le second − en sort
  s = tape(dixPuissance(tape(vide(), '2'), true), '-3'); assert.equal(ser(s), '2×10^(−3)'); s = tape(s, '-1'); assert.equal(ser(s), '2×10^(−3)−1'); num(s, 0.002 - 1);
  s = tape(dixPuissance(vide()), '-'); assert.equal(ser(s), '10^(−)'); // exposant encore vide de chiffres : on reste dedans
  // exposant vide : l'opérateur reste dans la boîte (début de saisie du signe), pas de sortie
  s = operateur(dixPuissance(vide()), '+'); assert.equal(ser(s), '10^(+)');
  // exposant avec parenthèse restée ouverte : 2^(3+1) tapé au clavier reste un seul exposant
  s = tape(vide(), '2^(3+1'); assert.equal(ser(s), '2^((3+1)'); s = tape(s, ')'); assert.equal(ser(s), '2^((3+1))'); num(s, 16);
  // ) sort de l'exposant quand les parenthèses sont équilibrées : (3×10^2) puis × 2
  s = tape(vide(), '(3'); s = dixPuissance(s, true); s = tape(s, '2)'); assert.equal(ser(s), '(3×10^(2))'); s = tape(s, '×2'); assert.equal(ser(s), '(3×10^(2))×2'); num(s, 600);
  // fraction tapée juste après un exposant : 6,02×10^23 / 12
  s = tape(dixPuissance(tape(vide(), '6,02'), true), '23/12'); num(s, 6.02e23 / 12);
  // le 2^3+1 d'une calculatrice ordinaire : (2^3)+1 = 9
  s = tape(vide(), '2^3+1'); assert.equal(ser(s), '2^(3)+1'); num(s, 9);
  // e d'Euler (bouton) : 2e+1 vaut 2×e+1 et non 2e+1 = 20 ; la touche clavier « e » garde la notation 1,6e-19
  s = tape(vide(), '2'); s = insererTexte(s, ['ℯ']); s = tape(s, '+1'); assert.equal(ser(s), '2(e)+1'); num(s, 2 * Math.E + 1);
  s = tape(vide(), '1,6e-19'); num(s, 1.6e-19);
  assert.equal(finOperande(['2'], 1), true); assert.equal(finOperande(['2', '+'], 2), false); assert.equal(finOperande([], 0), false);
  assert.ok(estOperateur('*') && estOperateur('-') && !estOperateur('÷') && !estOperateur('5'));
}
console.log('éditeur : puissances de 10 OK');

// ── ÷ = vraie fraction (comme la NumWorks) : le dénominateur englobe ce qu'on tape ensuite, jusqu'à la flèche → ──
{
  const num = (s, v) => assert.ok(Math.abs(val(s) - v) <= 1e-12 * Math.abs(v), `${ser(s)} = ${val(s)}, attendu ${v}`);
  s = tape(vide(), '2÷2'); assert.equal(s.t.includes('FO'), true); assert.equal(ser(s), '((2)/(2))');
  s = dixPuissance(tape(vide(), '2÷2'), true); s = tape(s, '2'); assert.equal(ser(s), '((2)/(2×10^(2)))'); num(s, 0.01);   // la capture de Nils : 2÷2×10² = 0,01
  s = tape(vide(), '2÷3'); s = deplacer(s, 'd'); s = tape(s, '+1'); num(s, 2 / 3 + 1);
  s = tape(vide(), '1+6÷4'); num(s, 2.5);
  s = tape(dixPuissance(tape(vide(), '5'), true), '3÷2'); assert.equal(ser(s), '5×((10^(3))/(2))'); num(s, 2500);   // l'exposant se ferme avant la fraction
}
console.log('éditeur : ÷ en fraction OK');
