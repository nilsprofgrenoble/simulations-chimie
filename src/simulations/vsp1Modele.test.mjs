import * as V from './vsp1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const att = { CS2: ['linéaire', false, 16, 8], CO2: ['linéaire', false, 16, 8], CH2O: ['trigonale plane', true, 12, 6], NOCl: ['coudée', true, 18, 9], NF3: ['pyramidale', true, 26, 13],
  NH3: ['pyramidale', true, 8, 4], CH2Cl2: ['tétraédrique', true, 20, 10], CH4: ['tétraédrique', false, 8, 4], H2O: ['coudée', true, 8, 4], OF2: ['coudée', true, 20, 10] };
for (const e of V.ESPECES) {
  const [forme, pol, ne, nd] = att[e.id];
  t(V.formeDe(e.n, e.m) === forme && e.forme === forme, `forme ${e.id}`);
  t(V.polarite(e).polaire === pol, `polarité ${e.id}`);
  t(V.electronsValence(e) === ne && V.doubletsTotal(e) === nd, `électrons ${e.id} ${V.electronsValence(e)}`);
  t(V.doubletsLiants(e) + V.doubletsNonLiants(e) === nd, `doublets ${e.id}`);
  e.atomes.forEach((a, i) => t(V.electronsAutour(e, i) === (a.s === 'H' ? 2 : 8), `octet ${e.id} ${a.s}`));
  t(e.lewis.pos.length === e.atomes.length && e.lewis.lpDirs.every((d, i) => d.length === (e.atomes[i].lp || 0)), `lewis ${e.id}`);
  t(e.cram && e.cram.liens.length === e.n, `cram ${e.id}`);
}
t(V.electronsValence(V.IONS.NO3) === 24 && V.electronsValence(V.IONS.CO3) === 24, 'ions 24 électrons');
t(Math.abs(V.angleXAX(V.IONS.NO3) - 120) < 0.1, 'nitrate 120°');
// séries de températures : longueur croissante, ramification décroissante, liaison H
const tb = ids => ids.map(i => V.corps(i).teb);
const croiss = a => a.every((x, i) => i === 0 || x > a[i - 1]);
t(croiss(tb(V.SERIES.chaine.ids)), 'chaîne'); t(croiss(tb(V.SERIES.ramif.ids).reverse()), 'ramification');
t(V.corps('butanol').teb - V.corps('ether').teb > 50 && V.corps('butanol').M === V.corps('ether').M, 'liaison H');
t(V.ENERGIES.covalente / V.ENERGIES.liaisonH > 10 && V.ENERGIES.liaisonH / V.ENERGIES.vdw > 2, 'énergies');
// défis
for (let k = 0; k < 4000; k++) {
  const g = k % 2 ? 'geom' : 'pol', d = V.tirageDefi(g);
  const e = V.espece(d.id);
  const bon = g === 'geom' ? V.formeDe(e.n, e.m) : (V.polarite(e).polaire ? 'polaire' : 'apolaire');
  t(V.diagDefi({ ...d, rep: bon }).ok, 'défi bon ' + d.id);
  const faux = g === 'geom' ? V.FORMES.filter(f => f !== bon) : [bon === 'polaire' ? 'apolaire' : 'polaire'];
  faux.forEach(f => t(!V.diagDefi({ ...d, rep: f }).ok, 'défi faux'));
  t(!V.diagDefi({ ...d, rep: '' }).ok, 'vide');
}
console.log(`${ok} réussis, ${ko} échecs`);
