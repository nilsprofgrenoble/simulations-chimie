// Exercices de première STI2D, chapitre « Ondes sonores ». Préfixe : sti1son-.
// Ils accompagnent la simulation 491 ; les S'APP ne calculent jamais.
// Capacités (BO, 1re STI2D ; jamais affichées à l'élève) : milieu matériel nécessaire ; période, fréquence, longueur d'onde, célérité ;
// ordre de grandeur de la célérité dans l'air ; air, eau, métal ; distance avec ou sans réflexion ; amplitude et fréquence, hauteur et
// intensité ; domaine audible ; puissance et intensité acoustiques.
export const STI1SON_DOM = 'Ondes sonores (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1SON_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Onde', vue, titre, ...plus });

export const STI1SON_SIT = [
  { id: 'sti1son-sapp-concert', domaine: STI1SON_DOM, niveau: 1, titre: 'La fiche d’une enceinte',
    construire: () => ({
      enonce: 'La fiche d’une enceinte de concert indique : « Puissance acoustique émise : 2 W. Fréquences restituées : de 50 Hz à 18 kHz. Masse : 12 kg. » Un technicien veut l’intensité du son à 10 m.',
      schema: dessin('hautparleur', 'L’enceinte'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le technicien ?', aide: 'Lisez la dernière phrase.',
          o: [F('La fréquence du son', 'Elle est déjà donnée par la fiche.'), V('L’intensité du son à 10 m', 'C’est la grandeur demandée.'), F('La masse de l’enceinte', 'Elle est donnée.')] },
        { id: 'donnee', titre: 'La donnée utile', q: 'Quelle donnée de la fiche sert à la trouver ?', aide: 'L’intensité vient de la puissance.',
          o: [F('La masse', 'Elle n’a aucun lien avec le son.'), F('Les fréquences restituées', 'Elles ne donnent pas l’intensité.'), V('La puissance acoustique', 'I = P divisée par la surface.')] },
        { id: 'manque', titre: 'La donnée à ajouter', q: 'Que faut-il connaître en plus de la puissance ?', aide: 'La puissance se répartit dans l’espace.',
          o: [V('La surface sur laquelle le son se répartit', 'Elle dépend de la distance.'), F('La couleur de la scène', 'Elle ne joue aucun rôle.'), F('La masse du public', 'Elle n’entre pas dans le calcul.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas au calcul de l’intensité ?', aide: 'Elle concerne le transport de l’appareil.',
          o: [F('La puissance acoustique', 'C’est la donnée centrale.'), F('La distance de 10 m', 'Elle fixe la surface.'), V('La masse de 12 kg', 'Elle ne concerne pas le son.')] },
      ],
      retenir: ['L’intensité est la puissance divisée par la surface.', 'La surface grandit avec la distance.'],
    }) },
  { id: 'sti1son-sapp-sonar', domaine: STI1SON_DOM, niveau: 1, titre: 'Le sondeur d’un bateau',
    construire: () => ({
      enonce: 'La notice d’un sondeur indique : « L’appareil envoie un ultrason vers le fond et mesure la durée avant le retour de l’écho. Célérité dans l’eau : 1500 m/s. Fréquence : 50 kHz. Écran étanche. »',
      schema: dessin('ultrason', 'Un son et son écho'),
      etapes: [
        { id: 'mesure', titre: 'La mesure', q: 'Que mesure directement le sondeur ?', aide: 'La notice dit « mesure la durée ».',
          o: [F('La profondeur du fond', 'Il la calcule ensuite.'), V('La durée aller et retour', 'Il mesure le temps avant l’écho.'), F('La célérité du son', 'Elle est donnée.')] },
        { id: 'trajet', titre: 'Le trajet', q: 'Quel trajet le son parcourt-il pendant cette durée ?', aide: 'L’écho revient jusqu’au bateau.',
          o: [V('Deux fois la profondeur', 'L’aller puis le retour.'), F('Une fois la profondeur', 'Il manque le retour.'), F('La moitié de la profondeur', 'Le son fait tout le trajet.')] },
        { id: 'donnee', titre: 'La donnée utile', q: 'Quelle donnée avec la durée donne la profondeur ?', aide: 'distance = célérité × durée.',
          o: [F('La fréquence', 'Elle ne sert pas à la distance.'), F('L’étanchéité de l’écran', 'Elle ne concerne pas la mesure.'), V('La célérité dans l’eau', 'd = c × durée, puis on divise par deux.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à trouver la profondeur ?', aide: 'Elle concerne la protection de l’appareil.',
          o: [F('La célérité', 'Elle est indispensable.'), F('La durée mesurée', 'Elle est indispensable.'), V('L’étanchéité de l’écran', 'Elle ne joue aucun rôle.')] },
      ],
      retenir: ['L’écho parcourt deux fois la distance.', 'La célérité dépend du milieu.'],
    }) },
];

export const STI1SON_ANA = [
  { id: 'sti1son-ana-milieux', domaine: STI1SON_DOM, titre: 'Air, eau ou rail ?',
    enonce: 'Un coup de marteau sur un rail est entendu par deux personnes à la même distance : l’une colle son oreille au rail, l’autre écoute dans l’air.',
    schema: dessin('ressort', 'Un son qui traverse un matériau'),
    q: 'Qui entend le son en premier ?', options: [
      F('La personne qui écoute dans l’air', 'Le son va moins vite dans l’air que dans un métal.'),
      V('La personne à l’oreille sur le rail', 'La célérité est plus grande dans un métal.'),
      F('Les deux exactement au même instant', 'La célérité dépend du milieu.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le son va plus vite dans le métal', 'Environ quinze fois plus vite que dans l’air.'),
      F('le marteau pousse l’air moins fort', 'La force ne change pas la célérité.'),
      F('le rail amplifie la fréquence', 'La fréquence ne change pas.'),
    ] } },
  { id: 'sti1son-ana-aigu', domaine: STI1SON_DOM, titre: 'Grave ou aigu',
    enonce: 'Deux sons sont comparés : le premier a une fréquence de 200 Hz, le second de 2000 Hz, avec la même amplitude.',
    schema: dessin('hautparleur', 'Deux sons'),
    q: 'Que perçoit-on avec le second ?', options: [
      F('Un son beaucoup plus fort', 'L’amplitude n’a pas changé.'),
      F('Un son qui dure plus longtemps', 'La fréquence ne règle pas la durée.'),
      V('Un son plus aigu', 'Plus la fréquence est grande, plus le son est aigu.'),
    ],
    justification: { q: 'Et si l’on augmente seulement l’amplitude ?', options: [
      V('le son devient plus fort', 'L’amplitude règle l’intensité.'),
      F('le son devient plus aigu', 'La hauteur dépend de la fréquence.'),
      F('le son devient plus grave', 'La hauteur ne dépend pas de l’amplitude.'),
    ] } },
  { id: 'sti1son-ana-audible', domaine: STI1SON_DOM, titre: 'Ce que l’on n’entend pas',
    enonce: 'Un sifflet pour chiens émet à 25 000 Hz. Son maître ne l’entend pas.',
    schema: dessin('hautparleur', 'Un sifflet'),
    q: 'Comment appelle-t-on ce son ?', options: [
      F('Un infrason', 'Un infrason est en dessous de 20 Hz.'),
      V('Un ultrason', 'Il est au-dessus de 20 000 Hz.'),
      F('Un son grave', 'Il est au contraire très aigu.'),
    ],
    justification: { q: 'Quel domaine l’oreille humaine entend-elle ?', options: [
      F('de 1 Hz à 100 Hz environ', 'Ce domaine est trop étroit et trop bas.'),
      F('de 200 kHz à 2 MHz environ', 'Ce sont des ultrasons d’imagerie.'),
      V('de 20 Hz à 20 kHz environ', 'Au-delà, on parle d’ultrasons.'),
    ] } },
  { id: 'sti1son-ana-distance', domaine: STI1SON_DOM, titre: 'S’éloigner d’une enceinte',
    enonce: 'Une enceinte émet la même puissance. Un spectateur s’éloigne : la surface sur laquelle le son se répartit est quatre fois plus grande.',
    schema: dessin('hautparleur', 'L’enceinte'),
    q: 'Que devient l’intensité acoustique ?', options: [
      V('Elle est divisée par quatre', 'I = P divisée par S.'),
      F('Elle est multipliée par quatre', 'La même puissance sur plus de surface donne moins.'),
      F('Elle ne change pas', 'La surface a changé.'),
    ],
    justification: { q: 'La puissance de l’enceinte :', options: [
      F('est divisée par quatre aussi', 'L’enceinte émet toujours autant.'),
      V('reste la même', 'Elle se répartit seulement sur plus de surface.'),
      F('est multipliée par quatre', 'Rien ne l’augmente.'),
    ] } },
];

export const STI1SON_VAL = [
  P({ id: 'sti1son-val-tonnerre', titre: 'Après l’éclair, le tonnerre', plausible: true,
    enonce: 'On voit un éclair, puis on entend le tonnerre 6 s plus tard. Un élève annonce que l’orage est à environ 2 km.',
    schema: dessin('hautparleur', 'Un coup de tonnerre'),
    reperes: [['Célérité du son dans l’air', '340 m/s'], ['Lumière', 'arrive presque instantanément']],
    estimation: { q: 'Quelle distance parcourt le son en 6 s ?', aide: 'Multipliez la célérité par la durée.', conclusion: '340 × 6 ≈ 2000 m.', options: [
      F('Environ 200 m', 'C’est dix fois trop petit.'),
      F('Environ 20 km', 'C’est dix fois trop grand.'),
      V('Environ 2 km', '340 × 6 donne 2040 m.'),
    ] },
    ver: 'La distance est plausible.',
    q2: 'Pourquoi n’utilise-t-on pas la moitié de la durée ?',
    options: [
      V('parce que le son ne fait que l’aller', 'Il n’y a pas d’écho ici.'),
      F('parce que la lumière est plus lente', 'La lumière est bien plus rapide.'),
      F('parce que l’orage se déplace vite', 'Cela ne change pas le calcul.'),
    ] }),
  P({ id: 'sti1son-val-echo', titre: 'Un écho contre une falaise', plausible: false,
    enonce: 'Un randonneur crie vers une falaise et entend l’écho 2 s plus tard. Il annonce que la falaise est à 680 m.',
    schema: dessin('ultrason', 'Un son et son écho'),
    reperes: [['Célérité du son dans l’air', '340 m/s'], ['Durée mesurée', 'aller et retour']],
    estimation: { q: 'À quelle distance est la falaise ?', aide: 'Le son fait l’aller puis le retour.', conclusion: '340 × 2 = 680 m de trajet, donc 340 m jusqu’à la falaise.', options: [
      F('Environ 68 m', 'C’est trop petit.'),
      V('Environ 340 m', 'La moitié du trajet total.'),
      F('Environ 1400 m', 'Il ne faut pas doubler.'),
    ] },
    ver: 'Le randonneur se trompe : la falaise est à 340 m.',
    q2: 'D’où vient son erreur ?',
    options: [
      F('Il a pris la célérité de la lumière', 'Le résultat serait immense.'),
      F('Il a divisé la durée par deux fois', 'Alors le résultat serait trop petit.'),
      V('Il a oublié que l’écho fait un aller-retour', '680 m correspond au trajet total.'),
    ] }),
  P({ id: 'sti1son-val-espace', titre: 'L’intensité d’une petite enceinte', plausible: false,
    enonce: 'Une enceinte émet 0,50 W. Un élève annonce qu’à 2 m, l’intensité du son vaut 25 W/m².',
    schema: dessin('hautparleur', 'L’enceinte'),
    reperes: [['Surface à 2 m', 'environ 50 m²'], ['Relation', 'I = P divisée par S']],
    estimation: { q: 'Quel ordre de grandeur pour I ?', aide: 'Divisez 0,50 W par 50 m².', conclusion: '0,50 divisé par 50 donne 0,01 W/m².', options: [
      V('Environ 0,01 W/m²', '0,50 divisé par 50.'),
      F('Environ 1 W/m²', 'C’est cent fois trop grand.'),
      F('Environ 100 W/m²', 'La surface divise la puissance.'),
    ] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'D’où vient probablement l’erreur ?',
    options: [
      F('Il a ajouté la surface à la puissance', 'Le résultat serait d’environ 50.'),
      V('Il a multiplié au lieu de diviser', 'Il faut diviser P par S, pas multiplier.'),
      F('Il a pris la célérité du son', 'La célérité n’entre pas dans cette formule.'),
    ] }),
];
