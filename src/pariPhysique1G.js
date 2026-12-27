// Paris dessinés sans simulation (1G) : pression dans l’eau, vitesse sous force constante, générateur réel. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const pari = (o, analyser, txt) => ({
  ...o, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => Object.entries(analyser(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: txt[cle][0], txt: txt[cle][1][code] })),
});
const v = x => x.toFixed(1).replace('.', ',');
// droite attendue entre les valeurs vraies y0 (à gauche) et y1 (à droite), à ecart près
const droite = (t, xMax, y0, y1, ecart) => {
  const d = a(t, 0, xMax), m = a(t, xMax / 2, xMax), f = a(t, xMax, xMax);
  return {
    depart: Math.abs(d - y0) <= ecart ? 'juste' : 'faux',
    allure: Math.abs(f - d) > ecart && Math.abs(m - (d + f) / 2) <= ecart ? 'juste' : 'courbe',
    fin: Math.abs(f - y1) <= ecart ? 'juste' : 'faux',
  };
};

export const PARI_PRESSION = pari({
  cle: 'pression-profondeur-pari', xMax: 30, yMax: 5, pasX: 10, pasY: 1, nomX: 'profondeur (m)', nomY: 'pression absolue', unY: 'bar', unX: 'm', plage: 'de 0 à 30 m',
  reference: h => 1 + h / 10, lecture: (x, y) => `${Math.round(x)} m : ${v(y)} bar`,
  conclusion: 'La pression absolue part de la pression atmosphérique (1 bar) et augmente d’environ 1 bar tous les 10 m d’eau.',
}, t => droite(t, 30, 1, 4, 0.3), {
  depart: ['En surface', { juste: 'environ 1 bar, la pression de l’air.', faux: 'en surface, on a déjà la pression atmosphérique : environ 1 bar.' }],
  allure: ['L’allure', { juste: 'droite : la pression augmente proportionnellement à la profondeur.', courbe: 'dans un liquide incompressible, la pression croît en ligne droite avec la profondeur.' }],
  fin: ['À 30 m', { juste: 'environ 4 bar.', faux: '1 bar en surface puis 1 bar de plus tous les 10 m : 4 bar à 30 m.' }],
});

export const PARI_VITESSE = pari({
  cle: 'palet-force-pari', xMax: 5, yMax: 12, pasX: 1, pasY: 2, nomX: 'temps (s)', nomY: 'vitesse', unY: 'm·s⁻¹', unX: 's', plage: 'de 0 à 5 s',
  reference: x => 2 * x, lecture: (x, y) => `${v(x)} s : ${v(y)} m·s⁻¹`,
  conclusion: 'Une somme des forces constante donne une variation de vitesse proportionnelle à la durée : ici la vitesse augmente de 2 m·s⁻¹ chaque seconde.',
}, t => droite(t, 5, 0, 10, 0.8), {
  depart: ['Le départ', { juste: 'le palet part du repos.', faux: 'au repos au départ : la vitesse est nulle.' }],
  allure: ['L’allure', { juste: 'droite : la vitesse augmente régulièrement.', courbe: 'à force constante, la vitesse augmente de la même quantité chaque seconde.' }],
  fin: ['À 5 s', { juste: 'environ 10 m·s⁻¹.', faux: 'Δv = ΣF × Δt / m = 2 × 5 / 1 = 10 m·s⁻¹.' }],
});

export const PARI_GENERATEUR = pari({
  cle: 'generateur-ui-pari', xMax: 2, yMax: 6, pasX: 0.5, pasY: 1, nomX: 'intensité (A)', nomY: 'tension', unY: 'V', unX: 'A', plage: 'de 0 à 2 A',
  reference: i => 4.5 - 1.5 * i, lecture: (x, y) => `${v(x)} A : ${v(y)} V`,
  conclusion: 'Pour un générateur réel, U = E − r × I : la tension part de E quand le courant est nul et diminue en ligne droite quand I augmente.',
}, t => droite(t, 2, 4.5, 1.5, 0.35), {
  depart: ['À courant nul', { juste: 'on lit la f.é.m. : 4,5 V.', faux: 'à courant nul, U = E = 4,5 V.' }],
  allure: ['L’allure', { juste: 'droite décroissante.', courbe: 'U = E − r × I est une droite décroissante.' }],
  fin: ['À 2 A', { juste: '1,5 V.', faux: 'U = 4,5 − 1,5 × 2 = 1,5 V.' }],
});

export const PARI_SON = pari({
  cle: 'son-distance-pari', xMax: 5, yMax: 2000, pasX: 1, pasY: 500, nomX: 'durée (s)', nomY: 'distance', unY: 'm', unX: 's', plage: 'de 0 à 5 s',
  reference: t => 340 * t, lecture: (x, y) => `${v(x)} s : ${Math.round(y)} m`,
  conclusion: 'À célérité constante, la distance parcourue est proportionnelle à la durée : d = v × Δt, avec v ≈ 340 m·s⁻¹ dans l’air.',
}, t => droite(t, 5, 0, 1700, 120), {
  depart: ['Le départ', { juste: 'à t = 0, le son n’a rien parcouru.', faux: 'à t = 0, la distance parcourue est nulle.' }],
  allure: ['L’allure', { juste: 'droite : même distance chaque seconde.', courbe: 'le son avance de 340 m chaque seconde : la courbe est une droite.' }],
  fin: ['À 5 s', { juste: 'environ 1 700 m.', faux: 'd = 340 × 5 = 1 700 m.' }],
});
