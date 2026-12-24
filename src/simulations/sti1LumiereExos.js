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
      enonce: 'Une station isolée affiche : « Pyranomètre : 640 W/m². Panneau de 0,50 m², orienté au sud. Batterie : 12 V. Hauteur du mât : 3,0 m. » On veut connaître la puissance de lumière reçue par le panneau.',
      schema: dessin('mat', 'La station de mesure'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'La question porte sur la lumière reçue.',
          o: [V('Une puissance, en watts', 'La lumière reçue par le panneau.'), F('Une irradiance, en watts par mètre carré', 'Elle est déjà mesurée.'), F('Une tension, en volts', 'La batterie ne concerne pas la question.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'La puissance dépend de la lumière par mètre carré et de la surface.',
          o: [F('640 W/m² et 3,0 m', 'La hauteur du mât n’est pas une surface.'), V('640 W/m² et 0,50 m²', 'Irradiance et surface du panneau.'), F('0,50 m² et 12 V', 'La tension de la batterie n’intervient pas.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter ces deux grandeurs ?', aide: 'L’irradiance se note E, la surface S.',
          o: [F('P = 640 W et S = 0,50 m²', '640 W/m² n’est pas une puissance.'), F('E = 640 W/m² et S = 3,0 m', 'Le mât est une longueur.'), V('E = 640 W/m² et S = 0,50 m²', 'Symboles et unités corrects.')] },
      ],
      retenir: ['L’irradiance est la puissance reçue par mètre carré.', 'La surface est celle qui reçoit la lumière.'],
    }) },
  // [IRRLASER] [LASER]
  { id: 'sti1lum-sapp-etiquette', domaine: STI1LUM_DOM, niveau: 1, titre: 'L’étiquette d’un laser de marquage',
    construire: () => ({
      enonce: 'Une bijouterie grave des bagues au laser. Étiquette : « Classe 4. Longueur d’onde : 1064 nm. Puissance : 20 W. » La notice ajoute : « Aire de la tache : 0,010 mm². Distance de travail : 160 mm. Masse : 35 kg. » On veut connaître l’irradiance sur la bague.',
      schema: dessin('etiquette-laser', 'L’étiquette du laser'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'L’irradiance est une puissance par surface.',
          o: [F('Une puissance, en watts', 'Elle est déjà donnée.'), V('Une irradiance, en watts par mètre carré', 'Puissance reçue par chaque mètre carré.'), F('Une longueur d’onde, en nanomètres', 'Elle est donnée, pas cherchée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut la puissance et la surface éclairée.',
          o: [F('20 W et 160 mm', 'La distance de travail n’est pas une surface.'), F('1064 nm et 0,010 mm²', 'La longueur d’onde ne donne pas l’irradiance.'), V('20 W et 0,010 mm²', 'Puissance et aire de la tache.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire l’aire de la tache en m² ?', aide: '1 mm² vaut 10⁻⁶ m².',
          o: [V('1,0 × 10⁻⁸ m²', '0,010 fois 10⁻⁶.'), F('1,0 × 10⁻⁵ m²', 'La conversion des mm² est au carré.'), F('0,010 m²', 'Il reste à convertir.')] },
      ],
      retenir: ['L’irradiance compare une puissance à une surface.', '1 mm² vaut un millionième de m².'],
    }) },
];

export const STI1LUM_ANA = [
  // [RECUE]
  { id: 'sti1lum-ana-terrasse', domaine: STI1LUM_DOM, titre: 'Trois panneaux sur une terrasse',
    enonce: 'Sur une terrasse sans ombre, un panneau solaire passe de la position à plat à une position inclinée face au Soleil.',
    schema: dessin('terrasse', 'Les trois panneaux'),
    q: 'Que devient l’électricité fournie ?', options: [
      F('Elle reste la même', 'L’orientation change la lumière reçue.'), F('Elle diminue', 'Face au Soleil, le panneau reçoit davantage.'), V('Elle augmente', 'Il intercepte plus de rayons.')],
    justification: { q: 'Pourquoi ?', options: [
      V('il intercepte davantage de rayons du Soleil', 'Plus d’énergie reçue, plus d’énergie fournie.'), F('il est plus près du Soleil qu’auparavant', 'Quelques centimètres ne changent rien à cette distance.'), F('son rendement augmente parce qu’il est penché', 'Le rendement ne dépend pas de l’inclinaison.')] } },
  // [IRRLASER]
  { id: 'sti1lum-ana-loupe', domaine: STI1LUM_DOM, titre: 'Une loupe au soleil',
    enonce: 'Au soleil, on place une loupe devant une feuille sèche : la tache éclairée devient beaucoup plus petite, pour la même puissance reçue.',
    schema: dessin('loupe', 'La loupe et la feuille'),
    q: 'Que devient l’irradiance sur la feuille ?', options: [
      V('Elle augmente', 'La même puissance sur moins de surface.'), F('Elle diminue', 'La surface plus petite concentre la lumière.'), F('Elle ne change pas', 'La surface a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la loupe ajoute de l’énergie au Soleil', 'Une lentille ne crée pas d’énergie.'), V('la même puissance arrive sur moins de surface', 'L’irradiance est la puissance par mètre carré.'), F('la loupe transforme la lumière en laser', 'Une loupe ne fabrique pas de laser.')] } },
  // [LASER]
  { id: 'sti1lum-ana-chantier', domaine: STI1LUM_DOM, titre: 'Tracer un repère sur un mur',
    enonce: 'Une carreleuse éclaire un mur situé à 12 m avec une lampe de chantier, puis la remplace par un petit niveau laser rouge.',
    schema: dessin('chantier', 'La lampe et le niveau laser'),
    q: 'Que devient la tache sur le mur ?', options: [
      F('Elle devient plus large', 'Le faisceau laser s’étale très peu.'), V('Elle devient un point net', 'Le faisceau reste étroit à 12 m.'), F('Elle reste aussi large', 'Les deux sources ne diffusent pas pareil.')],
    justification: { q: 'Pourquoi ?', options: [
      F('le laser est beaucoup plus puissant que la lampe', 'Un niveau laser est de faible puissance.'), F('la lumière rouge va moins vite que la blanche', 'La couleur ne change pas l’étalement ici.'), V('le faisceau laser est très directif', 'Il diverge très peu avec la distance.')] } },
  // [IRRLASER]
  { id: 'sti1lum-ana-reflet', domaine: STI1LUM_DOM, titre: 'Une montre sur la table',
    enonce: 'Pendant le réglage d’un laser dangereux, un élève déplace sa montre en métal poli jusque sur le trajet du faisceau. Personne ne regarde dans le laser.',
    schema: dessin('reflet', 'La table et la montre'),
    q: 'Que devient le danger pour les personnes présentes ?', options: [
      F('Il diminue : la montre bloque le faisceau', 'Un métal poli réfléchit, il n’arrête pas.'), F('Il ne change pas : nul ne fait face au laser', 'Le faisceau peut changer de direction.'), V('Il augmente : le faisceau est renvoyé', 'La réflexion peut atteindre un œil.')],
    justification: { q: 'Que faut-il faire en premier ?', options: [
      F('mettre des lunettes de soleil', 'Elles ne protègent pas d’un laser.'), V('couper le laser et retirer la montre', 'On supprime le danger à la source.'), F('demander aux autres de fermer les yeux', 'Ce n’est pas une protection sûre.')] } },
];

export const STI1LUM_VAL = [
  // [RECUE] [PANNEAU]
  P({ id: 'sti1lum-val-toit', titre: 'La production d’un toit', plausible: false,
    enonce: 'Un toit est couvert de 20 m² de panneaux solaires. En plein soleil, un vendeur annonce : « ce toit fournit 20 000 W d’électricité ».',
    schema: dessin('toit', 'Le toit et ses panneaux', { textes: ['1000 W/m²', '20 m² de panneaux'] }),
    reperes: [['Irradiance en plein soleil', '1000 W/m²'], ['Rendement d’un panneau', '0,17 à 0,23']],
    estimation: { q: 'Quelle puissance de lumière reçoivent les 20 m² ?', aide: 'Chaque mètre carré reçoit 1000 W.', conclusion: '1000 × 20 = 20 000 W de lumière. L’électricité fournie est forcément plus faible.', options: [
      F('1000 W environ', 'C’est la puissance reçue par un seul mètre carré.'),
      V('20 000 W environ', '20 fois 1000 W.'),
      F('50 W environ', 'Il faut multiplier par la surface, pas diviser.'),
    ] },
    ver: 'Avec un rendement proche de 0,2, le toit fournit environ 4000 W d’électricité.',
    q2: 'Quelle erreur le vendeur a-t-il faite ?',
    options: [
      V('Il a confondu lumière reçue et électricité fournie', 'Environ un cinquième seulement de la lumière devient de l’électricité.'),
      F('Il a oublié de tenir compte de la surface du toit', 'Il l’a bien utilisée : 1000 × 20 = 20 000.'),
      F('Il a choisi une irradiance bien trop forte pour la France', '1000 W/m² est courant en été par temps clair.'),
    ] }),
  // [IRRLASER]
  P({ id: 'sti1lum-val-pointeur', titre: 'Aussi intense que le Soleil', plausible: true,
    enonce: 'Un pointeur laser de conférence a une puissance de 1 mW. Sa tache a une aire de 1 mm². Une élève affirme : « son irradiance est d’environ 1000 W/m², comme celle du Soleil en été ».',
    schema: dessin('pointeur', 'Le pointeur et sa tache', { textes: ['1 mW', '1 mm²'] }),
    reperes: [['Puissance', '1 mW = 10⁻³ W'], ['Aire de la tache', '1 mm² = 10⁻⁶ m²']],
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
    reperes: [['Panneaux courants', 'rendement de 0,17 à 0,23'], ['Panneau de camping-car', 'souvent 100 à 200 W']],
    estimation: { q: 'Que dire d’un rendement plus grand que 1 ?', aide: 'Le panneau n’a pas d’autre source d’énergie que la lumière.', conclusion: 'Le panneau fournirait plus qu’il ne reçoit : c’est impossible.', options: [
      F('C’est possible avec un ciel très clair', 'Avec plus de lumière, le panneau fournit plus, mais il reçoit plus aussi.'),
      V('C’est tout à fait impossible', 'Il faudrait créer de l’énergie.'),
      F('C’est possible si le panneau est neuf', 'Même neuf, un panneau courant a un rendement proche de 0,2.'),
    ] },
    ver: 'Le panneau reçoit 1000 W. Il ne peut pas en fournir 1200. Une valeur réaliste serait d’environ 200 W.',
    q2: 'Quelle erreur de la publicité saute aux yeux ?',
    options: [
      F('La surface de 1,0 m², trop petite pour un camping-car', 'C’est une taille normale pour un camping-car.'),
      F('L’irradiance de 1000 W/m², trop forte', 'C’est la valeur utilisée pour tester les panneaux.'),
      V('Les 1200 W, plus que la puissance reçue', 'Un mètre carré ne reçoit ici que 1000 W.'),
    ] }),
];
