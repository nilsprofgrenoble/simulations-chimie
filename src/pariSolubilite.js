// Pari dessiné sans simulation : δP d'un mélange toluène + acétone (moyenne en volume). Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

export const deltaP = x => 1.4 + 0.09 * x;      // x : % volumique d'acétone
export const analyserMelange = t => {
  const a = t[0], m = t[Math.round((N - 1) / 2)], b = t[N - 1];
  return {
    depart: Math.abs(a - 1.4) <= 1.2 ? 'juste' : 'faux',
    arrivee: Math.abs(b - 10.4) <= 1.2 ? 'juste' : 'faux',
    allure: b > a + 3 && Math.abs(m - (a + b) / 2) <= 0.8 ? 'juste' : 'courbe',
  };
};
const TXT = {
  depart: ['Sans acétone', { juste: 'à 0 %, c’est le toluène seul : 1,4.', faux: 'à 0 % d’acétone, on a le toluène pur : δP = 1,4.' }],
  arrivee: ['Acétone pure', { juste: 'à 100 %, c’est l’acétone seule : 10,4.', faux: 'à 100 %, on a l’acétone pure : δP = 10,4.' }],
  allure: ['L’allure', { juste: 'une droite : le mélange est la moyenne en volume.', courbe: 'c’est une droite entre les deux solvants purs.' }],
};
export const PARI = {
  cle: 'solubilite-melange-pari', xMax: 100, yMax: 12, pasX: 20, pasY: 2,
  nomX: '% d’acétone (en volume)', nomY: 'δP du mélange', unY: '', unX: '%', plage: 'de 0 à 100 %',
  libelleLancer: 'Voir la vraie courbe', reference: deltaP, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} % : δP = ${y.toFixed(1).replace('.', ',')}`,
  retours: t => Object.entries(analyserMelange(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: TXT[cle][0], txt: TXT[cle][1][code] })),
  conclusion: 'δ du mélange = Σ φᵢ·δᵢ : le point du mélange se place sur le segment entre les deux solvants.',
};
