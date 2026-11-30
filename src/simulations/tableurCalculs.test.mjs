import { calculer, translaterFormule, formaterNombre, analyserAdresse, nomColonne, indiceColonne, decouperColle, affichage } from './tableurCalculs.js';
let n = 0, ko = 0;
const verif = (nom, ok, extra = '') => { n++; if (!ok) { ko++; console.log('ÉCHEC :', nom, extra); } };
const proche = (a, b, tol = 1e-9) => typeof a === 'number' && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const v = (cells, a) => calculer(cells)[a];

// adresses
verif('colonnes', nomColonne(0) === 'A' && nomColonne(25) === 'Z' && nomColonne(26) === 'AA' && indiceColonne('AA') === 26);
verif('adresse', JSON.stringify(analyserAdresse('$B$12')) === JSON.stringify({ c: 1, l: 11, ac: true, al: true }) && analyserAdresse('LOG10') === null && analyserAdresse('A0') === null);

// arithmétique et priorités
let r = calculer({ A1: '2', A2: '3,5', B1: '=A1+A2*2', B2: '=-2^2', B3: '=2^3^2', B4: '=(1+2)*3', B5: '=5%', B6: '=2^-1', B7: '=10/4', B8: '=A1*A2' });
verif('priorité', r.B1.v === 9 && r.B2.v === -4 && r.B3.v === 512 && r.B4.v === 9 && proche(r.B5.v, 0.05) && r.B6.v === 0.5 && r.B7.v === 2.5 && r.B8.v === 7, JSON.stringify(r));
verif('virgule décimale', v({ A1: '=1,5+2,25' }, 'A1').v === 3.75);
// vide = 0 dans une opération ; ignoré dans SOMME ; texte ignoré dans SOMME mais erreur dans une opération
r = calculer({ A1: '4', A3: '6', A4: 'abc', B1: '=A2+1', B2: '=SOMME(A1:A4)', B3: '=MOYENNE(A1:A4)', B4: '=A4+1', B5: '=NB(A1:A4)' });
verif('vide et texte', r.B1.v === 1 && r.B2.v === 10 && r.B3.v === 5 && r.B4.e === '#VALEUR!' && r.B5.v === 2, JSON.stringify(r));
// statistiques : jeu 2,4,4,4,5,5,7,9 (écart-type population 2, expérimental sqrt(32/7))
const jeu = {}; [2, 4, 4, 4, 5, 5, 7, 9].forEach((x, i) => { jeu['A' + (i + 1)] = String(x); });
r = calculer({ ...jeu, B1: '=ECARTYPEP(A1:A8)', B2: '=ECARTYPE(A1:A8)', B3: '=MEDIANE(A1:A8)', B4: '=MIN(A1:A8)', B5: '=MAX(A1:A8)', B6: '=VARIANCE(A1:A8)', B7: '=stdev(A1:A8)', B8: '=somme(A1:A8)/NB(A1:A8)' });
verif('statistiques', r.B1.v === 2 && proche(r.B2.v, Math.sqrt(32 / 7)) && r.B3.v === 4.5 && r.B4.v === 2 && r.B5.v === 9 && proche(r.B6.v, 32 / 7) && proche(r.B7.v, Math.sqrt(32 / 7)) && r.B8.v === 5, JSON.stringify(r));
// régression : y = 2x + 1 exacte, puis points bruités (valeurs vérifiées à la main)
const reg = { A1: '0', A2: '1', A3: '2', A4: '3', B1: '1', B2: '3', B3: '5', B4: '7', C1: '=PENTE(B1:B4;A1:A4)', C2: '=ORDONNEE(B1:B4;A1:A4)', C3: '=COEFDETERM(B1:B4;A1:A4)', C4: '=SOMMEPROD(A1:A4;B1:B4)' };
r = calculer(reg);
verif('régression exacte', proche(r.C1.v, 2) && proche(r.C2.v, 1) && proche(r.C3.v, 1) && r.C4.v === 0 + 3 + 10 + 21, JSON.stringify(r));
// x = 1,2,3,4,5 ; y = 2,4,5,4,5 : pente 0,6, origine 2,2, r² = 0,6
r = calculer({ A1: '1', A2: '2', A3: '3', A4: '4', A5: '5', B1: '2', B2: '4', B3: '5', B4: '4', B5: '5', C1: '=PENTE(B1:B5;A1:A5)', C2: '=INTERCEPT(B1:B5;A1:A5)', C3: '=RSQ(B1:B5;A1:A5)' });
verif('régression 5 points', proche(r.C1.v, 0.6) && proche(r.C2.v, 2.2) && proche(r.C3.v, 0.6), JSON.stringify(r));
// fonctions mathématiques
r = calculer({ A1: '=RACINE(16)', A2: '=LN(EXP(2))', A3: '=LOG(1000)', A4: '=LOG(8;2)', A5: '=PUISSANCE(2;10)', A6: '=PI()', A7: '=SIN(PI()/2)', A8: '=ARRONDI(2,675;2)', A9: '=ARRONDI(-1,5;0)', A10: '=ENT(-1,2)', A11: '=ABS(-3)', A12: '=RADIANS(180)' });
verif('fonctions maths', r.A1.v === 4 && proche(r.A2.v, 2) && proche(r.A3.v, 3) && proche(r.A4.v, 3) && r.A5.v === 1024 && proche(r.A6.v, Math.PI) && proche(r.A7.v, 1) && r.A8.v === 2.68 && r.A9.v === -2 && r.A10.v === -2 && r.A11.v === 3 && proche(r.A12.v, Math.PI), JSON.stringify(r));
// erreurs
r = calculer({ A1: '=1/0', A2: '=LN(0)', A3: '=RACINE(-1)', A4: '=FOO(1)', A5: '=A5+1', A6: '=B6', B6: '=A6', A7: '=A1+1', A8: '=1+', A9: '=2*(3', A10: '=SOMME(A1:A2)', A11: '=A1:A2', A12: '=PENTE(B1:B2)', A13: '=xyz', A14: '=ECARTYPE(B1)' });
verif('erreurs', r.A1.e === '#DIV/0!' && r.A2.e === '#NUM!' && r.A3.e === '#NUM!' && r.A4.e === '#NOM?' && r.A5.e === '#CYCLE!' && r.A6.e === '#CYCLE!' && r.A7.e === '#DIV/0!' && r.A8.e === '#ERREUR!' && r.A9.e === '#ERREUR!' && r.A10.e === '#DIV/0!' && r.A11.e === '#VALEUR!' && r.A12.e === '#VALEUR!' && r.A13.e === '#NOM?' && r.A14.e === '#DIV/0!', JSON.stringify(r));
verif('explication', !!r.A1.d && r.A4.d.includes('FOO'));
// les cycles ne bloquent pas le reste
verif('cycle isolé', calculer({ A1: '=A1', B1: '=2+2' }).B1.v === 4);
// chaîne de dépendances (ordre quelconque)
r = calculer({ A1: '=B1*2', B1: '=C1+1', C1: '4' });
verif('dépendances', r.A1.v === 10 && r.B1.v === 5);
// texte et nombres saisis à la française
r = calculer({ A1: '1 234,5', A2: '2,5e-3', A3: '3×10^2', A4: 'Titre', B1: '=A1+A2+A3' });
verif('saisie', r.A1.v === 1234.5 && r.A2.v === 0.0025 && r.A3.v === 300 && r.A4.v === 'Titre' && proche(r.B1.v, 1534.5025), JSON.stringify(r));
// recopie
verif('translater simple', translaterFormule('=A1*B1', 0, 1) === '=A2*B2' && translaterFormule('=A1*B1', 1, 0) === '=B1*C1');
verif('translater absolu', translaterFormule('=$A1*B$1+$C$3', 2, 3) === '=$A4*D$1+$C$3');
verif('translater plage et fonction', translaterFormule('=SOMME(A1:A3)+LOG10(B2)', 0, 1) === '=SOMME(A2:A4)+LOG10(B3)');
verif('translater hors feuille', translaterFormule('=A1', 0, -1) === '=#REF!' && calculer({ A1: '=#REF!' }).A1.e === '#REF!');
verif('translater texte', translaterFormule('12', 1, 1) === '12' && translaterFormule('abc', 1, 1) === 'abc');
verif('translater notation scientifique', translaterFormule('=1E5+A1', 0, 1) === '=1E5+A2');
// affichage
verif('formater auto', formaterNombre(0.1 + 0.2) === '0,3' && formaterNombre(-2.5) === '−2,5' && formaterNombre(1 / 3) === '0,333333' && formaterNombre(1e-7) === '1×10^−7');
verif('formater chiffres significatifs', formaterNombre(3.14159, 3) === '3,14' && formaterNombre(2.5, 3) === '2,50' && formaterNombre(0.012345, 2) === '0,012' && formaterNombre(1234.5, 3) === '1,23×10^3' && formaterNombre(99.96, 3) === '100' && formaterNombre(-0.5, 2) === '−0,50', formaterNombre(1234.5, 3) + ' ' + formaterNombre(99.96, 3));
verif('affichage erreur', affichage({ e: '#DIV/0!' }) === '#DIV/0!' && affichage({ v: 'abc' }) === 'abc' && affichage(undefined) === '');
// collage
verif('découpage', JSON.stringify(decouperColle('a\tb\r\n1,5\t2\n')) === JSON.stringify([['a', 'b'], ['1,5', '2']]) && JSON.stringify(decouperColle('3')) === JSON.stringify([['3']]));
console.log(`tableurCalculs : ${n - ko} vérifications réussies sur ${n}`); process.exit(ko ? 1 : 0);
