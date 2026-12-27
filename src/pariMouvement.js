// Paris dessinés sans simulation (2GT) : palier d'ébullition et vitesse en chute libre. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const v = (n, d) => n.toFixed(d).replace('.', ',');
const pari = (o, analyser, txt) => ({
  ...o, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => Object.entries(analyser(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: txt[cle][0], txt: txt[cle][1][code] })),
});

export const PARI_EBULLITION = pari({
  cle: 'etats-ebullition-pari', xMax: 10, yMax: 140, pasX: 2, pasY: 20, nomX: 'durée de chauffage (min)', nomY: 'température de l’eau', unY: '°C', unX: 'min', plage: 'de 0 à 10 min',
  reference: x => Math.min(100, 20 + 20 * x), lecture: (x, y) => `${v(x, 1)} min : ${Math.round(y)} °C`,
  conclusion: 'Corps pur : la température reste à 100 °C pendant toute l’ébullition (palier), sous pression normale.',
}, t => {
  const d = a(t, 0, 10), m = a(t, 2, 10), p = a(t, 6, 10), f = a(t, 10, 10);
  return {
    depart: Math.abs(d - 20) <= 10 ? 'juste' : 'faux',
    montee: m > d + 25 ? 'juste' : 'faux',
    palier: Math.abs(p - 100) <= 8 && Math.abs(f - 100) <= 8 ? 'juste' : f > p + 8 ? 'monte' : 'faux',
  };
}, {
  depart: ['Le départ', { juste: 'l’eau est à 20 °C au départ.', faux: 'au départ, l’eau est à 20 °C.' }],
  montee: ['Le chauffage', { juste: 'la température monte.', faux: 'tant qu’elle ne bout pas, l’eau chauffée voit sa température monter.' }],
  palier: ['L’ébullition', { juste: 'palier à 100 °C.', monte: 'pendant l’ébullition, l’énergie reçue sert au changement d’état : la température ne monte plus.', faux: 'à partir de 4 min, la température reste à 100 °C.' }],
});

export const PARI_CHUTE = pari({
  cle: 'mouvement-chute-pari', xMax: 1, yMax: 12, pasX: 0.2, pasY: 2, nomX: 'durée de chute (s)', nomY: 'vitesse', unY: 'm/s', unX: 's', plage: 'de 0 à 1 s',
  gradX: x => v(x, 1), reference: x => 9.81 * x, lecture: (x, y) => `${v(x, 2)} s : ${v(y, 1)} m/s`,
  conclusion: 'En chute libre, la vitesse augmente de 9,81 m/s chaque seconde : v = g × t, une droite qui part de zéro.',
}, t => {
  const d = a(t, 0, 1), m = a(t, 0.5, 1), f = a(t, 1, 1);
  return {
    depart: d <= 1 ? 'juste' : 'haut',
    sens: f > d + 4 ? 'juste' : 'faux',
    allure: f > d + 4 && Math.abs(m - (d + f) / 2) <= 0.8 && Math.abs(f - 9.81) <= 1.5 ? 'juste' : 'faux',
  };
}, {
  depart: ['Le départ', { juste: 'lâché sans vitesse initiale : v = 0.', haut: 'l’objet est lâché : sa vitesse de départ est nulle.' }],
  sens: ['Le sens', { juste: 'la vitesse augmente.', faux: 'en tombant, l’objet va de plus en plus vite.' }],
  allure: ['L’allure', { juste: 'une droite, qui atteint environ 9,8 m/s à 1 s.', faux: 'la vitesse augmente régulièrement : une droite qui atteint environ 9,8 m/s à 1 s.' }],
});
