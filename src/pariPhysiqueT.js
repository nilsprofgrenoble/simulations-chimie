// Paris dessinés sans simulation (terminales). Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
const v = (n, d = 1) => n.toFixed(d).replace('.', ',');
// départ, allure (quarts) et fin comparés à la vraie courbe, à ecart près
const pari = ({ ecart, txt, ...o }) => ({
  ...o, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
  retours: t => {
    const proche = x => Math.abs(a(t, x, o.xMax) - o.reference(x)) <= ecart;
    const R = { depart: proche(0), allure: [0.25, 0.5, 0.75].every(q => proche(q * o.xMax)), fin: proche(o.xMax) };
    return Object.entries(R).map(([cle, ok]) => ({ cle, ok, titre: txt[cle][0], txt: txt[cle][ok ? 1 : 2] }));
  },
});

export const PARI_GAZ = pari({
  cle: 'phy-gaz-pari', xMax: 600, yMax: 2.5, pasX: 100, pasY: 0.5, nomX: 'température (K)', nomY: 'pression', unY: 'bar', unX: 'K', plage: 'de 0 à 600 K',
  reference: T => T / 300, ecart: 0.15, lecture: (x, y) => `${Math.round(x)} K : ${v(y, 2)} bar`,
  conclusion: 'À volume et quantité de matière constants, un gaz parfait vérifie P = nRT / V : la pression est proportionnelle à la température en kelvins.',
  txt: {
    depart: ['À 0 K', 'la pression d’un gaz parfait tend vers zéro.', 'à 0 K, un gaz parfait n’exerce plus de pression.'],
    allure: ['L’allure', 'une droite qui passe par l’origine.', 'P = nRT / V : la courbe est une droite.'],
    fin: ['À 600 K', 'environ 2 bar.', 'la température double de 300 à 600 K, la pression double : 2 bar.'],
  },
});

export const PARI_CAFE = pari({
  cle: 'phy-cafe-pari', xMax: 60, yMax: 90, pasX: 10, pasY: 10, nomX: 'temps (min)', nomY: 'température', unY: '°C', unX: 'min', plage: 'de 0 à 60 min',
  reference: t => 20 + 60 * Math.exp(-t / 20), ecart: 6, lecture: (x, y) => `${Math.round(x)} min : ${Math.round(y)} °C`,
  conclusion: 'Le flux échangé est proportionnel à l’écart avec l’air : le refroidissement est rapide au début puis ralentit, vers la température de l’air.',
  txt: {
    depart: ['Au début', 'le café part de 80 °C.', 'à t = 0 le café est à 80 °C.'],
    allure: ['L’allure', 'exponentielle : rapide puis de plus en plus lent.', 'la baisse est rapide quand l’écart avec l’air est grand, puis ralentit.'],
    fin: ['À 60 min', 'proche de 23 °C.', 'il approche la température de l’air (20 °C) sans passer en dessous.'],
  },
});

export const PARI_CHUTE = pari({
  cle: 'phy-chute-pari', xMax: 2, yMax: 25, pasX: 0.5, pasY: 5, nomX: 'temps (s)', nomY: 'vitesse', unY: 'm·s⁻¹', unX: 's', plage: 'de 0 à 2 s',
  reference: t => 9.8 * t, ecart: 1.5, lecture: (x, y) => `${v(x)} s : ${v(y)} m·s⁻¹`,
  conclusion: 'En chute libre sans vitesse initiale, l’accélération est constante (g) : la vitesse est proportionnelle au temps.',
  txt: {
    depart: ['Le départ', 'la bille part du repos.', 'lâchée sans vitesse initiale : la vitesse est nulle à t = 0.'],
    allure: ['L’allure', 'une droite : la vitesse augmente régulièrement.', 'a = g constante, donc v = g × t est une droite.'],
    fin: ['À 2 s', 'environ 19,6 m·s⁻¹.', 'v = 9,8 × 2 = 19,6 m·s⁻¹.'],
  },
});

export const PARI_INTERFRANGE = pari({
  cle: 'phy-interfrange-pari', xMax: 3, yMax: 10, pasX: 0.5, pasY: 2, nomX: 'distance fentes-écran D (m)', nomY: 'interfrange', unY: 'mm', unX: 'm', plage: 'de 0 à 3 m',
  reference: D => 3 * D, ecart: 0.6, lecture: (x, y) => `${v(x)} m : ${v(y)} mm`,
  conclusion: 'i = λ D / b : à λ et b fixés, l’interfrange est proportionnel à la distance entre les fentes et l’écran.',
  txt: {
    depart: ['À D = 0', 'interfrange nul.', 'sur les fentes, l’interfrange est nul : i = λD / b.'],
    allure: ['L’allure', 'une droite.', 'i est proportionnel à D : la courbe est une droite.'],
    fin: ['À 3 m', 'environ 9 mm.', 'i = 600 nm × 3 m / 0,20 mm = 9 mm.'],
  },
});

export const PARI_EC = pari({
  cle: 'phy-cinetique-pari', xMax: 4, yMax: 10, pasX: 1, pasY: 2, nomX: 'vitesse (m/s)', nomY: 'énergie cinétique', unY: 'J', unX: 'm·s⁻¹', plage: 'de 0 à 4 m·s⁻¹',
  reference: x => 0.5 * x * x, ecart: 0.7, lecture: (x, y) => `${v(x)} m·s⁻¹ : ${v(y)} J`,
  conclusion: 'Ec = ½ m v² : la vitesse double, l’énergie cinétique est multipliée par quatre. La courbe est une parabole.',
  txt: {
    depart: ['À l’arrêt', 'énergie cinétique nulle.', 'à vitesse nulle, Ec = 0.'],
    allure: ['L’allure', 'parabole : de plus en plus raide.', 'Ec dépend du carré de la vitesse : ce n’est pas une droite.'],
    fin: ['À 4 m·s⁻¹', 'environ 8 J.', 'Ec = ½ × 1 × 4² = 8 J.'],
  },
});

export const PARI_PENDULE = pari({
  cle: 'phy-pendule-pari', xMax: 2, yMax: 3.5, pasX: 0.5, pasY: 0.5, nomX: 'longueur (m)', nomY: 'période', unY: 's', unX: 'm', plage: 'de 0 à 2 m',
  reference: l => 2 * Math.PI * Math.sqrt(l / 9.81), ecart: 0.25, lecture: (x, y) => `${v(x)} m : ${v(y, 2)} s`,
  conclusion: 'T = 2π √(L / g) : la période croît avec la longueur, mais de moins en moins vite. Il faut quadrupler L pour doubler T.',
  txt: {
    depart: ['Longueur nulle', 'période nulle.', 'quand L tend vers 0, la période tend vers 0.'],
    allure: ['L’allure', 'monte vite au début puis s’aplatit (racine carrée).', 'T varie comme la racine carrée de L : ce n’est pas une droite.'],
    fin: ['À 2 m', 'environ 2,8 s.', 'T = 2π √(2 / 9,81) ≈ 2,84 s.'],
  },
});

export const PARI_SOLUBILITE = pari({
  cle: 'phy-nitrate-pari', xMax: 80, yMax: 200, pasX: 20, pasY: 40, nomX: 'température (°C)', nomY: 'solubilité', unY: 'g/100 g d’eau', unX: '°C', plage: 'de 0 à 80 °C',
  reference: T => 13 + 0.6 * T + 0.018 * T * T, ecart: 14, lecture: (x, y) => `${Math.round(x)} °C : ${Math.round(y)} g`,
  conclusion: 'La solubilité du nitrate de potassium augmente de plus en plus vite avec la température : c’est ce qui permet la cristallisation par refroidissement.',
  txt: {
    depart: ['À 0 °C', 'environ 13 g pour 100 g d’eau.', 'à 0 °C on dissout environ 13 g dans 100 g d’eau, pas zéro.'],
    allure: ['L’allure', 'courbe de plus en plus raide.', 'la solubilité croît de plus en plus vite : la courbe se redresse.'],
    fin: ['À 80 °C', 'environ 175 g.', 'à 80 °C on dissout environ 175 g dans 100 g d’eau.'],
  },
});

export const PARI_FILM = pari({
  cle: 'phy-film-pari', xMax: 100, yMax: 130, pasX: 20, pasY: 20, nomX: 'extrait sec volumique (%)', nomY: 'épaisseur sèche', unY: 'µm', unX: '%', plage: 'de 0 à 100 %',
  reference: x => 1.2 * x, ecart: 8, lecture: (x, y) => `${Math.round(x)} % : ${Math.round(y)} µm`,
  conclusion: 'e(sèche) = e(humide) × extrait sec volumique : à épaisseur humide fixée, l’épaisseur sèche est proportionnelle à l’extrait sec.',
  txt: {
    depart: ['Sans matière sèche', 'aucun film.', 'sans extrait sec, il ne reste rien après séchage.'],
    allure: ['L’allure', 'une droite.', 'l’épaisseur sèche est proportionnelle à l’extrait sec : droite.'],
    fin: ['À 100 %', '120 µm, comme le film humide.', 'à 100 % rien ne s’évapore : on garde 120 µm.'],
  },
});
