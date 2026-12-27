// Paris dessinés sans simulation (2GT) : caractéristique d'un résistor et réfraction air-verre. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const v = (n, d) => n.toFixed(d).replace('.', ',');
const pari = (o, analyser, txt) => ({
  ...o, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => Object.entries(analyser(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: txt[cle][0], txt: txt[cle][1][code] })),
});

export const PARI_OHM = pari({
  cle: 'circuit-ohm-pari', xMax: 50, yMax: 12, pasX: 10, pasY: 2, nomX: 'intensité I (mA)', nomY: 'tension U', unY: 'V', unX: 'mA', plage: 'de 0 à 50 mA',
  reference: x => 0.22 * x, lecture: (x, y) => `${Math.round(x)} mA : ${v(y, 1)} V`,
  conclusion: 'Résistor : U = R × I. La caractéristique est une droite qui passe par l’origine (ici 11 V à 50 mA).',
}, t => {
  const d = a(t, 0, 50), m = a(t, 25, 50), f = a(t, 50, 50);
  return {
    depart: d <= 1 ? 'juste' : 'haut',
    allure: f > d + 3 && Math.abs(m - (d + f) / 2) <= 0.8 ? 'juste' : 'faux',
    pente: Math.abs(f - 11) <= 1.5 ? 'juste' : 'faux',
  };
}, {
  depart: ['L’origine', { juste: 'pas de courant, pas de tension.', haut: 'sans courant, la tension aux bornes du résistor est nulle.' }],
  allure: ['L’allure', { juste: 'une droite : U est proportionnelle à I.', faux: 'U est proportionnelle à I : c’est une droite qui monte.' }],
  pente: ['La pente', { juste: 'environ 11 V à 50 mA.', faux: '50 mA = 0,050 A et U = 220 × 0,050 = 11 V.' }],
});

export const refracte = i => Math.asin(Math.sin(i * Math.PI / 180) / 1.5) * 180 / Math.PI;
export const PARI_REFRACTION = pari({
  cle: 'lumiere-refraction-pari', xMax: 90, yMax: 90, pasX: 15, pasY: 15, nomX: 'angle d’incidence i₁ (°)', nomY: 'angle réfracté i₂', unY: '°', unX: '°', plage: 'de 0 à 90°',
  reference: refracte, lecture: (x, y) => `i₁ = ${Math.round(x)}° : i₂ = ${Math.round(y)}°`,
  conclusion: 'n₁ × sin i₁ = n₂ × sin i₂ : i₂ reste inférieur à i₁ et ne dépasse pas environ 42° dans ce verre. Ce n’est pas une droite.',
}, t => {
  const d = a(t, 0, 90), m = a(t, 45, 90), f = a(t, 90, 90);
  return {
    depart: d <= 6 ? 'juste' : 'haut',
    normale: m < 40 && f < 60 ? 'juste' : 'grand',
    plafond: f > m + 4 && f - m < 0.7 * (m - d) ? 'juste' : 'faux',
  };
}, {
  depart: ['Incidence nulle', { juste: 'à 0°, le rayon n’est pas dévié.', haut: 'à incidence nulle, l’angle réfracté est nul.' }],
  normale: ['Vers la normale', { juste: 'dans le verre, i₂ est plus petit que i₁.', grand: 'en entrant dans le verre, le rayon se rapproche de la normale : i₂ < i₁.' }],
  plafond: ['L’allure', { juste: 'la courbe monte de moins en moins vite.', faux: 'i₂ augmente, mais de moins en moins vite, jusqu’à environ 42° : ce n’est pas une droite.' }],
});
