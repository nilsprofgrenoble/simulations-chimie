import assert from 'node:assert/strict';
import { calculer } from './tableurCalculs.js';
import { trierPlage } from './tableurOutils.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const val = (cells, a) => calculer(cells)[a]?.v;
// nombres croissant / décroissant, en-tête gardé, formats suivis
{
  const cells = { A1: 'Nom', B1: 'Note', A2: 'Zoé', B2: '12', A3: 'Ali', B3: '17,5', A4: 'Léa', B4: '9' };
  const formats = { A3: { b: 1 } };
  const r = trierPlage({ cells, formats }, calculer(cells), { c1: 0, l1: 0, c2: 1, l2: 3 }, 1, true, true);
  ok(r.cells.A1 === 'Nom' && r.cells.B2 === '9' && r.cells.A2 === 'Léa' && r.cells.B3 === '12' && r.cells.B4 === '17,5' && r.cells.A4 === 'Ali', 'tri croissant avec en-tête : les lignes restent entières');
  ok(r.formats.A4 && r.formats.A4.b === 1 && !r.formats.A3, 'la mise en forme suit la ligne');
  const d = trierPlage({ cells, formats }, calculer(cells), { c1: 0, l1: 0, c2: 1, l2: 3 }, 1, false, true);
  ok(d.cells.B2 === '17,5' && d.cells.B4 === '9', 'tri décroissant');
  ok(cells.B2 === '12', 'l’état d’origine n’est pas modifié');
}
// textes sans casse ni accents, chiffres naturels, vides à la fin
{
  const cells = { A1: 'T10', A2: 'éa', A3: 'Eb', A4: 'T2', A6: 'zz', B1: '1', B2: '2', B3: '3', B4: '4', B6: '6' };
  const r = trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 1, l2: 5 }, 0, true, false);
  ok(['éa', 'Eb', 'T2', 'T10', 'zz'].every((t, i) => r.cells['A' + (i + 1)] === t) && r.cells.A6 === undefined, 'texte : ordre alphabétique naturel, vide à la fin : ' + JSON.stringify(r.cells));
  ok(r.cells.B1 === '2' && r.cells.B5 === '6', 'les valeurs de l’autre colonne suivent');
  const d = trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 1, l2: 5 }, 0, false, false);
  ok(d.cells.A1 === 'zz' && d.cells.A2 === 'T10' && d.cells.A5 === 'éa' && d.cells.A6 === undefined, 'décroissant : le vide reste à la fin');
}
// nombres avant textes ; tri stable ; sur valeurs calculées ; formules décalées avec la ligne
{
  const cells = { A1: 'b', A2: '5', A3: '2', A4: 'a', B1: '=A1&"!"', B2: '=A2*2', B3: '=A3*2', B4: '=A4&"?"', C1: '1', C2: '1', C3: '1', C4: '1' };
  const r = trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 2, l2: 3 }, 0, true, false);
  ok(r.cells.A1 === '2' && r.cells.A2 === '5' && r.cells.A3 === 'a' && r.cells.A4 === 'b', 'nombres avant textes');
  ok(r.cells.B1 === '=A1*2' && val(r.cells, 'B1') === 4 && val(r.cells, 'B4') === 'b!', 'formules : références relatives décalées avec la ligne');
  const s = trierPlage({ cells: { A1: '1', B1: 'x', A2: '1', B2: 'y', A3: '0', B3: 'z' }, formats: {} }, calculer({ A1: '1', A2: '1', A3: '0' }), { c1: 0, l1: 0, c2: 1, l2: 2 }, 0, true, false);
  ok(s.cells.B1 === 'z' && s.cells.B2 === 'x' && s.cells.B3 === 'y', 'tri stable');
}
// cas limites
{
  const cells = { A1: '1', A2: '2' };
  ok(trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 0, l2: 0 }, 0, true, false).change === false, 'une seule ligne : rien à faire');
  ok(trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 0, l2: 1 }, 3, true, false).change === false, 'colonne hors zone : rien à faire');
  ok(trierPlage({ cells, formats: {} }, calculer(cells), { c1: 0, l1: 0, c2: 0, l2: 1 }, 0, true, false).change === false, 'déjà trié : change = false');
}
// grandeurs calculées
{ const { colonneCalculee } = await import('./tableurOutils.js'); const { calculer: calc } = await import('./tableurCalculs.js'); const c = { A1: 't (s)', B1: 'x (m)' }; [0, 1, 2, 3, 4].forEach((t, i) => { c['A' + (i + 2)] = String(t); c['B' + (i + 2)] = String(t * t); });
  const v = op => { const r = calc({ ...c, ...colonneCalculee({ op, y: 1, x: 0, l1: 1, l2: 5, dest: 2, nomY: 'x', nomX: 't' }) }); return [2, 3, 4, 5, 6].map(l => r['C' + l].v).join(' '); };
  ok(v('derivee') === '1 2 4 6 7' && v('integrale') === '0 0.5 3 9.5 22' && v('cumul') === '0 1 5 14 30', 'grandeurs calculées : dérivée, intégrale, cumul'); }
// Dérivée seconde, médiane glissante, Savitzky-Golay : mêmes résultats que les fonctions deriv2, mediane, savgol du grapheur
{ const { colonneCalculee, GRANDEURS_CALCULEES, HYPOTHESES_CALCULEES, FENETRES, AVEC_X } = await import('./tableurOutils.js'); const { calculer: calc } = await import('./tableurCalculs.js');
  const { FONCTIONS_COLONNE } = await import('./grapheurCalculs.js'); const { DONNEES_3ITT } = await import('./itt3Donnees.js');
  const comparer = (xs, ys, op, n, ref, msg, tol = 1e-9) => {
    const c = { A1: 't (s)', B1: 'η (mPa·s)' }; xs.forEach((t, i) => { c['A' + (i + 2)] = String(t); c['B' + (i + 2)] = String(ys[i]); });
    const f = colonneCalculee({ op, y: 1, x: 0, l1: 1, l2: xs.length, dest: 2, n, nomY: 'η', nomX: 't', uniteY: 'mPa·s', uniteX: 's' }), r = calc({ ...c, ...f });
    const v = xs.map((_, i) => (r['C' + (i + 2)] ? r['C' + (i + 2)].v : NaN));
    const pire = Math.max(...v.map((a, i) => (Number.isFinite(ref[i]) || Number.isFinite(a) ? Math.abs(a - ref[i]) / (Math.abs(ref[i]) + 1) : 0)));
    ok(pire < tol, `${msg} : écart relatif maximal ${pire}`);
    return { f, v };
  };
  // pas irrégulier, données bruitées : y = x² + bruit
  const xs = [0, 0.5, 1.2, 2, 2.4, 3.1, 4, 4.5, 5.3, 6, 7.2, 8];
  const ys = xs.map((x, i) => x * x + [0.3, -0.2, 0.1, 0.4, -0.5, 0.2, 0, -0.3, 0.6, -0.1, 0.2, -0.4][i]);
  const d2 = comparer(xs, ys, 'derivee2', 5, FONCTIONS_COLONNE.deriv2.f(ys, xs), 'dérivée seconde = deriv2 du grapheur (pas irrégulier)');
  ok(!d2.f.C2 && !d2.f.C13 && d2.f.C1 === 'd²η/dt² (mPa·s/s²)', 'dérivée seconde : pas de valeur aux extrémités, titre avec unité : ' + d2.f.C1);
  for (const n of FENETRES.mediane[0]) comparer(xs, ys, 'mediane', n, FONCTIONS_COLONNE.mediane.f(ys, [n]), `médiane glissante sur ${n} points = mediane du grapheur`);
  for (const n of FENETRES.savgol[0]) comparer(xs, ys, 'savgol', n, FONCTIONS_COLONNE.savgol.f(ys, xs, [n]), `Savitzky-Golay sur ${n} points = savgol du grapheur`, 1e-7);
  // une parabole exacte est reproduite par Savitzky-Golay, et sa dérivée seconde vaut 2a
  const yp = xs.map(x => 3 * x * x - 2 * x + 1);
  comparer(xs, yp, 'savgol', 7, yp, 'Savitzky-Golay reproduit une parabole');
  comparer(xs, yp, 'derivee2', 5, xs.map((_, i) => (i === 0 || i === xs.length - 1 ? NaN : 6)), 'dérivée seconde d’une parabole 3x² : 6 partout');
  // la médiane efface un point aberrant isolé
  const ya = [1, 1, 1, 1, 50, 1, 1, 1].map(Number), xa = ya.map((_, i) => i), m = comparer(xa, ya, 'mediane', 3, ya.map(() => 1), 'médiane : point aberrant effacé');
  ok(m.f.B1 === undefined && m.f.C1 === 'η lissé, médiane 3 pts (mPa·s)', 'titre de la médiane : ' + m.f.C1);
  // données réelles : test 3ITT (viscosimètre Lamy RM 100+), échantillon A
  const A = DONNEES_3ITT.A, tA = A.map(p => p[0]), eA = A.map(p => p[1]);
  for (const op of ['savgol', 'mediane', 'derivee2']) comparer(tA, eA, op, 7, op === 'derivee2' ? FONCTIONS_COLONNE.deriv2.f(eA, tA) : op === 'mediane' ? FONCTIONS_COLONNE.mediane.f(eA, [7]) : FONCTIONS_COLONNE.savgol.f(eA, tA, [7]), `mesures réelles 3ITT (${A.length} points) : ${op} identique au grapheur`, 1e-7);
  // chaque calcul proposé a ses hypothèses écrites (sauf les simples fonctions ligne par ligne)
  ok(GRANDEURS_CALCULEES.every(([k]) => HYPOTHESES_CALCULEES[k] || ['inverse', 'ln', 'log'].includes(k)) && AVEC_X.includes('savgol') && AVEC_X.includes('derivee2'), 'hypothèses écrites pour chaque calcul'); }
console.log(`tableurOutils : ${n} vérifications réussies`);
