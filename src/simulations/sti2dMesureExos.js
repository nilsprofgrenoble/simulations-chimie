// Exercices des simulations 486 (1re STI2D, préfixe sti1mes-) et 487 (Tle STI2D, préfixe sti2mes-) « Mesure et incertitudes ».
// Des objets différents de ceux des parcours ; les S'APP ne calculent jamais. Capacités : en-tête de sti2dMesureModele.js.
export const STI1MES_DOM = 'Mesure et incertitudes (1re STI2D)';
export const STI2MES_DOM = 'Mesure et incertitudes (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const P = dom => o => ({ ...o, domaine: dom, niveau: 2, verdict: [['Plausible', o.plausible, o.ver], ['Pas plausible', !o.plausible, o.ver]] });
const P1 = P(STI1MES_DOM), P2 = P(STI2MES_DOM);
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Mes', vue, titre, ...plus });
const fiche = (titre, textes) => dessin('fiche', titre, { textes });

export const STI1MES_SIT = [
  { id: 'sti1mes-sapp-balance', domaine: STI1MES_DOM, niveau: 1, titre: 'La fiche d’une balance d’atelier',
    construire: () => ({
      enonce: 'Une balance d’atelier porte la fiche : « Portée : 3 kg. Affichage au gramme. Précision : 2 g. Alimentation : 4 piles. » On pèse une seule fois une pièce d’aluminium : l’écran indique 452. On veut l’incertitude-type de cette mesure.',
      schema: fiche('La balance', ['portée : 3 kg', 'affichage au gramme', 'précision : 2 g', 'lecture : 452']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'L’incertitude a l’unité de la mesure.',
          o: [V('Une incertitude-type, en grammes', 'Elle porte sur la masse lue.'), F('Une portée, en kilogrammes', 'La portée est donnée.'), F('Une précision, sans unité', 'La précision s’exprime en grammes.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée faut-il garder ?', aide: 'Une seule lecture : on utilise l’instrument.',
          o: [F('La portée de 3 kg', 'La portée est la masse maximale pesable.'), V('La précision de 2 g', 'Elle décrit le doute d’une mesure unique.'), F('Les 4 piles', 'Elles ne changent pas la précision.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la lecture ?', aide: 'La masse se note m.',
          o: [F('m = 452 kg', 'La balance pèse au plus 3 kg.'), F('m = 2 g', '2 g est la précision, pas la masse.'), V('m = 452 g', 'L’affichage est au gramme.')] },
      ],
      retenir: ['Mesure unique : on part de la précision de l’instrument.', 'L’incertitude a l’unité de la grandeur.'],
    }) },
  { id: 'sti1mes-sapp-thermometres', domaine: STI1MES_DOM, niveau: 1, titre: 'Comparer deux thermomètres',
    construire: () => ({
      enonce: 'Deux thermomètres sont comparés. Une élève plonge chacun dix fois dans un bain de référence à 37,0 °C et note les lectures. La salle est à 21 °C et le bain contient 2 L d’eau. On veut savoir lequel est le plus juste.',
      schema: fiche('Le relevé', ['référence : 37,0 °C', 'thermomètre 1 : 10 lectures', 'thermomètre 2 : 10 lectures']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on pour chaque thermomètre ?', aide: 'La justesse compare les lectures à la référence.',
          o: [F('La température de la salle', 'Elle n’aide pas à juger un thermomètre.'), V('L’écart de la moyenne à la référence', 'C’est la justesse, en degrés.'), F('Le volume d’eau du bain', 'Il ne concerne pas le thermomètre.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut les lectures et la référence.',
          o: [F('Les lectures et 21 °C', 'La salle n’est pas la référence.'), F('Les lectures et 2 L', 'Le volume ne sert pas à comparer.'), V('Les lectures et 37,0 °C', 'La moyenne se compare à la référence.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la référence ?', aide: 'La température de référence se note θref.',
          o: [V('θref = 37,0 °C', 'Valeur et unité du bain de référence.'), F('θref = 21 °C', 'C’est la température de la salle.'), F('θref = 2,0 L', 'Un volume n’est pas une température.')] },
      ],
      retenir: ['Justesse : la moyenne comparée à la référence.', 'Fidélité : la dispersion des lectures.'],
    }) },
];

export const STI1MES_ANA = [
  { id: 'sti1mes-ana-cibles', domaine: STI1MES_DOM, titre: 'Deux voltmètres',
    enonce: 'Deux voltmètres mesurent plusieurs fois une tension de référence. Les points montrent les lectures de chacun.',
    schema: dessin('series', 'Les lectures des deux voltmètres', { textes: ['voltmètre 1', 'voltmètre 2'], a: [-4, -2, -1, 0, 0, 1, 2, 4], b: [2, 3, 3, 3, 3, 4] }),
    q: 'Quel voltmètre est le plus fidèle ?', options: [
      F('Le voltmètre 1', 'Ses points sont étalés.'), V('Le voltmètre 2', 'Ses points sont groupés.'), F('Ils le sont autant', 'Les étalements sont très différents.')],
    justification: { q: 'Que regarde-t-on pour la fidélité ?', options: [
      F('la distance des points au trait de référence', 'Cela concerne la justesse.'), F('le nombre de points placés à droite du trait', 'Le côté ne dit rien de la dispersion.'), V('l’étalement des points autour de leur moyenne', 'C’est la dispersion.')] } },
  { id: 'sti1mes-ana-repeter', domaine: STI1MES_DOM, titre: 'Répéter avec un appareil décalé',
    enonce: 'Une balance affiche 3 g quand son plateau est vide. Une élève propose de peser cent fois un objet puis de faire la moyenne.',
    schema: fiche('La balance vide', ['plateau vide', 'affichage : 3 g']),
    q: 'La moyenne des cent pesées sera-t-elle juste ?', options: [
      V('Non, elle restera décalée d’environ 3 g', 'Le même décalage est présent à chaque pesée.'), F('Oui, les erreurs se compensent toujours', 'Seules les erreurs au hasard se compensent en partie.'), F('Oui, à partir de cinquante pesées', 'Aucun nombre de pesées n’enlève un décalage.')],
    justification: { q: 'Que faut-il faire ?', options: [
      F('peser l’objet mille fois au lieu de cent', 'Le décalage reste.'), V('remettre la balance à zéro avant de peser', 'On supprime la cause du décalage.'), F('retenir la plus petite des cent pesées', 'Ce choix n’a pas de justification.')] } },
  { id: 'sti1mes-ana-n', domaine: STI1MES_DOM, titre: 'Vingt mesures au lieu de cinq',
    enonce: 'Un technicien mesure une résistance 5 fois, puis recommence avec 20 mesures. La dispersion des lectures reste à peu près la même.',
    schema: fiche('Les deux séries', ['série 1 : n = 5', 'série 2 : n = 20', 'même écart-type s']),
    q: 'Que devient l’incertitude-type de la moyenne ?', options: [
      F('Elle est divisée par 4', 'Le gain est moins rapide que le nombre.'), F('Elle reste la même', 'Plus de mesures précisent la moyenne.'), V('Elle est divisée par 2', 'Quatre fois plus de mesures, deux fois moins.')],
    justification: { q: 'Pourquoi ?', options: [
      V('la moyenne se précise moins vite que n ne croît', 'Quatre fois plus de mesures pour moitié moins.'), F('chaque mesure de plus la précise toujours d’autant', 'Alors elle serait divisée par 4.'), F('la dispersion diminue avec plus de mesures', 'L’énoncé la dit inchangée.')] } },
  { id: 'sti1mes-ana-unite', domaine: STI1MES_DOM, titre: 'Une unité qui change tout',
    enonce: 'Sur un plan, on retire l’unité d’une cote : « 25 mm » devient « 25 ». L’atelier fabrique alors 25 cm.',
    schema: fiche('Le plan', ['cote : 25', 'unité : non écrite']),
    q: 'Que devient le risque d’erreur ?', options: [
      F('Il reste le même', 'Sans unité, le nombre seul est ambigu.'), V('Il augmente', '25 peut désigner des mm ou des cm.'), F('Il diminue', 'Retirer une information n’aide pas.')],
    justification: { q: 'Pourquoi ?', options: [
      F('le nombre 25 a trop peu de chiffres', 'Les chiffres ne disent pas l’unité.'), F('l’atelier ne connaît pas la grandeur mesurée', 'Une cote est une longueur.'), V('une valeur sans unité ne veut rien dire', 'On écrit toujours nombre et unité.')] } },
];

export const STI1MES_VAL = [
  P1({ id: 'sti1mes-val-chiffres', titre: 'Huit chiffres sur l’écran', plausible: false,
    enonce: 'Avec une règle graduée au millimètre, un élève mesure une planche puis divise en trois. Il annonce la longueur d’un morceau : « 133,33333 mm ».',
    schema: fiche('La règle', ['graduations : 1 mm', 'résultat : 133,33333 mm']),
    reperes: [['Lecture au millimètre', 'doute de quelques dixièmes de millimètre'], ['Planche sciée', 'bords un peu irréguliers']],
    estimation: { q: 'À partir de quel chiffre doute-t-on ?', aide: 'La règle ne lit pas mieux que le millimètre environ.', conclusion: 'Autour du millimètre ou du dixième.', options: [
      F('Le cent-millième de millimètre', 'Une règle ne le voit pas.'), V('Le millimètre ou le dixième', 'C’est l’ordre de grandeur de la lecture.'), F('La centaine de millimètres', 'La règle est bien plus fine.')] },
    ver: 'Les derniers chiffres viennent de la calculatrice, pas de la mesure.',
    q2: 'Quelle erreur d’écriture faut-il corriger ?', options: [V('Écrire des chiffres qu’on ne connaît pas', 'La règle ne voit pas le cent-millième.'), F('Avoir partagé la longueur de la planche en trois', 'Le partage est tout à fait permis.'), F('Avoir choisi le millimètre comme unité', 'L’unité convient très bien ici.')] }),
  P1({ id: 'sti1mes-val-typea', titre: 'Une incertitude plus grande que la dispersion', plausible: false,
    enonce: 'Une série de 16 mesures d’une durée a pour écart-type s = 0,08 s. Une élève annonce pour la moyenne : « u = 0,32 s ».',
    schema: fiche('La série', ['n = 16', 's = 0,08 s', 'annoncé : u = 0,32 s']),
    reperes: [['Écart-type', 'dispersion d’une seule mesure'], ['Moyenne de 16 mesures', 'plus précise qu’une mesure seule']],
    estimation: { q: 'Que vaut u ?', aide: 'La racine de 16 vaut 4.', conclusion: '0,08 divisé par 4 donne 0,02 s.', options: [F('0,32 s', 'C’est s multiplié par 4.'), F('0,005 s', 'C’est s divisé par 16.'), V('0,02 s', '0,08 divisé par 4.')] },
    ver: 'u doit être plus petite que s ; ici elle vaut 0,02 s.',
    q2: 'Quelle erreur a été faite ?', options: [F('Elle a oublié d’écrire l’unité du résultat', 'L’unité est écrite.'), V('Elle a multiplié au lieu de diviser', '0,08 × 4 = 0,32.'), F('Elle a pris trop peu de mesures', 'Le calcul reste faux.')] }),
  P1({ id: 'sti1mes-val-ecart', titre: 'Compatible avec la référence ?', plausible: true,
    enonce: 'On mesure une masse marquée de 200,0 g. Le résultat est 200,3 g avec u = 0,2 g. Une élève conclut : « c’est compatible ».',
    schema: fiche('La pesée', ['référence : 200,0 g', 'mesure : 200,3 g', 'u = 0,2 g']),
    reperes: [['Écart', 'en nombre d’incertitudes-types'], ['Seuil choisi ici', '2 incertitudes-types']],
    estimation: { q: 'À combien d’incertitudes-types est l’écart ?', aide: 'Écart : 0,3 g.', conclusion: '0,3 divisé par 0,2 donne 1,5.', options: [V('1,5', '0,3 divisé par 0,2.'), F('0,3', 'C’est l’écart en grammes.'), F('15', 'Vérifiez la virgule.')] },
    ver: '1,5 est inférieur à 2 : le résultat est compatible avec la référence.',
    q2: 'Que dirait-on avec u = 0,05 g ?', options: [F('Toujours compatible', 'L’écart vaudrait 6 incertitudes-types.'), V('Non compatible', 'L’écart vaudrait 6 incertitudes-types.'), F('Impossible à dire', 'Le calcul reste possible.')] }),
];

export const STI2MES_SIT = [
  { id: 'sti2mes-sapp-debit', domaine: STI2MES_DOM, niveau: 1, titre: 'Le débit d’une pompe',
    construire: () => ({
      enonce: 'Pour mesurer le débit d’une pompe, on remplit un seau gradué jusqu’à 10,0 L (précision 0,2 L) et on chronomètre cinq fois le remplissage : environ 40 s. La pompe consomme 250 W et le tuyau mesure 3 m.',
      schema: fiche('La mesure', ['volume : 10,0 L, précision 0,2 L', '5 durées chronométrées', 'puissance : 250 W']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'Un débit est un volume par durée.',
          o: [F('Une puissance, en watts', 'La puissance est donnée.'), F('Une longueur, en mètres', 'Le tuyau n’est pas cherché.'), V('Un débit, en litres par seconde', 'Volume écoulé par seconde.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Le débit vient du volume et de la durée.',
          o: [V('Le volume et les cinq durées', 'Ils suffisent au débit.'), F('Le volume et la puissance de 250 W', 'La puissance ne donne pas le débit.'), F('Les durées et le tuyau de 3 m', 'La longueur ne donne pas le débit.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le volume et son doute ?', aide: 'La précision accompagne la lecture du seau.',
          o: [F('V = 0,2 L, précision 10,0 L', 'Les deux valeurs sont échangées.'), V('V = 10,0 L, précision 0,2 L', 'Valeur et précision du seau.'), F('Δt = 10,0 L, précision 0,2 s', 'Δt est une durée.')] },
      ],
      retenir: ['Le débit est un volume par durée.', 'Une lecture unique a sa précision ; une série a sa dispersion.'],
    }) },
  { id: 'sti2mes-sapp-protocole', domaine: STI2MES_DOM, niveau: 1, titre: 'Contrôler un radiateur',
    construire: () => ({
      enonce: 'Un radiateur blanc de 6 kg est annoncé à 1000 W. On mesure U avec un voltmètre précis à 1 V et I avec un ampèremètre précis à 0,2 A, puis on calcule P. Le fil mesure 2 m. On veut dire s’il est conforme à l’annonce.',
      schema: fiche('Le contrôle', ['puissance annoncée : 1000 W', 'voltmètre : précision 1 V', 'ampèremètre : précision 0,2 A', 'P = U × I']),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que doit-on obtenir ?', aide: 'La conformité compare une mesure à une annonce.',
          o: [V('Un écart à l’annonce, comparé à u(P)', 'Il se compte en incertitudes-types.'), F('Une masse, en kilogrammes', 'La masse est donnée.'), F('Une longueur du fil, en mètres', 'Elle n’est pas cherchée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut la référence et les instruments de mesure.',
          o: [F('1000 W et 6 kg', 'La masse ne renseigne pas sur la puissance.'), V('1000 W, U, I et leurs précisions', 'Référence et mesures avec leur doute.'), F('La couleur et les précisions', 'La couleur ne joue aucun rôle.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la valeur annoncée ?', aide: 'La référence se note Pref.',
          o: [F('Pref = 1000 kW', 'Mille fois trop grand.'), F('Pref = 6 W', '6 est la masse, en kilogrammes.'), V('Pref = 1000 W', 'Puissance annoncée et unité.')] },
      ],
      retenir: ['La référence est la valeur annoncée.', 'On compare l’écart à l’incertitude-type.'],
    }) },
];

export const STI2MES_ANA = [
  { id: 'sti2mes-ana-poids', domaine: STI2MES_DOM, titre: 'Quel appareil changer ?',
    enonce: 'Pour une puissance calculée avec U et I, l’incertitude est de 0,2 % sur U et 3 % sur I. On remplace le voltmètre par un appareil deux fois plus précis.',
    schema: fiche('Les deux mesures', ['tension U : 0,2 %', 'intensité I : 3 %']),
    q: 'Que devient l’incertitude sur la puissance ?', options: [
      V('Elle change à peine', 'La part de I domine largement.'), F('Elle est divisée par deux', 'La part de U est très petite.'), F('Elle augmente', 'Un meilleur appareil ne l’augmente pas.')],
    justification: { q: 'Quel appareil faudrait-il améliorer ?', options: [
      F('le voltmètre, car U est plus grand que I', 'La grandeur importe peu : c’est la part relative.'), V('l’ampèremètre, source dominante', 'Sa part pèse bien plus lourd.'), F('les deux à égalité, pour aller plus vite', 'Seule la plus grande part compte vraiment.')] } },
  { id: 'sti2mes-ana-distance', domaine: STI2MES_DOM, titre: 'Chronométrer plus loin',
    enonce: 'On mesure la vitesse d’un robot en chronométrant à la main. On décide de tripler la distance parcourue, avec le même chronométrage.',
    schema: fiche('Le protocole', ['distance triplée', 'même chronométrage à la main']),
    q: 'Que devient la part de la durée dans l’incertitude relative ?', options: [
      F('Elle triple', 'La durée mesurée s’allonge.'), F('Elle ne change pas', 'Sa valeur relative dépend de la durée.'), V('Elle diminue', 'La durée est trois fois plus grande.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la vitesse du robot est alors divisée par 3', 'Le robot roule toujours aussi vite.'), V('la même erreur pèse sur une durée plus longue', 'u reste la même, Δt triple.'), F('le chronomètre devient plus précis', 'L’appareil n’a pas changé.')] } },
  { id: 'sti2mes-ana-contexte', domaine: STI2MES_DOM, titre: 'Le même écart, deux contextes',
    enonce: 'Un écart de 2,5 incertitudes-types est mesuré sur une étagère de garage. Le même écart apparaît sur une pièce de frein : on passe à un contrôle strict.',
    schema: fiche('Deux contrôles', ['étagère de garage : écart 2,5 u', 'pièce de frein : écart 2,5 u']),
    q: 'Que devient le seuil que l’on accepte ?', options: [
      F('Il ne change pas', 'L’enjeu modifie l’exigence.'), F('Il devient beaucoup plus large', 'La sécurité demande l’inverse.'), V('Il devient plus sévère', 'Le risque est plus grave.')],
    justification: { q: 'Que faut-il préciser avant de juger ?', options: [
      F('la marque de l’instrument de mesure', 'La marque ne fixe pas le seuil.'), F('le nombre de chiffres de la calculatrice', 'Il ne renseigne pas sur l’enjeu.'), V('le seuil exigé par le contexte', 'Il dépend de ce qui est en jeu.')] } },
  { id: 'sti2mes-ana-logiciel', domaine: STI2MES_DOM, titre: 'Ce que fait le logiciel',
    enonce: 'Un logiciel tire 10 000 valeurs de U et de I selon leurs incertitudes-types, calcule 10 000 valeurs de R = U divisé par I et affiche leur histogramme.',
    schema: fiche('La simulation numérique', ['10 000 tirages de U et de I', 'calcul de 10 000 résistances']),
    q: 'Quelle grandeur de cet histogramme donne u(R) ?', options: [
      F('Sa moyenne', 'Elle donne la valeur de R.'), V('Son écart-type', 'Il mesure la dispersion des R possibles.'), F('Sa plus grande valeur', 'Elle dépend du hasard des tirages.')],
    justification: { q: 'Pourquoi ?', options: [
      F('chaque tirage est une nouvelle mesure réelle', 'Ce sont des valeurs simulées.'), F('le logiciel supprime les erreurs de mesure', 'Il ne supprime rien.'), V('u décrit l’étendue des valeurs raisonnables', 'L’écart-type mesure cette étendue.')] } },
];

export const STI2MES_VAL = [
  P2({ id: 'sti2mes-val-compose', titre: 'Une incertitude trop petite', plausible: false,
    enonce: 'Une résistance R = U divisé par I vaut 50 Ω. L’incertitude relative est de 1 % sur U et de 4 % sur I. Une élève annonce u(R) = 0,05 Ω.',
    schema: fiche('La résistance', ['R = 50 Ω', 'U : 1 %', 'I : 4 %', 'annoncé : u(R) = 0,05 Ω']),
    reperes: [['Multimètre courant', 'quelques % sur un courant'], ['Résistance de laboratoire', 'tolérance de 1 à 5 %']],
    estimation: { q: 'Quelle est l’incertitude relative sur R, environ ?', aide: 'La plus grande source domine.', conclusion: 'Environ 4 %, soit environ 2 Ω.', options: [V('Environ 4 %', 'La source à 4 % domine.'), F('Environ 0,1 %', 'Plus petite que chaque source.'), F('Environ 17 %', 'Il manque la racine.')] },
    ver: 'u(R) vaut environ 4 % de 50 Ω, soit 2 Ω.',
    q2: 'Comment repérer vite ce genre d’erreur ?', options: [F('En comptant les chiffres écrits', 'Cela ne dit pas l’ordre de grandeur.'), V('En comparant à la plus grande source', 'Le composé ne peut pas être plus petit.'), F('En refaisant une seule mesure', 'Le calcul resterait faux.')] }),
  P2({ id: 'sti2mes-val-ecart', titre: 'Un écart de 8 incertitudes-types', plausible: false,
    enonce: 'Un moteur est annoncé à 1500 tr/min. On mesure 1420 tr/min avec u = 10 tr/min. Un élève écrit : « le résultat est compatible ».',
    schema: fiche('Le moteur', ['annoncé : 1500 tr/min', 'mesuré : 1420 tr/min', 'u = 10 tr/min']),
    reperes: [['Écart', 'en nombre d’incertitudes-types'], ['Seuil choisi ici', '2 incertitudes-types']],
    estimation: { q: 'À combien d’incertitudes-types est l’écart ?', aide: 'Écart : 80 tr/min.', conclusion: '80 divisé par 10 donne 8.', options: [F('0,8', 'Vérifiez la virgule.'), F('80', 'C’est l’écart en tr/min.'), V('8', '80 divisé par 10.')] },
    ver: '8 dépasse largement 2 : le résultat n’est pas compatible.',
    q2: 'Quelle erreur l’élève a-t-il faite ?', options: [F('Il a oublié de convertir les tours', 'Les deux vitesses sont dans la même unité.'), V('Il a conclu sans comparer', '8 incertitudes-types dépassent le seuil.'), F('Il a pris une incertitude trop grande', 'Une incertitude plus petite l’écarterait encore.')] }),
  P2({ id: 'sti2mes-val-mc', titre: 'La simulation et la relation', plausible: true,
    enonce: 'Avec la relation de composition, on trouve u(v) = 0,086 m/s. Une simulation de 5000 tirages donne un écart-type de 0,087 m/s.',
    schema: fiche('Deux méthodes', ['relation : 0,086 m/s', '5000 tirages : 0,087 m/s']),
    reperes: [['Deux méthodes', 'mêmes incertitudes de départ'], ['Simulation', 'résultat un peu variable d’un essai à l’autre']],
    estimation: { q: 'Quel écart relatif y a-t-il entre les deux ?', aide: '0,001 sur 0,086.', conclusion: 'Environ 1 %.', options: [F('Environ 50 %', 'Les deux valeurs sont très proches.'), V('Environ 1 %', '0,001 divisé par 0,086.'), F('Environ 10 %', 'L’écart est plus petit.')] },
    ver: 'Les deux méthodes s’accordent : le résultat est cohérent.',
    q2: 'Pourquoi la simulation ne donne-t-elle pas exactement 0,086 ?', options: [F('La relation est toujours fausse', 'Elle est très proche.'), F('L’ordinateur arrondit au hasard', 'Le hasard vient des tirages.'), V('Les tirages sont aléatoires', 'Un autre lancement donne une valeur voisine.')] }),
];
