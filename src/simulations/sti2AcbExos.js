// Exercices de la simulation 490 « Acides, bases et pH » (Tle STI2D). Préfixe : sti2acb-.
// Un objet réel, différent du fil du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, terminale STI2D ; jamais affichées à l'élève) :
//   [COUPLE] donneur et accepteur de proton, identifier dans un couple   [PH] relation entre pH et [H₃O⁺]
//   [DIL] sens d'évolution du pH lors d'une dilution ; préparer par dilution   [EQ] équation d'une réaction acide-base
export const STI2ACB_DOM = 'Acides, bases et pH (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2ACB_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Acb', vue, titre, ...plus });

export const STI2ACB_SIT = [
  // [PH] [DIL]
  { id: 'sti2acb-sapp-piscine', domaine: STI2ACB_DOM, niveau: 1, titre: 'La notice d’un produit pour piscine',
    construire: () => ({
      enonce: 'Une notice indique : « L’eau de la piscine doit avoir un pH compris entre 7,0 et 7,4. Volume du bassin : 45 m³. pH mesuré ce matin : 7,9. Température de l’eau : 26 °C. Le produit correcteur contient un acide. »',
      schema: dessin('piscine', 'La piscine à traiter'),
      etapes: [
        { id: 'etat', titre: 'La situation', q: 'Comment est l’eau mesurée ce matin ?', aide: 'Comparez 7,9 à la plage de la notice.',
          o: [F('Trop acide pour la baignade', 'Un pH de 7,9 est au-dessus de 7 : l’eau est basique.'), V('Trop basique par rapport à la notice', '7,9 dépasse 7,4.'), F('Dans la plage conseillée', 'La plage s’arrête à 7,4.')] },
        { id: 'sens', titre: 'Le but', q: 'Dans quel sens faut-il faire évoluer le pH ?', aide: 'Le pH visé est plus petit que le pH mesuré.',
          o: [V('Il faut le faire descendre', 'On vise une valeur entre 7,0 et 7,4.'), F('Il faut le faire monter', 'Le pH est déjà trop grand.'), F('Il ne faut rien changer', 'La notice donne une plage à respecter.')] },
        { id: 'produit', titre: 'Le produit', q: 'Que fournit le produit correcteur ?', aide: 'Il contient un acide.',
          o: [F('Des ions qui captent des protons', 'Ce serait le rôle d’une base.'), F('De l’eau pure qui dilue le bassin', 'La notice dit qu’il contient un acide.'), V('Des protons cédés par son acide', 'Un acide est un donneur de proton.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à choisir le sens de la correction ?', aide: 'On compare deux valeurs de pH.',
          o: [F('Le pH mesuré ce matin', 'C’est la valeur à corriger.'), V('La température de l’eau', 'Elle n’intervient pas dans ce choix.'), F('La plage de la notice', 'C’est le but à atteindre.')] },
      ],
      retenir: ['pH plus grand que 7 : solution basique.', 'Un acide fait descendre le pH.'],
    }) },
  // [COUPLE] [EQ]
  { id: 'sti2acb-sapp-atelier', domaine: STI2ACB_DOM, niveau: 1, titre: 'Les rejets d’un atelier',
    construire: () => ({
      enonce: 'Un atelier doit neutraliser une eau de lavage contenant de la soude, donc des ions HO⁻, avant de la rejeter. Fiche : « On ajoute un acide. Couples : H₃O⁺ / H₂O et H₂O / HO⁻. Débit : 200 L par heure. »',
      schema: dessin('bechers', 'Avant et après traitement', { textes: ['A : eau de lavage', 'B : eau traitée'] }),
      etapes: [
        { id: 'base', titre: 'La base', q: 'Quelle espèce est la base à neutraliser ?', aide: 'C’est elle qui capte un proton.',
          o: [F('L’ion oxonium H₃O⁺', 'C’est un acide : il donne un proton.'), F('L’eau du couple H₃O⁺ / H₂O', 'Elle n’est pas le polluant à traiter.'), V('L’ion hydroxyde HO⁻', 'Il capte un proton et devient H₂O.')] },
        { id: 'acide', titre: 'L’acide', q: 'Quel acide réagit avec cette base ?', aide: 'Regardez le premier couple.',
          o: [V('L’ion oxonium H₃O⁺', 'C’est l’acide du premier couple.'), F('L’ion hydroxyde HO⁻', 'C’est la base.'), F('Une molécule de soude', 'La soude apporte la base.')] },
        { id: 'produit', titre: 'Le produit', q: 'Que forme la réaction entre H₃O⁺ et HO⁻ ?', aide: 'Le proton passe de H₃O⁺ à HO⁻.',
          o: [F('Du dihydrogène gazeux', 'Aucun gaz ne se forme ici.'), V('Deux molécules d’eau', 'H₃O⁺ + HO⁻ → 2 H₂O.'), F('De nouveaux ions hydroxyde', 'La base est consommée.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à écrire l’équation ?', aide: 'L’équation ne dépend pas de la quantité d’eau.',
          o: [F('Les deux couples', 'Ils donnent les produits.'), F('La nature du polluant', 'Elle donne la base.'), V('Le débit de l’atelier', 'Il ne change pas l’équation.')] },
      ],
      retenir: ['L’acide d’un couple réagit avec la base de l’autre.', 'Le proton passe de l’acide à la base.'],
    }) },
];

export const STI2ACB_ANA = [
  // [PH]
  { id: 'sti2acb-ana-deux', domaine: STI2ACB_DOM, titre: 'Deux eaux',
    enonce: 'Une eau A a un pH de 3, une eau B a un pH de 5.',
    schema: dessin('bechers', 'Les deux eaux', { textes: ['A : pH = 3', 'B : pH = 5'] }),
    q: 'Laquelle contient le plus d’ions oxonium par litre ?', options: [
      F('L’eau B', 'Son pH est plus grand : elle en contient moins.'),
      V('L’eau A', 'Plus le pH est petit, plus [H₃O⁺] est grande.'),
      F('Les deux autant', 'Leurs pH sont différents.'),
    ],
    justification: { q: 'Combien de fois plus ?', options: [
      F('deux fois, car les pH diffèrent de 2', 'L’échelle de pH est logarithmique.'),
      F('vingt fois, soit dix fois par point de pH', 'Les facteurs se multiplient, ils ne s’ajoutent pas.'),
      V('cent fois, soit dix fois dix', 'Chaque point de pH correspond à un facteur 10.'),
    ] } },
  // [DIL]
  { id: 'sti2acb-ana-dilution', domaine: STI2ACB_DOM, titre: 'Diluer un déboucheur',
    enonce: 'Un reste de déboucheur à la soude, de pH 13, est dilué avec beaucoup d’eau.',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['solution de départ : pH 13'] }),
    q: 'Comment évolue le pH ?', options: [
      V('Il descend en direction de 7', 'La dilution rapproche le pH de 7.'),
      F('Il monte encore, en direction de 14', 'Ajouter de l’eau ne rend pas plus basique.'),
      F('Il reste égal à 13', 'La concentration change.'),
    ],
    justification: { q: 'Peut-il devenir inférieur à 7 ?', options: [
      F('oui, si l’on ajoute assez d’eau pure', 'L’eau pure n’apporte pas d’excès d’ions oxonium.'),
      V('non, l’eau pure ne la rend pas acide', 'Le pH se rapproche de 7 sans le dépasser.'),
      F('oui, car la soude finit par se transformer', 'La dilution n’est pas une réaction.'),
    ] } },
  // [COUPLE]
  { id: 'sti2acb-ana-couple', domaine: STI2ACB_DOM, titre: 'Lire un couple',
    enonce: 'On donne le couple HCO₃⁻ / CO₃²⁻.',
    schema: dessin('echelle', 'Le couple', { textes: ['couple : HCO₃⁻ / CO₃²⁻'] }),
    q: 'Quelle est la base de ce couple ?', options: [
      F('HCO₃⁻', 'C’est l’acide du couple : il peut donner H⁺.'),
      F('H₃O⁺', 'Cet ion n’appartient pas à ce couple.'),
      V('CO₃²⁻', 'Elle peut capter un proton et devenir HCO₃⁻.'),
    ],
    justification: { q: 'Que fait cette base au cours d’une réaction ?', options: [
      V('elle capte un proton H⁺', 'Une base est un accepteur de proton.'),
      F('elle cède un proton H⁺', 'C’est le rôle de l’acide.'),
      F('elle perd un électron', 'Il s’agit ici de protons, pas d’électrons.'),
    ] } },
  // [EQ]
  { id: 'sti2acb-ana-gaz', domaine: STI2ACB_DOM, titre: 'Une effervescence',
    enonce: 'On verse du vinaigre sur de la poudre à lever, qui contient des ions HCO₃⁻. Des bulles apparaissent. Couples : CH₃COOH / CH₃COO⁻ et CO₂,H₂O / HCO₃⁻.',
    schema: dessin('bechers', 'Le mélange', { textes: ['A : vinaigre', 'B : poudre dans l’eau'] }),
    q: 'Quel est le rôle de l’ion HCO₃⁻ ?', options: [
      F('C’est un acide : il donne un proton', 'L’acide est ici celui du vinaigre.'),
      V('C’est une base : il capte un proton', 'Il devient CO₂,H₂O.'),
      F('Il ne réagit pas', 'Les bulles montrent qu’une réaction a lieu.'),
    ],
    justification: { q: 'Quelle équation convient ?', options: [
      F('CH₃COO⁻ + CO₂,H₂O → CH₃COOH + HCO₃⁻', 'Ce sens part des produits.'),
      F('CH₃COOH + CO₂,H₂O → CH₃COO⁻ + HCO₃⁻', 'Deux acides ne réagissent pas ainsi.'),
      V('CH₃COOH + HCO₃⁻ → CH₃COO⁻ + CO₂,H₂O', 'L’acide du vinaigre donne H⁺ à HCO₃⁻.'),
    ] } },
];

export const STI2ACB_VAL = [
  // [PH]
  P({ id: 'sti2acb-val-conc', titre: 'La concentration d’un soda', plausible: false,
    enonce: 'Un soda a un pH de 3,0. Un élève annonce : « [H₃O⁺] = 3,0 mol/L ».',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['pH = 3,0', 'annoncé : [H₃O⁺] = 3,0 mol/L'] }),
    reperes: [['Relation', '[H₃O⁺] = 10^(−pH)'], ['Acide chlorhydrique concentré', 'environ 10 mol/L']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Calculez 10 puissance moins 3.', conclusion: '10⁻³ mol/L, soit 0,001 mol/L.', options: [
      F('10³ mol/L', 'Il manque le signe moins.'),
      F('3 mol/L', 'Le pH n’est pas la concentration.'),
      V('10⁻³ mol/L', 'C’est 10 puissance moins pH.'),
    ] },
    ver: 'La concentration vaut 1,0 × 10⁻³ mol/L, et non 3,0 mol/L.',
    q2: 'Qu’a fait l’élève ?',
    options: [
      V('Il a recopié le pH comme concentration', 'Il fallait calculer 10 puissance moins pH.'),
      F('Il a oublié de convertir des millilitres', 'Aucun volume n’intervient.'),
      F('Il a confondu un acide et une base', 'La question porte sur la concentration.'),
    ] }),
  // [DIL]
  P({ id: 'sti2acb-val-dilue', titre: 'Une dilution de citron', plausible: false,
    enonce: 'Du jus de citron a un pH de 2,3. Un élève annonce qu’après une forte dilution avec de l’eau, son pH vaut 9.',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['départ : pH 2,3', 'annoncé après dilution : pH 9'] }),
    reperes: [['Eau pure', 'pH 7 à 25 °C'], ['Effet d’une dilution', 'le pH se rapproche de 7']],
    estimation: { q: 'Entre quelles valeurs doit être le pH après dilution ?', aide: 'L’eau pure a un pH de 7.', conclusion: 'Le pH monte mais reste au plus égal à 7.', options: [
      F('entre 7 et 14', 'La solution deviendrait basique avec de l’eau.'),
      V('entre 2,3 et 7', 'Il se rapproche de 7 sans le dépasser.'),
      F('entre 0 et 2,3', 'La solution deviendrait plus acide.'),
    ] },
    ver: 'Un pH de 9 est impossible en ajoutant seulement de l’eau.',
    q2: 'Quelle règle a-t-il oubliée ?',
    options: [
      F('Une dilution fait toujours descendre le pH', 'Cela dépend de la nature de la solution.'),
      F('Une dilution ne change jamais le pH', 'La concentration diminue, donc le pH change.'),
      V('La dilution ne dépasse pas la neutralité', 'Avec de l’eau, on tend vers 7.'),
    ] }),
  // [PH]
  P({ id: 'sti2acb-val-mer', titre: 'L’océan s’acidifie', plausible: true,
    enonce: 'Un article affirme : « le pH moyen de l’eau de mer est passé d’environ 8,2 à 8,1, soit à peu près un quart d’ions oxonium en plus ».',
    schema: dessin('lac', 'La mer et l’atmosphère', { textes: ['avant : pH 8,2', 'aujourd’hui : pH 8,1'] }),
    reperes: [['pH 8,2', '[H₃O⁺] = 6,3 × 10⁻⁹ mol/L'], ['pH 8,1', '[H₃O⁺] = 7,9 × 10⁻⁹ mol/L']],
    estimation: { q: 'Par combien la concentration est-elle multipliée ?', aide: 'Divisez la nouvelle concentration par l’ancienne.', conclusion: '7,9 divisé par 6,3 donne environ 1,26.', options: [
      F('environ 0,8', 'La concentration augmente quand le pH diminue.'),
      F('environ 10', 'Ce serait pour un point entier de pH.'),
      V('environ 1,25', 'Soit un quart en plus.'),
    ] },
    ver: 'L’article est plausible : environ 26 % d’ions oxonium en plus.',
    q2: 'Quelle précision ajouter ?',
    options: [
      V('L’eau de mer reste basique malgré tout', 'Son pH est toujours supérieur à 7.'),
      F('L’eau de mer est devenue franchement acide', 'Un pH de 8,1 est basique.'),
      F('Le pH ne peut pas varier dans un océan', 'Le dioxyde de carbone dissous le fait varier.'),
    ] }),
];
