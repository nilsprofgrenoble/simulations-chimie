// Exercices de la simulation 489 « Fission et fusion : défaut de masse et énergie libérée » (Tle STI2D). Préfixe : sti2fis-.
// Un objet réel, différent du fil du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, terminale STI2D ; jamais affichées à l'élève) :
//   [GENRE] distinguer fission et fusion, l'équation étant donnée   [DEFAUT] déterminer le défaut de masse, l'équation étant donnée
//   [ENERGIE] calculer l'énergie libérée, le défaut de masse étant connu
export const STI2FIS_DOM = 'Fission et fusion (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2FIS_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Fis', vue, titre, ...plus });

export const STI2FIS_SIT = [
  // [GENRE] [DEFAUT] [ENERGIE]
  { id: 'sti2fis-sapp-reacteur', domaine: STI2FIS_DOM, niveau: 1, titre: 'La fiche d’un réacteur de recherche',
    construire: () => ({
      enonce: 'Un panneau explique : « Des neutrons frappent des noyaux d’uranium 235. Défaut de masse d’une fission : 3,1 × 10⁻²⁸ kg. Célérité de la lumière : 3,00 × 10⁸ m/s. Eau du circuit : 40 °C. 56 assemblages. » On veut l’énergie d’une fission.',
      schema: dessin('reacteur', 'La coupe du réacteur'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Une réaction libère une grandeur.',
          o: [F('Une masse, en kilogrammes', 'Le défaut de masse est déjà connu.'), V('Une énergie, en joules', 'L’énergie libérée par une fission.'), F('Une température, en degrés', 'Elle est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'L’énergie vient de la masse perdue.',
          o: [F('Le défaut de masse et 40 °C', 'La température de l’eau n’intervient pas.'), F('c et les 56 assemblages', 'Le nombre d’assemblages ne sert pas pour une fission.'), V('Le défaut de masse et c', 'Ils suffisent.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le défaut de masse ?', aide: 'Il se note Δm.',
          o: [V('Δm = 3,1 × 10⁻²⁸ kg', 'Masse perdue lors de la fission.'), F('Δm = 3,00 × 10⁸ m/s', 'C’est la célérité.'), F('m = 40 kg', '40 est une température.')] },
      ],
      retenir: ['L’énergie dépend du défaut de masse.', 'c est la célérité de la lumière.'],
    }) },
  // [GENRE]
  { id: 'sti2fis-sapp-soleil', domaine: STI2FIS_DOM, niveau: 1, titre: 'Au cœur du Soleil',
    construire: () => ({
      enonce: 'Un article indique : « Au cœur du Soleil, à 15 millions de degrés, deux noyaux d’hélium 3 donnent un noyau d’hélium 4 et deux protons. Le Soleil a environ 4,6 milliards d’années et se trouve à 150 millions de km. » On veut écrire cette réaction.',
      schema: dessin('soleil', 'Le Soleil et son cœur'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il identifier ?', aide: 'Une équation a des noyaux de départ et d’arrivée.',
          o: [F('La distance Terre-Soleil, en km', 'Elle ne concerne pas l’équation.'), F('L’âge du Soleil, en années', 'Il ne concerne pas l’équation.'), V('Les noyaux de départ et d’arrivée', 'Ils suffisent à écrire la réaction.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Seule la phrase sur les noyaux sert.',
          o: [V('Deux hélium 3, un hélium 4, deux protons', 'Ce sont les particules.'), F('Deux hélium 3 et 4,6 milliards', 'L’âge n’est pas une particule.'), F('Hélium 4 et 15 millions de degrés', 'La température est une condition, pas une particule.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire l’hélium 3 ?', aide: 'En haut le nombre de nucléons, en bas le nombre de protons.',
          o: [F('²₃He', 'Les deux nombres sont échangés.'), V('³₂He', '3 nucléons, 2 protons.'), F('⁴₂He', 'C’est l’hélium 4.')] },
      ],
      retenir: ['Une équation nucléaire conserve les nucléons et la charge.', 'La température est la condition de la fusion.'],
    }) },
];

export const STI2FIS_ANA = [
  // [GENRE]
  { id: 'sti2fis-ana-equation', domaine: STI2FIS_DOM, titre: 'Lire une équation',
    enonce: 'Un neutron frappe un noyau de plutonium 239 : la fission libère trois neutrons, qui peuvent chacun frapper à leur tour un noyau, une fois.',
    schema: dessin('equation', 'La réaction', { textes: ['¹₀n + ²³⁹₉₄Pu → ¹⁰²₄₂Mo + ¹³⁵₅₂Te + 3 ¹₀n'] }),
    q: 'Si chacun provoque une nouvelle fission, que devient le nombre de fissions à l’étape suivante ?', options: [
      V('Il triple', 'Chaque neutron peut casser un noyau.'), F('Il reste le même', 'Trois neutrons peuvent agir.'), F('Il diminue', 'La réaction s’amplifie ici.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les noyaux fusionnent entre eux', 'Il s’agit d’une fission, pas d’une fusion.'), V('chaque fission libère de nouveaux neutrons', 'La réaction peut s’entretenir en chaîne.'), F('le plutonium se désintègre tout seul plus vite', 'Ici ce sont les neutrons qui déclenchent.')] } },
  // [DEFAUT]
  { id: 'sti2fis-ana-masse', domaine: STI2FIS_DOM, titre: 'Comparer des masses',
    enonce: 'Un noyau lourd se casse en deux noyaux plus petits et libère de l’énergie.',
    schema: dessin('equation', 'La réaction à étudier', { textes: ['noyaux avant → noyaux après', 'de l’énergie est libérée'] }),
    q: 'Que devient la masse totale après la réaction, comparée à la masse avant ?', options: [
      F('Elle augmente', 'Libérer de l’énergie ne crée pas de masse.'), V('Elle diminue', 'Une petite masse est convertie en énergie.'), F('Elle ne change pas', 'L’énergie libérée vient d’un défaut de masse.')],
    justification: { q: 'Pourquoi ?', options: [
      F('des atomes s’échappent hors du réacteur', 'Le bilan compte tous les noyaux produits.'), F('les noyaux produits sont plus légers par l’air', 'L’air n’intervient pas dans le bilan.'), V('une partie de la masse est devenue énergie', 'C’est le défaut de masse.')] } },
  // [ENERGIE]
  { id: 'sti2fis-ana-double', domaine: STI2FIS_DOM, titre: 'Deux défauts de masse',
    enonce: 'La réaction X a un défaut de masse deux fois plus grand que la réaction Y.',
    schema: dessin('equation', 'Les deux réactions', { textes: ['réaction X : Δm = 2 × Δm de Y'] }),
    q: 'Quelle énergie libère X ?', options: [
      V('Deux fois plus que Y', 'E est proportionnelle à Δm.'),
      F('Quatre fois plus que Y', 'C’est c qui est au carré, pas Δm.'),
      F('La même que Y', 'La masse qui disparaît est différente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('car la vitesse de la lumière double aussi', 'La vitesse de la lumière est une constante.'),
      V('car E = Δm × c², avec c constante', 'Doubler Δm double E.'),
      F('car la masse avant de X est deux fois plus grande', 'Seule la différence de masse compte.'),
    ] } },
  // [GENRE]
  { id: 'sti2fis-ana-sonde', domaine: STI2FIS_DOM, titre: 'Réacteur ou Soleil',
    enonce: 'On remplace une centrale à fission par une machine qui ferait la même réaction que le Soleil.',
    schema: dessin('soleil', 'Le Soleil et son cœur'),
    q: 'Qu’est-ce qui change dans la réaction utilisée ?', options: [
      V('Les noyaux légers s’assemblent', 'Le Soleil fusionne des noyaux légers.'), F('Des noyaux lourds se cassent', 'C’est la réaction des centrales actuelles.'), F('Un combustible brûle dans l’air', 'Ce n’est pas une réaction nucléaire.')],
    justification: { q: 'Qu’est-ce qui ne change pas ?', options: [
      F('les noyaux de départ sont les mêmes', 'La fusion part de noyaux légers.'), V('une perte de masse donne de l’énergie', 'Fission et fusion ont ce point commun.'), F('la température nécessaire reste la même', 'La fusion exige une température bien plus haute.')] } },
];

export const STI2FIS_VAL = [
  // [ENERGIE]
  P({ id: 'sti2fis-val-sonde', titre: 'L’énergie d’une réaction', plausible: false,
    enonce: 'Une pile de sonde spatiale utilise des réactions nucléaires. Un élève calcule, pour un défaut de masse de 1,0 × 10⁻²⁹ kg : « E = 3,0 × 10⁻²¹ J ».',
    schema: dessin('sonde', 'La sonde et sa pile', { textes: ['Δm = 1,0 × 10⁻²⁹ kg', 'E annoncée : 3,0 × 10⁻²¹ J'] }),
    reperes: [['Célérité de la lumière', 'c = 3,00 × 10⁸ m/s'], ['Son carré', '9,0 × 10¹⁶ m²/s²']],
    estimation: { q: 'Quel est l’ordre de grandeur attendu ?', aide: 'Multipliez 10⁻²⁹ par 9 × 10¹⁶.', conclusion: '1,0 × 10⁻²⁹ × 9,0 × 10¹⁶ = 9,0 × 10⁻¹³ J.', options: [
      F('10⁻²¹ J', 'C’est le résultat obtenu sans mettre c au carré.'),
      F('10⁻⁴⁶ J', 'On multiplie par c², on ne divise pas.'),
      V('10⁻¹² J', 'La puissance de 10 vaut environ −29 + 17.'),
    ] },
    ver: 'L’énergie vaut 9,0 × 10⁻¹³ J.',
    q2: 'D’où vient l’erreur ?',
    options: [
      F('Il a pris le défaut de masse en grammes', 'La valeur est déjà en kilogrammes.'),
      V('Il a oublié de mettre c au carré', '1,0 × 10⁻²⁹ × 3,0 × 10⁸ = 3,0 × 10⁻²¹.'),
      F('Il a utilisé la mauvaise réaction', 'Le défaut de masse est donné.'),
    ] }),
  // [ENERGIE]
  P({ id: 'sti2fis-val-gramme', titre: 'Un gramme qui remplace des tonnes', plausible: true,
    enonce: 'Une brochure affirme : « la fission d’un gramme d’uranium 235 libère autant d’énergie que la combustion d’environ 2 tonnes de pétrole ».',
    schema: dessin('equation', 'La comparaison', { textes: ['1 g d’uranium 235 : 7,6 × 10¹⁰ J', '1 kg de pétrole : 4,2 × 10⁷ J'] }),
    reperes: [['1 g d’uranium 235', '7,6 × 10¹⁰ J'], ['1 kg de pétrole', '4,2 × 10⁷ J'], ['1 tonne', '1000 kg']],
    estimation: { q: 'Quelle masse de pétrole donne la même énergie ?', aide: 'Divisez l’énergie de l’uranium par celle d’un kilogramme de pétrole.', conclusion: '7,6 × 10¹⁰ divisé par 4,2 × 10⁷ donne environ 1800 kg.', options: [
      F('Environ 2 kg', 'Il y a un facteur mille d’écart.'),
      V('Environ 2 t', '1800 kg, soit près de 2 tonnes.'),
      F('Environ 2000 t', 'Ce serait pour un kilogramme d’uranium.'),
    ] },
    ver: 'La brochure est plausible : environ 1,8 tonne.',
    q2: 'Quelle limite faut-il préciser ?',
    options: [
      F('La fission ne libère pas d’énergie pendant la nuit', 'Une réaction nucléaire ne dépend pas de l’heure.'),
      F('Le pétrole libère de l’énergie sans dioxygène', 'Une combustion a besoin de dioxygène.'),
      V('Tous les noyaux ne réagissent pas en pratique', 'Le calcul suppose que tout l’uranium 235 fissionne.'),
    ] }),
  // [DEFAUT]
  P({ id: 'sti2fis-val-defaut', titre: 'Un défaut de masse', plausible: false,
    enonce: 'Pour une fission, les noyaux avant ont une masse totale de 3,919 × 10⁻²⁵ kg. Un élève annonce un défaut de masse de 3,9 × 10⁻²⁵ kg.',
    schema: dessin('equation', 'La fission étudiée', { textes: ['masse avant : 3,919 × 10⁻²⁵ kg', 'Δm annoncé : 3,9 × 10⁻²⁵ kg'] }),
    reperes: [['Défaut de masse d’une fission', 'quelques 10⁻²⁸ kg'], ['Masse d’un nucléon', '1,67 × 10⁻²⁷ kg']],
    estimation: { q: 'Comment doit être Δm par rapport à la masse avant ?', aide: 'Seule une très petite partie de la masse disparaît.', conclusion: 'Δm est environ mille fois plus petit que la masse de départ.', options: [
      V('Environ mille fois plus petit', 'Quelques 10⁻²⁸ kg contre 4 × 10⁻²⁵ kg.'),
      F('Presque égal à la masse avant', 'La masse disparaîtrait presque entièrement.'),
      F('Environ mille fois plus grand', 'La masse perdue ne peut pas dépasser la masse de départ.'),
    ] },
    ver: 'La valeur annoncée est presque toute la masse : ce n’est pas possible.',
    q2: 'Quelle erreur l’élève a-t-il probablement faite ?',
    options: [
      F('Il a ajouté les masses avant et après', 'La somme serait deux fois plus grande.'),
      V('Il a recopié la masse avant sans soustraire', 'Il faut soustraire la masse après.'),
      F('Il a converti des kilogrammes en grammes', 'La puissance de 10 ne serait pas celle-là.'),
    ] }),
];
