// Pari dessiné sans simulation : conductivité d'un tensioactif ionique autour de sa CMC (test : node src/pariThermique.test.mjs).
import { N } from './pariModele.js';

export const sigma = c => (c < 8 ? 80 * c : 640 + 30 * (c - 8));
const en = (t, c) => t[Math.round(c / 20 * (N - 1))];
export const analyserSigma = t => {
  const avant = (en(t, 7) - en(t, 1)) / 6, apres = (en(t, 19) - en(t, 11)) / 8;
  return {
    depart: t[0] <= 120 ? 'juste' : 'haut',
    cassure: avant <= 0 || apres <= 0 ? 'descend' : apres < 0.7 * avant ? 'juste' : 'droite',
    place: (en(t, 8) - (en(t, 0) + en(t, 20)) / 2 - (8 - 10) * (en(t, 20) - en(t, 0)) / 20) > 100 ? 'juste' : 'absente',
  };
};
const TXT = {
  depart: ['Le départ', { juste: 'presque pas de conductivité sans tensioactif.', haut: 'au départ, il n’y a presque pas d’ions.' }],
  cassure: ['Les deux pentes', { juste: 'la conductivité monte, puis monte moins vite.', droite: 'après la CMC, la pente est plus faible.', descend: 'la conductivité continue d’augmenter.' }],
  place: ['La CMC', { juste: 'la cassure est bien vers 8 mmol/L.', absente: 'la courbe doit se casser vers 8 mmol/L.' }],
};
export const PARI = {
  cle: 'tensio-sigma-pari', xMax: 20, yMax: 1200, pasX: 4, pasY: 200,
  nomX: 'concentration en SDS (mmol/L)', nomY: 'conductivité σ', unY: 'µS/cm', unX: 'mmol/L', plage: 'de 0 à 20 mmol/L',
  libelleLancer: 'Voir la vraie courbe', reference: sigma, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} mmol/L : ${Math.round(y)}`,
  retours: t => Object.entries(analyserSigma(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: TXT[cle][0], txt: TXT[cle][1][code] })),
  conclusion: 'À la CMC, les nouvelles molécules forment des micelles, qui conduisent moins.',
};
