// node src/simulations/dureteComplexeModele.test.mjs : contrôles du modèle 3D simplifié du complexe M–EDTA (sim 431)
import { complexeEDTA, IONS } from './dureteComplexeModele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC :', m); } };
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const { atomes, liaisons, coord } = complexeEDTA();
const M = atomes[0].p;
t(atomes[0].s === 'M', 'ion au centre');
t(coord.length === 6, '6 atomes donneurs (hexadenté)');
t(coord.filter(i => atomes[i].s === 'N').length === 2 && coord.filter(i => atomes[i].s === 'O').length === 4, '2 N et 4 O donneurs');
coord.forEach(i => t(Math.abs(d(atomes[i].p, M) - 1.25) < 1e-9, `donneur ${i} à 1,25 de l'ion`));
// octaèdre : deux donneurs quelconques à 90° ou 180°
for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
  const p = atomes[coord[a]].p, q = atomes[coord[b]].p, c = (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (1.25 * 1.25);
  t(Math.abs(c) < 1e-9 || Math.abs(c + 1) < 1e-9, 'sommets d’un octaèdre');
}
const [n1, n2] = coord.filter(i => atomes[i].s === 'N');
t(Math.abs(d(atomes[n1].p, atomes[n2].p) - 1.25 * Math.SQRT2) < 1e-9, 'les 2 N sont voisins (cis)');
// formule du squelette dessiné : C10 N2 O8 (EDTA sans H)
const cpt = s => atomes.filter(a => a.s === s).length;
t(cpt('C') === 10 && cpt('N') === 2 && cpt('O') === 8, 'squelette C10 N2 O8');
// valences (H non dessinés) : N 3 liaisons, C ≤ 4, O lié à un seul C
const deg = i => liaisons.filter(([a, b]) => a === i || b === i).reduce((s, l) => s + l[2], 0);
atomes.forEach((a, i) => { if (a.s === 'N') t(deg(i) === 3, 'N : 3 liaisons C'); if (a.s === 'C') t(deg(i) <= 4, 'C : au plus 4'); if (a.s === 'O') t(deg(i) <= 2, 'O : au plus 2'); });
// chaque O donneur et son N sont dans un cycle à 5 atomes M–N–C–C–O
const voisins = i => liaisons.filter(([a, b]) => a === i || b === i).map(([a, b]) => a === i ? b : a);
coord.filter(i => atomes[i].s === 'O').forEach(o => {
  const c2 = voisins(o)[0], c1 = voisins(c2).find(j => atomes[j].s === 'C' && j !== o), n = voisins(c1).find(j => atomes[j].s === 'N');
  t(n != null, 'cycle M–N–C–C–O fermé');
});
// pas d'atomes qui se chevauchent
for (let a = 0; a < atomes.length; a++) for (let b = a + 1; b < atomes.length; b++) t(d(atomes[a].p, atomes[b].p) > 0.6, `atomes ${a} et ${b} séparés`);
t(IONS.Ca.rayon > IONS.Mg.rayon, 'Ca²⁺ plus gros que Mg²⁺');
console.log(`${ok} vérifications OK, ${ko} échec(s)`);
if (ko) process.exit(1);
