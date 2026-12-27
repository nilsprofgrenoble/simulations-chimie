// Pari dessiné sans simulation (1G) : énergie libérée par la combustion du méthane. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
export const PARI_COMBUSTION = {
  cle: 'combustion-masse-pari', xMax: 4, yMax: 250, pasX: 1, pasY: 50, nomX: 'masse de méthane (g)', nomY: 'énergie libérée', unY: 'kJ', unX: 'g', plage: 'de 0 à 4 g',
  reference: x => 50 * x, lecture: (x, y) => `${x.toFixed(1).replace('.', ',')} g : ${Math.round(y)} kJ`,
  conclusion: 'L’énergie libérée est proportionnelle à la masse brûlée : Q = m × PC, avec ici PC = 50 kJ·g⁻¹ (soit 50 MJ·kg⁻¹).',
  nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => {
    const d = a(t, 0, 4), m = a(t, 2, 4), f = a(t, 4, 4);
    const R = [
      ['depart', d <= 10, 'Sans combustible', 'aucune masse brûlée, aucune énergie libérée.', 'sans méthane, il n’y a pas d’énergie libérée.'],
      ['allure', f > d + 50 && Math.abs(m - (d + f) / 2) <= 12, 'L’allure', 'une droite : la masse double, l’énergie double.', 'chaque gramme libère la même énergie : la courbe est une droite.'],
      ['valeur', Math.abs(f - 200) <= 15, 'Pour 4 g', '4 g libèrent 4 × 50 = 200 kJ.', '1 g libère 50 kJ, donc 4 g libèrent 200 kJ.'],
    ];
    return R.map(([cle, ok, titre, oui, non]) => ({ cle, ok, titre, txt: ok ? oui : non }));
  },
};
