// Tests du modèle de la simulation 417 (couleurs). Lancer : node src/simulations/couleur1Modele.test.mjs
import * as M from './couleur1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const pic = k => { let best = 0, lb = 0; for (let l = 380; l <= 720; l++) { const v = M.cone(k, l); if (v > best) { best = v; lb = l; } } return lb; };
t(pic('S') >= 435 && pic('S') <= 450, `pic S ${pic('S')}`);
t(pic('M') >= 535 && pic('M') <= 555, `pic M ${pic('M')}`);
t(pic('L') >= 560 && pic('L') <= 585, `pic L ${pic('L')}`);
t(M.stimMono(650).S < 1 && M.stimMono(450).L < 5, 'cônes peu sensibles hors de leur domaine');
// jaune : rouge + vert donne une répartition proche d'une lumière monochromatique jaune (S ≈ 0, M et L élevés)
const rv = M.repartition(M.stimSpectre(M.lumRVB(1, 1, 0))), j = M.repartition(M.stimSpectre(M.lumMono(575)));
t(Math.abs(rv.M - j.M) < 10 && rv.S < 5 && j.S < 5, `R + V ≈ jaune monochromatique (${rv.M} / ${j.M})`);
// magenta : S et L sans M ; aucune lumière monochromatique ne donne S et L élevés avec M faible
const mg = M.repartition(M.stimSpectre(M.lumRVB(1, 0, 1)));
t(mg.S > 50 && mg.L > 50 && mg.M < 60, 'magenta stimule S et L');
let existe = false; for (let l = 380; l <= 720; l++) { const r = M.repartition(M.stimMono(l)); if (r.S > 40 && r.L > 40 && r.M < r.L * 0.5) existe = true; }
t(!existe, 'aucune lumière monochromatique ne ressemble au magenta');
// deutéranopie : sans cônes M, rouge et vert ne diffèrent plus que par l'intensité (répartition S/L voisine)
const r0 = M.repartition(M.stimSpectre(M.lumRVB(1, 0, 0)), 'M'), v0 = M.repartition(M.stimSpectre(M.lumRVB(0, 1, 0)), 'M');
t(Math.abs(r0.S - v0.S) < 6 && r0.L === 100 && v0.L === 100, 'deutéranope : rouge et vert confondus');
t(M.vuPar('#ff0000', 'M') !== '#ff0000' && M.vuPar('#123456', null) === '#123456', 'simulation du daltonisme');
// colorants
t(M.nomPercuColorant(530) === 'magenta' && M.nomPercuColorant(450) === 'jaune' && M.nomPercuColorant(620) === 'cyan', 'couleur perçue d’un colorant');
// défis
let s = 0.27; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; };
for (let k = 0; k < 2000; k++) {
  const d = M.tirageDefiRVB(R);
  t(M.diagDefiRVB({ ...d, r: d.cible.v[0], v: d.cible.v[1], b: d.cible.v[2] }).ok, 'défi RVB : bonne réponse');
  t(!M.diagDefiRVB({ ...d, r: 100 - d.cible.v[0], v: d.cible.v[1], b: d.cible.v[2] }).ok || d.cible.v[0] === 50, 'défi RVB : rouge faux refusé');
  const o = M.tirageDefiObjet(R);
  t(M.CHOIX_COULEURS.includes(o.rep), `défi objet : réponse dans la liste (${o.rep})`);
  t(M.diagDefiObjet({ ...o, choix: o.rep }).ok && !M.diagDefiObjet({ ...o, choix: o.rep === 'noir' ? 'blanc' : 'noir' }).ok, 'défi objet : diagnostic');
}
t(M.cssRVB(1, 1, 0) === 'rgb(255,255,0)' && M.cssMono(450).startsWith('rgb('), 'affichage');
console.log(`couleur1Modele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
