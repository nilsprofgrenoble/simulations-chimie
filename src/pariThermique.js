// Paris dessinés « Transferts thermiques » (TSTL) : sans simulation, joués en direct, dans le catalogue et sur la page du chapitre.
// Vraies courbes, jugement du tracé et phrases de retour. Aucune dépendance à React (test : node src/pariThermique.test.mjs).
import { N } from './pariModele.js';

const en = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const pareil = (a, b, marge) => Math.abs(a - b) <= marge;
// TXT : { cle: [titre, { code: phrase }] } ; analyse(t) : { cle: code }
const retoursDe = (TXT, analyse) => t => Object.entries(analyse(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: TXT[cle][0], txt: TXT[cle][1][code] }));
const commun = { libelleLancer: 'Voir la vraie courbe' };

// ---------- 1. température à travers un mur béton puis laine de verre ----------
export const tMur = x => (x <= 20 ? 20 - 1.08 * x / 20 : 18.92 - 18.92 * (x - 20) / 10);
export const analyserMur = t => {
  const beton = t[0] - en(t, 20, 30), laine = en(t, 20, 30) - t[N - 1];
  return {
    depart: pareil(t[0], 20, 3) ? 'juste' : t[0] > 20 ? 'haut' : 'bas',
    chute: t[N - 1] >= t[0] ? 'monte' : laine > 8 && laine > 2 * Math.max(beton, 0) ? 'juste' : beton > laine ? 'inverse' : 'egale',
    fin: pareil(t[N - 1], 0, 3) ? 'juste' : 'haut',
  };
};
export const PARI_MUR = {
  ...commun,
  cle: 'therm-mur-pari', xMax: 30, yMax: 25, pasX: 5, pasY: 5,
  nomX: 'position dans le mur (cm)', nomY: 'température T', unY: '°C', unX: 'cm', plage: 'de 0 à 30 cm',
  zones: [{ de: 0, a: 20, nom: 'béton', couleur: '#e7e5e4' }, { de: 20, a: 30, nom: 'laine', couleur: '#fde68a' }],
  reference: tMur, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} cm : ${Math.round(y)} °C`,
  retours: retoursDe({
    depart: ['Côté intérieur', { juste: 'on part de 20 °C.', haut: 'à gauche, le mur est à 20 °C.', bas: 'à gauche, le mur est à 20 °C.' }],
    chute: ['La chute', { juste: 'presque toute la température tombe dans la laine.', inverse: 'la grande chute est dans la laine, qui résiste le plus.', egale: 'les deux couches ne résistent pas pareil : la chute est bien plus forte dans la laine.', monte: 'la température baisse de l’intérieur vers l’extérieur.' }],
    fin: ['Côté extérieur', { juste: 'on arrive à 0 °C.', haut: 'à droite, le mur est à 0 °C.' }],
  }, analyserMur),
  conclusion: 'Plus une couche résiste au transfert, plus la température y chute.',
};

// ---------- 2. puissance perdue selon l’épaisseur d’isolant ----------
export const phiIsolant = e => 25 / (0.05 + e / 40);
export const analyserIsolant = t => {
  const d = t[0], f = t[N - 1], cinq = en(t, 5, 20);
  return {
    sens: f < d - 100 ? 'juste' : f > d + 30 ? 'monte' : 'plat',
    allure: d - cinq > 0.5 * (d - f) && d > f ? 'juste' : 'droite',
    fin: f < 15 ? 'zero' : f <= 160 ? 'juste' : 'haut',
  };
};
export const PARI_ISOLANT = {
  ...commun,
  cle: 'therm-isolant-pari', xMax: 20, yMax: 600, pasX: 5, pasY: 100,
  nomX: 'épaisseur de laine (cm)', nomY: 'puissance perdue Φ', unY: 'W', unX: 'cm', plage: 'de 0 à 20 cm',
  reference: phiIsolant, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} cm : ${Math.round(y)} W`,
  retours: retoursDe({
    sens: ['Le sens', { juste: 'plus on isole, moins on perd.', monte: 'isoler fait baisser les pertes.', plat: 'la laine fait nettement baisser les pertes.' }],
    allure: ['L’allure', { juste: 'les premiers centimètres sont les plus efficaces.', droite: 'ce n’est pas une droite : les premiers centimètres font baisser le plus.' }],
    fin: ['La fin', { juste: 'il reste toujours un peu de pertes.', zero: 'les pertes ne tombent jamais à zéro.', haut: 'avec 20 cm, les pertes sont devenues petites.' }],
  }, analyserIsolant),
  conclusion: 'Φ = ΔT divisé par la résistance thermique : elle diminue vite au début, puis lentement, sans atteindre zéro.',
};

// ---------- 3. chauffer de l’eau jusqu’à l’ébullition ----------
export const tEau = x => (x < 3 ? 20 + 80 * x / 3 : 100);
export const analyserEau = t => ({
  depart: pareil(t[0], 20, 12) ? 'juste' : t[0] > 20 ? 'haut' : 'bas',
  montee: en(t, 2, 10) > t[0] + 25 ? 'juste' : 'plat',
  palier: [6, 8, 10].every(x => pareil(en(t, x, 10), 100, 10)) ? 'juste' : en(t, 10, 10) > 112 ? 'monte' : 'autre',
});
export const PARI_EAU = {
  ...commun,
  cle: 'therm-ebullition-pari', xMax: 10, yMax: 140, pasX: 2, pasY: 20,
  nomX: 'durée de chauffe (min)', nomY: 'température T', unY: '°C', unX: 'min', plage: 'de 0 à 10 min',
  reference: tEau, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} min : ${Math.round(y)} °C`,
  retours: retoursDe({
    depart: ['Le départ', { juste: 'l’eau est à 20 °C.', haut: 'au départ, l’eau est à 20 °C.', bas: 'au départ, l’eau est à 20 °C.' }],
    montee: ['La montée', { juste: 'la température monte tant que l’eau est liquide.', plat: 'au début, l’eau liquide s’échauffe : la courbe monte.' }],
    palier: ['Après l’ébullition', { juste: 'palier à 100 °C : l’énergie sert à vaporiser.', monte: 'à l’ébullition, la température reste à 100 °C.', autre: 'à partir de 3 min, la température reste à 100 °C.' }],
  }, analyserEau),
  conclusion: 'Pendant un changement d’état, la température ne change pas : c’est pour cela qu’on utilise L, et non c.',
};

// ---------- 4. échangeur à contre-courant : le fluide froid ----------
export const chaud = x => 80 - 3 * x;
export const froid = x => 50 - 3 * x;
export const analyserContre = t => ({
  sens: t[0] > t[N - 1] + 10 ? 'juste' : t[N - 1] > t[0] + 10 ? 'envers' : 'plat',
  entree: pareil(t[N - 1], 20, 8) ? 'juste' : 'autre',
  dessous: t.every((v, i) => v < chaud(i / (N - 1) * 10)) ? 'juste' : 'dessus',
});
export const PARI_CONTRE = {
  ...commun,
  cle: 'therm-contre-pari', xMax: 10, yMax: 100, pasX: 2, pasY: 20,
  nomX: 'position le long de l’échangeur (m)', nomY: 'température T', unY: '°C', unX: 'm', plage: 'de 0 à 10 m',
  repere: { f: chaud, nom: 'fluide chaud →', couleur: '#dc2626' },
  reference: froid, nomReference: 'le fluide froid', lecture: (x, y) => `${Math.round(x)} m : ${Math.round(y)} °C`,
  retours: retoursDe({
    sens: ['Le sens', { juste: 'le froid s’échauffe en allant vers la gauche.', envers: 'à contre-courant, le froid entre à droite et s’échauffe vers la gauche.', plat: 'le froid s’échauffe : sa température n’est pas constante.' }],
    entree: ['L’entrée du froid', { juste: 'il entre à 20 °C, à droite.', autre: 'il entre à droite, à 20 °C.' }],
    dessous: ['Chaud et froid', { juste: 'le froid reste toujours sous le chaud.', dessus: 'le fluide froid ne peut pas dépasser le chaud.' }],
  }, analyserContre),
  conclusion: 'À contre-courant, les deux fluides avancent en sens opposés : les courbes restent à peu près parallèles.',
};
