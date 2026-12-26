// Pari dessiné sans simulation : vitesse de crémage selon le rayon des gouttes (loi de Stokes). Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

export const vitesse = r => 0.218 * r * r;      // µm/s, r en µm (huile 900, eau 1000, η = 1,0 mPa·s)
export const analyserStokes = t => {
  const v0 = t[0], v5 = t[Math.round((N - 1) / 2)], v10 = t[N - 1];
  return {
    depart: v0 <= 2.5 ? 'juste' : 'haut',
    sens: v10 > v0 + 6 ? 'juste' : v10 < v0 ? 'descend' : 'plat',
    allure: v10 > v0 && v5 - v0 < 0.38 * (v10 - v0) ? 'juste' : 'droite',
  };
};
const TXT = {
  depart: ['Le départ', { juste: 'une goutte minuscule ne monte presque pas.', haut: 'quand le rayon tend vers zéro, la vitesse aussi.' }],
  sens: ['Le sens', { juste: 'plus la goutte est grosse, plus elle monte vite.', descend: 'une grosse goutte monte plus vite qu’une petite.', plat: 'la vitesse dépend beaucoup du rayon.' }],
  allure: ['L’allure', { juste: 'la courbe monte de plus en plus vite : v varie comme r².', droite: 'ce n’est pas une droite : quand r double, v est multipliée par 4.' }],
};
export const PARI = {
  cle: 'milieux-stokes-pari', xMax: 10, yMax: 25, pasX: 2, pasY: 5,
  nomX: 'rayon des gouttes (µm)', nomY: 'vitesse de montée v', unY: 'µm/s', unX: 'µm', plage: 'de 0 à 10 µm',
  libelleLancer: 'Voir la vraie courbe', reference: vitesse, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} µm : ${Math.round(y)} µm/s`,
  retours: t => Object.entries(analyserStokes(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: TXT[cle][0], txt: TXT[cle][1][code] })),
  conclusion: 'Loi de Stokes : la vitesse est proportionnelle au carré du rayon. D’où l’intérêt de réduire la taille des gouttes.',
};
