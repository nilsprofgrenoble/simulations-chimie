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
