// Tests de texteEquation.js (équations du traitement de texte) : node src/simulations/texteEquation.test.mjs
import assert from 'node:assert/strict';
import { saisir, encoderEq, decoderEq, jetonsValides, eqVersHtml, eqVersTexte, eqVersWord, depuisLineaire, nettoyerJetons, remplacerEqHtml, eqEnTexte, spanEqHtml, caracterePermis } from './texteEquation.js';
import { vide, inserer, fraction, puissance, indice, racine, deplacer, supprimer } from '../editeurMaths.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const L = txt => eqVersTexte(depuisLineaire(txt));

// 1. code rangé : aller-retour, refus de tout ce qui est mal formé
const t1 = ['c', ' ', '=', 'FO', 'n', 'FS', 'V', 'FC'];
eq(decoderEq(encoderEq(t1)), t1, 'aller-retour');
ok(/^[A-Za-z0-9%._~!*'()-]+$/.test(encoderEq(['FO', '"', '<', '>', '&', 'FS', 'é', 'FC'])), 'code sans guillemet ni chevron');
eq(decoderEq(encoderEq(['FO', '"', '<', 'FS', 'é', 'FC'])), ['FO', '"', '<', 'FS', 'é', 'FC']);
for (const mauvais of [['FO', 'a', 'FC'], ['FO', 'a', 'FS', 'b'], ['PO', 'a', 'IC'], ['FS'], ['a', 'PC'], ['FO', 'FS', 'FS', 'FC'], [], ['ab'], ['\u0001'], ['​']]) ok(!jetonsValides(mauvais), 'refusé : ' + JSON.stringify(mauvais));
ok(jetonsValides(['FO', 'FO', 'a', 'FS', 'b', 'FC', 'FS', 'IO', 'c', 'IC', 'FC']), 'fraction de fraction');
for (const code of ['', '%E0%A4%A', '<script>', 'a"b', 'x'.repeat(7000), '%EE%80%81']) ok(decoderEq(code) === null, 'code refusé : ' + code.slice(0, 20));
ok(decoderEq(encoderEq(Array(301).fill('a'))) === null, 'trop long');
ok(!caracterePermis('') && caracterePermis('Δ') && caracterePermis('é') && !caracterePermis('ab'));

// 2. dessin : barre de fraction, exposant, indice, racine, échappement, curseur
const h1 = eqVersHtml(t1);
ok(h1.includes('<span class="eq-f"><span class="eq-n">n</span><span class="eq-d">V</span></span>'), 'fraction dessinée : ' + h1);
ok(h1.includes('eq-rel'), 'signe = aéré');
{ const x = eqVersHtml(['<', 'b', '&', '"', "'"]); ok(x.includes('&lt;') && x.includes('b&amp;&quot;&#39;') && !/<b|<\/b/.test(x), 'caractères échappés : ' + x); }
ok(eqVersHtml(['x', 'PO', '2', 'PC', 'IO', 'i', 'IC']).includes('<span class="eq-p">2</span><span class="eq-i">i</span>'));
ok(eqVersHtml(['RO', 'FO', 'a', 'FS', 'b', 'FC', 'RC']).includes('class="eq-r"'), 'racine');
ok(eqVersHtml(['(', 'FO', 'a', 'FS', 'b', 'FC', ')']).split('eq-pa').length === 3, 'parenthèses agrandies autour d’une fraction');
ok(!eqVersHtml(['(', 'a', '+', 'b', ')']).includes('eq-pa'), 'parenthèses ordinaires');
ok(eqVersHtml(['−', 'a']).indexOf('eq-o') < 0, 'moins de signe collé');
const he = eqVersHtml(['FO', 'FS', 'FC'], { c: 1, edition: true });
ok(he.includes('eq-caret') && he.split('eq-ph').length === 3, 'éditeur : curseur et deux boîtes vides');
ok(eqVersHtml(['x', 'PO', 'PC'], { c: 2, edition: true }).includes('eq-p eq-actif'), 'exposant actif');

// 3. formes linéaires
eq(eqVersTexte(t1), 'c = n/V');
eq(eqVersTexte(['FO', 'a', '+', 'b', 'FS', '2', 'FC']), '(a+b)/2');
eq(eqVersTexte(['m', 'PO', '2', 'PC', ' ', 'c', 'IO', 'A', 'IC', 'RO', '2', 'RC']), 'm^2 c_A√2');
eq(eqVersTexte(['e', 'PO', '−', 't', 'PC']), 'e^(−t)');
eq(eqVersWord(['FO', 'a', '+', 'b', 'FS', 'c', 'IO', '0', 'IC', 'FC']), '(a+b)/c<sub>0</sub>');
eq(eqVersWord(['x', 'PO', '&', 'PC']), 'x<sup>&amp;</sup>');

// 4. texte sélectionné → équation (« / » en vraie barre)
eq(L('c = n / V'), 'c = n/V');
eq(depuisLineaire('c = n / V'), t1.filter(x => x !== ' ' || false).length ? ['c', '=', 'FO', 'n', 'FS', 'V', 'FC'] : null);
eq(depuisLineaire('(a+b)/2'), ['FO', 'a', '+', 'b', 'FS', '2', 'FC']);
eq(depuisLineaire('a/(b+c)'), ['FO', 'a', 'FS', 'b', '+', 'c', 'FC']);
eq(depuisLineaire('m^2'), ['m', 'PO', '2', 'PC']);
eq(depuisLineaire('c_A = n_A/V'), ['c', 'IO', 'A', 'IC', '=', 'FO', 'n', 'IO', 'A', 'IC', 'FS', 'V', 'FC']);
eq(depuisLineaire('mol·L⁻¹'), ['m', 'o', 'l', '·', 'L', 'PO', '−', '1', 'PC']);
eq(depuisLineaire('H₂O'), ['H', 'IO', '2', 'IC', 'O']);
eq(depuisLineaire('10^-3'), ['1', '0', 'PO', '−', '3', 'PC']);
eq(depuisLineaire('e^(-t/τ)'), ['e', 'PO', '−', 'FO', 't', 'FS', 'τ', 'FC', 'PC']);
eq(depuisLineaire('a/b/c'), ['FO', 'FO', 'a', 'FS', 'b', 'FC', 'FS', 'c', 'FC']);
eq(depuisLineaire('-a/b'), ['−', 'FO', 'a', 'FS', 'b', 'FC']);
eq(depuisLineaire('(a+b)^2/c'), ['FO', '(', 'a', '+', 'b', ')', 'PO', '2', 'PC', 'FS', 'c', 'FC']);
eq(depuisLineaire('u = s/√n'), ['u', '=', 'FO', 's', 'FS', 'RO', 'n', 'RC', 'FC']);
eq(L('0,10 mol / 2,0 L'), '0,10 mol/2,0 L', 'espace entre nombre et unité gardé');
eq(depuisLineaire('/'), ['FO', 'FS', 'FC']);
eq(depuisLineaire(''), []);
ok(jetonsValides(depuisLineaire('((((a/b')) || depuisLineaire('((((a/b').length === 0, 'parenthèses non fermées : jamais de jetons invalides');
for (const x of ['a^', '_', '^(', ')))', '√', 'x^^2', '//', '÷÷']) { const t = depuisLineaire(x); ok(!t.length || jetonsValides(t), 'robuste : ' + x); }

// 5. nettoyage avant rangement
eq(nettoyerJetons(['a', 'PO', 'PC', 'FO', 'FS', 'FC', 'RO', 'RC', ' ']), ['a']);
eq(nettoyerJetons(['FO', 'FS', 'b', 'FC']), ['FO', 'FS', 'b', 'FC']);

// 6. dans un paragraphe stocké
const p = `x ${spanEqHtml(encoderEq(t1))} y`;
ok(remplacerEqHtml(p).includes('eq-f') && remplacerEqHtml(p).includes('aria-label="c = n/V"'), 'impression');
ok(remplacerEqHtml(p, true).includes('c = n/V'), 'Word');
eq(eqEnTexte(p), 'x c = n/V y');
eq(eqEnTexte(spanEqHtml(encoderEq(['a', '<', 'b']))), 'a &lt; b');
eq(remplacerEqHtml(spanEqHtml('%EE%80%81')), '', 'équation invalide retirée');
ok(!/<script/i.test(remplacerEqHtml(spanEqHtml('%3Cscript%3E'))), 'texte « <script> » seulement affiché');

// 7. saisie avec le moteur de la calculatrice (indice ajouté)
let s = vide(); for (const ch of 'n') s = inserer(s, ch); s = fraction(s); s = inserer(s, 'V');
eq(s.t, ['FO', 'n', 'FS', 'V', 'FC']);
s = indice(vide()); s = inserer(s, 'A'); eq(s, { t: ['IO', 'A', 'IC'], c: 2 });
s = { t: ['x', 'IO', 'i', 'IC'], c: 4 }; s = fraction(s); eq(s.t, ['FO', 'x', 'IO', 'i', 'IC', 'FS', 'FC'], 'la fraction prend x avec son indice');
s = supprimer({ t: ['IO', 'IC'], c: 1 }); eq(s.t, [], 'indice vide supprimé');
eq(deplacer({ t: ['IO', 'a', 'IC', 'b'], c: 2 }, 'd').c, 3, 'flèche → sort de l’indice');
s = racine(puissance(vide())); eq(s.t, ['PO', 'RO', 'RC', 'PC']);
// 8. frappe dans l'éditeur : / ^ _ , sorties automatiques des boîtes
const tape = txt => [...txt].reduce(saisir, { t: [], c: 0 });
eq(eqVersTexte(tape('c_A=n_A/V').t), 'c_A = n_A/V', 'le = sort de l’indice');
eq(eqVersTexte(tape('x^2+y^2').t), 'x^2+y^2', 'le + sort de l’exposant');
eq(eqVersTexte(tape('10^-3').t), '10^(−3)', 'signe dans l’exposant');
eq(eqVersTexte(tape('e^-t/τ').t), 'e^(−t/τ)', 'fraction dans l’exposant');
eq(eqVersTexte(tape('mv^2/2').t), 'mv^2/2'); eq(tape('mv^2/2').t, ['FO', 'm', 'v', 'PO', '2', 'PC', 'FS', '2', 'FC'], '½ m v² : l’exposant sort');
eq(eqVersTexte(tape('n/V =c').t), 'n/V = c', 'espace : sortie du dénominateur');
eq(eqVersTexte(tape('0,1 mol').t), '0,1 mol', 'espace gardé hors d’une boîte');
eq(tape('a\u0001b').t, ['a', 'b'], 'caractère de contrôle ignoré');
console.log(`texteEquation : ${n} vérifications réussies`);
