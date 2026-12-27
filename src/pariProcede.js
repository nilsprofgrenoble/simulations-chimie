// Paris dessinés sans simulation (TSTL) : pertes de charge selon le débit, réponse du premier ordre. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const v = (n, d) => n.toFixed(d).replace('.', ',');
const pari = (o, analyser, txt) => ({
  ...o, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => Object.entries(analyser(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: txt[cle][0], txt: txt[cle][1][code] })),
});

export const PARI_PERTES = pari({
  cle: 'fluide-pertes-pari', xMax: 4, yMax: 2, pasX: 1, pasY: 0.5, nomX: 'débit (L/s)', nomY: 'pertes de charge', unY: 'bar', unX: 'L/s', plage: 'de 0 à 4 L/s',
  gradY: y => v(y, 1), reference: x => 0.1 * x * x, lecture: (x, y) => `${v(x, 1)} L/s : ${v(y, 2)} bar`,
  conclusion: 'En régime turbulent, les pertes de charge varient à peu près comme le carré du débit : débit doublé, pertes quadruplées.',
}, t => {
  const d = a(t, 0, 4), m = a(t, 2, 4), f = a(t, 4, 4);
  return { depart: d <= 0.15 ? 'juste' : 'haut', sens: f > d + 0.6 ? 'juste' : 'faux', allure: f > d + 0.6 && m - d < 0.36 * (f - d) ? 'juste' : 'droite' };
}, {
  depart: ['Débit nul', { juste: 'sans écoulement, pas de pertes.', haut: 'sans écoulement, il n’y a pas de frottement : pas de pertes de charge.' }],
  sens: ['Le sens', { juste: 'plus le débit est grand, plus les pertes le sont.', faux: 'les pertes augmentent avec le débit.' }],
  allure: ['L’allure', { juste: 'la courbe monte de plus en plus vite.', droite: 'ce n’est pas une droite : débit doublé, pertes à peu près quadruplées.' }],
});

export const reponse = t => 20 + 50 * (1 - Math.exp(-t / 12));
export const PARI_ECHELON = pari({
  cle: 'procede-echelon-pari', xMax: 60, yMax: 80, pasX: 12, pasY: 10, nomX: 'temps (s)', nomY: 'température', unY: '°C', unX: 's', plage: 'de 0 à 60 s',
  reference: reponse, lecture: (x, y) => `${Math.round(x)} s : ${Math.round(y)} °C`,
  conclusion: 'Premier ordre : départ rapide, 63 % de la variation à t = τ, environ 95 % à t = 3τ, sans dépasser la valeur finale.',
}, t => {
  const d = a(t, 0, 60), m = a(t, 12, 60), f = a(t, 60, 60);
  return {
    depart: Math.abs(d - 20) <= 6 ? 'juste' : 'faux',
    fin: Math.abs(f - 70) <= 4 && Math.max(...t) <= 73 ? 'juste' : 'faux',
    allure: Math.abs(m - reponse(12)) <= 8 ? 'juste' : m < reponse(12) ? 'lent' : 'vite',
  };
}, {
  depart: ['Le départ', { juste: 'on part de 20 °C.', faux: 'avant l’échelon, la température est de 20 °C.' }],
  fin: ['La valeur finale', { juste: '70 °C, sans dépassement.', faux: 'un premier ordre tend vers 70 °C sans les dépasser.' }],
  allure: ['À t = τ', { juste: 'environ 63 % de la variation à 12 s.', lent: 'le départ est le plus rapide : à 12 s on est déjà vers 52 °C.', vite: 'à 12 s, seulement 63 % de la variation : vers 52 °C.' }],
});

export const PARI_PAS = pari({
  cle: 'procede-pas-pari', xMax: 1000, yMax: 350, pasX: 200, pasY: 50, nomX: 'fréquence (impulsions/s)', nomY: 'vitesse', unY: 'tr/min', unX: 'Hz', plage: 'de 0 à 1000 Hz',
  reference: x => 0.3 * x, lecture: (x, y) => `${Math.round(x)} Hz : ${Math.round(y)} tr/min`,
  conclusion: 'Sans pas perdu, la vitesse est proportionnelle à la fréquence des impulsions : n = f / N en tours par seconde.',
}, t => {
  const d = a(t, 0, 1000), m = a(t, 600, 1000), f = a(t, 1000, 1000);
  return {
    depart: d <= 20 ? 'juste' : 'haut',
    allure: f > d + 60 && Math.abs(m - (d + 0.6 * (f - d))) <= 25 ? 'juste' : 'courbe',
    valeur: Math.abs(f - 300) <= 25 ? 'juste' : 'faux',
  };
}, {
  depart: ['Sans impulsion', { juste: 'le moteur ne tourne pas.', haut: 'sans impulsion, le rotor reste immobile.' }],
  allure: ['L’allure', { juste: 'droite : la vitesse est proportionnelle à la fréquence.', courbe: 'chaque impulsion fait un pas égal : la courbe est une droite.' }],
  valeur: ['À 1000 Hz', { juste: '5 tours par seconde, soit 300 tr/min.', faux: '1000 pas par seconde divisés par 200 pas par tour : 5 tr/s, soit 300 tr/min.' }],
});
