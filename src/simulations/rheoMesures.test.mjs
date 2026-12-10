import assert from 'node:assert/strict';
import { lireMesuresRheo, lignesDeFeuille } from './rheoMesures.js';
import { ajusterHB } from './rheoCourbesModele.js';
// fichier Lamy RM 100+ de Nils (2 lignes d'en-tête, aller 1 → 300 s⁻¹ puis retour)
const L = [['No', 'Temps', 'Temperature', 'Gradient', 'Contrainte', 'Viscosité'], ['', 's', '°C', 's-1', 'Pa', 'mPa.s']];
const G = [1, 2, 4, 10, 20, 40, 80, 150, 220, 300, 300, 220, 150, 80, 40, 20, 10, 4, 2, 1];
const T = [18.29, 25.10, 34.41, 53.14, 77.51, 108.54, 150.74, 198.88, 230.89, 262.19, 257.51, 218.58, 184.91, 139.86, 98.77, 68.07, 47.17, 28.85, 21.10, 15.11];
G.forEach((g, i) => L.push([String(i + 1), '', '22,8', String(g).replace('.', ','), String(T[i]).replace('.', ','), '']));
const r = lireMesuresRheo(L);
assert.equal(r.nAller, 10); assert.equal(r.nRetour, 10); assert.equal(r.ignores, 0);
assert.deepEqual(r.g, [1, 2, 4, 10, 20, 40, 80, 150, 220, 300]);
assert.equal(r.aller[0], 18.29); assert.equal(r.retour[0], 15.11); assert.equal(r.retour[9], 257.51);
// feuille importée (adresses) → mêmes lignes
const f = { c: {} }; L.forEach((row, l) => row.forEach((v, c) => { if (v !== '') f.c[String.fromCharCode(65 + c) + (l + 1)] = v; }));
assert.deepEqual(lireMesuresRheo(lignesDeFeuille(f)).retour, r.retour);
// deux colonnes sans titre
assert.equal(lireMesuresRheo([['1', '18'], ['10', '50'], ['100', '200']]).nAller, 3);
assert.ok(lireMesuresRheo([['a', 'b']]).erreur);
// ajustement : seuil statique (aller) > seuil dynamique (retour), domaine élargi pour τ₀
const opt = t => ({ t0max: 0.98 * Math.min(...t), pas: 0.98 * Math.min(...t) / 160 });
const a = ajusterHB(r.g, r.aller, opt(r.aller)), b = ajusterHB(r.g, r.retour, opt(r.retour));
assert.ok(a.ecart < 0.05 && b.ecart < 0.05, `${a.ecart} ${b.ecart}`);
assert.ok(a.K > b.K * 0.5 && a.tau0 >= 0 && b.tau0 >= 0);
console.log('rheoMesures : tout est juste', a.tau0.toFixed(2), b.tau0.toFixed(2), a.K.toPrecision(3), a.n.toFixed(2));
// vrai export Lamy RM 100+ (dentifrice, déc. 2026) : titres « ɣ̇ » (gamma latin + point) et « Tau », 2 mesures par palier,
// 5 au sommet, paliers isolés ou triplés au retour
{
  const D = [[1,259.1104],[1,259.569],[2.40014,271.9553],[2.40014,327.7317],[3.80028,385.8322],[3.80028,385.2227],[5.20042,431.8993],[5.20042,428.0663],[6.60056,462.8271],[6.60056,455.8465],[8.0007,497.1098],[8.0007,492.6496],[9.40084,527.3517],[9.40084,520.9811],[10.80098,550.9957],[10.80098,545.5767],[12.20112,574.8143],[12.20112,570.1508],[13.60126,596.3049],[15,620.2968],[15,613.3723],[15,609.1344],[15,590.1895],[15,590.1515],[13.59986,588.4543],[13.59986,574.2526],[12.19972,556.2913],[12.19972,554.2693],[10.79958,537.2567],[10.79958,533.9625],[9.399439,514.3036],[9.399439,511.508],[7.999299,489.4739],[7.999299,485.6102],[6.599159,462.4071],[6.599159,460.1736],[5.199019,436.147],[5.199019,433.1249],[3.798879,404.3646],[3.798879,399.9248],[2.398739,368.9623],[1,339.0153],[1,325.444],[1,318.4877]];
  const M = [['N°', 'Tps', 'T°', 'ɣ̇', 'Tau', 'η', 'M', 'Rot'], ['', 's', '°C', 's-1', 'Pa', 'Pa.s', 'mN.m', 'rpm'],
    ...D.map(([g, t], i) => [String(i + 1), '', '19,4', String(g).replace('.', ','), String(t).replace('.', ','), '', '', ''])];
  const d = lireMesuresRheo(M);
  assert.ok(!d.erreur, d.erreur); assert.equal(d.colG, 3); assert.equal(d.colT, 4);
  assert.equal(d.nMesures, 44); assert.equal(d.nAller, 11); assert.equal(d.nRetour, 11); assert.equal(d.ignores, 0);
  assert.equal(d.aller[1], 327.7317);            // dernière mesure du palier 2,4 s⁻¹ (la première n'est pas stabilisée)
  assert.equal(d.aller[10], 620.2968); assert.equal(d.retour[10], 590.1515);   // sommet : première puis dernière mesure
  assert.equal(d.retour[0], 318.4877); assert.equal(d.retour[1], 368.9623);
  assert.ok(d.retour[0] > d.aller[0]);           // à 1 s⁻¹ le retour passe au-dessus : on le lit tel quel
  const a = ajusterHB(d.g, d.aller, opt(d.aller)); assert.ok(a && a.ecart < 0.08, a && a.ecart);
  console.log('rheoMesures (fichier RM 100+ réel) : juste', a.tau0.toFixed(0), a.K.toPrecision(3), a.n.toFixed(2), a.ecart.toFixed(3));
}
// toutes les mesures : lignes du fichier, branches, points retenus ; « toutes » donne le même ajustement que le tableur sur les lignes brutes
{
  const { pointsMes } = await import('./rheoMesures.js');
  const D2 = [[1,259.1104],[1,259.569],[2.40014,271.9553],[2.40014,327.7317],[3.80028,385.8322],[3.80028,385.2227],[5.20042,431.8993],[5.20042,428.0663],[6.60056,462.8271],[6.60056,455.8465],[8.0007,497.1098],[8.0007,492.6496],[9.40084,527.3517],[9.40084,520.9811],[10.80098,550.9957],[10.80098,545.5767],[12.20112,574.8143],[12.20112,570.1508],[13.60126,596.3049],[15,620.2968],[15,613.3723],[15,609.1344],[15,590.1895],[15,590.1515],[13.59986,588.4543],[13.59986,574.2526],[12.19972,556.2913],[12.19972,554.2693],[10.79958,537.2567],[10.79958,533.9625],[9.399439,514.3036],[9.399439,511.508],[7.999299,489.4739],[7.999299,485.6102],[6.599159,462.4071],[6.599159,460.1736],[5.199019,436.147],[5.199019,433.1249],[3.798879,404.3646],[3.798879,399.9248],[2.398739,368.9623],[1,339.0153],[1,325.444],[1,318.4877]];
  const M = [['N°', 'Tps', 'T°', 'ɣ̇', 'Tau'], ['', 's', '°C', 's-1', 'Pa'], ...D2.map(([g, t], i) => [String(i + 1), '', '', String(g), String(t)])];
  const d = lireMesuresRheo(M);
  assert.equal(d.brutes.length, 44); assert.equal(d.brutes[0].ligne, 3); assert.equal(d.brutes[43].ligne, 46);
  assert.equal(d.brutes.filter(x => x.sens === 'aller').length, 20);   // jusqu'à la 1re mesure à 15 s⁻¹ (ligne 22)
  assert.equal(d.brutes.filter(x => x.retenue).length, 22);
  assert.ok(d.brutes[3].retenue && !d.brutes[2].retenue);
  const t = pointsMes(d, 'toutes'); assert.equal(t.g.length, 44); assert.equal(t.aller.filter(v => v != null).length, 20);
  const p = pointsMes(d, 'palier'); assert.deepEqual(p.aller, d.aller);
  assert.deepEqual(pointsMes({ g: [1], aller: [2], retour: [null] }, 'toutes').aller, [2]);   // ancienne sauvegarde sans « brutes »
}
// même calcul que le tableur (modèle libre a+b*x^c) sur les mêmes points
{
  const { ajusterMesHB } = await import('./rheoMesures.js');
  const { ajusterLibre } = await import('./modeleLibre.js');
  const D3 = [[1,259.1104],[1,259.569],[2.40014,271.9553],[2.40014,327.7317],[3.80028,385.8322],[3.80028,385.2227],[5.20042,431.8993],[5.20042,428.0663],[6.60056,462.8271],[6.60056,455.8465],[8.0007,497.1098],[8.0007,492.6496],[9.40084,527.3517],[9.40084,520.9811],[10.80098,550.9957],[10.80098,545.5767],[12.20112,574.8143],[12.20112,570.1508],[13.60126,596.3049],[15,620.2968]];
  const x = D3.map(p => p[0]), y = D3.map(p => p[1]);
  const s = ajusterMesHB(x, y), t = ajusterLibre('a+b*x^c', x, y);
  assert.equal(s.methode, 'moindres carrés');
  assert.ok(Math.abs(s.tau0 - t.params[0].val) < 0.5 && Math.abs(s.K - t.params[1].val) < 0.5 && Math.abs(s.n - t.params[2].val) < 0.005, JSON.stringify([s, t.params]));
  console.log('rheoMesures : simulation = tableur', s.tau0.toFixed(1), s.K.toFixed(1), s.n.toFixed(3), '/', t.params.map(p => p.val.toPrecision(4)).join(' '));
}
// points qui font sortir τ₀ < 0 aux moindres carrés (sans les deux mesures à 1 s⁻¹) : la simulation garde τ₀ ≥ 0 et le signale
{
  const { ajusterMesHB } = await import('./rheoMesures.js');
  const D4 = [[2.40014,271.9553],[2.40014,327.7317],[3.80028,385.8322],[3.80028,385.2227],[5.20042,431.8993],[5.20042,428.0663],[6.60056,462.8271],[6.60056,455.8465],[8.0007,497.1098],[8.0007,492.6496],[9.40084,527.3517],[9.40084,520.9811],[10.80098,550.9957],[10.80098,545.5767],[12.20112,574.8143],[12.20112,570.1508],[13.60126,596.3049],[15,620.2968]];
  const r = ajusterMesHB(D4.map(p => p[0]), D4.map(p => p[1]));
  assert.equal(r.methode, 'grille'); assert.ok(r.rejete.tau0 < 0 && r.tau0 >= 0, JSON.stringify(r));
}
