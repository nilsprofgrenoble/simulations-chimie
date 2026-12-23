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
      enonce: 'Un panneau explique le fonctionnement d’un réacteur : « Des neutrons frappent des noyaux d’uranium 235. Défaut de masse d’une réaction : 3,1 × 10⁻²⁸ kg. Célérité de la lumière : 3,00 × 10⁸ m/s. Température de l’eau : 40 °C. »',
      schema: dessin('reacteur', 'La coupe du réacteur', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'genre', titre: 'Le type de réaction', q: 'Quel type de réaction se produit avec l’uranium 235 ?', aide: 'Un noyau lourd reçoit un neutron.',
          o: [F('Une fusion de deux noyaux légers', 'L’uranium est un noyau très lourd.'), F('Une combustion dans le dioxygène', 'Une combustion ne transforme pas les noyaux.'), V('Une fission du noyau d’uranium', 'Le noyau lourd se casse en deux noyaux plus légers.')] },
        { id: 'donnees', titre: 'Les données utiles', q: 'Quelles données faut-il pour trouver l’énergie d’une réaction ?', aide: 'Cherchez la relation d’Einstein.',
          o: [F('Le défaut de masse et la température de l’eau', 'La température de l’eau n’entre pas dans la relation.'), V('Le défaut de masse et la célérité de la lumière', 'On calcule E = Δm × c².'), F('La célérité de la lumière et la température de l’eau', 'Il manque la masse qui disparaît.')] },
        { id: 'sens', titre: 'Le défaut de masse', q: 'Que représente la valeur 3,1 × 10⁻²⁸ kg ?', aide: 'Comparez les masses avant et après.',
          o: [V('La masse avant moins la masse après', 'C’est la masse qui correspond à l’énergie libérée.'), F('La masse d’un noyau d’uranium 235', 'Un noyau d’uranium pèse environ 4 × 10⁻²⁵ kg.'), F('La masse du neutron qui frappe le noyau', 'Un neutron pèse environ 1,7 × 10⁻²⁷ kg.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à calculer l’énergie ?', aide: 'Elle ne figure pas dans la relation.',
          o: [F('Le défaut de masse', 'Il est indispensable.'), F('La célérité de la lumière', 'Elle apparaît au carré dans la relation.'), V('La température de l’eau', 'Elle ne change pas l’énergie libérée par un noyau.')] },
      ],
      retenir: ['Fission : un noyau lourd se casse.', 'E = Δm × c², avec Δm = masse avant − masse après.'],
    }) },
  // [GENRE]
  { id: 'sti2fis-sapp-soleil', domaine: STI2FIS_DOM, niveau: 1, titre: 'Au cœur du Soleil',
    construire: () => ({
      enonce: 'Un article indique : « Au cœur du Soleil, à 15 millions de degrés, deux noyaux d’hélium 3 donnent un noyau d’hélium 4 et deux protons. Le Soleil a environ 4,6 milliards d’années. »',
      schema: dessin('soleil', 'Le Soleil et son cœur'),
      etapes: [
        { id: 'genre', titre: 'Le type de réaction', q: 'Quel type de réaction est décrit ?', aide: 'Regardez la taille des noyaux de départ.',
          o: [V('Une fusion de noyaux légers', 'Deux petits noyaux en forment un plus gros.'), F('Une fission d’un noyau lourd', 'L’hélium 3 est un noyau léger.'), F('Une réaction chimique', 'Les noyaux sont modifiés : c’est nucléaire.')] },
        { id: 'produits', titre: 'Les produits', q: 'Quelles particules sont produites ?', aide: 'Relisez la phrase après « donnent ».',
          o: [F('Deux noyaux d’hélium 3', 'Ce sont les noyaux de départ.'), V('Un hélium 4 et deux protons', 'Ce sont les noyaux formés.'), F('Un hélium 4 et deux neutrons', 'L’article parle de protons.')] },
        { id: 'condition', titre: 'La condition', q: 'Quelle condition permet cette réaction ?', aide: 'Les noyaux se repoussent : ils doivent aller très vite.',
          o: [F('Une masse très petite', 'La masse des noyaux ne suffit pas.'), F('Un âge très élevé', 'L’âge du Soleil n’est pas une condition.'), V('Une température très élevée', 'Elle permet aux noyaux de se rapprocher assez.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle information ne sert pas à décrire la réaction ?', aide: 'Elle porte sur l’histoire de l’astre.',
          o: [F('La température du cœur', 'Elle explique pourquoi la réaction a lieu.'), V('L’âge du Soleil', 'Il ne décrit pas la réaction elle-même.'), F('Le nom des noyaux', 'Ils définissent la réaction.')] },
      ],
      retenir: ['Fusion : des noyaux légers s’unissent.', 'Elle demande une température très élevée.'],
    }) },
];

export const STI2FIS_ANA = [
  // [GENRE]
  { id: 'sti2fis-ana-equation', domaine: STI2FIS_DOM, titre: 'Lire une équation',
    enonce: 'Voici une réaction : ¹₀n + ²³⁹₉₄Pu → ¹⁰²₄₂Mo + ¹³⁵₅₂Te + 3 ¹₀n.',
    schema: dessin('equation', 'La réaction', { textes: ['¹₀n + ²³⁹₉₄Pu → ¹⁰²₄₂Mo + ¹³⁵₅₂Te + 3 ¹₀n'] }),
    q: 'Quel est ce type de réaction ?', options: [
      F('Une fusion', 'Le noyau de départ est très lourd et se sépare.'),
      F('Une désintégration spontanée', 'Ici un neutron provoque la réaction.'),
      V('Une fission', 'Le plutonium se casse en deux noyaux plus légers.'),
    ],
    justification: { q: 'Que peuvent faire les trois neutrons produits ?', options: [
      V('provoquer d’autres fissions de noyaux voisins', 'C’est la réaction en chaîne.'),
      F('diminuer la masse des noyaux voisins sans choc', 'Un neutron agit en frappant un noyau.'),
      F('fusionner entre eux pour former de l’hydrogène', 'Des neutrons ne forment pas d’hydrogène ainsi.'),
    ] } },
  // [DEFAUT]
  { id: 'sti2fis-ana-masse', domaine: STI2FIS_DOM, titre: 'Comparer des masses',
    enonce: 'Pour une réaction qui libère de l’énergie, on additionne les masses de tous les noyaux avant, puis après.',
    schema: dessin('equation', 'La réaction à étudier', { textes: ['noyaux avant → noyaux après', 'de l’énergie est libérée'] }),
    q: 'Que constate-t-on ?', options: [
      F('La masse après est plus grande qu’avant', 'Il faudrait alors fournir de l’énergie.'),
      V('La masse après est plus petite qu’avant', 'La masse manquante correspond à l’énergie libérée.'),
      F('Les deux masses sont exactement égales', 'Il n’y aurait aucune énergie libérée.'),
    ],
    justification: { q: 'Comment calcule-t-on le défaut de masse ?', options: [
      F('en ajoutant la masse avant à la masse après', 'On mesure une différence, pas une somme.'),
      F('en divisant la masse avant par la masse après', 'Le défaut de masse est en kilogrammes.'),
      V('en retirant la masse après à la masse avant', 'Δm = m avant − m après.'),
    ] } },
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
    enonce: 'Une centrale nucléaire actuelle et le Soleil produisent tous deux de l’énergie à partir de noyaux.',
    schema: dessin('soleil', 'Le Soleil et son cœur'),
    q: 'Quelle est la différence ?', options: [
      F('La centrale fusionne, le Soleil fissionne', 'C’est l’inverse.'),
      F('Les deux fonctionnent par combustion', 'Aucune combustion n’a lieu.'),
      V('La centrale fissionne, le Soleil fusionne', 'Noyaux lourds dans l’une, noyaux légers dans l’autre.'),
    ],
    justification: { q: 'Quel point commun ont-ils ?', options: [
      V('une petite perte de masse donne de l’énergie', 'Dans les deux cas E = Δm × c².'),
      F('la même température dans le cœur de chacun', 'Le Soleil est bien plus chaud.'),
      F('les mêmes noyaux de départ dans la réaction', 'L’uranium et l’hydrogène sont différents.'),
    ] } },
];

export const STI2FIS_VAL = [
  // [ENERGIE]
  P({ id: 'sti2fis-val-sonde', titre: 'L’énergie d’une réaction', plausible: false,
    enonce: 'Une pile de sonde spatiale utilise des réactions nucléaires. Un élève calcule, pour un défaut de masse de 1,0 × 10⁻²⁹ kg : « E = 3,0 × 10⁻²¹ J ».',
    schema: dessin('sonde', 'La sonde et sa pile', { textes: ['Δm = 1,0 × 10⁻²⁹ kg', 'E annoncée : 3,0 × 10⁻²¹ J'] }),
    reperes: [['Énergie libérée', 'E = Δm × c²'], ['Célérité de la lumière', 'c = 3,00 × 10⁸ m/s'], ['c²', '9,0 × 10¹⁶ m²/s²']],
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
    reperes: [['Défaut de masse', 'Δm = m avant − m après'], ['Ordre de grandeur d’une fission', 'quelques 10⁻²⁸ kg']],
    estimation: { q: 'Comment doit être Δm par rapport à la masse avant ?', aide: 'Seule une très petite partie de la masse disparaît.', conclusion: 'Δm est environ mille fois plus petit que la masse de départ.', options: [
      V('Environ mille fois plus petit', 'Quelques 10⁻²⁸ kg contre 4 × 10⁻²⁵ kg.'),
      F('Presque égal à la masse avant', 'La masse disparaîtrait presque entièrement.'),
      F('Environ mille fois plus grand', 'La masse perdue ne peut pas dépasser la masse de départ.'),
    ] },
    ver: 'La valeur annoncée est presque toute la masse : ce n’est pas possible.',
    q2: 'Qu’a probablement fait l’élève ?',
    options: [
      F('Il a ajouté les masses avant et après', 'La somme serait deux fois plus grande.'),
      V('Il a recopié la masse avant sans soustraire', 'Il faut soustraire la masse après.'),
      F('Il a converti des kilogrammes en grammes', 'La puissance de 10 ne serait pas celle-là.'),
    ] }),
];
