// Exercices ANA, VAL et S'APP de la simulation 448 « Adhérence : mécanismes, tests et rupture adhésive ou cohésive » (BTS Métiers de la chimie, Formulation).
// Préfixe : adh-. Le REA est la famille « adh-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Adhérence : Pourquoi ça adhère ? », texte exact) :
//   [AME] « Améliorer les propriétés d’adhésion d’un produit en intervenant sur sa formulation et sa mise en œuvre (préparation, application, séchage). »
//   [TES] « Mettre en œuvre différents tests d’adhérence : quadrillage, arrachement, pelage… »
//   [RUP] « Distinguer expérimentalement une rupture cohésive et une rupture adhésive. »
//   [RAP] « Modifier le rapport cohésion/adhésion en intervenant sur la formulation et la mise en œuvre. »
//   notions « Mécanismes d’adhésion : ancrage mécanique, diffusion interactions électrostatiques, adsorption » ; « Compétition entre les forces d’adhésion et de cohésion ».
// Situations et valeurs FICTIVES (ordres de grandeur) ; énergies de surface des polyoléfines : valeurs usuelles (≈ 30 mN/m).
import { presenter } from './presenter.js';

const DOM = 'Adhérence : mécanismes, tests et rupture';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const ADH_ANA = [
  // notion mécanismes : ancrage mécanique.
  { id: 'adh-ana-bois', domaine: DOM, titre: 'Coller du bois poncé',
    ...presenter({ contexte: 'On colle deux planches de bois avec une colle vinylique. L’une des faces est poncée au papier de verre moyen juste avant le collage, l’autre est restée lisse et vernie.' }),
    q: 'Quelle face donnera le meilleur collage, et par quel mécanisme surtout ?', options: [
      F('La face vernie, par diffusion de la colle dans le vernis', 'Le vernis lisse limite l’accroche ; la colle vinylique ne dissout pas le vernis.'),
      V('La face poncée, par ancrage mécanique', 'La colle pénètre dans les pores et les aspérités, puis durcit : elle s’y accroche.'),
      F('Les deux, car le bois est toujours poreux', 'Le vernis bouche les pores.'),
      F('La face poncée, par interactions électrostatiques', 'Ce mécanisme joue en général un rôle mineur.'),
    ],
    justification: { q: 'Pourquoi le ponçage aide-t-il ?', options: [
      F('Il réchauffe le bois en surface', 'L’échauffement est passager et sans effet sur le collage.'),
      V('Il crée des aspérités', 'Accroche mécanique et surface neuve.'),
      F('Il rend le bois imperméable', 'C’est l’inverse : il ouvre les pores.'),
    ] } },

  // notion mécanismes : adsorption (chimisorption, agent de couplage).
  { id: 'adh-ana-silane', domaine: DOM, titre: 'Coller sur du verre',
    ...presenter({ contexte: 'Pour coller un mastic sur du verre lisse, on applique d’abord un primaire à base d’organosilane. Ses molécules réagissent avec les groupes –OH de la surface du verre, et portent d’autres groupes qui réagissent avec le mastic.' }),
    q: 'Quel mécanisme d’adhésion le primaire favorise-t-il ?', options: [
      F('L’ancrage mécanique', 'Le verre est lisse : il n’y a pas d’aspérités où s’ancrer.'),
      F('La diffusion des chaînes du mastic dans le verre', 'Les chaînes ne pénètrent pas dans le verre.'),
      V('L’adsorption (liaisons covalentes)', 'Le silane se lie au verre d’un côté et au mastic de l’autre.'),
    ],
    justification: { q: 'Pourquoi des liaisons covalentes sont-elles intéressantes ?', options: [
      V('Elles sont bien plus fortes', 'L’interface résiste mieux, notamment à l’eau.'),
      F('Elles rendent la surface du verre rugueuse', 'Le verre reste lisse.'),
      F('Elles accélèrent le séchage', 'Ce n’est pas leur rôle.'),
    ] } },

  // [AME] Mouillage d'une polyoléfine.
  { id: 'adh-ana-corona', domaine: DOM, titre: 'Une encre qui ne tient pas sur un film plastique',
    ...presenter({ contexte: 'Une encre (tension superficielle 38 mN/m) perle sur un film de polypropylène (énergie de surface ≈ 30 mN/m) et s’efface au moindre frottement une fois sèche.' }),
    q: 'Que proposer ?', options: [
      F('Épaissir l’encre pour qu’elle couvre mieux', 'Une encre plus épaisse ne mouille pas mieux le film.'),
      F('Sécher l’encre plus longtemps', 'Le défaut vient de l’interface, pas du séchage.'),
      F('Poncer le film au papier de verre', 'On abîmerait le film sans régler le mouillage.'),
      V('Traiter le film par effet corona', 'Le traitement augmente l’énergie de surface du film au-dessus de celle de l’encre.'),
    ],
    justification: { q: 'Quelle condition faut-il obtenir ?', options: [
      F('Énergie de surface du film plus faible que la tension de l’encre', 'C’est la situation actuelle, celle qui pose problème.'),
      V('Énergie de surface du film supérieure à la tension de l’encre', 'L’encre s’étale alors et touche tout le film.'),
      F('Film et encre de même couleur', 'La couleur n’intervient pas.'),
    ] } },

  // [RUP] [RAP] Film sous-cuit : rupture cohésive.
  { id: 'adh-ana-souscuit', domaine: DOM, titre: 'Un vernis pas assez cuit',
    ...presenter({ contexte: 'Un vernis au four a été cuit 5 min au lieu de 20 min. À l’arrachement, il cède à 2,5 MPa (8 MPa d’habitude) et du vernis mou reste sur le plot et sur le support.' }),
    q: 'Quelle est la nature de la rupture et sa cause ?', options: [
      V('Cohésive : film trop peu réticulé', 'Le vernis peu réticulé est faible : c’est lui qui cède, il en reste des deux côtés.'),
      F('Adhésive : support mal dégraissé', 'Le support n’est pas à nu : l’interface a tenu.'),
      F('Une rupture dans le support lui-même', 'Le support n’a pas été arraché.'),
      F('Adhésive : cuisson trop longue', 'La cuisson a été trop courte.'),
    ],
    justification: { q: 'Que faire ?', options: [
      F('Ajouter du plastifiant', 'Il diminuerait encore la cohésion.'),
      F('Poncer davantage le support', 'L’interface n’est pas en cause.'),
      V('Respecter la cuisson prévue', 'Le film réticulé retrouve sa cohésion.'),
    ] } },

  // [RUP] [TES] Rupture du support (béton).
  { id: 'adh-ana-beton', domaine: DOM, titre: 'Arrachement sur un sol en béton',
    ...presenter({ contexte: 'Sur une résine de sol appliquée sur béton, l’essai d’arrachement donne 2,1 MPa. Sous le plot, on trouve une couche de béton collée sous la résine.' }),
    q: 'Que conclure sur la résine ?', options: [
      F('Elle adhère mal au béton : c’est une rupture adhésive', 'Il n’y a pas de séparation nette à l’interface.'),
      F('Elle est trop peu cohésive : rupture cohésive', 'La résine n’est pas déchirée.'),
      V('Rupture du support : elle tient mieux que lui', 'C’est le béton qui a cédé : la résine et l’interface résistent à plus de 2,1 MPa.'),
    ],
    justification: { q: 'Que représente alors 2,1 MPa ?', options: [
      V('La résistance du béton', 'L’adhérence de la résine est au moins égale à cette valeur.'),
      F('L’adhérence exacte de la résine', 'On sait seulement qu’elle est supérieure.'),
      F('La cohésion de la résine de sol', 'La résine n’a pas cédé.'),
    ] } },

  // [TES] Conditions d'un pelage.
  { id: 'adh-ana-pelage', domaine: DOM, titre: 'Comparer deux rubans adhésifs',
    ...presenter({ contexte: 'Le ruban A a été pelé à 180°, à 300 mm/min, sur de l’acier ; le ruban B à 90°, à 1 000 mm/min, sur du verre. On trouve 6 N/cm pour A et 4 N/cm pour B.' }),
    q: 'Peut-on dire que A adhère mieux que B ?', options: [
      F('Oui : 6 N/cm est plus grand que 4 N/cm', 'Les conditions d’essai sont différentes.'),
      F('Non : il faudrait d’abord des rubans de même couleur', 'La couleur ne compte pas.'),
      V('Non : conditions d’essai différentes', 'La force de pelage dépend de ces trois conditions.'),
    ],
    justification: { q: 'Que faire pour conclure ?', options: [
      F('Mesurer d’abord la largeur exacte des rubans', 'Les résultats sont déjà rapportés à la largeur.'),
      V('Refaire les essais à l’identique', 'Même angle, même vitesse, même support.'),
      F('Arracher les rubans à la main', 'Ce n’est pas une mesure.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const ADH_VAL = [
  // [TES] Quadrillage juste.
  P({ id: 'adh-val-quadrillage', domaine: DOM, niveau: 1, titre: 'Quadrillage : classe 3 ?', plausible: true,
    ...presenter({ contexte: 'Essai de quadrillage (36 carrés) sur une peinture. Classes : 0 aucun carré détaché ; 1 moins de 5 % ; 2 de 5 à 15 % ; 3 de 15 à 35 % ; 4 de 35 à 65 % ; 5 plus de 65 %.', suite: 'Après l’arrachement du ruban, 12 carrés sont partis. Un technicien note : classe 3.' }),
    reperes: [['carrés détachés', '12 sur 36'], ['classe notée', '3']],
    estimation: { q: '12 carrés sur 36, c’est environ…', aide: '12 sur 36, c’est un tiers.', conclusion: 'Environ 33 % : entre 15 et 35 %, classe 3.', options: [
      V('un tiers environ', '33 %.'),
      F('un dixième environ', '3,6 carrés seulement.'),
      F('la moitié environ', '18 carrés.'),
    ] },
    ver: '12 carrés sur 36, soit 33 % : la classe 3 (15 à 35 %) est juste.',
    q2: 'Ce résultat est-il bon pour une peinture ?',
    options: [
      F('Oui, la classe 3 est la meilleure', 'La meilleure est la classe 0.'),
      V('Non, un tiers du film se détache', 'On recherche en général la classe 0 ou 1.'),
      F('On ne peut rien dire sans arrachement', 'Le quadrillage suffit pour un contrôle.'),
    ] }),

  // [TES] Rayon et diamètre confondus.
  P({ id: 'adh-val-plot', domaine: DOM, niveau: 2, titre: 'Un revêtement à 1,2 MPa ?', plausible: false,
    ...presenter({ contexte: 'Essai d’arrachement avec un plot de 20 mm de diamètre : force de rupture 1 500 N.', suite: 'Un élève écrit : « S = π × 20² = 1 257 mm², donc σ = frac(1 500|1 257) ≈ 1,2 MPa. »' }),
    reperes: [['diamètre du plot', '20 mm'], ['F', '1 500 N']],
    estimation: { q: 'La surface d’un disque de 20 mm de diamètre est d’environ…', aide: 'S = π × r², avec r = 10 mm.', conclusion: 'Environ 314 mm² : l’élève a pris le diamètre comme rayon, sa surface est 4 fois trop grande.', options: [
      F('1 257 mm²', 'C’est π × 20², avec le diamètre à la place du rayon.'),
      V('314 mm²', 'π × 10² ≈ 314 mm².'),
      F('63 mm²', 'C’est π × 20, sans le carré.'),
    ] },
    ver: 'S = π × 10² ≈ 314 mm² et σ = frac(1 500|314) ≈ 4,8 MPa : la contrainte annoncée est 4 fois trop petite.',
    q2: 'Quelle est l’erreur ?',
    options: [
      F('Diviser par 1 000', 'Les N/mm² sont déjà des MPa.'),
      F('Il fallait multiplier F par S', 'σ est une force divisée par une surface.'),
      V('Il a confondu d et r', 'S = π × r² ou S = frac(π × d²|4).'),
    ] }),

  // [RUP] Mauvais diagnostic.
  P({ id: 'adh-val-cohesive', domaine: DOM, niveau: 1, titre: 'Rupture cohésive : dégraisser mieux ?', plausible: false,
    ...presenter({ contexte: 'Après un essai d’arrachement sur une colle, il reste de la colle sur le plot et sur le support.', suite: 'Un élève conclut : « La surface était mal dégraissée : il faut mieux la nettoyer. »' }),
    reperes: [['plot', 'couvert de colle'], ['support', 'couvert de colle']],
    estimation: { q: 'Où s’est faite la rupture ?', aide: 'Il reste de la colle des deux côtés.', conclusion: 'Dans la colle : rupture cohésive, l’interface a tenu.', options: [
      F('À l’interface colle – support', 'Le support serait à nu.'),
      V('Dans la colle elle-même', 'C’est une rupture cohésive.'),
      F('Dans le support', 'Il n’y a pas de morceau de support arraché.'),
    ] },
    ver: 'La rupture est cohésive : c’est la colle qui est trop faible. Mieux dégraisser renforce l’interface, qui n’est pas en cause ; il faut agir sur la cohésion de la colle (réticulation, durée de prise, moins de plastifiant, charges).',
    q2: 'Sur quoi agir ?',
    options: [
      V('Sur la cohésion de la colle', 'C’est le maillon qui a cédé.'),
      F('Sur la propreté du support', 'L’interface a résisté.'),
      F('Sur la taille du plot d’arrachement', 'Elle ne change pas la nature de la rupture.'),
    ] }),

  // [RAP] Cuisson et adhésion.
  P({ id: 'adh-val-surcuit', domaine: DOM, niveau: 2, titre: 'Cuire plus pour coller mieux ?', plausible: false,
    ...presenter({ contexte: 'Un vernis cuit normalement cède par rupture adhésive à 7 MPa.', suite: 'Un élève propose : « Cuisons deux fois plus longtemps : le film sera plus dur, donc il adhérera mieux. »' }),
    reperes: [['rupture actuelle', 'adhésive, 7 MPa'], ['proposition', 'cuisson doublée']],
    estimation: { q: 'Une cuisson plus poussée rend le film…', aide: 'Plus réticulé, plus rigide.', conclusion: 'Plus cohésif, mais ses chaînes, moins mobiles, s’accrochent moins au support : l’adhésion diminue.', options: [
      V('plus cohésif, moins adhérent', 'La cohésion monte, l’adhésion baisse.'),
      F('à la fois plus cohésif et plus adhérent', 'L’adhésion diminue au-delà de la cuisson normale.'),
      F('moins cohésif', 'Au contraire, il est plus réticulé.'),
    ] },
    ver: 'La rupture est déjà adhésive : c’est l’interface qui cède. Une cuisson plus poussée renforce le film mais réduit encore l’adhésion. Il faut agir sur l’interface (préparation, primaire).',
    q2: 'Que proposer plutôt ?',
    options: [
      F('Ajouter du plastifiant', 'Il diminuerait la cohésion, sans aider l’interface.'),
      V('Mieux préparer le support (primaire)', 'On renforce le maillon qui a cédé.'),
      F('Augmenter nettement l’épaisseur du film de vernis', 'L’interface reste la même.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const ADH_SAPP = [
  {
    id: 'adh-sapp-donnees', domaine: DOM, titre: 'Essais d’adhérence : choisir les données utiles', noms: ['Contrainte d’arrachement', 'Résistance au pelage'],
    gen: () => ({ F: tire([980, 1250, 1570, 2200]), d: tire([20, 20, 14]), e: tire([60, 80, 120]), m: tire([8, 12]), sec: tire([24, 48, 72]), b: tire([19, 25, 50]), Fp: tire([8, 11, 15]), L: tire([150, 200]), v: tire([300, 500]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          F: tok(`${p.F} N`, 'Force au moment de la rupture', p.F, 'N'), d: tok(`${p.d} mm`, 'Diamètre du plot', p.d, 'mm'),
          e: tok(`${p.e} µm`, 'Épaisseur du revêtement', p.e, 'µm'), m: tok(`${p.m} g`, 'Masse du plot', p.m, 'g'), sec: tok(`${p.sec} h`, 'Durée de séchage avant l’essai', p.sec, 'h'),
        };
        const texte = ['Un revêtement de ', T('e'), ' a séché ', T('sec'), '. On y colle un plot de ', T('m'), ' et de ', T('d'), ' de diamètre, puis on tire : la rupture se produit sous ', T('F'), '. Quelle est la contrainte d’arrachement ?'];
        return { tokens, derivees: ['surface collée : disque de diamètre d'], texte, utiles: ['F', 'd'],
          raisons: { e: 'L’épaisseur ne change pas la surface sur laquelle s’exerce la force.', m: 'Le poids du plot (une dizaine de grammes) est négligeable devant la force de rupture.', sec: 'La durée de séchage est une condition à noter, pas une donnée du calcul.' },
          cherche: { bonne: 'La contrainte d’arrachement σ (MPa)', faux: ['La force de rupture', 'L’épaisseur du revêtement', 'La surface du support entier'] }, manque: null,
          solution: { txt: 'σ = frac(F|S) avec S = frac(π × d²|4)', val: p.F / (Math.PI * p.d * p.d / 4), u: 'MPa' } };
      }
      const tokens = {
        Fp: tok(`${p.Fp} N`, 'Force moyenne sur le plateau', p.Fp, 'N'), b: tok(`${p.b} mm`, 'Largeur du ruban', p.b / 10, 'cm'),
        L: tok(`${p.L} mm`, 'Longueur de ruban pelée', p.L, 'mm'), v: tok(`${p.v} mm/min`, 'Vitesse de la traverse', p.v, 'mm/min'), ang: tok('90°', 'Angle de pelage', 90, '°'),
      };
      const texte = ['On pèle à ', T('ang'), ' et à ', T('v'), ' un ruban adhésif de ', T('b'), ' de large collé sur de l’acier, sur une longueur de ', T('L'), '. La force se stabilise vers ', T('Fp'), '. Quelle est la résistance au pelage, en N/cm ?'];
      return { tokens, derivees: ['largeur à convertir en cm'], texte, utiles: ['Fp', 'b'],
        raisons: { L: 'La longueur pelée ne change pas la force du plateau.', v: 'La vitesse doit être notée (pour comparer deux essais), mais n’entre pas dans le calcul.', ang: 'L’angle doit être noté pour comparer, mais n’entre pas dans le calcul.' },
        cherche: { bonne: 'La résistance au pelage (N/cm)', faux: ['La force maximale du début de l’essai', 'La longueur du ruban', 'La contrainte d’arrachement'] }, manque: null,
        solution: { txt: 'résistance au pelage = frac(F|b), b en cm', val: p.Fp / (p.b / 10), u: 'N/cm' } };
    }),
  },
];
