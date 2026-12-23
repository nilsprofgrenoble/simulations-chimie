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
      enonce: 'Une balance d’atelier porte cette fiche : « Portée : 3 kg. Affichage au gramme. Précision : 2 g. Alimentation : 4 piles. » On pèse une seule fois une pièce en aluminium : l’écran indique 452.',
      schema: fiche('La balance', ['portée : 3 kg', 'affichage au gramme', 'précision : 2 g', 'lecture : 452']),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur', q: 'Quelle grandeur mesure-t-on ici ?', aide: 'Ce n’est pas un nombre ni une unité.',
          o: [F('Le gramme', 'C’est une unité.'), V('La masse de la pièce', 'C’est ce que l’on cherche à connaître.'), F('La valeur 452', 'C’est la valeur lue.')] },
        { id: 'unite', titre: 'L’unité', q: 'En quelle unité est la lecture 452 ?', aide: 'Regardez la façon d’afficher.',
          o: [F('En kilogrammes', '452 kg dépasse la portée.'), F('En newtons', 'La fiche ne parle pas de force.'), V('En grammes', 'La balance affiche au gramme.')] },
        { id: 'donnee', titre: 'La donnée utile', q: 'Quelle donnée sert à évaluer l’incertitude-type de cette mesure unique ?', aide: 'Il n’y a qu’une pesée.',
          o: [V('La précision de 2 g', 'Elle permet d’évaluer une mesure unique.'), F('La portée de 3 kg', 'Elle dit la masse maximale.'), F('Le nombre de piles', 'Il ne renseigne pas sur la mesure.')] },
        { id: 'serie', titre: 'Avec une série', q: 'Que faudrait-il faire pour une évaluation de type A ?', aide: 'Le type A vient d’une série.',
          o: [F('Lire la notice de la balance', 'C’est l’évaluation d’une mesure unique.'), V('Peser la pièce plusieurs fois', 'On en tire moyenne et écart-type.'), F('Changer les piles', 'Cela ne donne pas de série.')] },
      ],
      retenir: ['Grandeur, valeur, unité : les trois vont ensemble.', 'Mesure unique : la notice.', 'Type A : une série de mesures.'],
    }) },
  { id: 'sti1mes-sapp-thermometres', domaine: STI1MES_DOM, niveau: 1, titre: 'Comparer deux thermomètres',
    construire: () => ({
      enonce: 'On veut comparer deux thermomètres. Une élève plonge chacun dix fois dans un bain dont la température de référence est 37,0 °C, puis note les lectures. La salle est à 21 °C et le bain contient 2 L d’eau.',
      schema: fiche('Le relevé', ['référence : 37,0 °C', 'thermomètre 1 : 10 lectures', 'thermomètre 2 : 10 lectures']),
      etapes: [
        { id: 'justesse', titre: 'La justesse', q: 'Qu’utilise-t-on pour juger la justesse d’un thermomètre ?', aide: 'Juste : proche de la bonne valeur.',
          o: [V('Sa moyenne et la référence', 'On compare l’une à l’autre.'), F('Son écart-type seulement', 'Il renseigne sur la fidélité.'), F('La température de la salle', 'Elle n’intervient pas.')] },
        { id: 'fidelite', titre: 'La fidélité', q: 'Qu’utilise-t-on pour juger la fidélité ?', aide: 'Fidèle : lectures groupées.',
          o: [F('La température de référence', 'Elle sert pour la justesse.'), V('L’écart-type de ses lectures', 'Il mesure la dispersion.'), F('Le volume d’eau du bain', 'Il ne renseigne pas sur la dispersion.')] },
        { id: 'trop', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à comparer les deux thermomètres ?', aide: 'Cherchez ce qui n’est ni une lecture ni une référence.',
          o: [F('Les dix lectures de chacun', 'Elles sont indispensables.'), F('La référence de 37,0 °C', 'Elle sert à juger la justesse.'), V('La température de la salle', 'Elle n’entre pas dans la comparaison.')] },
        { id: 'graphe', titre: 'La représentation', q: 'Quel graphique montre d’un coup d’œil la dispersion de chaque série ?', aide: 'On compte les lectures par valeur.',
          o: [F('Un schéma du montage', 'Il ne montre pas les lectures.'), V('Un histogramme par série', 'La largeur montre la dispersion.'), F('Une seule barre par série', 'La dispersion disparaît.')] },
      ],
      retenir: ['Justesse : moyenne et référence.', 'Fidélité : dispersion.', 'Un histogramme montre les deux.'],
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
    enonce: 'Un technicien mesure une résistance 5 fois, puis recommence avec 20 mesures. La dispersion des lectures, donc l’écart-type s, reste à peu près la même.',
    schema: fiche('Les deux séries', ['série 1 : n = 5', 'série 2 : n = 20', 'même écart-type s']),
    q: 'Que devient l’incertitude-type de la moyenne ?', options: [
      F('Elle est divisée par 4', 'La racine intervient.'), F('Elle reste la même', 'Elle dépend de n.'), V('Elle est divisée par 2', 'La racine de 4 vaut 2.')],
    justification: { q: 'Quelle relation le montre ?', options: [
      V('u égale s divisé par la racine de n', 'Quadrupler n double la racine.'), F('u égale s multiplié par la racine de n', 'u augmenterait avec n.'), F('u égale s divisé par le nombre n', 'La relation utilise la racine.')] } },
  { id: 'sti1mes-ana-unite', domaine: STI1MES_DOM, titre: 'Une unité qui change tout',
    enonce: 'Sur un plan, une pièce est cotée « 25 ». L’atelier la fabrique de 25 cm alors que le client attendait 25 mm.',
    schema: fiche('Le plan', ['cote : 25', 'unité : non écrite']),
    q: 'Qu’est-ce qui manquait sur le plan ?', options: [
      F('La grandeur mesurée', 'Une cote est une longueur.'), V('L’unité de la longueur', 'Sans elle, 25 peut tout dire.'), F('Une incertitude-type', 'L’erreur ici est d’un facteur 10.')],
    justification: { q: 'Qu’est-ce qu’un résultat complet ?', options: [
      F('une valeur avec beaucoup de chiffres', 'Les chiffres ne disent pas l’unité.'), F('un nombre et le nom de l’atelier', 'Cela ne donne pas l’unité.'), V('une valeur accompagnée de son unité', 'Puis de son incertitude-type pour une mesure.')] } },
];

export const STI1MES_VAL = [
  P1({ id: 'sti1mes-val-chiffres', titre: 'Huit chiffres sur l’écran', plausible: false,
    enonce: 'Avec une règle graduée au millimètre, un élève mesure une planche puis divise en trois. Il annonce la longueur d’un morceau : « 133,33333 mm ».',
    schema: fiche('La règle', ['graduations : 1 mm', 'résultat : 133,33333 mm']),
    reperes: [['Règle au millimètre', 'doute de l’ordre de quelques dixièmes de millimètre'], ['Écriture', 'les chiffres s’arrêtent là où commence le doute']],
    estimation: { q: 'À partir de quel chiffre doute-t-on ?', aide: 'La règle ne lit pas mieux que le millimètre environ.', conclusion: 'Autour du millimètre ou du dixième.', options: [
      F('Le cent-millième de millimètre', 'Une règle ne le voit pas.'), V('Le millimètre ou le dixième', 'C’est l’ordre de grandeur de la lecture.'), F('La centaine de millimètres', 'La règle est bien plus fine.')] },
    ver: 'Les derniers chiffres viennent de la calculatrice, pas de la mesure.',
    q2: 'Comment écrire ce résultat ?', options: [V('133 mm, avec son incertitude-type', 'Les chiffres suivent le doute.'), F('133,33333 mm, c’est plus précis', 'La précision ne vient pas du calcul.'), F('100 mm, pour ne pas se tromper', 'On perd une information mesurée.')] }),
  P1({ id: 'sti1mes-val-typea', titre: 'Une incertitude plus grande que la dispersion', plausible: false,
    enonce: 'Une série de 16 mesures d’une durée a pour écart-type s = 0,08 s. Une élève annonce pour la moyenne : « u = 0,32 s ».',
    schema: fiche('La série', ['n = 16', 's = 0,08 s', 'annoncé : u = 0,32 s']),
    reperes: [['Type A', 'u = s divisé par la racine de n'], ['Moyenne', 'moins incertaine qu’une mesure seule']],
    estimation: { q: 'Que vaut u ?', aide: 'La racine de 16 vaut 4.', conclusion: '0,08 divisé par 4 donne 0,02 s.', options: [F('0,32 s', 'C’est s multiplié par 4.'), F('0,005 s', 'C’est s divisé par 16.'), V('0,02 s', '0,08 divisé par 4.')] },
    ver: 'u doit être plus petite que s ; ici elle vaut 0,02 s.',
    q2: 'Quelle erreur a été faite ?', options: [F('Elle a oublié l’unité', 'L’unité est écrite.'), V('Elle a multiplié au lieu de diviser', '0,08 × 4 = 0,32.'), F('Elle a pris trop peu de mesures', 'Le calcul reste faux.')] }),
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
      enonce: 'Pour mesurer le débit d’une pompe, on remplit un seau gradué jusqu’à 10,0 L (précision 0,2 L) et on chronomètre cinq fois le remplissage. La pompe consomme 250 W.',
      schema: fiche('La mesure', ['volume : 10,0 L, précision 0,2 L', '5 durées chronométrées', 'puissance : 250 W']),
      etapes: [
        { id: 'relation', titre: 'La relation', q: 'Quelle grandeur calcule-t-on à partir du volume et de la durée ?', aide: 'Un volume par unité de temps.',
          o: [F('La puissance de la pompe', 'Elle est donnée.'), V('Le débit de la pompe', 'Volume divisé par durée.'), F('La pression de l’eau', 'Rien ne la mesure ici.')] },
        { id: 'typea', titre: 'La durée', q: 'Comment évalue-t-on l’incertitude-type de la durée ?', aide: 'Elle est mesurée plusieurs fois.',
          o: [V('Avec la série de cinq durées', 'Évaluation de type A.'), F('Avec la précision du seau', 'Elle concerne le volume.'), F('Avec la puissance électrique', 'Sans rapport.')] },
        { id: 'typeb', titre: 'Le volume', q: 'Et celle du volume, lu une seule fois ?', aide: 'On n’a qu’une lecture.',
          o: [F('Avec l’écart-type des durées', 'Il concerne la durée.'), F('Elle est nulle, le seau est gradué', 'Toute mesure a une incertitude.'), V('Avec la précision de 0,2 L', 'Évaluation d’une mesure unique.')] },
        { id: 'trop', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à mesurer le débit ?', aide: 'Cherchez ce qui n’entre pas dans volume divisé par durée.',
          o: [V('La puissance de 250 W', 'Elle n’intervient pas dans le débit mesuré.'), F('Le volume de 10,0 L', 'Indispensable.'), F('Les cinq durées', 'Indispensables.')] },
      ],
      retenir: ['Une grandeur calculée hérite des incertitudes des mesures.', 'Série : type A.', 'Mesure unique : la précision donnée.'],
    }) },
  { id: 'sti2mes-sapp-protocole', domaine: STI2MES_DOM, niveau: 1, titre: 'Contrôler un radiateur',
    construire: () => ({
      enonce: 'Un radiateur est annoncé à 1000 W. On mesure sa tension U et son intensité I, puis on calcule P = U × I. Le voltmètre est précis à 1 V, l’ampèremètre à 0,2 A. Le radiateur est blanc et pèse 6 kg.',
      schema: fiche('Le contrôle', ['puissance annoncée : 1000 W', 'voltmètre : précision 1 V', 'ampèremètre : précision 0,2 A', 'P = U × I']),
      etapes: [
        { id: 'ref', titre: 'La référence', q: 'Quelle est la valeur de référence ?', aide: 'C’est la valeur attendue.',
          o: [F('La précision de 1 V', 'C’est une donnée d’appareil.'), F('La masse de 6 kg', 'Sans rapport.'), V('La puissance annoncée', 'On compare la mesure à 1000 W.')] },
        { id: 'sources', titre: 'Les sources', q: 'D’où vient l’incertitude sur P ?', aide: 'P est calculée à partir de deux mesures.',
          o: [V('Des mesures de U et de I', 'Leurs incertitudes se composent.'), F('De la mesure de U seulement', 'I compte aussi.'), F('De la couleur du radiateur', 'Sans rapport.')] },
        { id: 'comparer', titre: 'Comparer les poids', q: 'Que compare-t-on pour savoir quel appareil changer ?', aide: 'U et I n’ont pas la même unité.',
          o: [F('Les précisions 1 V et 0,2 A', 'Des volts et des ampères ne se comparent pas.'), V('Les incertitudes relatives', 'u(U) divisé par U et u(I) divisé par I sont sans unité.'), F('Les prix des deux appareils', 'Sans rapport avec la mesure.')] },
        { id: 'conclure', titre: 'Conclure', q: 'Que calcule-t-on pour dire si le radiateur est conforme ?', aide: 'On compte en incertitudes-types.',
          o: [F('La différence entre U et I', 'Elle n’a pas de sens.'), F('La somme de u(U) et de u(I)', 'Elles n’ont pas la même unité.'), V('L’écart à 1000 W divisé par u(P)', 'C’est le nombre d’incertitudes-types.')] },
      ],
      retenir: ['Référence : la valeur attendue.', 'On compare des incertitudes relatives.', 'On conclut avec l’écart divisé par u.'],
    }) },
];

export const STI2MES_ANA = [
  { id: 'sti2mes-ana-poids', domaine: STI2MES_DOM, titre: 'Quel appareil changer ?',
    enonce: 'Pour calculer une puissance P = U × I, on a une incertitude relative de 0,2 % sur la tension U et de 3 % sur l’intensité I.',
    schema: fiche('Les deux mesures', ['tension U : 0,2 %', 'intensité I : 3 %']),
    q: 'Quel appareil faut-il améliorer en priorité ?', options: [
      F('Le voltmètre', 'Sa part est très petite.'), V('L’ampèremètre', 'Il apporte presque toute l’incertitude.'), F('Les deux à égalité', 'Les parts sont très inégales.')],
    justification: { q: 'Pourquoi ?', options: [
      V('les carrés s’ajoutent : 9 contre 0,04', 'La plus grande domine largement.'), F('les ampères sont plus petits que les volts', 'Des unités différentes ne se comparent pas.'), F('le courant est toujours le plus difficile', 'Ce n’est pas une règle.')] } },
  { id: 'sti2mes-ana-distance', domaine: STI2MES_DOM, titre: 'Chronométrer plus loin',
    enonce: 'On mesure la vitesse d’un robot en chronométrant à la main son passage sur une distance d, parcourue à vitesse constante. On décide de tripler d, avec le même chronométrage.',
    schema: fiche('Le protocole', ['distance triplée', 'même chronométrage à la main']),
    q: 'Que devient la part de la durée dans l’incertitude relative ?', options: [
      F('Elle triple', 'La durée mesurée est plus longue.'), F('Elle ne change pas', 'La durée change.'), V('Elle est à peu près divisée par 3', 'Le même doute sur une durée trois fois plus grande.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la vitesse du robot est alors divisée par 3', 'La vitesse ne change pas.'), V('u(Δt) reste, mais Δt est trois fois plus grand', 'Le rapport u(Δt) sur Δt diminue.'), F('le chronomètre devient trois fois plus précis', 'L’appareil est le même.')] } },
  { id: 'sti2mes-ana-contexte', domaine: STI2MES_DOM, titre: 'Le même écart, deux contextes',
    enonce: 'Deux résultats sont à 2,5 incertitudes-types de leur référence : la longueur d’une étagère dans un garage, et la cote d’une pièce de frein soumise à un contrôle strict.',
    schema: fiche('Deux contrôles', ['étagère de garage : écart 2,5 u', 'pièce de frein : écart 2,5 u']),
    q: 'La décision doit-elle être forcément la même ?', options: [
      V('Non, le seuil accepté dépend de l’enjeu', 'Un même écart peut être toléré ou non.'), F('Oui, au-delà de 2 tout est toujours rejeté', '2 est une convention, pas une loi.'), F('Oui, un écart de 2,5 est toujours sans effet', 'Cela dépend de l’usage.')],
    justification: { q: 'Que faut-il préciser avant de juger ?', options: [
      F('la marque de l’instrument de mesure', 'Elle ne fixe pas le seuil.'), F('le nombre de chiffres de la calculatrice', 'Sans rapport avec le seuil.'), V('le seuil exigé par le contexte', 'Il se choisit avant de mesurer.')] } },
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
    reperes: [['Composition', 'on ajoute les carrés des incertitudes relatives'], ['Résultat', 'au moins aussi grand que la plus grande part']],
    estimation: { q: 'Quelle est l’incertitude relative sur R, environ ?', aide: 'La plus grande source domine.', conclusion: 'Environ 4 %, soit environ 2 Ω.', options: [V('Environ 4 %', 'La source à 4 % domine.'), F('Environ 0,1 %', 'Plus petite que chaque source.'), F('Environ 17 %', 'Il manque la racine.')] },
    ver: 'u(R) vaut environ 4 % de 50 Ω, soit 2 Ω.',
    q2: 'Comment repérer vite ce genre d’erreur ?', options: [F('En comptant les chiffres écrits', 'Cela ne dit pas l’ordre de grandeur.'), V('En comparant à la plus grande source', 'Le composé ne peut pas être plus petit.'), F('En refaisant une seule mesure', 'Le calcul resterait faux.')] }),
  P2({ id: 'sti2mes-val-ecart', titre: 'Un écart de 8 incertitudes-types', plausible: false,
    enonce: 'Un moteur est annoncé à 1500 tr/min. On mesure 1420 tr/min avec u = 10 tr/min. Un élève écrit : « le résultat est compatible ».',
    schema: fiche('Le moteur', ['annoncé : 1500 tr/min', 'mesuré : 1420 tr/min', 'u = 10 tr/min']),
    reperes: [['Écart', 'en nombre d’incertitudes-types'], ['Seuil choisi ici', '2 incertitudes-types']],
    estimation: { q: 'À combien d’incertitudes-types est l’écart ?', aide: 'Écart : 80 tr/min.', conclusion: '80 divisé par 10 donne 8.', options: [F('0,8', 'Vérifiez la virgule.'), F('80', 'C’est l’écart en tr/min.'), V('8', '80 divisé par 10.')] },
    ver: '8 dépasse largement 2 : le résultat n’est pas compatible.',
    q2: 'Que faire ensuite ?', options: [V('Chercher la cause de l’écart', 'Mesure ou moteur : il faut vérifier.'), F('Augmenter u jusqu’à accepter', 'On ne choisit pas u pour obtenir une réponse.'), F('Supprimer la valeur annoncée', 'La référence reste utile.')] }),
  P2({ id: 'sti2mes-val-mc', titre: 'La simulation et la relation', plausible: true,
    enonce: 'Avec la relation de composition, on trouve u(v) = 0,086 m/s. Une simulation de 5000 tirages donne un écart-type de 0,087 m/s.',
    schema: fiche('Deux méthodes', ['relation : 0,086 m/s', '5000 tirages : 0,087 m/s']),
    reperes: [['Deux méthodes', 'mêmes incertitudes de départ'], ['Simulation', 'résultat un peu variable d’un essai à l’autre']],
    estimation: { q: 'Quel écart relatif y a-t-il entre les deux ?', aide: '0,001 sur 0,086.', conclusion: 'Environ 1 %.', options: [F('Environ 50 %', 'Les deux valeurs sont très proches.'), V('Environ 1 %', '0,001 divisé par 0,086.'), F('Environ 10 %', 'L’écart est plus petit.')] },
    ver: 'Les deux méthodes s’accordent : le résultat est cohérent.',
    q2: 'Pourquoi la simulation ne donne-t-elle pas exactement 0,086 ?', options: [F('La relation est toujours fausse', 'Elle est très proche.'), F('L’ordinateur arrondit au hasard', 'Le hasard vient des tirages.'), V('Les tirages sont aléatoires', 'Un autre lancement donne une valeur voisine.')] }),
];
