// Exercices ANA, VAL et S'APP de la simulation 454 « Essais mécaniques : choc, abrasion, pliage, emboutissage, texture » (BTS Métiers de la chimie, Formulation).
// Préfixe : emec-. Le REA est la famille « emec-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Résistance mécanique : Comment améliorer la résistance mécanique d’un matériau ? », texte exact) :
//   [ESS] « Mettre en œuvre différents tests relatifs aux contraintes mécaniques (choc, abrasion sèche et humide, pliage, emboutissage). »
//   [TEX] « Mettre en œuvre une méthode de contrôle de la texture. »
//   en lien avec [PRO] « Établir un lien entre les grandeurs lues sur la courbe de traction et les propriétés mécaniques d’un matériau : souplesse, ductilité, résistance. »
// Situations FICTIVES ; classes de frottement humide : norme EN 13300 ; autres valeurs : ordres de grandeur.
import { presenter } from './presenter.js';

const DOM = 'Essais mécaniques : choc, abrasion, pliage, emboutissage, texture';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const EMEC_ANA = [
  // [ESS] choisir l’essai selon l’agression.
  { id: 'emec-ana-tole', domaine: DOM, titre: 'Une tôle peinte avant d’être pliée',
    ...presenter({ contexte: 'Un fabricant de bardages peint des bobines de tôle d’acier en continu ; les tôles sont ensuite découpées et pliées à angle vif pour former les profils, sans repeindre.' }),
    q: 'Quel essai faut-il faire passer en priorité à la peinture ?', options: [
      F('L’abrasion humide à la brosse', 'Utile pour un mur lessivable, mais ce n’est pas l’agression principale ici.'),
      V('Le pliage sur mandrin', 'La peinture doit suivre le pli sans fissurer.'),
      F('Le contrôle de la texture au texturomètre', 'Il concerne les produits pâteux, pas un film sec.'),
      F('L’abrasion sèche aux meules sur 1 000 cycles', 'Le frottement n’est pas l’agression principale d’un profil plié.'),
    ],
    justification: { q: 'Que subit le film sur la face extérieure du pli ?', options: [
      F('Une compression', 'C’est le cas de la face intérieure.'),
      V('Un allongement', 'Il doit s’allonger avec l’acier sans se rompre.'),
      F('Un frottement répété', 'C’est l’abrasion.'),
    ] } },

  // [ESS] choc direct / inversé.
  { id: 'emec-ana-inverse', domaine: DOM, titre: 'Pourquoi frapper la face nue ?',
    ...presenter({ contexte: 'Au laboratoire, on fait l’essai de choc par chute de masse sur une tôle peinte, d’abord sur la face peinte (choc direct), puis sur la face nue (choc inversé). La masse et la hauteur sont les mêmes.' }),
    q: 'Quel essai est le plus sévère pour le film ?', options: [
      F('Le choc direct, car le percuteur écrase le film', 'Dans le creux, le film est surtout comprimé.'),
      F('Les deux, car l’énergie est la même', 'L’énergie est la même mais le film ne se déforme pas de la même façon.'),
      V('Le choc inversé, car le film est sur la bosse', 'Sur la face bombée, le film est étiré.'),
      F('Aucun des deux ne déforme vraiment le film', 'La tôle se creuse : le film se déforme avec elle.'),
    ],
    justification: { q: 'Quelle propriété du film l’essai inversé teste-t-il surtout ?', options: [
      V('Sa ductilité', 'Sa capacité à s’allonger sans se rompre.'),
      F('Sa couleur', 'Sans rapport.'),
      F('Sa résistance à l’eau', 'C’est l’objet de l’abrasion humide.'),
    ] } },

  // [ESS] abrasion humide pour une peinture de cuisine.
  { id: 'emec-ana-cuisine', domaine: DOM, titre: 'Une peinture pour la cuisine',
    ...presenter({ contexte: 'Une peinture murale destinée aux cuisines doit supporter des nettoyages fréquents à l’éponge et au produit vaisselle.' }),
    q: 'Quel essai faut-il mettre en œuvre ?', options: [
      F('Le choc par chute de masse', 'Un mur de cuisine ne reçoit pas de chocs répétés.'),
      F('L’emboutissage par une bille d’acier', 'Le mur ne se déforme pas.'),
      F('L’abrasion sèche, sans eau ni produit', 'Il faut reproduire l’eau et le détergent.'),
      V('L’abrasion humide à la brosse', 'Brosse et eau savonneuse reproduisent le lessivage.'),
    ],
    justification: { q: 'Que mesure-t-on à la fin de cet essai ?', options: [
      V('La perte d’épaisseur du film', 'Elle classe la peinture (norme EN 13300).'),
      F('La profondeur de la première fissure', 'C’est l’emboutissage.'),
      F('L’énergie du choc', 'C’est l’essai de choc.'),
    ] } },

  // [ESS] + [PRO] compromis : plastifiant.
  { id: 'emec-ana-plastifiant', domaine: DOM, titre: 'Un plastifiant dans un vernis',
    ...presenter({ contexte: 'Un vernis très réticulé résiste bien à l’abrasion mais fissure au pliage. On ajoute un plastifiant à sa formule.' }),
    q: 'Quel effet attendre sur les essais ?', options: [
      V('Meilleur au pliage, mais en général moins bon à l’abrasion', 'Le film s’allonge plus, mais il est plus tendre.'),
      F('Meilleur au pliage et aussi meilleur à l’abrasion, les deux à la fois', 'Un film plus tendre s’use en général plus vite.'),
      F('Moins bon au pliage, et nettement meilleur à l’abrasion qu’avant', 'C’est l’effet d’une charge dure ou d’une réticulation plus poussée.'),
      F('Aucun effet : le plastifiant ne sert qu’à la couleur', 'Il abaisse Tg et assouplit le film.'),
    ],
    justification: { q: 'Que faut-il faire après la modification ?', options: [
      F('Rien de plus : l’essai de pliage suffit à conclure', 'Il faut vérifier que l’abrasion reste acceptable.'),
      V('Refaire tous les essais du cahier des charges', 'Gagner sur un essai peut faire perdre sur un autre.'),
      F('Doubler l’épaisseur du film pour compenser', 'Un film plus épais fissure plus tôt au pliage.'),
    ] } },

  // [TEX] fermeté et température.
  { id: 'emec-ana-texture', domaine: DOM, titre: 'Deux mesures de fermeté d’une crème',
    ...presenter({ contexte: 'Au texturomètre, le même lot de crème donne un pic de force de 2,0 N le matin et de 1,6 N l’après-midi. Même sonde, même vitesse, même profondeur ; la pièce s’est réchauffée de plusieurs degrés dans la journée.' }),
    q: 'Quelle est l’explication la plus probable ?', options: [
      F('La crème a durci pendant la journée', 'Un pic plus faible veut dire une crème moins ferme.'),
      F('Le capteur de force est cassé, il faut le changer', 'Rien ne l’indique : une autre cause est évidente.'),
      V('La crème était plus chaude l’après-midi', 'La fermeté baisse quand la température monte.'),
      F('La crème est devenue plus collante, donc moins ferme', 'L’adhésivité se lit sur la partie négative, à la remontée.'),
    ],
    justification: { q: 'Que faut-il imposer pour comparer des lots ?', options: [
      V('La même température du produit', 'Ainsi que la sonde, la vitesse et la profondeur.'),
      F('La même couleur et la même taille de pot', 'Sans effet.'),
      F('Le même opérateur, rien d’autre', 'La température compte d’abord.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const EMEC_VAL = [
  P({ id: 'emec-val-energie', domaine: DOM, niveau: 1, titre: 'Un choc de 490 J ?', plausible: false,
    ...presenter({ contexte: 'Essai de choc : une masse de 1,0 kg tombe de 50 cm sur le percuteur.', suite: 'Un élève écrit : « E = 1,0 × 9,81 × 50 = 490 J ».' }),
    reperes: [['m', '1,0 kg'], ['h', '50 cm']],
    estimation: { q: 'Dans E = m × g × h, h doit être en…', aide: 'L’unité du joule : 1 J = 1 N × 1 m.', conclusion: 'h = 0,50 m : E ≈ 4,9 J. L’élève a gardé h en cm, d’où une énergie 100 fois trop grande.', options: [
      V('mètres', 'J = N × m.'),
      F('centimètres', 'Le joule utilise le mètre.'),
      F('millimètres', 'Le joule utilise le mètre.'),
    ] },
    ver: 'Une masse de 1 kg qui tombe de 50 cm apporte environ 5 J, pas 490 J.',
    q2: 'Quelle est l’erreur ?',
    options: [
      F('g aurait dû valoir 10', 'L’écart serait minime.'),
      V('h a été laissé en cm', '50 cm = 0,50 m.'),
      F('La masse devait être en g', 'Elle est en kg.'),
    ] }),

  P({ id: 'emec-val-mandrin', domaine: DOM, niveau: 1, titre: 'Résultat du pliage : 12 mm ?', plausible: false,
    ...presenter({ contexte: 'Pliage sur mandrins : 32, 25, 20 et 16 mm sans fissure ; 12 mm : fissures sur le pli.', suite: 'Le rapport indique : « résistance au pliage : 12 mm ».' }),
    reperes: [['dernier sans fissure', '16 mm'], ['premier avec fissures', '12 mm']],
    estimation: { q: 'Le résultat d’un essai de pliage est…', aide: 'On veut savoir ce que le film supporte.', conclusion: 'Le résultat est le plus petit mandrin sans fissure : 16 mm. À 12 mm, le film a déjà fissuré.', options: [
      F('le premier mandrin qui fissure le film', 'Le film n’y résiste pas.'),
      V('le plus petit mandrin sans fissure', 'C’est ce que le film supporte.'),
      F('le plus gros mandrin essayé', 'Il ne dit rien de la limite.'),
    ] },
    ver: 'Il fallait noter 16 mm : le film ne supporte pas le mandrin de 12 mm.',
    q2: 'Un film qui passerait le mandrin de 3 mm serait…',
    options: [
      V('plus ductile', 'Il s’allonge davantage sans fissurer.'),
      F('plus dur', 'Le pliage ne mesure pas la dureté.'),
      F('moins résistant au pliage', 'C’est l’inverse.'),
    ] }),

  P({ id: 'emec-val-taber', domaine: DOM, niveau: 2, titre: 'Plus l’indice est grand, plus le film résiste ?', plausible: false,
    ...presenter({ contexte: 'Abrasion sèche, mêmes meules, même charge : un vernis époxy donne un indice d’usure I = 35 mg pour 1 000 cycles, une peinture acrylique souple I = 110 mg pour 1 000 cycles.', suite: 'Un technicien conclut : « l’acrylique résiste mieux à l’abrasion, son indice est le plus grand ».' }),
    reperes: [['I époxy', '35 mg / 1 000 cycles'], ['I acrylique', '110 mg / 1 000 cycles']],
    estimation: { q: 'L’indice d’usure mesure…', aide: 'C’est une perte de masse rapportée à 1 000 cycles.', conclusion: 'L’acrylique perd environ trois fois plus de masse : il résiste moins bien. Le film époxy est le plus résistant.', options: [
      F('la masse qui reste sur l’éprouvette', 'Elle n’est pas rapportée aux cycles.'),
      V('la masse arrachée par les meules', 'Plus elle est grande, plus le film s’use.'),
      F('la dureté Shore du film', 'C’est une autre mesure.'),
    ] },
    ver: 'Un indice d’usure plus grand veut dire plus de matière arrachée : l’acrylique résiste moins bien.',
    q2: 'Pourquoi le film souple s’use-t-il plus vite ?',
    options: [
      F('Il est plus épais', 'L’épaisseur ne change pas la perte par cycle.'),
      V('Il est plus tendre', 'Les grains des meules l’entament plus facilement.'),
      F('Il est plus brillant', 'Sans rapport.'),
    ] }),

  P({ id: 'emec-val-classe', domaine: DOM, niveau: 1, titre: 'Une peinture lessivable de classe 1 ?', plausible: true,
    ...presenter({ contexte: 'Abrasion humide (norme EN 13300) : après 200 allers-retours de brosse avec l’eau savonneuse, une peinture satinée a perdu 3 µm d’épaisseur. Classes : 1 si la perte est inférieure à 5 µm ; 2 de 5 à 20 µm ; 3 de 20 à 70 µm.', suite: 'Le fabricant l’annonce « classe 1 ».' }),
    reperes: [['perte', '3 µm'], ['limite de la classe 1', '5 µm']],
    estimation: { q: '3 µm est…', aide: 'Comparez aux limites des classes.', conclusion: '3 µm < 5 µm : la peinture est bien en classe 1.', options: [
      V('inférieur à 5 µm', 'Classe 1.'),
      F('compris entre 5 et 20 µm', '3 est plus petit que 5.'),
      F('supérieur à 20 µm', '3 est plus petit que 20.'),
    ] },
    ver: 'L’annonce est plausible : une perte de 3 µm correspond à la classe 1.',
    q2: 'Que signifie une classe 1 ?',
    options: [
      F('La peinture la moins résistante au lavage', 'C’est l’inverse.'),
      V('La meilleure résistance au lessivage', 'Le film perd très peu d’épaisseur.'),
      F('Une peinture qui ne se lave pas', 'Au contraire, elle supporte bien le lavage.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',');

export const EMEC_SAPP = [
  {
    id: 'emec-sapp-donnees', domaine: DOM, titre: 'Essais de choc et d’abrasion : choisir les données utiles', noms: ['Énergie de choc', 'Indice d’usure'],
    gen: () => ({ m: tire([1, 2]), h: tire([30, 40, 45]), hF: tire([50, 55]), ep: tire([40, 60]), d: tire([16, 20]), N: tire([500, 1000]), m0: tire([48.2365, 51.0420]), dm: tire([12.5, 18.0]), ch: tire([500, 1000]), Tq: tire([20, 23]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          m: tok(`${p.m} kg`, 'Masse tombante', p.m, 'kg'), h: tok(`${p.h} cm`, 'Plus grande hauteur sans fissure', p.h, 'cm'), hF: tok(`${p.hF} cm`, 'Première hauteur avec fissure', p.hF, 'cm'),
          ep: tok(`${p.ep} µm`, 'Épaisseur du film sec', p.ep, 'µm'), d: tok(`${p.d} mm`, 'Diamètre de la tête du percuteur', p.d, 'mm'),
        };
        const texte = ['Essai de choc inversé sur une tôle revêtue d’un film de ', T('ep'), ' : percuteur à tête de ', T('d'), ', masse de ', T('m'), '. Le film reste intact jusqu’à ', T('h'), ' et fissure à partir de ', T('hF'), '. Quelle énergie de choc le film supporte-t-il sans fissurer ?'];
        return { tokens, derivees: ['h en m', 'g = 9,81 N/kg'], texte, utiles: ['m', 'h'],
          raisons: { hF: 'La première hauteur avec fissure dépasse ce que le film supporte : on retient la plus grande hauteur sans fissure.', ep: 'L’épaisseur du film doit être notée pour comparer des essais, mais n’entre pas dans l’énergie.', d: 'Le percuteur est fixé par la norme ; son diamètre n’entre pas dans l’énergie.' },
          cherche: { bonne: 'L’énergie de choc E (J)', faux: ['La hauteur de chute', 'La masse tombante', 'La profondeur de l’empreinte'] }, manque: null,
          solution: { txt: 'E = m × g × h', val: p.m * 9.81 * p.h / 100, u: 'J' } };
      }
      const tokens = {
        N: tok(`${p.N} cycles`, 'Nombre de cycles', p.N, 'cycles'), m0: tok(`${virg(p.m0)} g`, 'Masse de l’éprouvette avant l’essai', p.m0, 'g'),
        dm: tok(`${virg(p.dm)} mg`, 'Perte de masse de l’éprouvette', p.dm, 'mg'), ch: tok(`${p.ch} g`, 'Charge sur chaque meule', p.ch, 'g'), Tq: tok(`${p.Tq} °C`, 'Température de la salle', p.Tq, '°C'),
      };
      const texte = ['Abrasion sèche à ', T('Tq'), ' : meules chargées de ', T('ch'), ' chacune. L’éprouvette pèse ', T('m0'), ' avant l’essai ; après ', T('N'), ' et dépoussiérage, elle a perdu ', T('dm'), '. Quel est l’indice d’usure du film ?'];
      return { tokens, derivees: ['I rapporté à 1 000 cycles'], texte, utiles: ['dm', 'N'],
        raisons: { m0: 'La masse de départ ne sert pas : seule la perte de masse compte.', ch: 'La charge doit être notée (on ne compare que des essais à même charge), mais n’entre pas dans l’indice.', Tq: 'La température de la salle doit être notée, mais n’entre pas dans l’indice.' },
        cherche: { bonne: 'L’indice d’usure I (mg pour 1 000 cycles)', faux: ['La masse finale de l’éprouvette', 'La perte d’épaisseur du film', 'La durée de l’essai'] }, manque: null,
        solution: { txt: 'I = frac(Δm × 1 000|N)', val: p.dm * 1000 / p.N, u: 'mg' } };
    }),
  },
];
