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
      enonce: 'La fiche d’une enceinte indique : « Puissance acoustique émise : 2 W. Fréquences : de 50 Hz à 18 kHz. Puissance électrique consommée : 60 W. Masse : 12 kg. » Un technicien veut l’intensité du son à 10 m.',
      schema: dessin('hautparleur', 'L’enceinte'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le technicien, et en quelle unité ?', aide: 'Lisez la dernière phrase.',
          o: [F('Une puissance, en watts', 'Elle est donnée.'), V('Une intensité, en watts par mètre carré', 'Puissance du son par unité de surface.'), F('Une fréquence, en hertz', 'Elle est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Seule la puissance du son compte, avec la distance.',
          o: [F('La puissance électrique et la distance', '60 W sont consommés, pas émis en son.'), F('La puissance acoustique et la masse', 'La masse ne joue aucun rôle.'), V('La puissance acoustique et la distance', 'La puissance du son se répartit sur la surface.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la puissance utile ?', aide: 'Elle se note P.',
          o: [V('P = 2 W', 'Puissance acoustique.'), F('P = 60 W', 'C’est la puissance électrique.'), F('I = 2 W', 'I s’exprime en W/m².')] },
      ],
      retenir: ['Seule la puissance du son se répartit.', 'La surface grandit avec la distance.'],
    }) },
  { id: 'sti1son-sapp-sonar', domaine: STI1SON_DOM, niveau: 1, titre: 'Le sondeur d’un bateau',
    construire: () => ({
      enonce: 'La notice d’un sondeur indique : « L’appareil envoie un ultrason de 50 kHz vers le fond et mesure la durée avant l’écho : 0,040 s. Célérité dans l’eau : 1500 m/s. Écran de 7 pouces. » On veut la profondeur.',
      schema: dessin('ultrason', 'Un son et son écho'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'La profondeur est une distance.',
          o: [F('Une durée, en secondes', 'Elle est mesurée.'), F('Une fréquence, en hertz', 'Elle est donnée.'), V('Une profondeur, en mètres', 'Distance du bateau au fond.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'La distance vient de la célérité et de la durée.',
          o: [V('1500 m/s et 0,040 s', 'Le son fait l’aller puis le retour.'), F('1500 m/s et 50 kHz', 'La fréquence ne donne pas la distance.'), F('0,040 s et 7 pouces', 'L’écran ne joue aucun rôle.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que représente la durée de 0,040 s ?', aide: 'L’écho revient jusqu’au bateau.',
          o: [F('La durée de l’aller seulement', 'Il manque le retour.'), V('La durée de l’aller et du retour', 'Elle couvre deux fois la profondeur.'), F('La période de l’ultrason', 'La période est bien plus courte.')] },
      ],
      retenir: ['L’écho fait l’aller et le retour.', 'La fréquence ne sert pas à la distance.'],
    }) },
];

export const STI1SON_ANA = [
  { id: 'sti1son-ana-milieux', domaine: STI1SON_DOM, titre: 'Air, eau ou rail ?',
    enonce: 'Une personne écoute un coup de marteau donné sur un rail à 100 m. Elle remplace son oreille dans l’air par son oreille posée sur le rail.',
    schema: dessin('ressort', 'Un son qui traverse un matériau'),
    q: 'Que devient la durée mise par le son pour arriver ?', options: [
      F('Elle augmente', 'Le son va plus vite dans le métal.'), V('Elle diminue', 'La célérité est plus grande dans un métal.'), F('Elle ne change pas', 'La célérité dépend du milieu.')],
    justification: { q: 'Pourquoi ?', options: [
      V('le son va plus vite dans le métal', 'Environ quinze fois plus vite que dans l’air.'), F('le marteau pousse l’air moins fort', 'La force ne change pas la célérité.'), F('le rail amplifie la fréquence', 'La fréquence ne change pas.')] } },
  { id: 'sti1son-ana-aigu', domaine: STI1SON_DOM, titre: 'Grave ou aigu',
    enonce: 'Un son passe de 200 Hz à 2000 Hz, avec la même amplitude.',
    schema: dessin('hautparleur', 'Deux sons'),
    q: 'Que devient le son perçu ?', options: [
      F('Il devient plus fort', 'L’amplitude n’a pas changé.'), F('Il dure plus longtemps', 'La fréquence ne règle pas la durée.'), V('Il devient plus aigu', 'Plus la fréquence est grande, plus le son est aigu.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la célérité du son augmente avec la fréquence', 'Dans l’air, elle reste la même.'), V('les vibrations sont dix fois plus rapides', 'La fréquence fixe la hauteur.'), F('l’amplitude est multipliée par dix', 'L’énoncé la dit inchangée.')] } },
  { id: 'sti1son-ana-audible', domaine: STI1SON_DOM, titre: 'Ce que l’on n’entend pas',
    enonce: 'La fréquence d’un sifflet passe de 5000 Hz à 25 000 Hz. Son maître cesse de l’entendre.',
    schema: dessin('hautparleur', 'Un sifflet'),
    q: 'Dans quel domaine le son est-il passé ?', options: [
      V('Les ultrasons', 'Au-dessus de 20 000 Hz.'), F('Les infrasons', 'Ils sont sous 20 Hz.'), F('Les sons graves', 'Il est au contraire très aigu.')],
    justification: { q: 'Pourquoi le maître n’entend-il plus ?', options: [
      F('le son est devenu trop faible pour l’oreille', 'L’énoncé ne parle que de la fréquence.'), V('il dépasse la limite haute de l’oreille', 'Cette limite est d’environ 20 kHz.'), F('le son ne se propage plus dans l’air', 'Un ultrason se propage aussi dans l’air.')] } },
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
    reperes: [['Célérité du son dans l’air', '340 m/s'], ['Écho en montagne', 'le son frappe puis revient']],
    estimation: { q: 'À quelle distance est la falaise ?', aide: 'Le son fait l’aller puis le retour.', conclusion: '340 × 2 = 680 m de trajet, donc 340 m jusqu’à la falaise.', options: [
      F('Environ 68 m', 'C’est trop petit.'),
      V('Environ 340 m', 'La moitié du trajet total.'),
      F('Environ 1400 m', 'Il ne faut pas doubler.'),
    ] },
    ver: 'Le randonneur se trompe : la falaise est à 340 m.',
    q2: 'Quelle erreur le randonneur fait-il ?',
    options: [
      F('Il a pris la célérité de la lumière', 'Le résultat serait immense.'),
      F('Il a divisé la durée par deux fois', 'Alors le résultat serait trop petit.'),
      V('Il a oublié que l’écho fait un aller-retour', '680 m correspond au trajet total.'),
    ] }),
  P({ id: 'sti1son-val-espace', titre: 'L’intensité d’une petite enceinte', plausible: false,
    enonce: 'Une enceinte émet 0,50 W. Un élève annonce qu’à 2 m, l’intensité du son vaut 25 W/m².',
    schema: dessin('hautparleur', 'L’enceinte'),
    reperes: [['Surface à 2 m', 'environ 50 m²'], ['Conversation ordinaire', 'environ 10⁻⁶ W/m²']],
    estimation: { q: 'Quel ordre de grandeur pour I ?', aide: 'Divisez 0,50 W par 50 m².', conclusion: '0,50 divisé par 50 donne 0,01 W/m².', options: [
      V('Environ 0,01 W/m²', '0,50 divisé par 50.'),
      F('Environ 1 W/m²', 'C’est cent fois trop grand.'),
      F('Environ 100 W/m²', 'La surface divise la puissance.'),
    ] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('Il a additionné la puissance et la surface', 'Le résultat serait d’environ 50.'),
      V('Il a multiplié au lieu de diviser', 'Il faut diviser P par S, pas multiplier.'),
      F('Il a pris la célérité du son', 'La célérité n’entre pas dans cette formule.'),
    ] }),
];
