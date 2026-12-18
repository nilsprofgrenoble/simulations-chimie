// Exercices ANA, VAL et S'APP de la simulation 453 « Fabriquer un produit formulé : composition, ordre d’introduction, appareils » (BTS MC, Formulation).
// Préfixe : fpf-. Le REA est la famille « fpf-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Quelles sont les techniques de fabrication utilisées en formulation ? », texte exact) :
//   [FDS] « Exploiter les informations des fiches techniques et des fiches de sécurité des matières premières utilisées. »
//   [PRO] « Calculer les proportions massiques des matières premières à partir du cahier des charges. »
//   [MAT] « Utiliser le matériel usuel du laboratoire de formulation : mélangeur, broyeur, émulsionneur, malaxeur, disperseur, centrifugeuse… »
//   [ORD] « Déterminer l’ordre d’introduction des différents composants. » ; [CON] « Déterminer les conditions opératoires : température, pH, distribution granulométrique, viscosité… »
//   [CTR] « Mettre en œuvre des contrôles en cours de fabrication. » ; [FIC] « Rédiger une fiche de fabrication et un mode opératoire. »
// Situations et formules FICTIVES ; règles de bonne pratique usuelles.
import { presenter } from './presenter.js';

const DOM = 'Fabriquer un produit formulé';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const FPF_ANA = [
  // [MAT]
  { id: 'fpf-ana-appareil', domaine: DOM, titre: 'Une pommade très épaisse',
    ...presenter({ contexte: 'On doit incorporer 30 % d’oxyde de zinc en poudre dans une base de vaseline : le mélange forme une pâte très épaisse, qui ne coule pas.' }),
    q: 'Quel appareil convient le mieux ?', options: [
      F('Un émulsionneur rotor-stator', 'Il est fait pour disperser un liquide dans un autre, dans un milieu fluide.'),
      V('Un malaxeur', 'Il pétrit les pâtes très visqueuses.'),
      F('Une centrifugeuse de laboratoire', 'Elle sépare au lieu de mélanger.'),
      F('Un mélangeur à hélice', 'L’hélice tournerait dans un trou sans entraîner la pâte.'),
    ],
    justification: { q: 'Pourquoi une hélice ne convient-elle pas ?', options: [
      F('Elle chauffe beaucoup trop la pâte de vaseline', 'Ce n’est pas le problème principal.'),
      V('Elle n’entraîne pas une pâte qui ne coule pas', 'Il faut des pales qui raclent et pétrissent.'),
      F('Elle dissout la vaseline', 'Une hélice ne dissout rien.'),
    ] } },

  // [ORD]
  { id: 'fpf-ana-antimousse', domaine: DOM, titre: 'Une peinture pleine de bulles',
    ...presenter({ contexte: 'Une peinture à l’eau sort du disperseur pleine de bulles. L’opérateur avait prévu d’ajouter l’antimousse en fin de fabrication, avec l’épaississant.' }),
    q: 'Que corriger dans le mode opératoire ?', options: [
      F('Ajouter plus d’épaississant en fin de fabrication', 'Une peinture plus épaisse retiendrait davantage les bulles.'),
      F('Disperser encore plus vite', 'Une agitation plus forte entraîne encore plus d’air.'),
      V('Mettre l’antimousse avant la dispersion', 'Il doit être présent pendant l’agitation rapide, qui entraîne l’air.'),
    ],
    justification: { q: 'D’où vient l’air ?', options: [
      V('Du vortex de l’agitation rapide', 'La surface creusée aspire de l’air dans la pâte.'),
      F('Du dioxyde de titane qui libère un gaz', 'Le pigment ne libère pas de gaz.'),
      F('De l’eau de ville', 'L’eau ne contient pas autant d’air.'),
    ] } },

  // [CON] température
  { id: 'fpf-ana-cire', domaine: DOM, titre: 'Des grains de cire dans une crème',
    ...presenter({ contexte: 'Une crème contient de la cire d’abeille (fusion vers 63 °C). Les deux phases ont été chauffées à 50 °C seulement avant l’émulsification : la crème contient des grains.' }),
    q: 'Quelle condition opératoire corriger ?', options: [
      F('La vitesse de l’émulsionneur', 'Les grains viennent de la cire non fondue.'),
      V('La température des phases', 'Il faut dépasser la fusion de la cire, vers 70 à 75 °C.'),
      F('Le pH de la phase aqueuse', 'Il n’explique pas des grains de cire.'),
    ],
    justification: { q: 'Pourquoi chauffer aussi la phase aqueuse ?', options: [
      F('Pour stériliser l’eau', 'Ce n’est pas le but de cette étape.'),
      V('Pour que la cire ne refige pas au contact', 'Les deux phases doivent être à la même température.'),
      F('Pour évaporer une partie de l’eau de la phase aqueuse', 'On veut garder la formule.'),
    ] } },

  // [CTR]
  { id: 'fpf-ana-finesse', domaine: DOM, titre: 'La jauge montre 45 µm',
    ...presenter({ contexte: 'Après 10 minutes de dispersion d’une pâte pigmentaire, la jauge de finesse indique 45 µm ; la spécification est de 25 µm au plus.' }),
    q: 'Que faire ?', options: [
      V('Disperser encore, puis recontrôler', 'On ne passe à l’étape suivante qu’une fois la finesse conforme.'),
      F('Ajouter le latex et continuer', 'On ne pourra plus disperser après le latex.'),
      F('Ajouter de l’épaississant pour retenir les grains', 'Il ne réduit pas la taille des agglomérats.'),
    ],
    justification: { q: 'Et si la finesse ne descend plus après 30 minutes ?', options: [
      F('Augmenter fortement la vitesse au-delà de 30 m/s', 'On chaufferait la pâte sans gain.'),
      V('Passer au broyeur à billes', 'Il réduit la taille des grains eux-mêmes.'),
      F('Diluer la pâte avec de l’eau', 'Une pâte fluide se disperse moins bien.'),
    ] } },

  // [FDS]
  { id: 'fpf-ana-fds', domaine: DOM, titre: 'Peser l’ammoniaque',
    ...presenter({ contexte: 'La fiche de données de sécurité de l’ammoniaque à 25 % indique : corrosif pour la peau et les yeux, vapeurs irritantes, à manipuler sous hotte avec gants et lunettes.' }),
    q: 'Où l’ajouter dans la fabrication ?', options: [
      F('Au début, à la main, sans précaution', 'Le danger existe à tout moment.'),
      F('Au début, sur la paillasse, en pesant au-dessus de la cuve ouverte', 'Les vapeurs irritantes imposent la hotte.'),
      V('En fin de fabrication, sous hotte, avec gants et lunettes', 'La FDS fixe les précautions ; la fiche de fabrication les reprend.'),
    ],
    justification: { q: 'Pourquoi en fin de fabrication ?', options: [
      V('Pour ajuster le pH une fois tout ajouté', 'Le pH dépend des autres constituants.'),
      F('Parce qu’elle s’évapore complètement si on l’ajoute au début', 'Ce n’est pas la raison principale.'),
      F('Parce qu’elle sert d’antimousse', 'Ce n’est pas son rôle.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const FPF_VAL = [
  // [PRO]
  P({ id: 'fpf-val-masse', domaine: DOM, niveau: 1, titre: '120 g de liant pour 4 kg ?', plausible: false,
    ...presenter({ contexte: 'Une formule contient 30 % de liant. On prépare un lot de 4,0 kg.', suite: 'Un élève écrit : « m(liant) = frac(4 000|30) ≈ 133 g, disons 120 g. »' }),
    reperes: [['proportion', '30 %'], ['lot', '4,0 kg']],
    estimation: { q: '30 % de 4 000 g, c’est environ…', aide: 'Un tiers de 4 000 g fait environ 1 300 g.', conclusion: 'Environ 1 200 g : l’élève a divisé au lieu de multiplier.', options: [
      F('120 g', 'C’est 3 %.'),
      V('1 200 g', '0,30 × 4 000.'),
      F('12 000 g', 'Plus que le lot entier.'),
    ] },
    ver: 'm = frac(30|100) × 4 000 g = 1 200 g. La masse annoncée est 10 fois trop petite.',
    q2: 'Comment vérifier rapidement une fiche de pesée ?',
    options: [
      V('La somme des masses = masse du lot', 'Les proportions font 100 %.'),
      F('Comparer avec le prix des matières', 'Cela ne vérifie pas les masses.'),
      F('Peser deux fois le même constituant', 'Cela ne détecte pas l’erreur de calcul.'),
    ] }),

  // [MAT] vitesse
  P({ id: 'fpf-val-vitesse', domaine: DOM, niveau: 2, titre: 'Une turbine à 630 m/s ?', plausible: false,
    ...presenter({ contexte: 'Turbine de 5,0 cm de diamètre réglée à 4 000 tr/min.', suite: 'Un élève écrit : « v = π × 0,050 × 4 000 ≈ 630 m/s : bien trop vite ! »' }),
    reperes: [['D', '5,0 cm'], ['N', '4 000 tr/min']],
    estimation: { q: 'En tours par seconde, N vaut environ…', aide: '4 000 divisé par 60.', conclusion: 'Environ 67 tr/s : v = π × 0,050 × 67 ≈ 10 m/s.', options: [
      F('4 000 tr/s', 'Ce sont des tours par minute.'),
      V('67 tr/s', '4 000 / 60 ≈ 67.'),
      F('0,67 tr/s', 'Un facteur 100 en moins.'),
    ] },
    ver: 'v = π × D × N avec N en tr/s : v ≈ 10 m/s. L’élève a oublié de convertir les tours par minute ; en fait la turbine tourne trop lentement pour bien disperser.',
    q2: 'Que faire pour atteindre environ 20 m/s ?',
    options: [
      V('Doubler la vitesse de rotation', 'Vers 8 000 tr/min.'),
      F('Diviser la vitesse de rotation par deux', 'v diminuerait.'),
      F('Prendre une cuve plus haute et plus large', 'v ne dépend pas de la cuve.'),
    ] }),

  // [CTR] pH
  P({ id: 'fpf-val-ph', domaine: DOM, niveau: 1, titre: 'Un lot à pH 7,6 conforme ?', plausible: false,
    ...presenter({ contexte: 'Spécifications d’une peinture : pH 8,5 à 9,5 ; viscosité 2 500 à 4 500 mPa·s. Contrôles en fin de lot : pH 7,6 ; viscosité 3 100 mPa·s.', suite: 'Un opérateur conclut : « La viscosité est bonne, le lot est conforme. »' }),
    reperes: [['pH', '7,6 (spécification 8,5 à 9,5)'], ['viscosité', '3 100 mPa·s']],
    estimation: { q: 'Le pH est-il dans la spécification ?', aide: 'Comparez 7,6 à 8,5.', conclusion: 'Non : il est trop bas.', options: [
      F('Oui', '7,6 est inférieur à 8,5.'),
      V('Non, trop bas', 'Il manque probablement l’ammoniaque.'),
      F('Non, trop haut', 'Il est sous la borne basse.'),
    ] },
    ver: 'Un seul contrôle hors spécification suffit pour que le lot ne soit pas conforme. Il faut ajuster le pH (ammoniaque) puis recontrôler, et vérifier que la viscosité reste bonne.',
    q2: 'Que faire ?',
    options: [
      F('Livrer le lot tel quel', 'Il n’est pas conforme.'),
      V('Ajuster le pH puis recontrôler', 'Et noter la correction.'),
      F('Ajouter de l’épaississant pour compenser', 'La viscosité est déjà bonne.'),
    ] }),

  // [ORD] latex
  P({ id: 'fpf-val-latex', domaine: DOM, niveau: 1, titre: 'Gagner du temps avec le latex ?', plausible: false,
    ...presenter({ contexte: 'Fabrication d’une peinture à l’eau au disperseur.', suite: 'Un opérateur propose : « Mettons le latex avec les poudres, et dispersons tout ensemble à 6 000 tr/min : on gagnera du temps. »' }),
    reperes: [['proposition', 'latex pendant la dispersion rapide'], ['vitesse', '6 000 tr/min']],
    estimation: { q: 'Que fait un fort cisaillement à un latex ?', aide: 'Ce sont des particules de polymère stabilisées.', conclusion: 'Il peut les faire coaguler : des grains se forment.', options: [
      V('Il peut le faire coaguler', 'Des grains apparaissent.'),
      F('Il le rend plus brillant une fois sec', 'Ce n’est pas l’effet attendu.'),
      F('Rien du tout', 'Le latex est sensible au cisaillement.'),
    ] },
    ver: 'Le latex s’ajoute après la dispersion des poudres, à vitesse lente ; sinon il risque de coaguler et de former des grains.',
    q2: 'Quel est le bon ordre ?',
    options: [
      F('Latex, puis poudres', 'Même risque, et la pâte serait trop fluide.'),
      V('Poudres dispersées, puis latex à vitesse lente', 'C’est l’ordre habituel.'),
      F('Latex seul à 6 000 tr/min, puis les poudres dispersées', 'Il coagulerait.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const FPF_SAPP = [
  {
    id: 'fpf-sapp-donnees', domaine: DOM, titre: 'Fabrication : choisir les données utiles', noms: ['Masse d’un constituant à peser', 'Vitesse périphérique d’un disperseur'],
    gen: () => ({ lot: tire([1500, 2000, 2500]), p: tire([18, 22, 30]), rho: tire([1.3, 1.4]), prix: tire([4, 6]), visc: tire([3000, 3500]), D: tire([5, 6, 8]), N: tire([3000, 4500, 6000]), cuve: tire([2, 5]), min: tire([15, 20]), m: tire([1.5, 2]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          lot: tok(`${p.lot} g`, 'Masse du lot à fabriquer', p.lot, 'g'), p: tok(`${p.p} %`, 'Proportion massique de TiO₂ dans la formule', p.p, '%'),
          rho: tok(`${String(p.rho).replace('.', ',')} g/mL`, 'Masse volumique de la peinture', p.rho, 'g/mL'), prix: tok(`${p.prix} €/kg`, 'Prix du TiO₂', p.prix, '€/kg'), visc: tok(`${p.visc} mPa·s`, 'Viscosité visée', p.visc, 'mPa·s'),
        };
        const texte = ['On fabrique ', T('lot'), ' d’une peinture de masse volumique ', T('rho'), ' et de viscosité visée ', T('visc'), '. La formule contient ', T('p'), ' de TiO₂, acheté ', T('prix'), '. Quelle masse de TiO₂ faut-il peser ?'];
        return { tokens, derivees: ['m = frac(p|100) × m(lot)'], texte, utiles: ['lot', 'p'],
          raisons: { rho: 'La formule est en proportions massiques : le volume ne sert pas.', prix: 'Le prix sert au coût, pas à la pesée.', visc: 'La viscosité est un contrôle, pas une donnée de pesée.' },
          cherche: { bonne: 'La masse de TiO₂ à peser (g)', faux: ['Le volume de peinture fabriqué', 'Le coût du lot', 'La proportion de TiO₂'] }, manque: null,
          solution: { txt: 'm = frac(p|100) × m(lot)', val: p.p / 100 * p.lot, u: 'g' } };
      }
      const tokens = {
        D: tok(`${p.D} cm`, 'Diamètre de la turbine', p.D / 100, 'm'), N: tok(`${p.N} tr/min`, 'Vitesse de rotation', p.N / 60, 'tr/s'),
        cuve: tok(`${p.cuve} L`, 'Volume de la cuve', p.cuve, 'L'), min: tok(`${p.min} min`, 'Durée de la dispersion', p.min, 'min'), m: tok(`${String(p.m).replace('.', ',')} kg`, 'Masse de pâte dans la cuve', p.m, 'kg'),
      };
      const texte = ['Dans une cuve de ', T('cuve'), ' contenant ', T('m'), ' de pâte pigmentaire, on disperse pendant ', T('min'), ' avec une turbine de ', T('D'), ' tournant à ', T('N'), '. Quelle est la vitesse périphérique de la turbine ?'];
      return { tokens, derivees: ['v = π × D × N (D en m, N en tr/s)'], texte, utiles: ['D', 'N'],
        raisons: { cuve: 'Le volume de la cuve ne change pas la vitesse du bord de la turbine.', min: 'La durée règle la finesse obtenue, pas la vitesse.', m: 'La masse de pâte n’entre pas dans le calcul.' },
        cherche: { bonne: 'La vitesse périphérique v (m/s)', faux: ['La vitesse de rotation N', 'La durée de dispersion', 'La finesse obtenue'] }, manque: null,
        solution: { txt: 'v = π × D × N', val: Math.PI * p.D / 100 * p.N / 60, u: 'm/s' } };
    }),
  },
];
