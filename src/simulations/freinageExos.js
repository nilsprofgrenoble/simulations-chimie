// Exercices ANA, VAL et S'APP de la simulation 260 « Distance de freinage : énergie cinétique et travail de la force de freinage ». Préfixe : dfr-.
// Capacités visées (jamais affichées) : théorème de l'énergie cinétique ; travail d'une force constante ; distance d'arrêt ∝ v², ∝ m, ∝ 1/F ; conversion km/h → m/s ; effet d'une pente.
const DOM = 'Distance de freinage : énergie cinétique et travail de la force de freinage';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const DFR_ANA = [
  { id: 'dfr-ana-vitesse', domaine: DOM, titre: 'Deux voitures, deux vitesses',
    enonce: 'Deux voitures identiques, aux freins identiques, roulent sur la même route horizontale : la première à 50 km/h, la seconde à 100 km/h. Chacune freine jusqu’à l’arrêt avec la même force de freinage constante.', q: 'Comment se comparent leurs distances d’arrêt ?', options: [
      F('celle de la seconde est 2 fois plus grande', 'Ce serait vrai si la distance était proportionnelle à la vitesse ; or c’est le carré de la vitesse qui intervient.'),
      F('elles sont égales : seuls les freins déterminent la distance', 'La force est la même, mais l’énergie cinétique à dissiper dépend de la vitesse.'),
      V('la distance de la seconde est 4 fois plus grande', 'Théorème de l’énergie cinétique : d = ½ frac(m v²|F). La distance est proportionnelle au carré de la vitesse : doubler la vitesse multiplie d par 4.'),
      F('celle de la seconde est 8 fois plus grande', 'L’énergie cinétique est proportionnelle à v², pas à v³.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’énergie cinétique à dissiper est proportionnelle à v² et le travail de freinage est F × d', '0 − ½ m v² = − F × d donne d proportionnelle à v² : vitesse doublée, énergie quadruplée, distance quadruplée.'),
      F('la voiture met deux fois plus de temps à s’arrêter, donc elle parcourt deux fois plus de distance', 'La durée double bien, mais la vitesse moyenne double aussi : la distance parcourue est multipliée par 2 × 2 = 4.'),
      F('à force constante, la distance ne dépend pas de la vitesse de départ', 'Pour la même force, il faut une distance plus longue pour dissiper une énergie cinétique plus grande.'),
    ] } },
  { id: 'dfr-ana-masse', domaine: DOM, titre: 'Distance d’arrêt d’un camion chargé',
    enonce: 'Un camion a une masse 4 fois plus grande qu’une voiture. Les deux roulent à la même vitesse sur une route horizontale et freinent avec la même force de freinage constante.', q: 'Comment se compare la distance d’arrêt du camion à celle de la voiture ?', options: [
      F('elle est 2 fois plus grande, car la masse intervient en racine carrée', 'Aucune racine carrée n’intervient : d est proportionnelle à m.'),
      F('elle est égale, car la vitesse et la force sont les mêmes', 'Les deux véhicules n’ont pas la même énergie cinétique : le plus lourd en a 4 fois plus.'),
      V('elle est 4 fois plus grande : 4 fois plus d’énergie à dissiper', 'd = ½ frac(m v²|F) : à v et F fixés, d est proportionnelle à la masse.'),
      F('elle est 16 fois plus grande, car la masse intervient au carré', 'La masse n’est pas au carré dans Ec = ½ m v² : c’est la vitesse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un camion plus lourd est plus freiné par l’air, donc il s’arrête sur une distance plus courte', 'Les frottements de l’air sont négligeables ici : c’est la force de freinage qui arrête le véhicule.'),
      V('l’énergie cinétique est proportionnelle à la masse, la force de freinage est la même', 'Quatre fois plus d’énergie à dissiper avec la même force : le travail F × d doit être 4 fois plus grand, donc d aussi.'),
      F('la force de freinage est proportionnelle à la masse, donc les distances sont égales', 'L’énoncé précise que la force de freinage est la même pour les deux véhicules.'),
    ] } },
  { id: 'dfr-ana-pente', schema: { type: 'deuxReliefs' }, domaine: DOM, titre: 'Freiner dans une montée',
    enonce: 'Une voiture roule à vitesse donnée et freine avec une force de freinage constante, d’abord sur une route horizontale, puis dans une montée, à la même vitesse et avec la même force.', q: 'Comment se compare la distance d’arrêt dans la montée à celle sur route horizontale ?', options: [
      F('elle est plus grande : la route inclinée augmente la distance', 'L’inclinaison, en montée, ajoute un travail résistant du poids : elle raccourcit la distance.'),
      V('plus petite : le poids s’oppose au mouvement et aide à freiner', 'Dans une montée, le travail du poids est résistant : il s’ajoute à celui de la force de freinage. L’énergie cinétique s’épuise sur une distance plus courte.'),
      F('elle est identique : le poids est perpendiculaire à la route', 'Sur une route inclinée, le poids n’est plus perpendiculaire au déplacement : il a une composante le long de la route.'),
      F('elle est plus grande car le moteur doit lutter contre la pente', 'On suppose qu’il n’y a pas de force motrice pendant le freinage.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('en montée la voiture a moins d’énergie cinétique au départ', 'La vitesse de départ est la même : l’énergie cinétique à dissiper est la même.'),
      F('le poids est perpendiculaire à la route, donc il ne travaille jamais', 'Le poids n’est perpendiculaire qu’à une route horizontale : dans une montée, il s’oppose au déplacement et son travail est résistant.'),
      V('deux travaux résistants, le freinage et le poids, épuisent l’énergie cinétique', '0 − Ec = − F × d + W(P) avec W(P) < 0 : la distance nécessaire est plus courte.'),
    ] } },
];

export const DFR_VAL = [
  P({ id: 'dfr-val-conv', domaine: DOM, niveau: 1, titre: 'Une distance d’arrêt calculée en km/h', plausible: false,
    enonce: 'Un élève calcule : « Une voiture de 1 000 kg roule à 90 km/h et freine avec une force constante de 8 000 N. d = ½ × frac(m × v²|F) = ½ × frac(1 000 × 90²|8 000) ≈ 506 m. »',
    reperes: [['Un terrain de football', 'environ 100 m de long'], ['Un autobus', 'environ 12 m de long']],
    estimation: { q: 'Une voiture roulant à 90 km/h freine à fond jusqu’à l’arrêt. Quelle distance parcourt-elle à peu près pendant ce freinage ?', aide: 'Compare avec un terrain de football : la voiture s’arrête-t-elle avant d’en avoir parcouru plusieurs ?', conclusion: 'Une voiture qui freine à fond depuis 90 km/h s’arrête en quelques dizaines de mètres. Les 506 m annoncés font plus de cinq terrains de football : l’affirmation n’est pas plausible.', options: [
      F('environ 5 m, moins que la longueur de la voiture', 'À 90 km/h la voiture a une énergie cinétique considérable : elle ne s’arrête pas sur une distance si courte.'),
      F('environ 500 m, plus de cinq terrains de football', 'Aucune voiture n’a besoin d’une telle distance pour freiner à fond depuis 90 km/h : quelques dizaines de mètres suffisent.'),
      V('quelques dizaines de mètres, un demi-terrain de football', 'Avec une décélération de 8 m/s² environ, d ≈ frac(25²|2 × 8) ≈ 40 m.'),
    ] },
    ver: 'La vitesse doit être convertie en m/s : 90 km/h = 25 m/s. Alors d = ½ × frac(1 000 × 25²|8 000) ≈ 39 m. Une distance de 506 m n’est pas plausible pour une voiture.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié que la distance est proportionnelle à la masse', 'La masse apparaît bien dans son calcul.'),
      F('il a utilisé la mauvaise formule : il fallait v au lieu de v²', 'La formule d = ½ frac(m v²|F) est la bonne : l’erreur porte sur l’unité de v.'),
      V('il n’a pas converti la vitesse de km/h en m/s dans son calcul', 'v = frac(90|3,6) = 25 m/s ; avec la valeur en km/h le résultat est environ 13 fois trop grand.'),
    ] }),
  P({ id: 'dfr-val-cycliste', domaine: DOM, niveau: 2, titre: 'Un cycliste qui freine', plausible: true,
    enonce: 'Un élève calcule : « Un cycliste et son vélo ont une masse de 90 kg et roulent à 18 km/h. Ils freinent avec une force constante de 300 N : d = ½ × frac(90 × 5²|300) ≈ 3,8 m. »',
    reperes: [['Longueur d’une voiture', 'environ 4 m'], ['Un piéton qui marche vite', 'avance de 1,5 m chaque seconde']],
    estimation: { q: 'Un cycliste roulant à 18 km/h (5 m/s) freine franchement jusqu’à l’arrêt. Quelle distance attend-on à peu près ?', aide: 'À 5 m/s, un cycliste avance de 5 m chaque seconde. S’arrête-t-il en moins d’une seconde, ou en plusieurs secondes ?', conclusion: 'Un cycliste qui freine franchement s’arrête en quelques mètres, de l’ordre de la longueur d’une voiture : 3,8 m est plausible.', options: [
      F('une trentaine de mètres, comme une voiture roulant à 90 km/h', 'À 18 km/h, la vitesse est cinq fois plus petite qu’à 90 km/h et l’énergie cinétique 25 fois plus petite : la distance l’est aussi.'),
      V('quelques mètres, de l’ordre de la longueur d’une voiture', 'En freinant franchement, un cycliste s’arrête en une ou deux secondes, soit quelques mètres.'),
      F('moins de 50 cm', 'À 5 m/s, le cycliste avance de 5 m chaque seconde : il ne peut pas s’arrêter en moins d’un demi-mètre sans choc violent.'),
    ] },
    ver: 'La vitesse a été convertie (frac(18|3,6) = 5,0 m/s) : Ec = ½ × 90 × 5² ≈ 1 125 J, d = frac(1 125|300) ≈ 3,8 m. Le résultat est de l’ordre de grandeur attendu : l’élève a raison.',
    q2: 'Que deviendrait la distance si le cycliste roulait à 36 km/h, avec la même force ?',
    options: [
      F('environ 7,5 m, soit 2 fois plus', 'La distance est proportionnelle au carré de la vitesse, pas à la vitesse.'),
      F('environ 3,8 m : la distance ne dépend pas de la vitesse', 'L’énergie cinétique à dissiper augmente avec la vitesse.'),
      V('environ 15 m : la distance est 4 fois plus grande', 'La vitesse double : la distance est multipliée par 4.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const sep = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const DFR_SAPP = [
  {
    id: 'dfr-sapp-arret', domaine: DOM, titre: 'Voiture qui freine : énergie cinétique et distance de freinage', noms: ['Énergie cinétique de la voiture avant le freinage', 'Distance parcourue pendant le freinage'],
    gen: () => { let p; do { p = { m: tire([800, 1000, 1200, 1500]), v: tire([36, 54, 72, 90]), F: tire([5000, 6000, 8000]), L: tire([3.8, 4.2, 4.6]), tr: tire([0.8, 1.0, 1.2]) }; } while (p.F / p.m > 8.5); return p; },
    build: epure((p, q) => {
      const v = p.v / 3.6, Ec = 0.5 * p.m * v * v;
      const tokens = {
        m: tok(`${sep(p.m)} kg`, 'Masse de la voiture', p.m, 'kg'),
        v: tok(`${p.v} km/h`, 'Vitesse de la voiture au début du freinage', p.v, 'km/h'),
        F: tok(`${sep(p.F)} N`, 'Valeur de la force de freinage', p.F, 'N'),
        L: tok(`${String(p.L).replace('.', ',')} m`, 'Longueur de la voiture', p.L, 'm'),
        tr: tok(`${String(p.tr).replace('.', ',')} s`, 'Temps de réaction du conducteur', p.tr, 's'),
      };
      const debut = ['Une voiture de masse ', T('m'), ' et de longueur ', T('L'), ' roule à la vitesse ', T('v'), ' sur une route droite et horizontale. Le conducteur a un temps de réaction de ', T('tr'), ' ; il freine ensuite jusqu’à l’arrêt avec une force constante de valeur ', T('F'), '. '];
      if (q === 0) return { tokens, derivees: ['v (en m/s) = frac(v (en km/h)|3,6)', 'Ec = ½ × m × v²'], texte: [...debut, 'Quelle est l’énergie cinétique de la voiture avant le freinage, en joules ?'], utiles: ['m', 'v'],
        raisons: { F: 'La force de freinage ne sert pas pour une énergie cinétique.', L: 'La longueur de la voiture ne joue aucun rôle ici.', tr: 'Le temps de réaction concerne l’avant-freinage : il ne change pas l’énergie cinétique.' },
        cherche: { bonne: 'L’énergie cinétique de la voiture avant le freinage (en J)', faux: ['Le travail de la force de freinage (en J)', 'La distance parcourue pendant le freinage (en m)', 'La durée du freinage (en s)'] },
        manque: null, solution: { txt: 'Ec = ½ × m × v² avec v en m/s', val: Ec, u: 'J' } };
      return { tokens, derivees: ['v (en m/s) = frac(v (en km/h)|3,6)', 'ΔEc = somme des travaux : 0 − Ec = − F × d', 'd = frac(Ec|F)'], texte: [...debut, 'Quelle distance parcourt-elle pendant le freinage, en mètres ?'], utiles: ['m', 'v', 'F'],
        raisons: { L: 'La longueur de la voiture ne joue aucun rôle dans la distance de freinage.', tr: 'Le temps de réaction est écoulé avant que le freinage commence : on ne demande ici que la distance pendant le freinage.' },
        cherche: { bonne: 'La distance parcourue pendant le freinage (en m)', faux: ['La durée du freinage (en s)', 'L’énergie dissipée par les freins (en J)', 'La vitesse de la voiture à mi-distance (en m/s)'] },
        manque: null, solution: { txt: 'd = ½ × frac(m × v²|F)', val: Ec / p.F, u: 'm' } };
    }),
  },
  {
    id: 'dfr-sapp-force', domaine: DOM, titre: 'S’arrêter avant l’obstacle : force de freinage nécessaire', noms: ['Énergie cinétique à dissiper', 'Force de freinage minimale'],
    gen: () => { let p; do { p = { m: tire([800, 1000, 1200]), v: tire([10, 15, 20, 25]), D: tire([20, 30, 40, 50]), tr: tire([0.8, 1.0, 1.2]), Pm: tire([60, 75, 90]) }; } while (p.v * p.v / (2 * p.D) > 8); return p; },
    build: epure((p, q) => {
      const Ec = 0.5 * p.m * p.v * p.v;
      const tokens = {
        m: tok(`${sep(p.m)} kg`, 'Masse du véhicule', p.m, 'kg'),
        v: tok(`${p.v} m/s`, 'Vitesse du véhicule au début du freinage', p.v, 'm/s'),
        D: tok(`${p.D} m`, 'Distance disponible pour s’arrêter', p.D, 'm'),
        tr: tok(`${String(p.tr).replace('.', ',')} s`, 'Temps de réaction du conducteur', p.tr, 's'),
        Pm: tok(`${p.Pm} kW`, 'Puissance du moteur', p.Pm, 'kW'),
      };
      const debut = ['Un véhicule de masse ', T('m'), ' et de moteur de puissance ', T('Pm'), ' roule à la vitesse ', T('v'), ' sur une route droite et horizontale. Le conducteur a un temps de réaction de ', T('tr'), '. Au moment où il commence à freiner, un obstacle est à ', T('D'), ' devant lui. '];
      if (q === 0) return { tokens, derivees: ['Ec = ½ × m × v²'], texte: [...debut, 'Quelle énergie cinétique les freins doivent-ils dissiper pour arrêter le véhicule, en joules ?'], utiles: ['m', 'v'],
        raisons: { D: 'La distance disponible ne sert pas pour calculer l’énergie cinétique.', tr: 'Le temps de réaction concerne l’avant-freinage : il ne change pas l’énergie à dissiper.', Pm: 'La puissance du moteur ne sert pas : le moteur ne participe pas au freinage.' },
        cherche: { bonne: 'L’énergie cinétique à dissiper (en J)', faux: ['La distance d’arrêt avec une force donnée (en m)', 'Le travail du poids pendant le freinage (en J)', 'La durée du freinage (en s)'] },
        manque: null, solution: { txt: 'Ec = ½ × m × v²', val: Ec, u: 'J' } };
      return { tokens, derivees: ['ΔEc = somme des travaux : 0 − Ec = − F × D', 'F = frac(Ec|D)'], texte: [...debut, 'Quelle force de freinage minimale permet de s’arrêter juste avant l’obstacle, en newtons ?'], utiles: ['m', 'v', 'D'],
        raisons: { tr: 'Le temps de réaction est déjà écoulé au début du freinage : il ne change pas la force nécessaire.', Pm: 'La puissance du moteur ne sert pas : on cherche la force des freins, pas celle du moteur.' },
        cherche: { bonne: 'La force de freinage minimale (en N)', faux: ['L’énergie cinétique du véhicule (en J)', 'La durée du freinage (en s)', 'La puissance développée par les freins (en W)'] },
        manque: null, solution: { txt: 'F = ½ × frac(m × v²|D)', val: Ec / p.D, u: 'N' } };
    }),
  },
];
