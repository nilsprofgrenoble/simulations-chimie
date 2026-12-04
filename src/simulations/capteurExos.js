// Exercices ANA, VAL et S'APP de la simulation 372 « Mesurer avec un capteur : caractéristique et sensibilité » (première STL, SPCL, Instrumentation). Préfixe : capt-.
// Capacités visées (jamais affichées) : identifier les grandeurs d'entrée et de sortie d'un capteur ; exploiter une caractéristique de transfert ;
// définir et estimer la sensibilité ; évaluer la grandeur d'entrée à partir de la sortie et relier les incertitudes-types par la sensibilité.
// Situations propres au site (aucune situation du Moodle : pas de Pt100, de thermistance, de thermocouple ni de chauffage domestique).
const DOM = 'Capteur : caractéristique et sensibilité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');

export const CAPT_ANA = [
  { id: 'capt-ana-entree', domaine: DOM, titre: 'Entrée et sortie d’un microphone',
    enonce: 'Un microphone reçoit des variations de pression de l’air et fournit une tension, avec une sensibilité constante (fonctionnement linéaire). L’amplitude des variations de pression qu’il reçoit double, sans changer de fréquence.', q: 'Que devient l’amplitude de la tension qu’il fournit ?', options: [
      V('elle double aussi', 'La tension de sortie est l’image de la pression d’entrée : avec une sensibilité constante, elles varient dans le même rapport.'),
      F('elle ne change pas : la tension dépend du microphone, pas du son', 'Le microphone est justement un capteur : sa sortie suit la grandeur d’entrée qu’il reçoit.'),
      F('elle est divisée par deux, car la sortie s’oppose à l’entrée', 'Une sensibilité positive et constante signifie que la sortie varie dans le même sens que l’entrée.'),
      F('c’est la fréquence de la tension qui double, pas son amplitude', 'La fréquence de la tension est celle du son, qui n’a pas changé ; seule l’amplitude varie.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la pression est l’entrée, la tension la sortie : elles sont proportionnelles', 'Pour un capteur linéaire, la sortie est proportionnelle à l’entrée, avec la sensibilité comme coefficient.'),
      F('la tension est la grandeur d’entrée, la pression la grandeur de sortie', 'C’est l’inverse : le capteur reçoit la pression et fournit la tension.'),
      F('la tension de sortie ne dépend que de l’oscilloscope qui la visualise', 'L’oscilloscope ne fait que lire la tension : il ne fixe pas son amplitude.'),
    ] } },
  { id: 'capt-ana-affine', domaine: DOM, titre: 'Un niveau qui double',
    enonce: 'Un capteur de niveau d’eau a pour caractéristique U = 0,40 × h + 0,50, avec h la hauteur d’eau en mètres et U la tension de sortie en volts, sur son étendue de mesure (de 0 à 10 m).', q: 'Quand la hauteur d’eau double, que fait la tension U ?', options: [
      F('elle double exactement, comme la hauteur d’eau', 'On a pris U proportionnelle à h : ce serait vrai pour une droite passant par l’origine, mais ici b = 0,50 V n’est pas nul.'),
      F('elle ne change pas, car la sensibilité reste la même', 'Confusion entre la sensibilité, qui est constante, et la tension de sortie, qui varie avec h.'),
      V('elle augmente sans doubler (relation affine)', 'U = 0,40 × h + 0,50 : doubler h double seulement le terme 0,40 × h, pas les 0,50 V.'),
      F('elle diminue, car la sortie s’oppose à l’entrée', 'La sensibilité est positive : U augmente quand h augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seul le terme 0,40 × h double, pas les 0,50 V', 'La caractéristique est une droite qui ne passe pas par l’origine.'),
      F('une sortie de capteur est toujours proportionnelle à l’entrée', 'Seule une droite passant par l’origine est proportionnelle : ici l’ordonnée à l’origine n’est pas nulle.'),
      F('la sensibilité du capteur diminue quand la hauteur augmente', 'La sensibilité est le coefficient directeur de la droite : elle est constante sur l’étendue de mesure.'),
    ] } },
  { id: 'capt-ana-sensible', domaine: DOM, titre: 'Deux capteurs de pression',
    enonce: 'On trace la caractéristique U = f(P) de deux capteurs de pression sur le même graphique : la droite du capteur 1 est deux fois plus pentue que celle du capteur 2. Les deux sont branchés sur le même voltmètre.', q: 'Lequel donne la plus petite incertitude-type sur la pression déduite ?', options: [
      V('le capteur 1, qui est le plus sensible', 'u(P) = frac(u(U)|sensibilité) : une sensibilité deux fois plus grande divise u(P) par deux.'),
      F('le capteur 2, dont la droite est la moins pentue', 'Avec une faible pente, une même incertitude sur U se traduit par une grande incertitude sur P.'),
      F('aucun des deux : ils ont le même voltmètre, donc la même incertitude', 'Même u(U), mais u(P) dépend aussi de la sensibilité du capteur.'),
      F('le capteur dont l’ordonnée à l’origine est la plus grande', 'L’ordonnée à l’origine ne joue aucun rôle dans u(P).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’incertitude sur P s’obtient en divisant u(U) par la sensibilité', 'À u(U) égal, plus la sensibilité est grande, plus u(P) est petite.'),
      F('une droite très pentue varie trop vite : elle est moins précise', 'Une forte pente est un avantage : une même variation de P donne un grand écart de tension.'),
      F('l’incertitude sur P ne dépend que du voltmètre utilisé pour lire U', 'Le voltmètre fixe u(U), mais la sensibilité du capteur intervient pour passer de u(U) à u(P).'),
    ] } },
  { id: 'capt-ana-sature', domaine: DOM, titre: 'Un capteur de distance hors de son étendue',
    enonce: 'Un capteur de distance à ultrasons a une étendue de mesure de 0,2 m à 4 m : sur cette étendue, sa tension de sortie est une fonction affine de la distance. Au-delà de 4 m, sa sortie reste presque bloquée à sa valeur maximale. On éloigne le capteur et on le place à 6 m d’un mur.', q: 'Que peut-on conclure de la tension lue ?', options: [
      F('la distance, en prolongeant la droite au-delà de 4 m', 'On a prolongé la droite hors de l’étendue : la sortie sature, la droite ne s’applique plus.'),
      F('une distance de 4 m exactement, la valeur limite', 'La sortie bloquée dit seulement que la distance dépasse environ 4 m, pas qu’elle vaut 4 m.'),
      F('une distance plus petite, car la sortie diminue', 'La sortie ne diminue pas : elle reste presque constante.'),
      V('que le mur est hors de l’étendue de mesure', 'Hors étendue, une même tension correspond à de nombreuses distances : on ne peut pas mesurer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('au-delà de 4 m, la sortie ne varie plus avec la distance', 'Sans variation de la sortie, on ne peut pas remonter à la grandeur d’entrée.'),
      F('la caractéristique affine se prolonge au-delà de l’étendue de mesure', 'L’étendue de mesure est précisément le domaine où la caractéristique affine est valable.'),
      F('l’étendue de mesure dépend du voltmètre qui lit la tension', 'L’étendue de mesure est une propriété du capteur, pas du voltmètre.'),
    ] } },
];

export const CAPT_VAL = [
  P({ id: 'capt-val-rapport', domaine: DOM, niveau: 2, titre: 'Une sensibilité calculée avec un seul point', plausible: false,
    enonce: 'La caractéristique d’un capteur de pression est une droite qui passe par les points (40 kPa ; 1,40 V) et (100 kPa ; 3,80 V). Un élève calcule la sensibilité ainsi : frac(1,40 V|40 kPa) = 0,035 V/kPa.',
    reperes: [['Pression atmosphérique', 'environ 100 kPa'], ['Ordre de grandeur de la sensibilité d’un tel capteur', 'quelques centièmes de V/kPa']],
    estimation: { q: 'Entre les deux points, la tension augmente de combien de volts pour combien de kilopascals ? Quelle sensibilité attend-on à peu près ?', aide: 'La sensibilité est la variation de la tension pour une variation de 1 kPa.', conclusion: 'La tension augmente de 2,40 V pour 60 kPa, soit 0,040 V/kPa : la valeur annoncée (0,035) est trop faible, elle n’est pas plausible.', options: [
      V('environ 0,04 V/kPa', 'La sensibilité est le coefficient directeur : frac(3,80 − 1,40|100 − 40) = 0,040 V/kPa.'),
      F('environ 0,035 V/kPa', 'Cela divise la tension d’un seul point par sa pression : la droite ne passe pas par l’origine.'),
      F('environ 25 kPa par volt', 'C’est l’inverse de la sensibilité : on aurait des kPa par volt, pas des volts par kPa.'),
    ] },
    ver: 'La sensibilité est le coefficient directeur : frac(ΔU|ΔP) = frac(3,80 − 1,40|100 − 40) = 0,040 V/kPa. Diviser U par P pour un seul point ne marche que si la droite passe par l’origine, ce qui n’est pas le cas ici.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a calculé avec un seul point, sans les variations', 'La droite ne passe pas par l’origine : il faut deux points et leurs variations.'),
      F('il a inversé le calcul : il aurait dû diviser P par U', 'La sensibilité s’exprime en V/kPa : on divise la variation de tension par celle de pression.'),
      F('il aurait dû exprimer la sensibilité en kPa et non en V/kPa', 'La sensibilité a bien une unité de sortie par unité d’entrée, ici le volt par kilopascal.'),
    ] }),
  P({ id: 'capt-val-incert', domaine: DOM, niveau: 2, titre: 'Incertitude sur une humidité', plausible: false,
    enonce: 'Un capteur d’humidité a une sensibilité de 30 mV par % d’humidité relative. Le voltmètre qui lit sa tension donne u(U) = 6 mV. Un élève annonce une incertitude-type sur l’humidité de u(HR) = 180 %.',
    reperes: [['Humidité relative d’une pièce', 'entre 30 % et 70 %'], ['Humidité relative maximale', '100 %']],
    estimation: { q: 'Une incertitude de 6 mV sur la tension représente quelle incertitude sur l’humidité, sachant que 1 % d’humidité correspond à 30 mV ?', aide: 'Combien de pour cent d’humidité représentent 6 mV, quand 30 mV correspondent à 1 % ?', conclusion: '6 mV représentent un cinquième de 1 %, soit 0,2 % : annoncer 180 % pour une humidité comprise entre 0 et 100 % n’est pas plausible.', options: [
      V('de l’ordre de 0,2 %', '6 mV sont bien plus petits que 30 mV : l’incertitude est une fraction de 1 %.'),
      F('de l’ordre de 5 %', 'Cela correspondrait à 150 mV : on a mal converti les millivolts en %.'),
      F('de l’ordre de 180 %', 'Cela multiplie 6 mV par 30 mV/% au lieu de diviser.'),
    ] },
    ver: 'u(HR) = frac(u(U)|sensibilité) = frac(6 mV|30 mV/%) = 0,2 %. L’élève a multiplié au lieu de diviser : 6 × 30 = 180, une valeur absurde pour une humidité comprise entre 0 et 100 %.',
    q2: 'D’où vient l’erreur ?',
    options: [
      F('il a oublié de convertir les millivolts en volts', 'Les deux grandeurs sont en mV : le résultat est en %, sans conversion.'),
      V('il a multiplié u(U) par la sensibilité au lieu de diviser', 'Pour revenir à l’entrée, on divise la variation de la sortie par la sensibilité.'),
      F('la sensibilité d’un capteur n’intervient pas dans l’incertitude', 'L’incertitude sur l’entrée se déduit de celle sur la sortie par la sensibilité.'),
    ] }),
  P({ id: 'capt-val-niveau-ok', domaine: DOM, niveau: 1, titre: 'Hauteur d’eau déduite d’une tension', plausible: true,
    enonce: 'Un capteur de niveau a pour caractéristique U = 0,40 × h + 0,50 (h en m, U en V) sur son étendue de mesure, de 0 à 10 m. Il délivre U = 2,90 V. Une technicienne annonce une hauteur d’eau h = 6,0 m.',
    reperes: [['Hauteur d’un étage d’immeuble', 'environ 3 m'], ['Hauteur d’une piscine', 'environ 1,5 m']],
    estimation: { q: 'À 0 m, le capteur délivre 0,50 V, puis 0,40 V de plus par mètre. Pour 2,90 V, quelle hauteur attend-on à peu près ?', aide: 'Retirez d’abord les 0,50 V présents à hauteur nulle.', options: [
      V('environ 6 m', 'Il reste 2,40 V à répartir à 0,40 V par mètre : 6,0 m.'),
      F('environ 7 m', 'C’est le résultat si l’on divise 2,90 V par 0,40 V/m sans retirer les 0,50 V de la tension à hauteur nulle.'),
      F('environ 1,2 m', 'Cela revient à multiplier 2,90 V par 0,40 : la sensibilité divise la tension, elle ne la multiplie pas.'),
    ] },
    ver: 'h = frac(U − 0,50|0,40) = frac(2,40|0,40) = 6,0 m, dans l’étendue de mesure. L’annonce est plausible.',
    q2: 'Comment retrouve-t-on cette hauteur ?',
    options: [
      V('on retire 0,50 V puis on divise par la sensibilité', 'h = frac(U − 0,50|0,40) = 6,0 m.'),
      F('on divise directement la tension par la sensibilité 0,40 V/m', 'frac(2,90|0,40) = 7,3 m : on oublie l’ordonnée à l’origine.'),
      F('on multiplie la tension par la sensibilité, puis on ajoute 0,50', 'C’est le calcul inverse, qui donne une tension et non une hauteur.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const CAPT_SAPP = [
  {
    id: 'capt-sapp-sens', domaine: DOM, titre: 'Sensibilité d’un capteur d’humidité', noms: ['Sensibilité du capteur', 'Humidité déduite d’une tension'],
    gen: () => { const s = tire([20, 25, 30, 40]), b = tire([0.2, 0.4, 0.5]), h1 = tire([20, 30]), h2 = tire([70, 80]), h = tire([45, 50, 55, 60]); return { s, b, h1, h2, u1: b + s * h1 / 1000, u2: b + s * h2 / 1000, u: b + s * h / 1000, h, T: tire([19, 21, 23]) }; },
    build: epure((p, q) => {
      const tokens = {
        u1: tok(`${nbf(p.u1, 2)} V`, 'Tension pour la première humidité', p.u1, 'V'), u2: tok(`${nbf(p.u2, 2)} V`, 'Tension pour la seconde humidité', p.u2, 'V'),
        h1: tok(`${p.h1} %`, 'Première humidité relative', p.h1, '%'), h2: tok(`${p.h2} %`, 'Seconde humidité relative', p.h2, '%'),
        s: tok(`${p.s} mV/%`, 'Sensibilité du capteur', p.s / 1000, 'V/%'), b: tok(`${nbf(p.b, 2)} V`, 'Tension pour une humidité nulle', p.b, 'V'), u: tok(`${nbf(p.u, 2)} V`, 'Tension mesurée', p.u, 'V'),
        T: tok(`${p.T} °C`, 'Température de la salle', p.T, '°C'), al: tok('5 V', 'Tension d’alimentation du capteur', 5, 'V'),
      };
      const raisons = { T: 'La température de la salle ne sert pas au calcul : le capteur est utilisé dans les conditions de son étalonnage.', al: 'La tension d’alimentation fait fonctionner le capteur mais n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['sensibilité = frac(ΔU|ΔHR)'], texte: ['Dans une salle à ', T('T'), ', un capteur d’humidité alimenté sous ', T('al'), ' délivre ', T('u1'), ' pour une humidité relative de ', T('h1'), ' et ', T('u2'), ' pour ', T('h2'), '. Sa caractéristique est affine. Quelle est sa sensibilité ?'], utiles: ['u1', 'u2', 'h1', 'h2'],
          raisons, cherche: { bonne: 'La sensibilité du capteur (variation de U pour 1 % d’humidité)', faux: ['L’humidité relative de la salle', 'La tension pour une humidité nulle', 'La tension d’alimentation du capteur'] }, manque: null, solution: { txt: 'sensibilité = frac(U₂ − U₁|HR₂ − HR₁)', val: p.s / 1000, u: 'V/%' } }
        : { tokens, derivees: ['U = sensibilité × HR + b'], texte: ['Un capteur d’humidité alimenté sous ', T('al'), ' a une sensibilité de ', T('s'), ' et délivre ', T('b'), ' pour une humidité nulle. Dans une salle à ', T('T'), ', il délivre ', T('u'), '. Quelle est l’humidité relative de la salle ?'], utiles: ['s', 'b', 'u'],
          raisons, cherche: { bonne: 'L’humidité relative de la salle (en %)', faux: ['La sensibilité du capteur', 'La température de la salle', 'La tension délivrée par le capteur'] }, manque: null, solution: { txt: 'HR = frac(U − b|sensibilité)', val: p.h, u: '%' } };
    }),
  },
  {
    id: 'capt-sapp-incert', domaine: DOM, titre: 'Incertitude sur une distance mesurée', noms: ['Incertitude-type sur la distance', 'Choix du capteur le plus précis'],
    gen: () => { const s = tire([0.5, 1.0, 1.2]), uU = tire([5, 10, 20]), s2 = tire([0.25, 0.4]); return { s, uU, s2, d: tire([1.2, 1.8, 2.5]), res: tire([1, 10]) }; },
    build: epure((p, q) => {
      const tokens = {
        s: tok(`${nbf(p.s, 1)} V/m`, 'Sensibilité du capteur', p.s, 'V/m'), uU: tok(`${p.uU} mV`, 'Incertitude-type sur la tension', p.uU / 1000, 'V'),
        s2: tok(`${nbf(p.s2, 2)} V/m`, 'Sensibilité du second capteur', p.s2, 'V/m'), d: tok(`${nbf(p.d, 1)} m`, 'Distance mesurée', p.d, 'm'),
        res: tok(`${p.res} mV`, 'Résolution de l’afficheur', p.res / 1000, 'V'), et: tok('0,2 à 4 m', 'Étendue de mesure des capteurs', 4, 'm'),
      };
      const raisons = { d: 'La valeur de la distance ne change pas u(d) tant qu’on reste dans le domaine affine.', res: 'La résolution est déjà prise en compte dans u(U).', et: 'L’étendue de mesure confirme que la mesure est possible, mais n’intervient pas dans le calcul.' };
      return q === 0
        ? { tokens, derivees: ['u(d) = frac(u(U)|sensibilité)'], texte: ['Un capteur de distance à ultrasons, d’étendue de mesure ', T('et'), ', a une sensibilité de ', T('s'), '. Il mesure une distance de ', T('d'), '. Le voltmètre (afficheur de résolution ', T('res'), ') donne une incertitude-type sur la tension de ', T('uU'), '. Quelle est l’incertitude-type sur la distance ?'], utiles: ['s', 'uU'],
          raisons, cherche: { bonne: 'L’incertitude-type sur la distance (en m)', faux: ['La distance mesurée par le capteur', 'La sensibilité du capteur', 'L’incertitude-type sur la tension'] }, manque: null, solution: { txt: 'u(d) = frac(u(U)|sensibilité)', val: p.uU / 1000 / p.s, u: 'm' } }
        : { tokens, derivees: ['u(d) = frac(u(U)|sensibilité)'], texte: ['Deux capteurs de distance, d’étendue de mesure ', T('et'), ', ont pour sensibilités ', T('s'), ' et ', T('s2'), '. Ils sont lus par le même voltmètre, qui donne une incertitude-type sur la tension de ', T('uU'), '. Quelle est l’incertitude-type sur la distance avec le capteur le plus sensible ?'], utiles: ['s', 'uU'],
          raisons: { et: raisons.et, s2: 'Le second capteur, moins sensible, donne une incertitude plus grande : il n’est pas celui qu’on retient.' }, cherche: { bonne: 'L’incertitude-type sur la distance avec le capteur le plus sensible (en m)', faux: ['La sensibilité du capteur le moins sensible', 'La distance mesurée par les capteurs', 'L’incertitude-type sur la tension'] }, manque: null, solution: { txt: 'u(d) = frac(u(U)|sensibilité la plus grande)', val: p.uU / 1000 / p.s, u: 'm' } };
    }),
  },
];
