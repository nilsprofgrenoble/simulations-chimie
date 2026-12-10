// Tests du modèle de la simulation 420 (préparer une solution, 1STL PCM). Lancer : node src/simulations/sol1Modele.test.mjs
import * as S from './sol1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const pres = (a, b, r = 1e-3) => Math.abs(a - b) <= r * Math.abs(b);
t(S.neutrons(65, 29) === 36, 'neutrons du cuivre 65');
t(pres(S.masseMolaireMoyenne(S.CUIVRE.isotopes), 63.6, 1e-3), `M(Cu) ${S.masseMolaireMoyenne(S.CUIVRE.isotopes)}`);
t(pres(S.M(S.solute('kmno4')), 158.0), `M(KMnO4) ${S.M(S.solute('kmno4'))}`);
t(pres(S.M(S.solute('na2so4')), 142.1), `M(Na2SO4) ${S.M(S.solute('na2so4'))}`);
t(pres(S.M(S.solute('tartra')), 534.2, 2e-3), `M(tartrazine) ${S.M(S.solute('tartra'))}`);
t(pres(S.masseMolaire({ C: 2, H: 6, O: 1 }), 46.0), 'M(éthanol)');
t(pres(S.quantite(0.395, 158.0), 2.5e-3), 'n = m/M');
t(pres(S.quantite(5.30, 106.0, 0.98), 4.9e-2), 'pureté');
t(pres(S.masseLiquide(0.789, 25.0), 19.725), 'masse d’un liquide');
t(pres(S.masseAPeser(2e-2, 0.1, 158.0), 0.316), 'masse à peser');
t(pres(S.volumeMere(1e-3, 50, 1e-2), 5), 'volume de mère');
t(S.ecrit(2.5e-3, 3) === '2,50 × 10⁻³' && S.ecrit(0.316, 3) === '0,316' && S.ecrit(19.7, 3) === '19,7', `écriture ${S.ecrit(2.5e-3, 3)} ${S.ecrit(0.316, 3)}`);
// intensité croissante avec c
const k = S.solute('kmno4'); t(S.intensite(k, 2e-4) < S.intensite(k, 8e-4) && S.intensite(k, 1) === 1, 'intensité');
let s = 0.21; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; };
for (let i = 0; i < 3000; i++) {
  const d = S.tirageDefiMasse(R), v = S.vraiMasse(d);
  t(v > 0.02 && v < 40, `masse plausible ${v}`);
  t(S.diagDefiMasse(d, Number(S.ecrit(v, 3).replace(',', '.'))).ok, 'masse : réponse arrondie à 3 CS acceptée');
  t(!S.diagDefiMasse(d, v * 1000).ok && !S.diagDefiMasse(d, v * 1.1).ok, 'masse : erreurs refusées');
  const g = S.tirageDefiDilution(R);
  const sol = S.VERRERIE.pipettes.flatMap(p => S.VERRERIE.fioles.map(f => [p, f])).filter(([p, f]) => Math.abs(g.cm * p / f / g.cf - 1) <= 0.005);
  t(sol.length >= 1 && S.diagDefiDilution({ ...g, pip: String(sol[0][0]), fiole: String(sol[0][1]) }).ok, 'dilution faisable');
}
console.log(`${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
