// Exercices ANA (prévoir sans calculer) et VAL (« ça paraît plausible ? ») qui comblent les trous du programme de seconde, partie « Ondes et signaux »
// (chapitres 2gt-lumiere et 2gt-circuits) : vitesse de la lumière et propagation rectiligne, spectres de raies et spectres continus, loi de la réflexion,
// loi des nœuds, mesure d'une intensité, caractéristique d'un dipôle et point de fonctionnement, capteurs résistifs (courbe d'étalonnage).
// Préfixes d'identifiants : lum2gt- et cir2gt- ; domaines : « Lumière » et « Circuits électriques » (voir chapitres.js).
// Branchés dans AtelierAnalyserBanque.js et AtelierValiderBanque.js (OSG2GT_ANA, OSG2GT_VAL). Contrôle : node src/simulations/ondesSignaux2gtExos.test.mjs
// Niveau seconde, élèves peu scientifiques : phrases courtes, aucune relation hors programme (pas de log, pas de conjugaison de lentille).

const LUM = 'Lumière';
const CIR = 'Circuits électriques';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const OSG2GT_ANA = [
  { id: 'lum2gt-ana-soleil', domaine: LUM, titre: 'Le Soleil que l’on voit',
    enonce: 'La lumière met environ 8 minutes pour venir du Soleil jusqu’à la Terre. À midi, un astronome qui porte des lunettes de protection regarde le Soleil.',
    q: 'Ce qu’il voit en ce moment, c’est le Soleil…', options: [
      V('tel qu’il était il y a environ 8 minutes', 'La lumière va très vite (environ 300 000 km par seconde) mais pas instantanément. Le Soleil est à 150 millions de km : frac(150 000 000|300 000) ≈ 500 s, soit environ 8 minutes de retard.'),
      F('tel qu’il est à cet instant précis, sans aucun retard', 'La vitesse de la lumière est grande mais finie : il lui faut environ 8 minutes pour nous arriver, donc on voit toujours le Soleil avec ce retard.'),
      F('tel qu’il sera dans environ 8 minutes', 'La lumière part du Soleil vers la Terre : elle apporte une image du passé, jamais de l’avenir.'),
      F('tel qu’il était il y a environ 8 heures', 'Le retard est de quelques minutes, pas de plusieurs heures : frac(150 millions de km|300 000 km/s) ≈ 500 s.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la lumière met environ 8 minutes à venir du Soleil : l’image reçue date de 8 minutes', 'La vitesse de la lumière est très grande mais finie : sur 150 millions de km, cela fait environ 500 s de trajet.'),
      F('la lumière va si vite qu’elle arrive instantanément, même depuis le Soleil', 'Instantané voudrait dire sans durée : or la lumière met 8 minutes pour le Soleil.'),
      F('la lumière est lente : il lui faut plusieurs heures pour nous arriver du Soleil', 'La lumière parcourt environ 300 000 km chaque seconde : le trajet du Soleil dure quelques minutes, pas des heures.'),
    ] } },
  { id: 'lum2gt-ana-ombre', domaine: LUM, titre: 'Une ombre qui grandit',
    enonce: 'Une petite lampe éclaire une balle opaque placée entre la lampe et un mur. La lumière se propage en ligne droite. On rapproche la balle de la lampe, sans bouger ni la lampe ni le mur.',
    q: 'L’ombre de la balle sur le mur…', options: [
      V('devient plus grande : les rayons s’écartent plus', 'Les rayons qui frôlent la balle partent de la lampe en ligne droite. Plus la balle est près de la lampe, plus ces rayons se sont écartés quand ils arrivent au mur : l’ombre est plus large.'),
      F('devient plus petite, car la balle s’éloigne du mur', 'Ce n’est pas la distance au mur qui décide : ce sont les rayons en ligne droite qui frôlent la balle et qui s’écartent d’autant plus qu’elle est près de la lampe.'),
      F('ne change pas, car la balle garde la même taille', 'La balle ne change pas de taille, mais la taille de l’ombre dépend aussi de sa position entre la lampe et le mur.'),
      F('disparaît, car la lumière contourne la balle', 'La lumière ne contourne pas un objet opaque : elle se propage en ligne droite, et c’est pour cela qu’il y a une ombre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les rayons qui frôlent la balle s’écartent d’autant plus qu’elle est près de la lampe', 'La lumière se propage en ligne droite : plus la balle est près de la lampe, plus les rayons qui la frôlent ont eu le temps de s’écarter avant le mur.'),
      F('seule la taille de la balle décide de la taille de l’ombre', 'La taille de la balle compte, mais sa position entre la lampe et le mur compte aussi.'),
      F('la lumière contourne la balle quand elle est très près de la lampe', 'La lumière ne contourne pas un objet opaque : elle se propage en ligne droite, d’où l’ombre.'),
    ] } },
  { id: 'lum2gt-ana-raies', domaine: LUM, titre: 'Quels gaz dans la lampe ?',
    schema: { type: 'spectres', cas: 'melange' },
    enonce: 'Chaque gaz émet des raies à des longueurs d’onde bien précises, comme une empreinte. Le schéma montre les spectres de raies de trois gaz connus, puis le spectre de la lumière d’une lampe qui contient un mélange de gaz.',
    q: 'Quels gaz la lampe contient-elle ?', options: [
      V('de l’hydrogène et du sodium', 'Toutes les raies de l’hydrogène (à 410, 434, 486 et 656 nm) et la raie jaune du sodium (589 nm) sont dans le spectre de la lampe, et il n’y en a pas d’autre.'),
      F('du sodium et du mercure', 'Les raies du mercure à 546 nm (vert) et 578 nm (jaune) manquent dans la lampe : elle ne contient pas de mercure. Et les raies de l’hydrogène, elles, sont bien là.'),
      F('de l’hydrogène et du mercure', 'Il n’y a pas de raie à 546 nm ni à 578 nm : le mercure est absent. Et la raie jaune du sodium (589 nm) est bien présente dans la lampe.'),
      F('de l’hydrogène, du sodium et du mercure', 'Un gaz présent montre toutes ses raies : celles du mercure à 546 nm et 578 nm manquent, donc il n’y a pas de mercure.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('chaque gaz a des raies précises, comme une empreinte : on les retrouve toutes pour chaque gaz', 'Pour affirmer qu’un gaz est présent, toutes ses raies doivent apparaître dans le spectre du mélange.'),
      F('une seule raie d’un gaz suffit pour affirmer qu’il est présent dans le mélange', 'Une raie isolée peut coïncider avec celle d’un autre gaz : il faut retrouver toutes les raies du gaz.'),
      F('les raies d’un mélange sont décalées par rapport à celles de chaque gaz pur', 'Les raies gardent leurs longueurs d’onde, qu’un gaz soit seul ou en mélange : on retrouve simplement leur ensemble.'),
    ] } },
  { id: 'lum2gt-ana-indice', domaine: LUM, titre: 'Où la lumière va-t-elle le moins vite ?',
    enonce: 'Plus l’indice de réfraction n d’un milieu est grand, plus la lumière s’y propage lentement (n = frac(c|v), avec v la vitesse dans le milieu). Voici trois milieux transparents : l’eau (n = 1,33), un verre (n = 1,50) et le diamant (n = 2,42).',
    q: 'Dans quel milieu la lumière va-t-elle le moins vite ?', options: [
      V('dans le diamant, qui a l’indice le plus grand', 'v = frac(c|n) : plus n est grand, plus v est petite. Dans le diamant, v ≈ frac(3,0×10⁸|2,42) ≈ 1,2×10⁸ m/s, la plus faible des trois.'),
      F('dans l’eau, car c’est un liquide', 'La vitesse ne dépend pas de l’état liquide ou solide mais de l’indice : dans l’eau, v ≈ 2,3×10⁸ m/s, la plus grande des trois.'),
      F('dans le verre, car il est au milieu des trois', 'Le verre (n = 1,50) est intermédiaire : v ≈ 2,0×10⁸ m/s, plus petite que dans l’eau mais plus grande que dans le diamant.'),
      F('à la même vitesse dans les trois, car c’est la lumière', 'La vitesse de la lumière est maximale dans le vide ; dans un milieu matériel elle est plus petite, et d’autant plus que l’indice est grand.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('v = frac(c|n) : plus n est grand, plus la vitesse v est petite', 'L’indice compare la vitesse dans le vide à celle dans le milieu : un grand indice veut dire une lumière lente.'),
      F('la vitesse dépend de l’état du milieu, liquide ou solide, et pas de l’indice', 'C’est l’indice qui renseigne sur la vitesse : l’état liquide ou solide n’est pas le critère.'),
      F('la lumière va à la même vitesse dans tous les milieux transparents', 'Dans la matière, la lumière est plus lente que dans le vide, et d’autant plus que l’indice est grand.'),
    ] } },
  { id: 'cir2gt-ana-noeud', domaine: CIR, titre: 'Un courant qui se partage',
    enonce: 'Un générateur débite un courant de 0,60 A. Ce courant arrive à un nœud d’où partent deux branches en dérivation. Un ampèremètre placé dans la première branche indique 0,40 A. On déplace cet ampèremètre dans la seconde branche.',
    q: 'Il indiquera…', options: [
      V('0,20 A', 'Loi des nœuds : le courant qui arrive est égal à la somme des courants qui repartent. 0,60 = 0,40 + I₂, donc I₂ = 0,60 − 0,40 = 0,20 A.'),
      F('1,00 A', 'Une branche ne peut pas être traversée par plus que le courant total (0,60 A). On n’additionne pas 0,60 et 0,40 : c’est 0,40 plus I₂ qui donne 0,60.'),
      F('0,40 A', 'Les deux branches ne sont pas identiques ici : avec 0,40 A dans chacune, le total serait 0,80 A et non 0,60 A.'),
      F('0,24 A', 'On ne multiplie pas les intensités : la loi des nœuds est une addition (0,60 = 0,40 + I₂).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le courant qui arrive au nœud est égal à la somme des courants qui repartent', 'Les deux branches se partagent les 0,60 A du générateur : ce qui n’est pas dans l’une est dans l’autre.'),
      F('chaque branche reçoit le même courant, égal à celui du générateur', 'Les branches reçoivent des parts qui peuvent être différentes : ici 0,40 A dans la première, donc pas la même chose dans la seconde.'),
      F('les courants des branches s’ajoutent à celui du générateur au nœud', 'Les courants des branches s’additionnent pour donner celui du générateur, sans venir s’ajouter à lui.'),
    ] } },
  { id: 'cir2gt-ana-amperemetre', domaine: CIR, titre: 'Un ampèremètre mal branché',
    enonce: 'On veut mesurer l’intensité du courant qui traverse une lampe. Par erreur, on change le branchement : l’ampèremètre est placé en dérivation, directement aux bornes de la lampe, au lieu d’être en série.',
    q: 'Que se passe-t-il pour la lampe ?', options: [
      V('elle s’éteint : le courant passe dans l’ampèremètre', 'Un ampèremètre a une très faible résistance : en dérivation sur la lampe, il la court-circuite.'),
      F('elle brille comme avant, et l’ampèremètre affiche son intensité', 'L’ampèremètre mal placé perturbe le circuit : il offre un chemin plus facile que la lampe.'),
      F('elle brille plus fort : elle reçoit aussi le courant de l’ampèremètre', 'L’ampèremètre ne produit aucun courant : il détourne au contraire le courant de la lampe.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un ampèremètre a une très faible résistance : en dérivation, il offre un chemin facile au courant', 'Le courant choisit ce chemin presque sans résistance : la lampe n’est presque plus traversée.'),
      F('en dérivation, le courant se partage à égalité entre la lampe et l’ampèremètre', 'Le courant se partage selon la résistance de chaque branche : l’ampèremètre en a une très faible, il prend presque tout.'),
      F('un ampèremètre a une très grande résistance : il bloque le courant', 'C’est le voltmètre qui a une très grande résistance ; l’ampèremètre en a une très faible.'),
    ] } },
  { id: 'cir2gt-ana-ohmique', domaine: CIR, titre: 'Doubler la tension sur deux dipôles',
    schema: { type: 'caracteristique', cas: 'deux' },
    enonce: 'Le schéma donne la caractéristique tension-courant de deux dipôles A et B. L’un est un résistor ohmique, l’autre une lampe à filament. On double la tension aux bornes de chacun.',
    q: 'Pour quel dipôle l’intensité est-elle exactement multipliée par 2 ?', options: [
      V('seulement pour A, dont la caractéristique est une droite par l’origine', 'U et I proportionnelles : doubler U double I. Pour B, la courbe n’est pas une droite : I augmente, mais moins que U.'),
      F('seulement pour B, dont la courbe monte de plus en plus vite', 'Pour B, U et I ne sont pas proportionnelles : quand U double, I est multipliée par moins de 2.'),
      F('pour les deux : plus de tension donne toujours deux fois plus de courant', 'Seule une proportionnalité (droite passant par l’origine) garantit que I double quand U double : ce n’est pas le cas de la lampe.'),
      F('pour aucun des deux : l’intensité ne dépend pas de la tension', 'Pour les deux dipôles, plus de tension donne plus de courant : la caractéristique est croissante.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seule une proportionnalité entre U et I garantit que I double quand U double', 'La droite passant par l’origine traduit la proportionnalité ; une courbe qui se redresse ne la traduit pas.'),
      F('quand la tension augmente, l’intensité augmente toujours dans la même proportion', 'C’est faux pour la lampe : sa résistance change avec son échauffement, I augmente moins vite que U.'),
      F('la forme de la caractéristique n’a pas d’importance, seule compte la valeur de U', 'La forme de la caractéristique dit comment I réagit quand U change : c’est justement ce qui permet de prévoir.'),
    ] } },
  { id: 'cir2gt-ana-photoresistance', domaine: CIR, titre: 'Une photorésistance dans la lumière',
    enonce: 'Une photorésistance est un capteur dont la résistance dépend de l’éclairement. Sa courbe d’étalonnage montre que sa résistance diminue quand l’éclairement augmente. On la déplace d’une pièce sombre vers un jardin ensoleillé.',
    q: 'Dans le jardin, la résistance de la photorésistance…', options: [
      V('diminue : l’éclairement augmente', 'D’après la courbe d’étalonnage, R diminue quand l’éclairement augmente : au soleil, la résistance est plus petite que dans la pièce sombre.'),
      F('augmente : il y a plus de lumière', 'C’est l’inverse de ce que montre la courbe d’étalonnage : plus de lumière donne une résistance plus petite.'),
      F('ne change pas : le capteur est seulement un fil', 'Une photorésistance n’est pas un simple fil : sa résistance change avec la lumière, et c’est ce qui permet de s’en servir comme capteur.'),
      F('devient nulle dès qu’il y a de la lumière', 'La résistance diminue mais ne devient jamais nulle : elle reste une valeur que l’on peut mesurer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la courbe d’étalonnage montre que R diminue quand l’éclairement augmente', 'Au soleil, l’éclairement est plus grand que dans la pièce sombre : la résistance est plus petite.'),
      F('le capteur est un simple fil : sa résistance ne dépend pas de la lumière', 'Un capteur résistif a une résistance qui dépend de la grandeur mesurée : c’est ce qui permet de lire l’éclairement.'),
      F('une résistance augmente toujours quand elle reçoit de la chaleur du soleil', 'L’effet de la chaleur est une autre question (capteur de température) : ici la courbe d’étalonnage donne R en fonction de l’éclairement.'),
    ] } },
];

// ───────────── VAL : ça paraît plausible ? ─────────────
export const OSG2GT_VAL = [
  P({ id: 'lum2gt-val-c-unite', domaine: LUM, niveau: 1, titre: 'Vitesse de la lumière en m/s', plausible: false,
    estimation: {
      q: 'Avec cette vitesse (300 000 m/s), combien de temps la lumière du Soleil mettrait-elle pour arriver sur Terre ?',
      aide: 'Durée, distance et vitesse sont liées par t = frac(d|v). Écris la distance en mètres avant de calculer.',
      conclusion: 'Or la lumière du Soleil met environ 8 minutes (repère) : le résultat annoncé n’est pas plausible.',
      options: [
        V('environ 6 jours', 'frac(1,5×10¹¹|3,0×10⁵) = 5×10⁵ s, soit près de 6 jours.'),
        F('environ 8 minutes', 'C’est la durée réelle donnée en repère, pas celle qu’on obtient avec la vitesse de l’élève.'),
        F('environ 5 secondes', 'Avec 5 s, la vitesse serait de l’ordre de 3×10¹⁰ m/s : ce n’est pas la valeur de l’élève.'),
        F('environ 6 ans', 'À 300 000 m/s la durée est bien plus courte : 6 ans correspondrait à une vitesse de l’ordre de 800 m/s.'),
      ] },
    enonce: 'Un élève écrit dans son cahier : « la lumière se propage dans l’air à environ 300 000 m/s, c’est environ 900 fois plus vite que le son ».',
    reperes: [['Vitesse du son dans l’air', '340 m/s'], ['Distance Terre–Soleil', '150 millions de km, soit 1,5×10¹¹ m'], ['Durée de la lumière du Soleil jusqu’à la Terre', 'environ 8 minutes (≈ 500 s)']],
    ver: 'À 300 000 m/s, la lumière mettrait frac(1,5×10¹¹|3,0×10⁵) = 5×10⁵ s, soit près de 6 jours, pour venir du Soleil : or elle met environ 8 minutes. La vitesse de la lumière est 3,0×10⁸ m/s (300 000 km/s), près d’un million de fois celle du son. L’élève a écrit le nombre en km/s avec l’unité m/s.',
    q2: 'Quelle erreur explique le mieux sa valeur ?',
    options: [
      V('il a écrit la valeur en km/s avec l’unité m/s', 'La lumière va à 300 000 km/s, soit 3,0×10⁸ m/s : il a gardé le nombre en km/s mais écrit « m/s ».'),
      F('il a confondu la vitesse de la lumière et celle du son', 'La vitesse du son (340 m/s) est très différente de la valeur écrite : ce n’est pas la cause.'),
      F('il a oublié que la lumière va plus lentement dans l’air', 'Dans l’air, la vitesse de la lumière est presque la même que dans le vide : cela ne change pas l’ordre de grandeur.'),
    ] }),
  P({ id: 'lum2gt-val-terre-lune', domaine: LUM, niveau: 2, titre: 'La lumière de la Terre à la Lune', plausible: false,
    enonce: 'Un laser envoie une impulsion lumineuse de la Terre vers la Lune, distante de 384 000 km. Un élève calcule la durée de l’aller : « t = frac(d|c) = frac(384 000|3,0×10⁸) ≈ 1,3×10⁻³ s, soit un peu plus d’un millième de seconde ».',
    reperes: [['Conversion', '1 km = 1 000 m'], ['Distance Terre–Soleil', '150 millions de km']],
    estimation: { q: 'La lumière du Soleil met environ 8 minutes (500 s) pour nous arriver. La Lune est 400 fois plus près que le Soleil : quelle durée attend-on pour l’aller Terre–Lune ?', aide: 'Divise 500 s par 400.', conclusion: 'La durée attendue est de l’ordre de la seconde : un millième de seconde n’est pas plausible.', options: [
      V('environ 1 seconde', 'frac(500 s|400) ≈ 1,3 s : une durée de l’ordre de la seconde.'),
      F('environ 1 millième de seconde', 'Ce serait mille fois trop court : la Lune est loin, la lumière met un peu plus d’une seconde.'),
      F('environ 1 heure', 'Ce serait beaucoup trop long : la lumière du Soleil, bien plus loin, met seulement 8 minutes.'),
    ] },
    ver: 'La Lune est environ 400 fois plus proche que le Soleil : la lumière met donc environ frac(500 s|400) ≈ 1,3 s, pas un millième de seconde. L’élève a oublié de convertir : 384 000 km = 3,84×10⁸ m, donc t = frac(3,84×10⁸|3,0×10⁸) ≈ 1,3 s.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il n’a pas converti les km en m avant de diviser', 'La vitesse est en m/s : la distance doit être en m (384 000 km = 3,84×10⁸ m). En gardant 384 000, le résultat est 1 000 fois trop petit.'),
      F('il a multiplié la distance par la vitesse au lieu de diviser', 'Multiplier donnerait un nombre énorme (environ 10¹⁴), pas 1,3×10⁻³ s.'),
      F('il a utilisé la vitesse du son à la place de celle de la lumière', 'Avec 340 m/s, la durée serait énorme (plus d’un million de secondes), pas 1,3×10⁻³ s.'),
    ] }),
  P({ id: 'lum2gt-val-terre-lune-ok', domaine: LUM, niveau: 2, titre: 'La lumière de la Terre à la Lune : le bon calcul', plausible: true,
    enonce: 'Un laser envoie une impulsion lumineuse de la Terre vers la Lune, distante de 384 000 km = 3,84×10⁸ m. Un élève calcule la durée de l’aller : « t = frac(d|c) = frac(3,84×10⁸|3,0×10⁸) ≈ 1,3 s ».',
    reperes: [['Distance Terre–Soleil', 'environ 400 fois la distance Terre–Lune'], ['Lumière du Soleil', 'environ 8 minutes (500 s) pour nous arriver']],
    estimation: { q: 'La lumière parcourt environ 300 000 km en 1 s. Pour 384 000 km, quelle durée attend-on ?', aide: 'Compare 384 000 km à 300 000 km.', conclusion: 'Un peu plus d’une seconde : le résultat de l’élève est plausible.', options: [
      V('un peu plus d’une seconde', '384 000 km, c’est un peu plus que 300 000 km : la durée est un peu plus d’une seconde.'),
      F('environ un millième de seconde', 'Ce serait 1 000 fois trop court : à 300 000 km par seconde, 384 000 km demandent un peu plus d’une seconde.'),
      F('plusieurs minutes', 'Plusieurs minutes correspondraient à plusieurs dizaines de millions de km : la Lune est bien plus près.'),
    ] },
    ver: 'La distance a bien été convertie en mètres. Le résultat est cohérent avec le repère du Soleil : la Lune est environ 400 fois plus proche, donc frac(500 s|400) ≈ 1,3 s. Le résultat est plausible.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('cohérent : la Lune est 400 fois plus près que le Soleil, soit frac(500 s|400)', 'Le repère du Soleil permet de vérifier l’ordre de grandeur : environ 1,3 s, comme dans le calcul de l’élève.'),
      F('pas cohérent : la lumière est instantanée, la durée devrait être nulle', 'La lumière va très vite mais pas instantanément : sur de grandes distances, la durée devient mesurable (8 minutes pour le Soleil).'),
      F('pas cohérent : il fallait garder la distance en km, ce qui donnerait 1,3×10⁻³ s', 'Avec c en m/s, la distance doit être en m : garder les km donnerait un résultat 1 000 fois trop petit.'),
    ] }),
  P({ id: 'lum2gt-val-lampe-continu', domaine: LUM, niveau: 1, titre: 'Le spectre d’une lampe à filament', plausible: false,
    enonce: 'Un élève observe avec un spectroscope la lumière d’une lampe à incandescence (un filament à 2 500 °C environ). Il décrit : « je vois trois raies colorées très fines sur fond noir, comme avec une lampe à vapeur de sodium ».',
    reperes: [['Arc-en-ciel', 'toutes les couleurs, sans trou'], ['Lampe spectrale au sodium', 'une raie jaune fine sur fond noir'], ['Braise ou fer chauffé', 'rouge, puis orange, puis blanc quand la température monte']],
    estimation: { q: 'Un filament à 2 500 °C émet une lumière blanche. Que s’attend-on à voir dans son spectre ?', aide: 'Pense à la lumière blanche décomposée par un prisme.', conclusion: 'Un corps très chaud émet toutes les couleurs : trois raies fines ne sont pas plausibles.', options: [
      V('toutes les couleurs, sans interruption', 'La lumière blanche d’un corps chaud contient toutes les couleurs : le spectre est continu.'),
      F('trois ou quatre raies fines sur fond noir', 'Des raies fines sur fond noir sont émises par un gaz, pas par un filament chaud.'),
      F('une seule couleur', 'Une lumière blanche n’a pas une seule couleur : elle les contient toutes.'),
    ] },
    ver: 'Un filament chauffé est un solide très chaud : son spectre est continu, avec toutes les couleurs du violet au rouge, comme un arc-en-ciel. Des raies fines sur fond noir sont le spectre d’un gaz qui émet de la lumière (lampe spectrale), pas celui d’un corps chaud.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il donne à un corps chaud un spectre de raies, propre aux gaz', 'Un filament chaud émet un spectre continu. Les raies fines sur fond noir sont la signature d’un gaz qui émet de la lumière.'),
      F('il croit que la lumière d’un filament n’a qu’une seule couleur', 'Si le filament n’émettait qu’une couleur, on verrait une seule raie ; or sa lumière blanche contient toutes les couleurs.'),
      F('il pense qu’un spectroscope ne sert que pour les étoiles', 'Un spectroscope analyse la lumière de n’importe quelle source : lampe, Soleil, étoile…'),
    ] }),
  P({ id: 'lum2gt-val-reflexion-surface', domaine: LUM, niveau: 1, titre: 'L’angle de réflexion sur un miroir', plausible: false,
    enonce: 'Un rayon lumineux arrive sur un miroir plan en faisant un angle de 40° avec la surface du miroir. Un élève écrit : « d’après la loi de la réflexion, l’angle de réflexion est égal à l’angle d’incidence, donc il vaut 40° ».',
    reperes: [['Normale', 'droite perpendiculaire au miroir (elle fait 90° avec la surface)'], ['Rayon qui arrive perpendiculairement au miroir', 'angle d’incidence de 0°']],
    estimation: { q: 'Le rayon fait 40° avec la surface du miroir. Quel angle fait-il avec la normale, perpendiculaire au miroir ?', aide: 'La normale et la surface font 90° entre elles.', conclusion: 'L’angle d’incidence mesuré avec la normale est de 50° : l’angle de réflexion vaut 50° et non 40°, l’affirmation n’est pas plausible.', options: [
      V('50°', 'La normale fait 90° avec la surface : 90° − 40° = 50° entre le rayon et la normale.'),
      F('40°', '40° est l’angle avec la surface du miroir, pas avec la normale.'),
      F('130°', '130° s’obtient en ajoutant 90° et 40° : l’angle cherché est la différence, pas la somme.'),
    ] },
    ver: 'Les angles d’incidence et de réflexion se mesurent depuis la normale, pas depuis la surface du miroir. Ici le rayon fait 40° avec la surface : l’angle d’incidence vaut 90° − 40° = 50°, donc l’angle de réflexion vaut aussi 50°.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a mesuré l’angle depuis la surface, pas depuis la normale', 'L’angle de 40° est mesuré avec la surface du miroir : l’angle d’incidence (avec la normale) vaut 50°.'),
      F('il a confondu la loi de la réflexion avec celle de la réfraction', 'La loi « angle de réflexion = angle d’incidence » est bien celle de la réflexion : c’est la mesure des angles qui est fausse.'),
      F('il a oublié que l’angle de réflexion est le double de l’angle d’incidence', 'Ce n’est pas la loi : l’angle de réflexion est égal à l’angle d’incidence, il n’en est pas le double.'),
    ] }),
  P({ id: 'cir2gt-val-noeud', domaine: CIR, niveau: 1, titre: 'Intensités dans trois branches', plausible: false,
    enonce: 'Un générateur débite un courant de 0,90 A dans trois branches en dérivation. Un élève mesure 0,50 A, 0,30 A et 0,40 A dans les branches, et conclut : « c’est cohérent, aucune branche ne dépasse 0,90 A ».',
    reperes: [['Intensité dans une lampe de poche', 'quelques dixièmes d’ampère']],
    estimation: { q: 'Quel courant total repart du nœud dans les trois branches ensemble (0,50 A, 0,30 A et 0,40 A) ?', aide: 'Les trois branches reçoivent chacune une part du courant du générateur.', conclusion: 'Les trois branches totalisent 1,20 A, alors que le générateur ne débite que 0,90 A : les mesures ne sont pas plausibles.', options: [
      V('1,20 A', 'Les courants des trois branches s’additionnent : 0,50 + 0,30 + 0,40 = 1,20 A.'),
      F('0,90 A, la valeur du générateur', 'Rien n’impose ce total : c’est justement ce qu’on vérifie. En additionnant les mesures, on trouve autre chose.'),
      F('0,40 A, la valeur moyenne des trois branches', 'Une moyenne n’a pas de sens ici : chaque part compte dans le total qui repart du nœud.'),
    ] },
    ver: 'Loi des nœuds : I = I₁ + I₂ + I₃. Ici 0,50 + 0,30 + 0,40 = 1,20 A, et non 0,90 A : au moins une des trois mesures est fausse.',
    q2: 'Quelle erreur explique le mieux sa conclusion ?',
    options: [
      V('il a comparé chaque branche au total, sans additionner les courants', 'Chaque intensité est bien inférieure à 0,90 A, mais cette condition ne suffit pas : la somme des trois doit valoir 0,90 A.'),
      F('il a cru que le courant se répète à l’identique dans chaque branche', 'En dérivation le courant se partage ; d’ailleurs les trois valeurs mesurées ne sont pas égales.'),
      F('il a confondu intensité et tension : en dérivation, la tension est la même partout', 'Ici ce sont des intensités, qui s’additionnent entre les branches : la remarque sur la tension est vraie mais ne concerne pas cette question.'),
    ] }),
  P({ id: 'cir2gt-val-noeud-ok', domaine: CIR, niveau: 1, titre: 'Intensités dans trois branches : un bon partage', plausible: true,
    enonce: 'Un générateur débite un courant de 0,90 A dans trois branches en dérivation. Un élève mesure 0,45 A dans la première branche, 0,25 A dans la deuxième et 0,20 A dans la troisième.',
    reperes: [['Intensité dans une lampe de poche', 'quelques dixièmes d’ampère']],
    estimation: { q: 'Quel courant total repart du nœud dans les trois branches ensemble (0,45 A, 0,25 A et 0,20 A) ?', aide: 'Les trois branches reçoivent chacune une part du courant du générateur.', options: [
      V('0,90 A', 'Les courants des trois branches s’additionnent : 0,45 + 0,25 + 0,20 = 0,90 A, comme le générateur.'),
      F('0,20 A, la plus petite des trois valeurs', 'Le courant total est la somme de toutes les parts, pas la plus petite : 0,45 + 0,25 + 0,20 = 0,90 A.'),
      F('0,45 A, la plus grande des trois valeurs', 'Le courant total est la somme de toutes les parts, pas la plus grande : 0,45 + 0,25 + 0,20 = 0,90 A.'),
    ] },
    ver: 'Loi des nœuds : 0,45 + 0,25 + 0,20 = 0,90 A, ce qui est bien le courant du générateur. Les branches ne sont pas identiques, donc les intensités peuvent être différentes : les mesures sont plausibles.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('oui : 0,45 + 0,25 + 0,20 = 0,90 A, comme le générateur', 'La somme des courants des branches est égale au courant du générateur : les mesures sont compatibles.'),
      F('non : les trois branches devraient avoir la même intensité', 'Des branches différentes peuvent être traversées par des courants différents ; seule leur somme est imposée.'),
      F('non : chaque branche devrait être traversée par 0,90 A', 'Le courant se partage entre les branches : aucune ne reçoit tout le courant du générateur.'),
    ] }),
  P({ id: 'cir2gt-val-calibre', domaine: CIR, niveau: 1, titre: 'Lire un ampèremètre', plausible: false,
    enonce: 'Un multimètre réglé sur le calibre « 200 mA » (mesure d’intensité) affiche 45,0 quand il est placé en série avec une petite lampe alimentée par une pile. Un élève écrit : « I = 45,0 A ».',
    reperes: [['Fusible d’une prise de courant', '16 A'], ['Ampoule de lampe de poche', 'environ 0,3 A']],
    estimation: { q: 'Le calibre « 200 mA » permet de mesurer jusqu’à 200 mA. À combien d’ampères cela correspond-il ?', aide: 'Un milliampère est un millième d’ampère.', conclusion: 'Le calibre ne dépasse pas 0,2 A : l’appareil ne peut pas afficher 45,0 A, l’affirmation n’est pas plausible.', options: [
      V('0,2 A', '200 mA = 0,200 A, car 1 mA = 0,001 A.'),
      F('200 A', 'Ce serait mille fois trop : un milliampère vaut un millième d’ampère, pas un ampère.'),
      F('20 A', 'Un milliampère vaut un millième d’ampère : 200 mA = 0,2 A, et non 20 A.'),
    ] },
    ver: 'Sur le calibre 200 mA, le nombre affiché est en milliampères : I = 45,0 mA = 0,0450 A. Une intensité de 45,0 A serait bien plus grande que ce que supporte une prise de courant : elle est impossible avec une pile.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('il a oublié que l’affichage est en mA sur ce calibre', 'Sur le calibre 200 mA, le nombre affiché est en milliampères : I = 45,0 mA = 0,0450 A.'),
      F('il a branché l’ampèremètre en dérivation et non en série', 'Le montage est bien en série (c’est écrit dans l’énoncé) : l’erreur est dans l’unité.'),
      F('il a lu la tension à la place de l’intensité', 'Sur un calibre en mA, l’appareil mesure une intensité : l’erreur est dans l’unité, pas dans la grandeur.'),
    ] }),
  P({ id: 'cir2gt-val-lampe-ohm', domaine: CIR, niveau: 2, titre: 'Une lampe est-elle un résistor ohmique ?', plausible: false,
    enonce: 'Un élève mesure, pour une lampe à filament, les couples (tension ; intensité) suivants : (2,0 V ; 0,10 A), (4,0 V ; 0,16 A) et (6,0 V ; 0,20 A). Il écrit : « la lampe est un résistor ohmique de résistance R = 20 Ω ».',
    reperes: [['Lampe à filament', 'le filament chauffe quand il est traversé par un courant']],
    estimation: { q: 'Calculez frac(U|I) pour chacune des trois mesures. Que remarque-t-on ?', aide: 'Faites le calcul trois fois : une fois pour chaque couple (tension ; intensité).', conclusion: 'Le rapport n’est pas constant : la lampe n’est pas un résistor ohmique, l’affirmation de l’élève n’est pas plausible.', options: [
      V('il vaut 20 Ω, puis 25 Ω, puis 30 Ω : il augmente', 'frac(2,0|0,10) = 20 Ω ; frac(4,0|0,16) = 25 Ω ; frac(6,0|0,20) = 30 Ω.'),
      F('il vaut 20 Ω pour les trois mesures', 'Seule la première mesure donne 20 Ω : frac(4,0|0,16) = 25 Ω.'),
      F('il diminue : 20 Ω, puis 16 Ω, puis 12 Ω', 'Il augmente : frac(6,0|0,20) = 30 Ω, plus grand que 20 Ω.'),
    ] },
    ver: 'Pour un résistor ohmique, frac(U|I) est constant. Ici : frac(2,0|0,10) = 20 Ω ; frac(4,0|0,16) = 25 Ω ; frac(6,0|0,20) = 30 Ω. Les trois valeurs sont différentes : U et I ne sont pas proportionnelles, la lampe n’est pas un résistor ohmique.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il n’a calculé R que sur la première mesure', 'frac(U|I) vaut 20 Ω pour la première mesure, mais 25 Ω puis 30 Ω pour les suivantes : il fallait vérifier sur toutes les mesures.'),
      F('il a oublié de convertir les volts en millivolts', 'Les unités sont cohérentes (V et A) : R = frac(U|I) est bien en ohms.'),
      F('il a divisé l’intensité par la tension au lieu de l’inverse', 'Le calcul frac(2,0|0,10) = 20 Ω est le bon pour la première mesure ; le problème est de généraliser à toute la caractéristique.'),
    ] }),
  P({ id: 'cir2gt-val-lampe-ohm-ok', domaine: CIR, niveau: 2, titre: 'Un résistor ohmique : le bon constat', plausible: true,
    enonce: 'Un élève mesure, pour un résistor, les couples (tension ; intensité) suivants : (2,0 V ; 0,010 A), (4,0 V ; 0,020 A) et (6,0 V ; 0,030 A). Il écrit : « le résistor est ohmique, de résistance R = 200 Ω ».',
    reperes: [['Résistor courant de laboratoire', 'de quelques dizaines à quelques milliers d’ohms']],
    estimation: { q: 'Calculez frac(U|I) pour chacune des trois mesures. Que remarque-t-on ?', aide: 'Faites le calcul trois fois : une fois pour chaque couple (tension ; intensité).', options: [
      V('il vaut 200 Ω pour les trois mesures', 'frac(2,0|0,010) = 200 Ω ; frac(4,0|0,020) = 200 Ω ; frac(6,0|0,030) = 200 Ω.'),
      F('il augmente : 200 Ω, puis 300 Ω, puis 400 Ω', 'frac(4,0|0,020) = 200 Ω, pas 300 Ω : U et I augmentent dans la même proportion.'),
      F('il diminue : 200 Ω, puis 150 Ω, puis 100 Ω', 'frac(6,0|0,030) = 200 Ω, pas 100 Ω : le rapport ne change pas.'),
    ] },
    ver: 'frac(2,0|0,010) = 200 Ω ; frac(4,0|0,020) = 200 Ω ; frac(6,0|0,030) = 200 Ω : le rapport frac(U|I) est le même pour les trois mesures, U et I sont proportionnelles. L’affirmation est plausible.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('cohérent : frac(U|I) vaut 200 Ω pour les trois mesures', 'Le rapport frac(U|I) est constant : U et I sont proportionnelles, c’est la signature d’un résistor ohmique.'),
      F('pas cohérent : I devrait rester la même quand U augmente', 'Dans un résistor ohmique, I augmente quand U augmente : U et I sont proportionnelles.'),
      F('pas cohérent : il faudrait que frac(U|I) augmente à chaque mesure', 'C’est le cas d’une lampe à filament, pas d’un résistor ohmique, pour lequel frac(U|I) reste constant.'),
    ] }),
  P({ id: 'cir2gt-val-ctn', domaine: CIR, niveau: 2, titre: 'Une CTN dans l’eau chaude', plausible: false,
    enonce: 'Une thermistance CTN est un capteur de température : sa résistance diminue quand la température augmente. À 25 °C, elle vaut 10 kΩ. On la plonge dans de l’eau chaude : un élève mesure 4,0 kΩ et annonce « l’eau est à 12 °C ».',
    reperes: [['Eau froide du robinet ; eau chaude d’un thé', 'environ 10 °C ; environ 80 °C']],
    estimation: { q: 'La résistance de la CTN est passée de 10 kΩ (à 25 °C) à 4,0 kΩ. Quelle température attend-on pour cette eau chaude ?', aide: 'Comparez avec la température de 25 °C, où la résistance vaut 10 kΩ.', conclusion: 'Une résistance plus petite qu’à 25 °C indique une eau plus chaude que 25 °C : « 12 °C » n’est pas plausible.', options: [
      V('plus de 25 °C', 'Pour une CTN, une résistance plus petite correspond à une température plus élevée : l’eau est plus chaude que 25 °C.'),
      F('moins de 25 °C, par exemple 12 °C', 'Une CTN a une résistance plus petite quand il fait plus chaud : une résistance plus petite qu’à 25 °C n’indique pas plus froid.'),
      F('exactement 25 °C : la résistance d’une CTN ne change pas', 'La résistance d’une CTN change avec la température : ici elle est passée de 10 à 4,0 kΩ.'),
    ] },
    ver: 'La résistance diminue quand la température augmente : 4,0 kΩ est plus petit que 10 kΩ, donc la température est plus élevée que 25 °C, pas 12 °C. L’élève a lu la variation dans le mauvais sens.',
    q2: 'Quelle erreur explique le mieux l’annonce de l’élève ?',
    options: [
      V('il a oublié que R diminue quand la température augmente', 'Une CTN a une résistance plus petite quand il fait plus chaud : 4,0 kΩ < 10 kΩ indique donc plus de 25 °C.'),
      F('il a confondu des kΩ et des Ω', 'Les unités ne sont pas en cause (4,0 kΩ = 4 000 Ω) : l’erreur est dans le sens de variation.'),
      F('il a mélangé la résistance et la tension aux bornes de la CTN', 'Le problème n’est pas de confondre deux grandeurs : c’est le sens de variation de R avec la température qui est mal utilisé.'),
    ] }),
];
