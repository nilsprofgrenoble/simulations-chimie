import test from 'node:test';
import assert from 'node:assert/strict';
import { relectureScientifique, grandeursSansUnite, unitesMalEcrites, incertitudesMalEcrites, tropDeChiffres, chiffresSignificatifs, titresAxes, axeSansUnite, texteBloc } from './relectureScientifique.js';
const doc = blocs => ({ ordre: blocs.map((_, i) => 'b' + i), b: Object.fromEntries(blocs.map((x, i) => ['b' + i, x])) });
const p = h => ({ t: 'p', h });
const cles = e => relectureScientifique(e).map(x => x.cle);

test('chiffres significatifs', () => {
  assert.equal(chiffresSignificatifs('0,0120'), 3); assert.equal(chiffresSignificatifs('12,35'), 4);
  assert.equal(chiffresSignificatifs('1250'), 3); assert.equal(chiffresSignificatifs('0,15234'), 5);
});
test('texte des blocs : indices et exposants collés', () => {
  assert.equal(texteBloc('C<sub>1</sub> = 1,2×10<sup>-3</sup>&nbsp;mol/L').trim(), 'C1 = 1,2×10-3 mol/L');
});
test('grandeurs avec unité : rien à signaler', () => {
  for (const t of ['V = 10,0 mL', 'C = 1,2 × 10-3 mol/L', 'C = (1,20 ± 0,05) mmol/L', 'θ = 25 °C', 'λ = 510 nm', 'M = 58,4 g/mol', 'Véq = 12,4 mL.', 'm = 0,152 g', 't = 5 min', 'T = 298 K', 'E = 0,85 V', 'c = 3,00 × 10^8 m/s', 'C = 0,1 mol.L-1', 'Cm = 12 g/L', 't = 3 heures', 'C = 1,2×10⁻³ mol/L'])
    assert.deepEqual(grandeursSansUnite(t).sans, [], t);
});
test('grandeurs sans unité', () => {
  assert.deepEqual(grandeursSansUnite('On trouve C = 0,012 donc la solution est diluée.').sans, ['C = 0,012']);
  assert.deepEqual(grandeursSansUnite('V1 = 10, V2 = 20 mL').sans, ['V1 = 10']);
  assert.deepEqual(grandeursSansUnite('m = 12.').sans, ['m = 12']);
});
test('calculs, pH, absorbance, n, r² : jamais signalés', () => {
  for (const t of ['C = 0,1 × 12,5 / 10 = 0,125 mol/L', 'pH = 8,2', 'A = 0,45', 'n = 5 mesures', 'r² = 0,998', 'Taux = 0,5', 'à t = 0, on déclenche le chronomètre', 'C = 0,1 - 0,02 = 0,08 mol/L', 'k = 2'])
    assert.deepEqual(grandeursSansUnite(t).sans, [], t);
});
test('unités mal écrites', () => {
  assert.deepEqual(unitesMalEcrites('V = 10 ml et C = 0,1 mol/l, m = 2 Kg, T = 300 °K').map(u => u.juste), ['mL', 'mol/L', 'kg', 'K']);
  assert.deepEqual(unitesMalEcrites('V = 10 mL, C = 0,1 mol/L, 2 litres, étape 2 l’élève'), []);
});
test('incertitudes', () => {
  assert.equal(incertitudesMalEcrites('C = (1,20 ± 0,05) mmol/L').trop.length + incertitudesMalEcrites('C = (1,20 ± 0,05) mmol/L').rang.length, 0);
  assert.equal(incertitudesMalEcrites('V = 12,35 ± 0,1 mL').rang.length, 1);
  assert.equal(incertitudesMalEcrites('V = 12,3 ± 0,152 mL').trop.length, 1);
  assert.equal(incertitudesMalEcrites('m = 1250 ± 20 mg').rang.length, 0);
  assert.equal(incertitudesMalEcrites('C = 1,2×10-3 ± 2×10-5 mol/L').rang.length, 0);   // puissances différentes : on ne juge pas
});
test('trop de chiffres', () => {
  assert.deepEqual(tropDeChiffres('C = 0,0123456 mol/L et m = 0,15234 g'), ['0,0123456']);
});
test('axes des graphiques', () => {
  const svg = '<svg><text data-axe="x" font-weight="700">V (mL)</text><text data-axe="y">B</text></svg>';
  assert.deepEqual(titresAxes(svg), { x: 'V (mL)', y: 'B' });
  const ancien = '<svg><text font-weight="700" text-anchor="middle">t (s)</text><text transform="translate(15 100) rotate(-90)" font-weight="700" text-anchor="middle">pH</text></svg>';
  assert.deepEqual(titresAxes(ancien), { x: 't (s)', y: 'pH' });
  assert.equal(axeSansUnite('B'), true); assert.equal(axeSansUnite('pH'), false); assert.equal(axeSansUnite('A'), false);
  assert.equal(axeSansUnite('C en mol/L'), false); assert.equal(axeSansUnite('V (mL) ; m (g)'), false);
});
test('relecture complète', () => {
  const graph = { t: 'fig', f: { k: 'img', svg: '<svg><text data-axe="x">Volume</text><text data-axe="y">pH</text></svg>' } };
  const tab = { t: 'fig', f: { k: 'tab', rows: [['V (mL)', 'C (mol/L)'], ['10', '0,012345678']] } };
  const c = cles(doc([p('C = 0,012 et V = 10 ml'), graph, tab]));
  assert.deepEqual(c, ['sci-unite', 'sci-casse', 'sci-tab-b2', 'sci-axe-0', 'sci-sans-u']);
  assert.deepEqual(cles(doc([p('On trouve C = (1,20 ± 0,05) mmol/L, conforme à l’étiquette.')])), []);
  assert.deepEqual(cles(null), []);
});
