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
console.log(`tableurOutils : ${n} vérifications réussies`);
