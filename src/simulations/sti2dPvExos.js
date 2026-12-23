// Exercices de la simulation 485 « Panneaux solaires : photon, point de fonctionnement et rendement » (Tle STI2D). Préfixe : sti2pv-.
// Un objet réel, différent de la maison du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, terminale STI2D ; jamais affichées à l'élève) :
//   [PHOTON] interpréter les échanges d'énergie entre matière et lumière à l'aide du photon ; exploiter ΔE = h·f
//   [FORMES] identifier les formes d'énergie d'une conversion photovoltaïque et photothermique
//   [POINT] exploiter la caractéristique tension-courant d'un panneau pour identifier son point de fonctionnement
//   [BILAN] bilan de puissance et rendement d'une conversion photovoltaïque et photothermique
export const STI2PV_DOM = 'Énergie transportée par la lumière (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2PV_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Pv', vue, titre, ...plus });

export const STI2PV_SIT = [
  // [POINT] [BILAN]
  { id: 'sti2pv-sapp-plaque', domaine: STI2PV_DOM, niveau: 1, titre: 'La plaque d’un panneau de camping',
    construire: () => ({
      enonce: 'Au dos d’un panneau de camping, une plaque indique : « Tension à vide : 22 V. Courant de court-circuit : 6,1 A. Puissance maximale : 100 W sous 1000 W/m². Surface : 0,55 m². Masse : 7 kg. »',
      schema: dessin('fiche', 'La plaque du panneau', { textes: ['Uco = 22 V', 'Icc = 6,1 A', 'Pmax = 100 W à 1000 W/m²', 'S = 0,55 m²'] }),
      etapes: [
        { id: 'fil', titre: 'Un fil entre les bornes', q: 'On relie les deux bornes par un fil. Quelle grandeur de la plaque donne l’intensité ?', aide: 'Un fil, c’est une résistance presque nulle.',
          o: [V('Le courant de court-circuit', 'La tension est alors nulle et le courant est maximal.'), F('La puissance maximale', 'Elle est obtenue pour une résistance bien choisie.'), F('La tension à vide', 'Elle se mesure quand rien n’est branché.')] },
        { id: 'vide', titre: 'Rien de branché', q: 'Rien n’est branché sur le panneau. Qu’indique un voltmètre à ses bornes ?', aide: 'Le courant est nul.',
          o: [F('Environ 6 V', 'Ce nombre vient de l’intensité.'), F('Environ 0 V', 'La tension n’est nulle qu’avec un fil.'), V('Environ 22 V', 'C’est la tension à vide.')] },
        { id: 'donnees', titre: 'Le rendement', q: 'Quelles données faut-il pour trouver le rendement maximal ?', aide: 'Comparez la puissance fournie à la puissance de lumière reçue.',
          o: [F('La puissance maximale et la masse', 'La masse ne change rien à la lumière reçue.'), V('La puissance maximale, la surface et l’irradiance', 'La puissance reçue vaut l’irradiance multipliée par la surface.'), F('La tension à vide et le courant de court-circuit', 'Leur produit n’est pas la puissance maximale.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert pas à décrire le fonctionnement électrique ?', aide: 'Cherchez ce qui n’est ni électrique ni lié à la lumière.',
          o: [F('La surface', 'Elle fixe la lumière reçue.'), F('La tension à vide', 'C’est une donnée électrique.'), V('La masse', 'Elle sert seulement au transport.')] },
      ],
      retenir: ['Court-circuit : tension nulle, courant Icc.', 'Circuit ouvert : courant nul, tension Uco.', 'Le rendement compare la puissance fournie à E × S.'],
    }) },
  // [FORMES] [BILAN]
  { id: 'sti2pv-sapp-piscine', domaine: STI2PV_DOM, niveau: 1, titre: 'Chauffer une piscine avec le Soleil',
    construire: () => ({
      enonce: 'Une piscine est chauffée par un capteur solaire noir où circule l’eau. Le capteur mesure 12 m². Le bassin contient 20 m³ d’eau. L’irradiance vaut 700 W/m². Une petite pompe électrique fait circuler l’eau.',
      schema: dessin('chauffe', 'Le capteur et le bassin', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'conversion', titre: 'La conversion', q: 'Quelle conversion réalise le capteur noir ?', aide: 'Regardez ce que gagne l’eau.',
          o: [F('Une conversion photovoltaïque', 'Elle fournit de l’électricité.'), V('Une conversion photothermique', 'La lumière devient de la chaleur dans l’eau.'), F('Une conversion électrochimique', 'Elle a lieu dans une pile.')] },
        { id: 'capteur', titre: 'Le repère du capteur', q: 'Quel repère désigne le capteur ?', aide: 'Il est sombre et face au Soleil.',
          o: [F('Le repère B', 'C’est la réserve d’eau.'), F('Le repère C', 'C’est la canalisation.'), V('Le repère A', 'La surface noire absorbe la lumière.')] },
        { id: 'donnees', titre: 'La puissance reçue', q: 'Quelles données donnent la puissance de lumière reçue ?', aide: 'L’irradiance est une puissance par mètre carré.',
          o: [V('L’irradiance et la surface du capteur', 'On les multiplie.'), F('L’irradiance et le volume du bassin', 'Le volume ne reçoit pas la lumière.'), F('La surface du capteur et le volume', 'Il manque la lumière.')] },
        { id: 'manque', titre: 'Le rendement', q: 'Que faut-il connaître pour calculer le rendement du capteur ?', aide: 'Il faut la puissance utile, gagnée par l’eau.',
          o: [F('La puissance électrique de la pompe', 'Elle sert à déplacer l’eau, pas à la chauffer.'), F('La profondeur du bassin', 'Elle ne dit rien de l’énergie reçue.'), V('L’échauffement de l’eau en une durée donnée', 'On en déduit la puissance utile.')] },
      ],
      retenir: ['Photothermique : la lumière devient chaleur.', 'Puissance reçue : E × S.', 'La puissance utile se déduit de l’échauffement de l’eau.'],
    }) },
];

export const STI2PV_ANA = [
  // [PHOTON]
  { id: 'sti2pv-ana-couleurs', domaine: STI2PV_DOM, titre: 'Deux lampes de couleur',
    enonce: 'Une lampe émet de la lumière rouge, une autre de la lumière bleue. La fréquence de la lumière bleue est plus grande que celle de la rouge.',
    schema: dessin('ondes', 'Les deux ondes', { textes: ['lumière 1 : rouge', 'lumière 2 : bleue'] }),
    q: 'Quel photon transporte le plus d’énergie ?', options: [
      F('Le photon rouge', 'Sa fréquence est plus petite.'),
      V('Le photon bleu', 'ΔE = h × f : l’énergie augmente avec la fréquence.'),
      F('Les deux en transportent autant', 'La fréquence intervient dans l’énergie.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('ΔE dépend de la puissance', 'La puissance règle le nombre de photons.'),
      F('le bleu est toujours plus intense', 'L’intensité ne dépend pas de la couleur.'),
      V('ΔE croît avec la fréquence f', 'C’est la relation ΔE = h × f.'),
    ] } },
  // [PHOTON] [POINT]
  { id: 'sti2pv-ana-nuage', domaine: STI2PV_DOM, titre: 'Le courant baisse sous un nuage',
    enonce: 'Un panneau alimente une pompe. Un nuage arrive : l’irradiance diminue fortement. La couleur moyenne de la lumière reste à peu près la même.',
    schema: dessin('nuage', 'Les deux caractéristiques'),
    q: 'Que se passe-t-il pour l’intensité que peut fournir le panneau ?', options: [
      V('Elle diminue fortement', 'Moins de photons arrivent chaque seconde.'),
      F('Elle reste exactement la même', 'Elle suit presque l’irradiance.'),
      F('Elle augmente un peu', 'Le panneau reçoit moins d’énergie.'),
    ],
    justification: { q: 'Que change le nuage ?', options: [
      F('l’énergie de chaque photon reçu', 'La couleur est la même, donc f aussi.'),
      V('le nombre de photons reçus', 'La lumière est moins intense.'),
      F('la surface éclairée', 'Toute la surface reste éclairée.'),
    ] } },
  // [POINT]
  { id: 'sti2pv-ana-points', domaine: STI2PV_DOM, titre: 'Trois points de la courbe',
    enonce: 'La caractéristique intensité-tension d’un panneau porte trois points : A sur l’axe des intensités, B au coude, C sur l’axe des tensions.',
    schema: dessin('courbe', 'La caractéristique'),
    q: 'En quel point le panneau fournit-il de la puissance ?', options: [
      F('En A seulement', 'En A la tension est nulle.'),
      F('En C seulement', 'En C l’intensité est nulle.'),
      V('En B seulement', 'En B, U et I sont tous deux non nuls.'),
    ],
    justification: { q: 'Comment le sait-on ?', options: [
      V('P = U × I est nulle si U ou I est nulle', 'C’est le cas en A et en C.'),
      F('le panneau ne fonctionne qu’au milieu de sa courbe', 'Tout point de la courbe est possible.'),
      F('seule la tension compte pour la puissance fournie', 'La puissance dépend aussi de l’intensité.'),
    ] } },
  // [FORMES]
  { id: 'sti2pv-ana-calculette', domaine: STI2PV_DOM, titre: 'La calculatrice solaire',
    enonce: 'Une calculatrice a une petite bande sombre sur sa face avant. Sous une lampe, son écran s’allume sans pile neuve.',
    schema: dessin('fiche', 'La calculatrice', { entete: 'Calculatrice solaire', textes: ['lumière de la lampe', 'bande sombre', 'écran allumé'] }),
    q: 'Quelle conversion a lieu dans la bande sombre ?', options: [
      F('Photothermique', 'La chaleur ne suffit pas à allumer l’écran.'),
      V('Photovoltaïque', 'La lumière devient directement de l’électricité.'),
      F('Électrochimique', 'Elle a lieu dans une pile.'),
    ],
    justification: { q: 'Quelle est l’énergie utile fournie ?', options: [
      F('de l’énergie chimique', 'Aucune réaction n’est utilisée.'),
      F('de l’énergie thermique perdue', 'La chaleur est une perte ici.'),
      V('de l’énergie électrique', 'Elle alimente le circuit et l’écran.'),
    ] } },
];

export const STI2PV_VAL = [
  // [PHOTON]
  P({ id: 'sti2pv-val-photon', titre: 'L’énergie d’un photon vert', plausible: false,
    enonce: 'Une élève calcule l’énergie d’un photon vert, de fréquence 5,6 × 10¹⁴ Hz. Elle annonce : « 3,7 × 10⁻³ J ».',
    schema: dessin('ondes', 'La lumière verte', { textes: ['f = 5,6 × 10¹⁴ Hz', 'h = 6,63 × 10⁻³⁴ J·s'] }),
    reperes: [['Relation', 'ΔE = h × f'], ['Photon de lumière visible', 'entre 2,6 × 10⁻¹⁹ et 5,2 × 10⁻¹⁹ J']],
    estimation: { q: 'Quel est l’ordre de grandeur de h × f ?', aide: 'Additionnez les exposants −34 et 14, puis tenez compte de 6,6 × 5,6, proche de 37.', conclusion: '10⁻³⁴ × 10¹⁵ environ donne 10⁻¹⁹ J.', options: [
      F('10⁻³ J', 'Les exposants ne sont pas bien additionnés.'),
      V('10⁻¹⁹ J', 'Les exposants s’additionnent.'),
      F('10¹⁹ J', 'Une énergie de photon est minuscule.'),
    ] },
    ver: 'h × f = 3,7 × 10⁻¹⁹ J. La valeur annoncée est dix millions de milliards de fois trop grande.',
    q2: 'D’où vient sans doute l’erreur ?',
    options: [
      F('La fréquence donnée est fausse', 'La fréquence du vert est bien de cet ordre.'),
      V('Une puissance de 10 mal saisie', 'L’exposant −34 a été perdu.'),
      F('Le photon vert n’a pas d’énergie', 'Tout photon en transporte.'),
    ] }),
  // [BILAN]
  P({ id: 'sti2pv-val-rendement', titre: 'Un panneau à 60 %', plausible: false,
    enonce: 'Une annonce propose un panneau photovoltaïque de toit « dont le rendement est de 60 % ».',
    schema: dessin('fiche', 'L’annonce', { textes: ['panneau de toit', 'rendement annoncé : 60 %'] }),
    reperes: [['Rendement', 'puissance électrique divisée par E × S'], ['Panneaux de toit vendus', '17 à 23 %']],
    estimation: { q: 'Que vaut un rendement courant de panneau de toit ?', aide: 'Comparez avec les repères.', conclusion: 'Environ 0,2.', options: [
      F('Environ 0,6', 'Aucun panneau de toit courant n’atteint cela.'),
      F('Environ 2', 'Un rendement reste plus petit que 1.'),
      V('Environ 0,2', 'C’est la valeur habituelle.'),
    ] },
    ver: 'Un panneau de toit courant transforme environ un cinquième de la lumière reçue.',
    q2: 'Que penser de cette annonce ?',
    options: [
      F('Elle est crédible si le Soleil est plus fort', 'Le rendement n’augmente pas avec l’irradiance.'),
      V('Elle confond deux capteurs', 'Un capteur thermique, lui, atteint souvent la moitié.'),
      F('Elle serait juste pour un très grand panneau', 'Le rendement ne dépend pas de la taille.'),
    ] }),
  // [BILAN] [FORMES]
  P({ id: 'sti2pv-val-capteur', titre: 'Le capteur d’un chauffe-eau', plausible: true,
    enonce: 'Un capteur thermique de 4 m² reçoit 800 W/m². On mesure une puissance utile de 1,7 kW dans l’eau.',
    schema: dessin('chauffe', 'Le chauffe-eau', { lignes: ['1,7 kW utiles'] }),
    reperes: [['Puissance reçue', 'E × S'], ['Capteur thermique', 'rendement entre 0,4 et 0,7']],
    estimation: { q: 'Quelle puissance de lumière reçoit le capteur ?', aide: 'Multipliez l’irradiance par la surface.', conclusion: '800 × 4 = 3200 W.', options: [
      V('3200 W', '800 × 4.'),
      F('200 W', 'Il ne faut pas diviser par la surface.'),
      F('804 W', 'On multiplie, on n’ajoute pas.'),
    ] },
    ver: 'Le rendement vaut 1700 / 3200, soit environ 0,53 : la mesure est cohérente.',
    q2: 'Pourquoi le reste n’est-il pas dans l’eau ?',
    options: [
      F('Il est détruit', 'L’énergie se conserve.'),
      F('Il reste bloqué dans le Soleil', 'La lumière est déjà arrivée.'),
      V('En chaleur et en reflets', 'Le capteur chaud cède de la chaleur à l’air.'),
    ] }),
];
