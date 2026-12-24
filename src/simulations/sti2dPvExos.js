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
      enonce: 'Au dos d’un panneau de camping : « Tension à vide : 22 V. Courant de court-circuit : 6,1 A. Puissance maximale : 100 W sous 1000 W/m². Surface : 0,55 m². Masse : 7 kg. » On veut le rendement maximal du panneau.',
      schema: dessin('fiche', 'La plaque du panneau', { textes: ['Uco = 22 V', 'Icc = 6,1 A', 'Pmax = 100 W à 1000 W/m²', 'S = 0,55 m²'] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'Un rendement compare deux puissances.',
          o: [F('Une puissance, en watts', 'La puissance maximale est déjà donnée.'), F('Un courant, en ampères', 'Le courant n’est pas demandé.'), V('Un rendement, sans unité', 'Puissance utile comparée à la puissance reçue.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'La puissance reçue dépend de la surface.',
          o: [V('100 W, 1000 W/m² et 0,55 m²', 'Puissance fournie et lumière reçue.'), F('22 V, 6,1 A et 0,55 m²', 'Tension à vide et courant de court-circuit ne sont pas atteints ensemble.'), F('100 W et 7 kg', 'La masse n’intervient pas.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter ces grandeurs ?', aide: 'E pour l’irradiance, S pour la surface.',
          o: [F('P = 1000 W, E = 100 W/m², S = 0,55 m²', 'Les deux valeurs sont échangées.'), V('P = 100 W, E = 1000 W/m², S = 0,55 m²', 'Symboles et unités corrects.'), F('P = 22 W, E = 1000 W/m², S = 0,55 m²', '22 est une tension en volts.')] },
      ],
      retenir: ['Le rendement compare la puissance fournie à la puissance reçue.', 'Puissance reçue : irradiance et surface.'],
    }) },
  // [FORMES] [BILAN]
  { id: 'sti2pv-sapp-piscine', domaine: STI2PV_DOM, niveau: 1, titre: 'Chauffer une piscine avec le Soleil',
    construire: () => ({
      enonce: 'Une piscine est chauffée par un capteur noir de 12 m² où circule l’eau. Le bassin contient 20 m³ d’eau. L’irradiance vaut 700 W/m². La pompe consomme 150 W. On veut la puissance de lumière reçue par le capteur.',
      schema: dessin('chauffe', 'Le capteur et le bassin', { lignes: ['repères A, B et C'] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'On parle de la lumière qui arrive.',
          o: [V('Une puissance, en watts', 'Lumière reçue par le capteur.'), F('Un volume, en mètres cubes', 'Le volume est déjà connu.'), F('Une énergie, en kilogrammes', 'Une énergie ne se mesure pas en kilogrammes.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Elle dépend de la lumière et de la surface du capteur.',
          o: [F('700 W/m² et 20 m³', 'Le volume du bassin n’est pas une surface.'), V('700 W/m² et 12 m²', 'Irradiance et surface du capteur.'), F('150 W et 12 m²', 'La pompe n’est pas la lumière reçue.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter ces grandeurs ?', aide: 'E pour l’irradiance, S pour la surface.',
          o: [F('E = 700 W/m² et S = 20 m²', '20 est un volume, en m³.'), F('P = 150 W et S = 12 m²', 'La pompe ne reçoit pas la lumière.'), V('E = 700 W/m² et S = 12 m²', 'Symboles et unités corrects.')] },
      ],
      retenir: ['La lumière reçue dépend de l’irradiance et de la surface.', 'Le capteur noir transforme la lumière en chaleur.'],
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
    enonce: 'Sur la courbe d’un panneau, on passe de B, au coude, à C, sur l’axe des tensions.',
    schema: dessin('courbe', 'La caractéristique'),
    q: 'Que devient la puissance fournie ?', options: [
      F('Elle augmente', 'En C, aucun courant ne circule.'), V('Elle devient nulle', 'L’intensité est nulle en C.'), F('Elle reste la même', 'Les deux points n’ont pas la même intensité.')],
    justification: { q: 'Pourquoi ?', options: [
      V('à intensité nulle, la puissance est nulle', 'La puissance dépend de U et de I.'), F('le panneau ne marche qu’au milieu', 'Il fournit ailleurs, mais moins.'), F('seule la tension compte pour la puissance', 'La tension est pourtant maximale en C.')] } },
  // [FORMES]
  { id: 'sti2pv-ana-calculette', domaine: STI2PV_DOM, titre: 'La calculatrice solaire',
    enonce: 'On déplace une calculatrice à panneau solaire d’une table sombre jusque sous une lampe.',
    schema: dessin('fiche', 'La calculatrice', { entete: 'Calculatrice solaire', textes: ['lumière de la lampe', 'bande sombre', 'écran allumé'] }),
    q: 'Que devient l’écran ?', options: [
      F('Il chauffe puis s’éteint', 'La bande sombre ne sert pas à chauffer.'), V('Il s’allume', 'La lumière est convertie en électricité.'), F('Il reste éteint', 'La lumière apporte de l’énergie au panneau.')],
    justification: { q: 'Quelle conversion a lieu dans la bande sombre ?', options: [
      F('de la chaleur en énergie électrique', 'Ce n’est pas un capteur thermique.'), V('de la lumière en énergie électrique', 'C’est l’effet photovoltaïque.'), F('de l’énergie chimique en lumière', 'Aucune réaction chimique n’est en jeu.')] } },
];

export const STI2PV_VAL = [
  // [PHOTON]
  P({ id: 'sti2pv-val-photon', titre: 'L’énergie d’un photon vert', plausible: false,
    enonce: 'Une élève calcule l’énergie d’un photon vert, de fréquence 5,6 × 10¹⁴ Hz. Elle annonce : « 3,7 × 10⁻³ J ».',
    schema: dessin('ondes', 'La lumière verte', { textes: ['f = 5,6 × 10¹⁴ Hz', 'h = 6,63 × 10⁻³⁴ J·s'] }),
    reperes: [['Constante de Planck', '6,63 × 10⁻³⁴ J·s'], ['Photon de lumière visible', 'de 2,6 à 5,2 × 10⁻¹⁹ J']],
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
    reperes: [['Panneaux de toit vendus', '17 à 23 %'], ['Capteurs thermiques', '40 à 70 %']],
    estimation: { q: 'Que vaut un rendement courant de panneau de toit ?', aide: 'Comparez avec les repères.', conclusion: 'Environ 0,2.', options: [
      F('Environ 0,6', 'Aucun panneau de toit courant n’atteint cela.'),
      F('Environ 2', 'Un rendement reste plus petit que 1.'),
      V('Environ 0,2', 'C’est la valeur habituelle.'),
    ] },
    ver: 'Un panneau de toit courant transforme environ un cinquième de la lumière reçue.',
    q2: 'Quelle erreur contient cette annonce ?',
    options: [F('Le Soleil serait trop faible en hiver', 'Le rendement ne dépend pas ainsi du Soleil.'), V('Elle prête à un panneau le rendement d’un capteur', 'Un panneau photovoltaïque reste vers 20 %.'), F('Le panneau serait trop grand pour un toit', 'La taille ne change pas le rendement.')] }),
  // [BILAN] [FORMES]
  P({ id: 'sti2pv-val-capteur', titre: 'Le capteur d’un chauffe-eau', plausible: true,
    enonce: 'Un capteur thermique de 4 m² reçoit 800 W/m². On mesure une puissance utile de 1,7 kW dans l’eau.',
    schema: dessin('chauffe', 'Le chauffe-eau', { lignes: ['1,7 kW utiles'] }),
    reperes: [['Capteur thermique', 'rendement entre 0,4 et 0,7'], ['Plein soleil', 'jusqu’à 1000 W/m²']],
    estimation: { q: 'Quelle puissance de lumière reçoit le capteur ?', aide: 'Multipliez l’irradiance par la surface.', conclusion: '800 × 4 = 3200 W.', options: [
      V('3200 W', '800 multiplié par 4 donne 3200.'),
      F('200 W', 'Il ne faut pas diviser par la surface.'),
      F('804 W', 'On multiplie, on n’ajoute pas.'),
    ] },
    ver: 'Le rendement vaut 1700 W sur 3200 W, soit environ 0,53 : la mesure est cohérente.',
    q2: 'Pourquoi le reste n’est-il pas dans l’eau ?',
    options: [
      F('Il est détruit', 'L’énergie se conserve.'),
      F('Il reste bloqué dans le Soleil', 'La lumière est déjà arrivée.'),
      V('En chaleur et en reflets', 'Le capteur chaud cède de la chaleur à l’air.'),
    ] }),
];
