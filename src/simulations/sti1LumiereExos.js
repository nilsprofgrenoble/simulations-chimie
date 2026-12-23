// Exercices de la simulation 484 « Énergie de la lumière : irradiance, panneau solaire et laser » (1re STI2D). Préfixe : sti1lum-.
// Un objet réel, différent de l'atelier du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, première STI2D ; jamais affichées à l'élève) :
//   [MESURE] utiliser un appareil pour mesurer une irradiance (pyranomètre, solarimètre)   [RECUE] calculer la puissance reçue par une surface, l'irradiance étant donnée
//   [PANNEAU] bilan énergétique et rendement d'un panneau photovoltaïque   [LASER] citer les principales caractéristiques de la lumière émise par un laser
//   [IRRLASER] estimer l'irradiance d'un laser, conclure sur ses domaines d'utilisation et les mesures de protection
export const STI1LUM_DOM = 'Énergie transportée par la lumière (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1LUM_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Lum', vue, titre, ...plus });

export const STI1LUM_SIT = [
  // [MESURE] [RECUE] [PANNEAU]
  { id: 'sti1lum-sapp-mat', domaine: STI1LUM_DOM, niveau: 1, titre: 'Une station de mesure en montagne',
    construire: () => ({
      enonce: 'Une station de mesure isolée porte cette notice : « Pyranomètre en haut du mât, valeur affichée : 640 W/m². Panneau solaire de 0,50 m², orienté au sud. Boîtier : batterie et enregistreur. Hauteur du mât : 3,0 m. »',
      schema: dessin('mat', 'La station de mesure', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'appareil', titre: 'L’appareil de mesure', q: 'Quel repère montre l’appareil qui mesure l’irradiance ?', aide: 'Son nom est donné dans la notice, avec sa place sur le mât.',
          o: [F('Le repère B', 'C’est le panneau : il produit de l’électricité.'), F('Le repère C', 'Le boîtier contient la batterie et l’enregistreur.'), V('Le repère A', 'Le pyranomètre a un petit dôme de verre, en haut du mât.')] },
        { id: 'grandeur', titre: 'La valeur 640 W/m²', q: 'Que représente la valeur 640 W/m² ?', aide: 'L’unité se lit « watts par mètre carré ».',
          o: [V('La puissance reçue par chaque mètre carré', 'C’est la définition de l’irradiance.'), F('La puissance électrique fournie par le panneau', 'Elle s’exprime en watts, pas en watts par mètre carré.'), F('L’énergie gardée dans la batterie du boîtier', 'Une énergie s’exprime en joules ou en wattheures.')] },
        { id: 'donnees', titre: 'Les données utiles', q: 'Quelles données faut-il pour trouver la puissance reçue par le panneau ?', aide: 'Le panneau n’a pas une surface de 1 m².',
          o: [F('L’irradiance et la hauteur du mât', 'La hauteur du mât ne change presque rien à la lumière reçue.'), V('L’irradiance et la surface du panneau', 'On multiplie la puissance reçue par 1 m² par la surface.'), F('La surface du panneau et la hauteur du mât', 'Il manque ce qui décrit la lumière reçue.')] },
        { id: 'manque', titre: 'Une donnée manquante', q: 'Que faut-il mesurer en plus pour connaître le rendement du panneau ?', aide: 'Le rendement compare ce qui sort à ce qui entre.',
          o: [F('La puissance électrique dont l’enregistreur a besoin', 'Elle ne dit pas ce que le panneau fournit.'), F('La température de l’air autour du mât', 'Elle a une influence, mais elle ne suffit pas à trouver le rendement.'), V('La puissance électrique fournie par le panneau', 'On la divise ensuite par la puissance reçue.')] },
      ],
      retenir: ['Un pyranomètre mesure l’irradiance, en W/m².', 'La puissance reçue dépend de l’irradiance et de la surface.', 'Le rendement compare l’électricité fournie à la lumière reçue.'],
    }) },
  // [IRRLASER] [LASER]
  { id: 'sti1lum-sapp-etiquette', domaine: STI1LUM_DOM, niveau: 1, titre: 'L’étiquette d’un laser de marquage',
    construire: () => ({
      enonce: 'Une bijouterie grave des bagues avec un laser. L’appareil porte une étiquette : « Laser de classe 4. Longueur d’onde : 1064 nm. Puissance : 20 W. » La notice ajoute : « Aire de la tache : 0,010 mm². Masse de l’appareil : 35 kg. »',
      schema: dessin('etiquette-laser', 'L’étiquette du laser', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'danger', titre: 'Le niveau de danger', q: 'Quel repère renseigne sur le danger du laser ?', aide: 'Les lasers sont rangés en classes, de 1 à 4.',
          o: [F('Le repère B', 'La longueur d’onde ne donne pas le niveau de danger à elle seule.'), V('Le repère A', 'La classe 4 est la plus dangereuse : yeux, peau et incendie.'), F('Le repère C', 'La puissance compte, mais c’est la classe qui résume le danger.')] },
        { id: 'invisible', titre: 'La longueur d’onde', q: 'La lumière visible va de 400 à 800 nm. Que dire de ce faisceau ?', aide: 'Comparez 1064 nm à ces deux valeurs.',
          o: [F('Il est rouge et bien visible', 'Le rouge se situe vers 650 à 750 nm.'), F('Il contient toutes les couleurs', 'Un laser n’émet qu’une seule longueur d’onde.'), V('Il est invisible à l’œil nu', '1064 nm est au-delà du rouge : c’est de l’infrarouge.')] },
        { id: 'donnees', titre: 'Trouver l’irradiance', q: 'Quelles données faut-il pour trouver l’irradiance sur la bague ?', aide: 'L’irradiance est une puissance par unité de surface.',
          o: [V('La puissance et l’aire de la tache', 'On divise la première par la seconde.'), F('La puissance et la longueur d’onde', 'La longueur d’onde sert à choisir les lunettes.'), F('La classe et l’aire de la tache', 'La classe n’est pas une grandeur que l’on met dans un calcul.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle donnée ne sert ni au réglage ni à la sécurité du faisceau ?', aide: 'Cherchez une donnée utile seulement pour installer l’appareil.',
          o: [F('L’aire de la tache', 'Elle fixe l’irradiance, donc la gravure et le danger.'), V('La masse de l’appareil', 'Elle sert à choisir une table assez solide.'), F('La longueur d’onde', 'Elle est indispensable pour choisir les lunettes.')] },
      ],
      retenir: ['La classe d’un laser résume son danger, de 1 à 4.', 'Un faisceau laser peut être invisible et très dangereux.', 'L’irradiance dépend de la puissance et de l’aire de la tache.'],
    }) },
];

export const STI1LUM_ANA = [
  // [RECUE]
  { id: 'sti1lum-ana-terrasse', domaine: STI1LUM_DOM, titre: 'Trois panneaux sur une terrasse',
    enonce: 'Une famille installe trois panneaux solaires identiques sur sa terrasse : le 1 à plat, le 2 incliné face au Soleil, le 3 vertical. Ils sont éclairés par le même Soleil, sans ombre.',
    schema: dessin('terrasse', 'Les trois panneaux'),
    q: 'Lequel fournit le plus d’électricité à cet instant ?', options: [
      F('Le panneau 1', 'À plat, il reçoit les rayons de biais.'),
      F('Le panneau 3', 'Vertical, il reçoit aussi les rayons de biais.'),
      V('Le panneau 2', 'Face aux rayons, il en intercepte le plus.'),
    ],
    justification: { q: 'Pourquoi les autres en fournissent-ils moins ?', options: [
      V('ils interceptent moins de rayons, donc moins d’énergie', 'De biais, un panneau se présente comme une surface plus petite.'),
      F('ils sont plus loin du Soleil, donc moins bien éclairés', 'Quelques mètres ne comptent pas : le Soleil est à 150 millions de kilomètres.'),
      F('leur rendement est plus petit, car ils chauffent davantage', 'Les panneaux sont identiques : c’est la lumière reçue qui change.'),
    ] } },
  // [IRRLASER]
  { id: 'sti1lum-ana-loupe', domaine: STI1LUM_DOM, titre: 'Une loupe au soleil',
    enonce: 'Au soleil, une feuille sèche ne brûle pas. Avec une loupe, toute la lumière qui traverse le verre arrive sur un point minuscule de la feuille, et de la fumée apparaît.',
    schema: dessin('loupe', 'La loupe et la feuille'),
    q: 'Que fait la loupe ?', options: [
      F('Elle ajoute de la puissance à la lumière du Soleil', 'Une loupe n’a pas de pile : elle ne fournit pas d’énergie.'),
      V('Elle augmente l’irradiance au point éclairé', 'La même puissance arrive sur une surface bien plus petite.'),
      F('Elle transforme la lumière en lumière laser', 'La lumière garde toutes ses couleurs : ce n’est pas un laser.'),
    ],
    justification: { q: 'Quel appareil utilise la même idée ?', options: [
      F('un panneau solaire bien incliné face au Soleil', 'Il reçoit plus de rayons, mais ne les concentre pas.'),
      F('un pyranomètre placé au soleil', 'Il mesure la lumière, sans la concentrer.'),
      V('une découpeuse laser avec sa lentille', 'La lentille concentre le faisceau sur une tache minuscule.'),
    ] } },
  // [LASER]
  { id: 'sti1lum-ana-chantier', domaine: STI1LUM_DOM, titre: 'Tracer un repère sur un mur',
    enonce: 'Une carreleuse doit marquer un point précis sur un mur situé à 12 m. Elle dispose d’une lampe de chantier très puissante et d’un petit niveau laser qui émet un point rouge.',
    schema: dessin('chantier', 'La lampe et le niveau laser'),
    q: 'Que doit-elle utiliser ?', options: [
      V('Le niveau laser', 'Son faisceau reste étroit sur toute la distance.'),
      F('La lampe de chantier', 'Elle éclaire tout le mur, sans indiquer de point.'),
      F('L’un ou l’autre, au choix', 'La forme des deux faisceaux est très différente.'),
    ],
    justification: { q: 'Quelle propriété du laser est utile ici ?', options: [
      F('sa lumière est plus puissante que celle de la lampe', 'Un niveau laser est bien moins puissant qu’une lampe de chantier.'),
      V('sa lumière est directive : elle s’étale très peu', 'La tache reste petite, même à 12 m.'),
      F('sa lumière est blanche : elle se voit sur tout fond', 'Elle est rouge : un laser n’émet qu’une seule couleur.'),
    ] } },
  // [IRRLASER]
  { id: 'sti1lum-ana-reflet', domaine: STI1LUM_DOM, titre: 'Une montre sur la table',
    enonce: 'Dans un laboratoire, un élève règle un laser de classe 3B, dangereux pour les yeux. Il a posé sa montre en métal poli sur la table, sur le trajet du faisceau. Personne ne regarde dans le laser.',
    schema: dessin('reflet', 'La table et la montre'),
    q: 'Y a-t-il un danger ?', options: [
      F('Non, car personne ne se place devant la sortie du laser', 'Le faisceau peut changer de direction.'),
      F('Non, car la montre arrête le faisceau', 'Le métal poli renvoie la lumière au lieu de l’absorber.'),
      V('Oui, car la montre renvoie le faisceau', 'Le reflet peut atteindre l’œil d’une personne.'),
    ],
    justification: { q: 'Que faut-il faire en premier ?', options: [
      F('mettre des lunettes de soleil', 'Elles n’arrêtent pas un faisceau laser et donnent une fausse impression de sécurité.'),
      V('couper le laser et retirer la montre', 'On supprime d’abord le danger. Les lunettes adaptées viennent en plus.'),
      F('demander aux autres de fermer les yeux', 'Le faisceau resterait allumé, et le reflet aussi.'),
    ] } },
];

export const STI1LUM_VAL = [
  // [RECUE] [PANNEAU]
  P({ id: 'sti1lum-val-toit', titre: 'La production d’un toit', plausible: false,
    enonce: 'Un toit est couvert de 20 m² de panneaux solaires. En plein soleil, un vendeur annonce : « ce toit fournit 20 000 W d’électricité ».',
    schema: dessin('toit', 'Le toit et ses panneaux', { textes: ['1000 W/m²', '20 m² de panneaux'] }),
    reperes: [['Irradiance en plein soleil', '1000 W/m²'], ['Rendement d’un panneau', '0,17 à 0,23'], ['Puissance reçue', 'P = E × S']],
    estimation: { q: 'Quelle puissance de lumière reçoivent les 20 m² ?', aide: 'Chaque mètre carré reçoit 1000 W.', conclusion: '1000 × 20 = 20 000 W de lumière. L’électricité fournie est forcément plus faible.', options: [
      F('1000 W environ', 'C’est la puissance reçue par un seul mètre carré.'),
      V('20 000 W', '20 fois 1000 W.'),
      F('50 W environ', 'Il faut multiplier par la surface, pas diviser.'),
    ] },
    ver: 'Avec un rendement proche de 0,2, le toit fournit environ 4000 W d’électricité.',
    q2: 'D’où vient l’erreur ?',
    options: [
      V('Il a confondu lumière reçue et électricité fournie', 'Environ un cinquième seulement de la lumière devient de l’électricité.'),
      F('Il a oublié de tenir compte de la surface du toit', 'Il l’a bien utilisée : 1000 × 20 = 20 000.'),
      F('Il a choisi une irradiance bien trop forte pour la France', '1000 W/m² est courant en été par temps clair.'),
    ] }),
  // [IRRLASER]
  P({ id: 'sti1lum-val-pointeur', titre: 'Aussi intense que le Soleil', plausible: true,
    enonce: 'Un pointeur laser de conférence a une puissance de 1 mW. Sa tache a une aire de 1 mm². Une élève affirme : « son irradiance est d’environ 1000 W/m², comme celle du Soleil en été ».',
    schema: dessin('pointeur', 'Le pointeur et sa tache', { textes: ['1 mW', '1 mm²'] }),
    reperes: [['Puissance', '1 mW = 10⁻³ W'], ['Aire de la tache', '1 mm² = 10⁻⁶ m²'], ['Irradiance', 'E = frac(P|S)']],
    estimation: { q: 'Combien de taches de 1 mm² faut-il pour couvrir 1 m² ?', aide: 'Un carré de 1 m de côté contient 1000 rangées de 1000 petits carrés de 1 mm.', conclusion: 'Un million de taches de 1 mW : cela ferait 1000 W pour 1 m².', options: [
      F('Environ mille', 'C’est le nombre de millimètres dans un mètre, sur une seule ligne.'),
      F('Environ cent', 'Il en faut beaucoup plus.'),
      V('Un million', '1000 × 1000 = 1 000 000.'),
    ] },
    ver: 'L’irradiance vaut 10⁻³ W divisés par 10⁻⁶ m², soit 1000 W/m².',
    q2: 'Pourquoi ce petit laser a-t-il une irradiance aussi grande ?',
    options: [
      F('Sa puissance est comparable à celle du Soleil', 'Sa puissance est minuscule : un millième de watt.'),
      V('Sa puissance arrive sur une surface minuscule', 'L’irradiance augmente quand l’aire éclairée diminue.'),
      F('Sa lumière est formée d’une seule longueur d’onde', 'La couleur ne change pas la puissance reçue par mètre carré.'),
    ] }),
  // [PANNEAU]
  P({ id: 'sti1lum-val-rendement', titre: 'Un panneau révolutionnaire', plausible: false,
    enonce: 'Une publicité présente un panneau pour camping-car. « Surface : 1,0 m². Par une irradiance de 1000 W/m², il fournit 1200 W d’électricité ! »',
    schema: dessin('camping', 'Le panneau de la publicité', { textes: ['1000 W/m²', '1,0 m² de panneau'] }),
    reperes: [['Rendement', 'η = frac(P_électrique|P_reçue)'], ['Panneaux courants', 'η de 0,17 à 0,23']],
    estimation: { q: 'Que dire d’un rendement plus grand que 1 ?', aide: 'Le panneau n’a pas d’autre source d’énergie que la lumière.', conclusion: 'Le panneau fournirait plus qu’il ne reçoit : c’est impossible.', options: [
      F('C’est possible avec un ciel très clair', 'Avec plus de lumière, le panneau fournit plus, mais il reçoit plus aussi.'),
      V('C’est impossible', 'Il faudrait créer de l’énergie.'),
      F('C’est possible si le panneau est neuf', 'Même neuf, un panneau courant a un rendement proche de 0,2.'),
    ] },
    ver: 'Le panneau reçoit 1000 W. Il ne peut pas en fournir 1200. Une valeur réaliste serait d’environ 200 W.',
    q2: 'Quelle valeur aurait dû alerter en premier ?',
    options: [
      F('La surface de 1,0 m², trop petite pour un camping-car', 'C’est une taille normale pour un camping-car.'),
      F('L’irradiance de 1000 W/m², trop forte', 'C’est la valeur utilisée pour tester les panneaux.'),
      V('Les 1200 W, plus que la puissance reçue', 'Un mètre carré ne reçoit ici que 1000 W.'),
    ] }),
];
