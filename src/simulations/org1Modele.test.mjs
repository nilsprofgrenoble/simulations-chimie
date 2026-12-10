import * as O from './org1Modele.js';
let ok = 0, ko = 0; const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const att = { hexane: ['C₆H₁₄', 'alcane'], mpentane: ['C₆H₁₄', 'alcane'], pentan2ol: ['C₅H₁₂O', 'alcool'], mpropan2ol: ['C₄H₁₀O', 'alcool'], mpentan2ol: ['C₆H₁₄O', 'alcool'],
  butanal: ['C₄H₈O', 'aldehyde'], mpropanal: ['C₄H₈O', 'aldehyde'], butanone: ['C₄H₈O', 'cetone'], pentan2one: ['C₅H₁₀O', 'cetone'], pentan3one: ['C₅H₁₀O', 'cetone'],
  pentanoique: ['C₅H₁₀O₂', 'acide'], mbutanoique: ['C₅H₁₀O₂', 'acide'], butan1amine: ['C₄H₁₁N', 'amine'], butan2amine: ['C₄H₁₁N', 'amine'],
  serine: ['C₃H₇NO₃', 'acide'], valine: ['C₅H₁₁NO₂', 'acide'], palmitique: ['C₁₆H₃₂O₂', 'acide'] };
for (const m of O.MOLS) { t(O.valide(m), 'valide ' + m.id); t(O.bruteTexte(m) === att[m.id][0], `brute ${m.id} ${O.bruteTexte(m)}`); t(O.famille(m) === att[m.id][1], `famille ${m.id}`); }
const semi = { pentan2ol: 'CH₃–CH(OH)–CH₂–CH₂–CH₃', butanal: 'CH₃–CH₂–CH₂–CHO', butanone: 'CH₃–CO–CH₂–CH₃', pentanoique: 'CH₃–CH₂–CH₂–CH₂–COOH', mpropan2ol: 'CH₃–C(CH₃)(OH)–CH₃', butan2amine: 'CH₃–CH(NH₂)–CH₂–CH₃', butan1amine: 'CH₃–CH₂–CH₂–CH₂–NH₂', serine: 'HOCH₂–CH(NH₂)–COOH' };
for (const [id, s] of Object.entries(semi)) t(O.semiLigne(O.mol(id)) === s, `semi ${id} ${O.semiLigne(O.mol(id))}`);
const R = (a, b) => O.relation(O.mol(a), O.mol(b));
t(R('butanal', 'mpropanal') === 'chaîne', 'chaîne'); t(R('butanal', 'butanone') === 'fonction', 'fonction'); t(R('pentan2one', 'pentan3one') === 'position', 'position');
t(R('butan1amine', 'butan2amine') === 'position', 'amine position'); t(R('pentan2ol', 'mpentan2ol') === 'non isomères', 'non isomères'); t(R('hexane', 'mpentane') === 'chaîne', 'alcanes');
t(R('pentanoique', 'mbutanoique') === 'chaîne', 'acides');
// conformations
t(O.typeConformation(0) === 'éclipsée' && O.typeConformation(60) === 'décalée' && O.typeConformation(180) === 'décalée' && O.typeConformation(240) === 'éclipsée', 'types');
t(O.energieRel(60) < 1e-9 && Math.abs(O.energieRel(0) - 1) < 1e-9 && O.energieRel(30) > 0.4 && O.energieRel(30) < 0.6, 'énergie');
for (let phi = 0; phi < 360; phi += 15) {
  const c = O.conformation(phi);
  [...c.gauche.map(x => [x.p, c.C1]), ...c.droite.map(x => [x.p, c.C2])].forEach(([p, q]) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); t(Math.abs(d - 1.1) < 1e-9, 'longueur'); });
  const u = c.droite[0].p.map((x, i) => x - c.C2[i]), v = [1, 0, 0]; const cos = (u[0] * v[0]) / 1.1; t(Math.abs(cos - 1 / 3) < 1e-9, 'angle tétraédrique');
}
// défis
for (let k = 0; k < 3000; k++) {
  const g = k % 2 ? 'famille' : 'isomeres', d = O.tirageDefi(g), bon = O.bonneDefi(d);
  t(O.diagDefi({ ...d, rep: bon }).ok, 'bonne ' + g);
  const autres = g === 'famille' ? Object.keys(O.FAMILLES) : ['chaîne', 'position', 'fonction', 'non isomères'];
  autres.filter(x => x !== bon).forEach(x => t(!O.diagDefi({ ...d, rep: x }).ok, 'fausse'));
}
console.log(`${ok} réussis, ${ko} échecs`);
