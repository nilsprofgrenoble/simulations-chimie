// Exercices créés par l'audit de remédiation (décembre 2026), chapitre par chapitre, pour combler une capacité exigible sans exercice.
// Chaque exercice vise UNE erreur d'élève nommée ci-dessous et se rattache à UNE capacité du programme, citée mot pour mot.
// Jamais écrits d'après le modèle caché d'une simulation : situation propre au site, valeurs inventées.
import { presenter } from './presenter.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const NB = s => s.replace(/(\d) (°C|s|mL|g|mV|V|%|g\/mL|g·mL⁻¹|mV\/°C)/g, '$1 $2');

export const AUD_ANA = [
  // TSTL · Signaux : « Choisir un ensemble capteur conditionneur en fonction du cahier des charges. »
  // Erreur visée : retenir le capteur le plus sensible ou le plus rapide sans vérifier que l'étendue de mesure couvre toute la plage à surveiller.
  { id: 'aud-ana-choisir-capteur', domaine: 'Transmission de signaux numériques', titre: 'Choisir le capteur d’une salle de culture',
    ...presenter({
      contexte: NB('Une salle de culture doit être surveillée entre 15 °C et 35 °C. Le capteur de température sera relié à un CAN qui lit de 0 à 5 V. Cahier des charges : l’étendue de mesure doit contenir toute la plage de 15 °C à 35 °C, et le temps de réponse doit être inférieur à 10 s.'),
      liste: [
        ['Capteur A', NB('étendue de mesure de 0 à 100 °C ; sensibilité 40 mV/°C ; temps de réponse 4 s')],
        ['Capteur B', NB('étendue de mesure de 20 à 80 °C ; sensibilité 80 mV/°C ; temps de réponse 2 s')],
        ['Capteur C', NB('étendue de mesure de 0 à 100 °C ; sensibilité 40 mV/°C ; temps de réponse 45 s')],
      ],
      question: 'Quel capteur faut-il retenir ?',
    }),
    q: 'Quel capteur faut-il retenir ?',
    options: [
      V('le capteur A', 'Seul A respecte les deux critères : son étendue (0 à 100 °C) contient 15 °C à 35 °C et son temps de réponse (4 s) est inférieur à 10 s.'),
      F('le capteur B, le plus sensible et le plus rapide', 'B est le plus sensible et le plus rapide, mais son étendue commence à 20 °C : il ne mesure pas les températures entre 15 °C et 20 °C. Un critère du cahier des charges n’est pas respecté.'),
      F('le capteur C, dont l’étendue couvre toute la plage', 'L’étendue de C convient, mais son temps de réponse de 45 s dépasse largement les 10 s demandés : le capteur suivrait trop lentement la température.'),
      F('n’importe lequel : la sensibilité seule décide du choix', 'La sensibilité n’est qu’une caractéristique parmi d’autres : le choix se fait en vérifiant chaque critère du cahier des charges.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on vérifie chaque critère du cahier des charges', 'On compare chaque capteur à l’étendue demandée puis au temps de réponse demandé : A passe les deux tests, B échoue sur l’étendue, C sur le temps de réponse.'),
      F('le plus sensible est le plus précis', 'Une grande sensibilité ne sert à rien si la plage à surveiller sort de l’étendue de mesure.'),
      F('le temps de réponse n’intervient pas dans le choix : seule l’étendue de mesure compte vraiment', 'Le cahier des charges fixe aussi un temps de réponse : un capteur trop lent ne suit pas les variations de température.'),
    ] } },

  // TSTL · Mesure : « Exploiter la dispersion de séries de mesures indépendantes pour comparer plusieurs protocoles de mesure d’une grandeur physique en termes de justesse et de fidélité. »
  // Erreur visée : confondre justesse et fidélité (croire que le protocole le moins dispersé est aussi le plus juste).
  { id: 'aud-ana-justesse-fidelite', domaine: 'Mesure et incertitudes', titre: 'Deux protocoles pour une masse volumique : justesse et fidélité',
    ...presenter({
      contexte: NB('Deux protocoles sont comparés pour mesurer la masse volumique d’une huile, dont la valeur de référence est 0,915 g/mL (supposée exacte). Chaque protocole est répété 10 fois, de façon indépendante, dans les mêmes conditions.'),
      liste: [
        ['Protocole 1 (éprouvette)', NB('moyenne 0,918 g/mL ; écart-type des 10 mesures 0,025 g/mL')],
        ['Protocole 2 (pycnomètre)', NB('moyenne 0,932 g/mL ; écart-type des 10 mesures 0,002 g/mL')],
      ],
      question: 'Comment qualifier chaque protocole ?',
    }),
    q: 'Comment qualifier chaque protocole ?',
    options: [
      V('le protocole 1 est juste mais peu fidèle ; le protocole 2 est fidèle mais pas juste', 'Protocole 1 : moyenne très proche de la référence (juste), mais mesures très dispersées (peu fidèle). Protocole 2 : mesures très groupées (fidèle), mais centrées loin de la référence (pas juste).'),
      F('le protocole 2 est meilleur sur les deux plans, car ses mesures sont les moins dispersées', 'Une faible dispersion décrit la fidélité, pas la justesse : la moyenne du protocole 2 reste loin de la référence.'),
      F('le protocole 1 est juste, donc aussi fidèle', 'Une moyenne proche de la référence n’empêche pas des mesures très dispersées : la fidélité se lit sur l’écart-type, pas sur la moyenne.'),
      F('le protocole 1 est fidèle mais pas juste ; le protocole 2 est juste mais peu fidèle', 'C’est l’inverse : la fidélité se lit sur la dispersion (écart-type), la justesse sur l’écart entre la moyenne et la référence.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('justesse : moyenne proche de la référence ; fidélité : faible dispersion', 'Deux questions différentes : la moyenne est-elle proche de la référence (justesse) ? les mesures se ressemblent-elles entre elles (fidélité) ?'),
      F('même chose : la dispersion', 'La dispersion ne dit rien sur la position de la moyenne par rapport à la référence.'),
      F('la fidélité compare la moyenne à la référence ; la justesse décrit la dispersion des mesures', 'C’est l’inverse : la justesse concerne l’écart à la référence, la fidélité la dispersion.'),
    ] } },

  // TSTL · Mesure : « Identifier le matériel adapté à la précision attendue. »
  // Erreur visée : choisir le matériel d'après sa capacité ou sa commodité, sans comparer sa tolérance à la précision demandée.
  { id: 'aud-ana-materiel-precision', domaine: 'Mesure et incertitudes', titre: 'Prélever 10,0 mL à 1 % près : quel matériel ?',
    ...presenter({
      contexte: NB('On veut prélever 10,0 mL d’une solution avec une tolérance d’au plus 1 % de ce volume, soit 0,1 mL. Trois instruments du laboratoire sont proposés, avec la tolérance donnée par leur fabricant.'),
      liste: [
        ['Pipette jaugée de 10,0 mL', NB('tolérance ± 0,02 mL')],
        ['Éprouvette graduée de 25 mL', NB('tolérance ± 0,25 mL')],
        ['Bécher gradué de 50 mL', NB('tolérance ± 2,5 mL')],
      ],
      question: 'Quel instrument convient ?',
    }),
    q: 'Quel instrument convient ?',
    options: [
      V('la pipette jaugée de 10,0 mL', 'Seule la pipette (± 0,02 mL) respecte la tolérance de 0,1 mL demandée.'),
      F('l’éprouvette de 25 mL', 'Son rôle est de mesurer un volume, mais sa tolérance de ± 0,25 mL dépasse les 0,1 mL demandés.'),
      F('le bécher gradué, le plus pratique pour verser', 'Le bécher est le moins précis des trois : ± 2,5 mL, soit 25 % du volume voulu.'),
      F('les trois conviennent, la tolérance importe peu pour 10 mL', 'Les tolérances sont très différentes : seule l’une d’elles est inférieure à 0,1 mL.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on compare chaque tolérance à celle demandée', 'Le bon matériel est celui dont la tolérance est inférieure ou égale à la précision attendue.'),
      F('le plus gros est le plus précis', 'La précision dépend du type d’instrument et de sa fabrication, pas de sa taille : le bécher est le plus grand et le moins précis.'),
      F('un instrument gradué est plus précis qu’un instrument jaugé', 'C’est l’inverse : une verrerie jaugée (un seul trait) est plus précise qu’une verrerie graduée.'),
    ] } },
  // TSTL · Régulation : « Mesurer les critères de performance en boucle fermée [...] : l’écart statique, le temps de réponse à 5 % et la valeur du premier dépassement. »
  // Erreur visée : lire les trois critères sur un relevé en confondant maximum et valeur finale, première entrée dans la bande et entrée définitive, dépassement rapporté à la consigne ou à la variation totale.
  { id: 'aud-ana-lire-criteres', domaine: 'Régulation', titre: 'Lire les trois critères sur un relevé après un échelon de consigne',
    ...presenter({
      contexte: NB('Un four est régulé en proportionnel. À t = 0, la consigne passe de 40 °C à 50 °C. On relève la température, qui se stabilise ensuite. Conventions : écart statique = consigne − valeur stabilisée ; temps de réponse à 5 % = instant après lequel la mesure reste dans ± 5 % de la variation totale (variation totale = valeur stabilisée − valeur initiale) autour de la valeur stabilisée ; premier dépassement = (maximum − valeur stabilisée) en % de la variation totale.'),
      liste: [
        ['t (min)', '0 ; 1 ; 2 ; 3 ; 4 ; 5 ; 6 ; 7 ; 8 ; 10 ; 15'],
        ['T (°C)', '40,0 ; 45,5 ; 49,0 ; 50,1 ; 50,2 ; 49,9 ; 49,7 ; 49,3 ; 49,1 ; 49,0 ; 49,0'],
      ],
      question: 'Quelles valeurs lit-on pour les trois critères ?',
    }),
    q: 'Quelles valeurs lit-on pour les trois critères ?',
    options: [
      V('écart statique 1,0 K ; t5 % = 7 min ; premier dépassement 13 %', 'La valeur stabilisée est 49,0 °C : écart statique 50 − 49 = 1,0 K. Bande à ± 5 % de 9,0 °C, soit 48,55 à 49,45 °C : la mesure y reste à partir de 7 min. Dépassement : (50,2 − 49,0) / 9,0 ≈ 13 %.'),
      F('écart statique 1,0 K ; t5 % = 2 min ; premier dépassement 13 %', 'À 2 min la mesure entre dans la bande, puis en ressort (50,1 °C, 50,2 °C, 49,7 °C). Le temps de réponse est l’instant après lequel elle y reste : 7 min.'),
      F('écart statique 1,0 K ; t5 % = 7 min ; premier dépassement 2,4 %', 'Le dépassement de 1,2 °C est ici rapporté à la consigne (50 °C). Il se rapporte à la variation totale (9,0 °C) : environ 13 %.'),
      F('écart statique 0,2 K ; t5 % = 7 min ; premier dépassement 13 %', 'Ici l’écart est calculé avec le maximum (50,2 °C) : c’est le dépassement. L’écart statique se calcule avec la valeur stabilisée : 49,0 °C, donc 1,0 K.'),
    ],
    justification: { q: 'Quelle valeur sert de référence pour ces lectures ?', options: [
      V('la valeur stabilisée, pour les trois critères', 'La bande à ± 5 %, le dépassement et l’écart statique se lisent par rapport à la valeur atteinte en régime permanent, pas par rapport au maximum.'),
      F('le maximum atteint par la courbe, car c’est la valeur la plus visible sur le relevé', 'Le maximum sert seulement à mesurer le dépassement. Les deux autres critères partent de la valeur stabilisée.'),
      F('la consigne, car c’est elle que le régulateur cherche à atteindre dans tous les cas', 'En régulation proportionnelle la mesure ne rejoint pas la consigne : l’écart statique est justement l’écart qui subsiste.'),
    ] } },
  // TSTL · Thermique : « Évaluer la puissance thermique échangée entre deux fluides avec ou sans changement d’état (vaporisation ou condensation). »
  // Erreur visée : appliquer q·c·Δθ à une vapeur qui se condense à température constante (puissance trouvée nulle, ou calculée avec un écart de température inventé).
  { id: 'aud-ana-condenseur', domaine: 'Transferts thermiques', titre: 'Un condenseur : puissance cédée par la vapeur',
    ...presenter({
      contexte: NB('Dans un échangeur, de la vapeur d’eau à 100 °C entre à la pression atmosphérique et ressort entièrement liquide, toujours à 100 °C. Les pertes sont négligées.'),
      liste: [
        ['Débit massique de vapeur', NB('0,020 kg·s⁻¹')],
        ['Énergie libérée par la condensation', NB('2 257 kJ par kg de vapeur condensée')],
        ['Capacité thermique massique de l’eau liquide', NB('4,18 kJ·kg⁻¹·K⁻¹')],
      ],
      question: 'Quelle est la puissance thermique cédée par la vapeur ?',
    }),
    q: 'Quelle est la puissance thermique cédée par la vapeur ?',
    options: [
      V('environ 45 kW', 'Chaque kilogramme condensé libère 2 257 kJ : 0,020 kg·s⁻¹ × 2 257 kJ·kg⁻¹ ≈ 45 kJ·s⁻¹, soit 45 kW.'),
      F('0 W, car la température de l’eau ne change pas', 'La température ne change pas, mais l’énergie libérée par le changement d’état est importante. Le produit q·c·Δθ ne s’applique qu’en l’absence de changement d’état.'),
      F('environ 8,4 kW', 'Ce résultat correspond à un échauffement de 100 K avec c = 4,18 kJ·kg⁻¹·K⁻¹ : l’eau ne se refroidit pas ici, elle se condense à 100 °C.'),
      F('environ 450 kW', 'Un facteur 10 est perdu dans le calcul : 0,020 × 2 257 donne 45, pas 450.'),
    ],
    justification: { q: 'Quelle relation faut-il appliquer ?', options: [
      V('P = q_m × énergie de condensation par kg', 'Pendant le changement d’état, la température reste constante : c’est l’énergie du changement d’état par kg qui donne la puissance cédée.'),
      F('P = q_m × c × Δθ, comme toujours', 'Cette relation suppose une variation de température et aucun changement d’état. Ici Δθ = 0 : elle donnerait zéro.'),
      F('P = q_m × c × 100, car l’eau part de 100 °C et cède sa chaleur à l’extérieur', 'La valeur 100 °C est une température, pas un écart de température : l’eau reste à 100 °C avant et après.'),
    ] } },

  // TSTL · Thermique : « Exploiter la relation entre la puissance thermique et l’écart de température moyen [...] ; estimer un coefficient global d’échange. »
  // Erreur visée : croire que la puissance échangée est fixée par les débits seuls et ne dépend pas de K.
  { id: 'aud-ana-echangeur-k', domaine: 'Transferts thermiques', titre: 'Un échangeur qui s’entartre : que devient la puissance ?',
    ...presenter({
      contexte: NB('Un échangeur transfère de la chaleur entre deux fluides avec la relation P = K × S × ΔT_ml (K : coefficient global d’échange ; S : surface ; ΔT_ml : écart de température moyen entre les deux fluides). Au fil des mois, du tartre se dépose sur les parois : K diminue de moitié.'),
      liste: [
        ['Hypothèse', 'S et ΔT_ml restent inchangés'],
      ],
      question: 'Que devient la puissance échangée ?',
    }),
    q: 'Que devient la puissance échangée ?',
    options: [
      V('elle est divisée par 2, comme K', 'P est proportionnelle à K quand S et ΔT_ml ne changent pas : K divisé par 2, donc P divisée par 2.'),
      F('elle ne change pas, car les débits restent les mêmes', 'Les débits fixent ce que les fluides peuvent échanger, mais la puissance réellement transférée dépend de K, S et ΔT_ml.'),
      F('elle est multipliée par 2', 'Un dépôt de tartre gêne le transfert : K baisse, et P baisse avec lui.'),
      F('elle est divisée par 4', 'P est proportionnelle à K, pas à K². Diviser K par 2 divise P par 2.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('P est proportionnelle à K quand S et ΔT_ml ne changent pas', 'Dans P = K × S × ΔT_ml, K est un facteur simple : le diviser par 2 divise P par 2.'),
      F('le dépôt de tartre ne change que la température des fluides, pas la puissance', 'Le tartre agit sur le transfert lui-même, donc sur K, et par conséquent sur la puissance échangée.'),
      F('P est inversement proportionnelle à K : plus K est petit, plus P est grand', 'Dans la relation P = K × S × ΔT_ml, K multiplie : plus il est petit, plus P est petite.'),
    ] } },
  // TSTL · Distillation : « Identifier les paramètres agissant sur le pouvoir séparateur des colonnes en exploitant une documentation. »
  // Erreur visée : confondre pouvoir séparateur (pureté du distillat) et quantité recueillie, ou ne regarder que la longueur de la colonne.
  { id: 'aud-ana-pouvoir-separateur', domaine: 'Distillation', titre: 'Choisir la colonne qui sépare le mieux l’éthanol de l’eau',
    ...presenter({
      contexte: NB('On veut un distillat le plus riche possible en éthanol à partir d’un mélange eau–éthanol, avec le même ballon et la même vitesse de chauffe. La documentation du fabricant donne le nombre de plateaux théoriques de trois colonnes.'),
      liste: [
        ['Colonne de Vigreux de 15 cm', '2 plateaux théoriques'],
        ['Colonne de Vigreux de 30 cm', '4 plateaux théoriques'],
        ['Colonne de 30 cm garnie d’anneaux de verre', '8 plateaux théoriques'],
      ],
      question: 'Quelle colonne faut-il choisir ?',
    }),
    q: 'Quelle colonne faut-il choisir ?',
    options: [
      V('la colonne de 30 cm garnie d’anneaux', 'C’est celle qui a le plus de plateaux théoriques (8) : le distillat sera le plus riche en éthanol.'),
      F('la colonne de Vigreux de 30 cm, car elle est la plus longue', 'La longueur n’est pas le seul paramètre : à longueur égale, la colonne garnie a deux fois plus de plateaux (8 contre 4).'),
      F('la colonne de Vigreux de 15 cm, car la vapeur la traverse plus vite', 'Une colonne courte laisse peu de plateaux (2) : la vapeur est moins enrichie en éthanol.'),
      F('aucune, la colonne ne change pas la composition du distillat', 'La colonne multiplie les équilibres liquide–vapeur successifs : c’est elle qui permet d’obtenir un distillat plus riche que dans une distillation simple.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus de plateaux théoriques, plus d’enrichissements successifs en éthanol', 'Chaque plateau théorique correspond à un équilibre liquide–vapeur : la vapeur s’enrichit un peu plus en constituant volatil à chaque plateau.'),
      F('plus de plateaux théoriques donnent un volume de distillat plus grand', 'Le pouvoir séparateur décrit la pureté du distillat, pas le volume recueilli : ce sont deux grandeurs différentes.'),
      F('une colonne plus compliquée chauffe plus vite le mélange et améliore la séparation', 'La colonne ne sert pas à chauffer : la vitesse de chauffe est la même dans les trois cas, seule la séparation change.'),
    ] } },

  // TSTL · Chimie, acides et bases : « Déterminer la concentration d’une espèce à l’aide de données d’un titrage indirect, les étapes de la démarche étant explicitées. »
  // Erreur visée : croire que la soude versée dose directement l’espèce cherchée (le carbonate), alors qu’elle dose l’acide resté en excès.
  { id: 'aud-ana-titrage-indirect', domaine: 'Acides et bases', titre: 'Un comprimé antiacide : que dose la soude ?',
    ...presenter({
      contexte: 'Un comprimé antiacide contient du carbonate de calcium. On l’écrase et on ajoute 50,0 mL d’acide chlorhydrique à 0,200 mol/L, en excès : le carbonate réagit avec l’acide. Quand la réaction est terminée, on titre l’acide chlorhydrique resté dans le mélange par de la soude à 0,100 mol/L. L’équivalence est atteinte pour 30,0 mL de soude versés.',
      question: 'Que mesure le volume de soude versé ?',
    }),
    q: 'Que mesure le volume de soude versé ?',
    options: [
      V('la quantité d’acide chlorhydrique restant après le comprimé', 'La soude réagit avec les ions oxonium encore présents après l’attaque du comprimé : elle dose l’acide resté en excès, pas le carbonate.'),
      F('la quantité de carbonate de calcium contenue dans le comprimé', 'La soude ne réagit pas avec le carbonate de calcium dans cette étape : elle ne le dose donc pas directement, c’est pour cela que le titrage est indirect.'),
      F('la quantité totale d’acide chlorhydrique introduite au départ', 'La quantité introduite se calcule avec le volume et la concentration de la solution acide ; la soude, elle, ne voit que l’acide resté après la réaction avec le comprimé.'),
      F('la quantité d’acide chlorhydrique consommée par le comprimé', 'C’est la grandeur que l’on veut obtenir, mais elle n’est pas mesurée directement : la soude dose ce qui reste.'),
    ],
    justification: { q: 'Comment en déduire la quantité d’acide qui a réagi avec le comprimé ?', options: [
      V('en retranchant l’acide resté de la quantité d’acide introduite', 'L’acide introduit est connu (volume et concentration) ; l’acide resté vient du titrage ; la différence est la quantité qui a réagi avec le carbonate.'),
      F('en prenant la quantité de soude versée à l’équivalence', 'La quantité de soude donne l’acide resté, pas l’acide consommé par le comprimé : il manque la soustraction avec la quantité introduite.'),
      F('en additionnant la quantité de soude et celle d’acide introduite', 'L’addition n’a pas de sens ici : l’acide qui a réagi avec le comprimé est ce qui manque à l’acide introduit.'),
    ] } },

  // TSTL · Chimie, acides et bases : « Utiliser un diagramme de distribution des espèces pour exploiter une courbe de titrage impliquant un polyacide ou une polybase. »
  // Erreur visée : penser qu’à la première équivalence il ne reste que l’acide de départ, ou aller directement à la forme la plus basique.
  { id: 'aud-ana-polyacide-equivalence', domaine: 'Acides et bases', titre: 'Acide phosphorique : que contient la solution à la première équivalence ?',
    ...presenter({
      contexte: 'On titre une solution d’acide phosphorique H₃PO₄ par de la soude. La courbe de pH présente deux sauts : le premier correspond à la première équivalence, pour un pH voisin de 4,7. Les pKA des trois couples de l’acide phosphorique sont indiqués ci-dessous.',
      liste: [
        ['H₃PO₄ / H₂PO₄⁻', 'pKA₁ = 2,1'],
        ['H₂PO₄⁻ / HPO₄²⁻', 'pKA₂ = 7,2'],
        ['HPO₄²⁻ / PO₄³⁻', 'pKA₃ = 12,4'],
      ],
      question: 'Quelle espèce prédomine à la première équivalence ?',
    }),
    q: 'Quelle espèce prédomine à la première équivalence ?',
    options: [
      V('H₂PO₄⁻, la base du premier couple', 'Le pH de 4,7 est compris entre pKA₁ (2,1) et pKA₂ (7,2) : c’est le domaine de prédominance de H₂PO₄⁻.'),
      F('H₃PO₄, l’acide de départ', 'À pH = 4,7, on est au-dessus de pKA₁ = 2,1 : la forme H₃PO₄ n’est plus majoritaire, elle a presque entièrement réagi avec la soude.'),
      F('HPO₄²⁻, la deuxième base', 'HPO₄²⁻ prédomine au-dessus de pKA₂ = 7,2, donc après le deuxième saut de la courbe et non au premier.'),
      F('PO₄³⁻, la forme la plus basique', 'PO₄³⁻ ne prédomine qu’au-dessus de pKA₃ = 12,4 : ce pH n’est pas atteint à la première équivalence.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le pH est compris entre deux pKA consécutifs, pKA₁ et pKA₂', 'Entre pKA₁ et pKA₂, la forme prédominante est celle qui se trouve entre les deux couples : H₂PO₄⁻.'),
      F('le pH est supérieur à pKA₁, donc la forme la plus basique prédomine', 'Dépasser pKA₁ fait seulement passer de H₃PO₄ à H₂PO₄⁻ ; il faut dépasser pKA₂ puis pKA₃ pour aller plus loin.'),
      F('à une équivalence, il ne reste que l’acide de départ', 'À l’équivalence, l’acide de départ a réagi : c’est la forme formée par cette première réaction qui prédomine.'),
    ] } },

  // TSTL · Chimie, oxydo-réduction : « Prévoir le sens d’évolution spontanée d’une réaction d’oxydo-réduction à l’aide des potentiels des couples mis en jeu ou de la valeur du quotient de réaction. »
  // Erreur visée : décider du sens avec les seuls potentiels standards (oxydant le plus fort) sans comparer le quotient de réaction à K.
  { id: 'aud-ana-sens-qr', domaine: 'Sens d’évolution en oxydo-réduction', titre: 'Ions argent et ions fer(II) : dans quel sens évolue le mélange ?',
    ...presenter({
      contexte: 'On considère la réaction Ag⁺ + Fe²⁺ ⇌ Ag(s) + Fe³⁺. Les potentiels standards sont E°(Ag⁺/Ag) = 0,80 V et E°(Fe³⁺/Fe²⁺) = 0,77 V. À 25 °C, la constante d’équilibre de cette réaction vaut K = 3. On prépare un mélange dont les concentrations donnent un quotient de réaction initial Qr = 1×10³.',
      question: 'Dans quel sens évolue spontanément ce mélange ?',
    }),
    q: 'Dans quel sens évolue spontanément ce mélange ?',
    options: [
      V('dans le sens inverse : Fe³⁺ oxyde l’argent métallique', 'Qr = 1×10³ est supérieur à K = 3 : le système évolue pour diminuer Qr, donc dans le sens inverse, vers Ag⁺ et Fe²⁺.'),
      F('dans le sens direct, car Ag⁺ est l’oxydant du couple de potentiel le plus élevé', 'Les potentiels standards donnent K, pas le sens de ce mélange : il faut comparer Qr à K. Ici Qr dépasse K.'),
      F('dans le sens direct, car K est supérieur à 1', 'K > 1 dit seulement que l’équilibre favorise les produits : un mélange déjà très riche en produits peut évoluer en sens inverse.'),
      F('il n’évolue pas : Qr et K sont tous les deux positifs', 'Le système est à l’équilibre seulement si Qr = K, ce qui n’est pas le cas ici.'),
    ],
    justification: { q: 'Quelle comparaison permet de conclure ?', options: [
      V('Qr = 1×10³ est supérieur à K = 3', 'Qr > K : trop de produits par rapport à l’équilibre, la transformation inverse est spontanée.'),
      F('E°(Ag⁺/Ag) est supérieur à E°(Fe³⁺/Fe²⁺)', 'Cette comparaison permet d’estimer K, mais elle ne tient pas compte de la composition réelle du mélange.'),
      F('K est supérieur à 1, donc le sens direct est toujours favorisé', 'K décrit l’état d’équilibre ; le sens d’évolution dépend de la position de Qr par rapport à K.'),
    ] } },

  // TSTL · Chimie, oxydo-réduction : « Connaître les tests d’identification des aldéhydes (liqueur de Fehling et miroir d’argent). »
  // Erreur visée : attribuer le résultat positif du test à la cétone, ou croire que Fehling ne distingue pas aldéhyde et cétone.
  { id: 'aud-ana-test-aldehyde', domaine: 'Équations en milieu acide ou basique', titre: 'Propanal ou propanone : que dit le test de Fehling ?',
    ...presenter({
      contexte: 'Deux flacons non étiquetés contiennent l’un du propanal (un aldéhyde), l’autre de la propanone (une cétone). On verse un peu de chaque liquide dans de la liqueur de Fehling, puis on chauffe. Le flacon 1 donne un précipité rouge brique ; le flacon 2 ne donne rien : la solution reste bleue.',
      question: 'Que peut-on conclure ?',
    }),
    q: 'Que peut-on conclure ?',
    options: [
      V('le flacon 1 contient le propanal, l’aldéhyde', 'Seuls les aldéhydes réduisent les ions cuivre(II) de la liqueur de Fehling en oxyde de cuivre(I), précipité rouge brique.'),
      F('le flacon 1 contient la propanone, qui a réagi', 'C’est l’inverse : une cétone ne réagit pas avec la liqueur de Fehling, la solution reste bleue.'),
      F('on ne peut rien conclure, car les deux composés ont un groupe carbonyle', 'Les deux ont un groupe C=O, mais seul l’aldéhyde est oxydé par Fehling : le test sert justement à les distinguer.'),
      F('le précipité rouge brique est de l’argent, qui prouve la présence d’un aldéhyde', 'Le miroir d’argent est un autre test, avec les ions argent ; avec Fehling, le précipité est de l’oxyde de cuivre(I).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seul l’aldéhyde est oxydé par les ions cuivre(II) de la liqueur', 'L’aldéhyde est oxydé en ion carboxylate, les ions cuivre(II) sont réduits en Cu₂O : on voit le précipité.'),
      F('les cétones sont plus faciles à oxyder que les aldéhydes', 'Les aldéhydes s’oxydent facilement ; les cétones ne s’oxydent pas dans ces conditions, d’où le test.'),
      F('la liqueur de Fehling réagit avec tout composé carbonylé', 'Si c’était vrai, le flacon 2 donnerait aussi un précipité : le test est spécifique de l’aldéhyde.'),
    ] } },

  // TSTL · Chimie, spectroscopies : « Identifier ou confirmer des structures à partir de spectres UV-Visible, IR ou RMN en utilisant des banques de données. »
  // Erreur visée : choisir la molécule d’après un critère sans rapport avec la banque (la plus simple, la première de la liste) au lieu de comparer la position du maximum d’absorption.
  { id: 'aud-ana-uv-banque', domaine: 'Spectroscopies UV-visible et infrarouge : énergie, identification et dosage', titre: 'Un hydrocarbure inconnu : l’identifier par son spectre UV',
    ...presenter({
      contexte: 'Un hydrocarbure à chaîne ouverte, inconnu, présente dans l’ultraviolet un seul maximum d’absorption, à 256 nm. Une banque de données donne la position du maximum d’absorption de trois candidats.',
      liste: [
        ['éthène', 'λmax = 165 nm'],
        ['buta-1,3-diène', 'λmax = 217 nm'],
        ['hexa-1,3,5-triène', 'λmax = 258 nm'],
      ],
      question: 'Quel candidat est le plus compatible avec le spectre ?',
    }),
    q: 'Quel candidat est le plus compatible avec le spectre ?',
    options: [
      V('l’hexa-1,3,5-triène, de maximum d’absorption voisin', 'Son maximum (258 nm) est le plus proche de la valeur mesurée (256 nm) : les autres candidats s’en écartent de plus de 35 nm.'),
      F('le buta-1,3-diène, car le candidat le plus simple est le plus probable', 'La simplicité de la molécule ne compte pas : on compare la position du maximum mesuré à celle de la banque, et 217 nm est loin de 256 nm.'),
      F('l’éthène, car c’est le plus petit des trois', 'Son maximum (165 nm) est très éloigné de 256 nm : la taille de la molécule n’est pas le critère.'),
      F('aucun, car aucun maximum de la banque n’est exactement égal à 256 nm', 'Une mesure s’accompagne d’une incertitude : un écart de 2 nm est compatible avec 258 nm, alors que 217 nm ou 165 nm sont exclus.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on retient la valeur de la banque la plus proche de la mesure', 'Identifier avec une banque de données revient à comparer la mesure aux valeurs tabulées, en tenant compte de l’incertitude.'),
      F('on retient la plus petite valeur de la banque, la moins chargée en énergie', 'Choisir par la taille de la valeur ne repose sur rien : seule la proximité avec la mesure permet d’identifier le composé.'),
      F('une valeur mesurée doit être identique à la valeur de la banque', 'Les mesures ont une incertitude : on conclut à la compatibilité, pas à l’égalité parfaite.'),
    ] } },

  // TSTL · Chimie, synthèses : « Écrire l’équation d’hydrolyse d’un ester ou d’un amide en milieu acide ou en milieu basique. »
  // Erreur visée : écrire l’acide carboxylique comme produit en milieu basique, alors que la soude le transforme en ion carboxylate.
  { id: 'aud-ana-saponification', domaine: 'Synthèse organique', titre: 'Hydrolyser un ester avec de la soude : quels produits ?',
    ...presenter({
      contexte: 'On chauffe à reflux de l’éthanoate d’éthyle, CH₃–CO–O–CH₂–CH₃, avec une solution d’hydroxyde de sodium en excès. La réaction est une hydrolyse en milieu basique, appelée saponification.',
      question: 'Quels produits obtient-on à la fin de la réaction ?',
    }),
    q: 'Quels produits obtient-on à la fin de la réaction ?',
    options: [
      V('l’ion éthanoate et l’éthanol', 'En milieu basique, l’ester donne un alcool (éthanol) et un ion carboxylate (éthanoate), car l’acide formé réagit avec HO⁻.'),
      F('l’acide éthanoïque et l’éthanol', 'C’est le résultat de l’hydrolyse en milieu acide. Avec la soude en excès, l’acide éthanoïque formé réagit avec HO⁻ et donne l’ion éthanoate.'),
      F('l’éthanal et l’acide éthanoïque', 'L’éthanal n’apparaît pas : l’hydrolyse coupe la liaison entre le groupe C=O et l’atome d’oxygène, sans oxyder l’alcool.'),
      F('aucun : l’ester ne réagit pas avec une base', 'Une base forte hydrolyse un ester : c’est le principe de la saponification, utilisée pour fabriquer les savons.'),
    ],
    justification: { q: 'Pourquoi ne trouve-t-on pas l’acide carboxylique ?', options: [
      V('HO⁻ en excès transforme l’acide formé en ion carboxylate', 'L’acide éthanoïque est un acide, HO⁻ une base forte : la réaction acide-base entre les deux est totale, ce qui rend la saponification totale.'),
      F('l’acide est détruit par la chaleur', 'Le chauffage accélère la réaction, il ne détruit pas l’acide : c’est la soude qui le transforme.'),
      F('HO⁻ est un catalyseur : il n’intervient pas dans les produits', 'HO⁻ est consommé : il se retrouve dans l’ion carboxylate. Ce n’est pas un catalyseur mais un réactif.'),
    ] } },

  // TSTL · Chimie, synthèses : « Identifier les fonctions ester, anhydride d’acide, amide et chlorure d’acyle dans une formule chimique. »
  // Erreur visée : prendre un anhydride d’acide pour un ester (un O relié à un C=O), sans voir le deuxième groupe C=O.
  { id: 'aud-ana-fonctions-acyle', domaine: 'Synthèse organique', titre: 'Quel composé est un anhydride d’acide ?',
    ...presenter({
      contexte: 'Quatre composés dérivés de l’acide éthanoïque sont représentés.',
      liste: [
        ['A', 'CH₃–CO–O–CH₂–CH₃'],
        ['B', 'CH₃–CO–NH–CH₃'],
        ['C', 'CH₃–CO–Cl'],
        ['D', 'CH₃–CO–O–CO–CH₃'],
      ],
      question: 'Quel composé est un anhydride d’acide ?',
    }),
    q: 'Quel composé est un anhydride d’acide ?',
    options: [
      V('le composé D, CH₃–CO–O–CO–CH₃', 'Dans D, un atome d’oxygène relie deux groupes C=O : c’est la signature d’un anhydride d’acide.'),
      F('le composé A, CH₃–CO–O–CH₂–CH₃', 'A est un ester : l’atome d’oxygène relie un groupe C=O à un groupe alkyle (CH₂–CH₃), pas à un second groupe C=O.'),
      F('le composé B, CH₃–CO–NH–CH₃', 'B est un amide : le groupe C=O est lié à un atome d’azote.'),
      F('le composé C, CH₃–CO–Cl', 'C est un chlorure d’acyle : le groupe C=O est lié à un atome de chlore.'),
    ],
    justification: { q: 'Quel critère permet de conclure ?', options: [
      V('un atome d’oxygène relie deux groupes C=O', 'Les deux groupes acyle, de part et d’autre de l’oxygène, caractérisent l’anhydride d’acide.'),
      F('un groupe C=O est lié à un atome d’oxygène', 'Ce critère est aussi vrai pour un ester : il ne suffit pas, il faut regarder ce qui est lié à cet oxygène.'),
      F('la formule contient plusieurs atomes d’oxygène', 'Le nombre d’atomes d’oxygène ne suffit pas : le critère est la liaison de l’oxygène à deux groupes C=O.'),
    ] } },

  // TSTL · PCM, radioactivité : « Écrire l’équation d’une réaction nucléaire en utilisant les lois de conservation de la charge électrique et du nombre de nucléons. » (émission β⁺)
  // Erreur visée : traiter une émission β⁺ comme une émission β⁻ (le numéro atomique augmente au lieu de diminuer).
  { id: 'aud-ana-beta-plus', domaine: 'Radioactivité : désintégrations, loi de décroissance et activité', titre: 'Le carbone 11, émetteur β⁺ : quel noyau fils ?',
    ...presenter({
      contexte: 'Le carbone 11, de symbole ¹¹₆C, est un émetteur β⁺ utilisé en imagerie médicale. Lors de la désintégration, le noyau émet un positron, particule de charge +e et de nombre de nucléons 0. Numéros atomiques utiles : B (Z = 5), C (Z = 6), N (Z = 7).',
      question: 'Quel est le noyau fils ?',
    }),
    q: 'Quel est le noyau fils ?',
    options: [
      V('le bore 11, ¹¹₅B', 'Le nombre de nucléons se conserve (11) et la charge se conserve : 6 = Z + 1, donc Z = 5. Le noyau fils est le bore 11.'),
      F('l’azote 11, ¹¹₇N', 'C’est le noyau fils d’une émission β⁻ (un électron est émis, Z augmente de 1). Ici un positron est émis : Z diminue de 1.'),
      F('le carbone 10, ¹⁰₆C', 'Le nombre de nucléons se conserve : il reste égal à 11 dans le noyau fils, car le positron n’a aucun nucléon.'),
      F('le bore 10, ¹⁰₅B', 'Le numéro atomique 5 est bon, mais le nombre de nucléons doit rester égal à 11.'),
    ],
    justification: { q: 'Quelle règle permet de conclure ?', options: [
      V('conservation de la charge et du nombre de nucléons : Z diminue de 1', 'La charge du noyau père (6) se répartit entre le noyau fils (Z) et le positron (+1) : Z = 6 − 1 = 5.'),
      F('le positron emporte un nucléon, donc A diminue de 1', 'Un positron est une particule sans nucléon : le nombre de nucléons du noyau fils ne change pas.'),
      F('une émission β⁺ augmente toujours Z de 1, comme une émission β⁻', 'Dans une émission β⁻, Z augmente de 1 ; dans une émission β⁺, il diminue de 1 : le signe de la charge émise change tout.'),
    ] } },

  // TSTL · PCM, radioactivité : même capacité (émission α).
  // Erreur visée : oublier que l’émission α retire 4 nucléons et 2 charges (confusion avec la perte d’un seul proton ou d’un seul nucléon).
  { id: 'aud-ana-alpha', domaine: 'Radioactivité : désintégrations, loi de décroissance et activité', titre: 'Le radium 226, émetteur α : quel noyau fils ?',
    ...presenter({
      contexte: 'Le radium 226, ²²⁶₈₈Ra, est un émetteur α. Une particule α est un noyau d’hélium, ⁴₂He. Numéros atomiques utiles : Ra (Z = 88), Rn (Z = 86), Fr (Z = 87), Th (Z = 90).',
      question: 'Quel est le noyau fils ?',
    }),
    q: 'Quel est le noyau fils ?',
    options: [
      V('le radon 222, ²²²₈₆Rn', 'La particule α emporte 4 nucléons et 2 charges : A = 226 − 4 = 222 et Z = 88 − 2 = 86.'),
      F('le francium 222, ²²²₈₇Fr', 'Le nombre de nucléons est bon (222), mais l’émission α retire 2 charges : Z = 86, pas 87.'),
      F('le radon 224, ²²⁴₈₆Rn', 'La particule α emporte 4 nucléons : A = 222, et non 224.'),
      F('le thorium 230, ²³⁰₉₀Th', 'Les nombres augmentent ici au lieu de diminuer : le noyau fils a moins de nucléons et moins de charge que le noyau père.'),
    ],
    justification: { q: 'Comment procède-t-on ?', options: [
      V('on retranche 4 à A et 2 à Z', 'La conservation du nombre de nucléons et de la charge impose de soustraire ceux de la particule α, ⁴₂He.'),
      F('on retranche 2 à A et 4 à Z', 'C’est l’inverse : la particule α a 4 nucléons (A) et 2 charges (Z).'),
      F('on retranche 4 à A seulement, car Z ne change pas', 'La particule α a aussi une charge : le numéro atomique diminue de 2.'),
    ] } },

  // TSTL · PCM, énergie mécanique : « Exploiter des documents pour estimer l’énergie stockée dans un réservoir d’énergie mécanique ou la puissance moyenne disponible. » (retenue d’eau)
  // Erreur visée : raisonner par addition au lieu de produit (volume doublé et hauteur divisée par deux : on croit que l’énergie « se compense » à moitié ou double).
  { id: 'aud-ana-retenue', domaine: 'Énergie et puissance disponibles dans un réservoir mécanique', titre: 'Deux retenues d’eau : laquelle stocke le plus d’énergie ?',
    ...presenter({
      contexte: 'Un document indique que l’énergie potentielle stockée dans une retenue d’eau vaut E = ρ·V·g·h, avec ρ la masse volumique de l’eau, V le volume d’eau, g l’intensité de la pesanteur et h la hauteur de chute de l’eau jusqu’aux turbines. Une retenue A contient un volume V à une hauteur h. Une retenue B contient un volume 2V, mais à une hauteur de chute égale à h/2.',
      question: 'Comment se compare l’énergie stockée dans la retenue B à celle de la retenue A ?',
    }),
    q: 'Comment se compare l’énergie stockée dans la retenue B à celle de la retenue A ?',
    options: [
      V('elle est égale', 'Le produit V·h est le même : 2V × h/2 = V·h. Les deux retenues stockent la même énergie.'),
      F('elle est deux fois plus grande, car le volume double', 'Le volume double, mais la hauteur de chute est divisée par 2 : les deux effets se compensent dans le produit V·h.'),
      F('elle est deux fois plus petite, car la hauteur est divisée par 2', 'La hauteur est divisée par 2, mais le volume double : il faut tenir compte des deux grandeurs, qui interviennent en produit.'),
      F('elle est quatre fois plus grande, car 2 × 2 = 4', 'La hauteur diminue : le facteur sur h est 1/2 et non 2, donc le produit vaut 2 × 1/2 = 1.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('E est proportionnelle au produit V × h, et 2 × 1/2 = 1', 'Quand deux grandeurs interviennent en produit, leurs facteurs de variation se multiplient : ici 2 × 1/2 = 1.'),
      F('E est proportionnelle à la somme de V et de h', 'La formule du document contient un produit ρ·V·g·h, pas une somme.'),
      F('E ne dépend que du volume d’eau, la hauteur étant secondaire', 'La hauteur de chute figure dans la formule : sans hauteur, l’eau ne stocke aucune énergie potentielle utile.'),
    ] } },

  // TSTL · PCM, énergie mécanique : même capacité (puissance moyenne disponible dans un écoulement d’air).
  // Erreur visée : croire que la puissance du vent est proportionnelle à sa vitesse (au lieu de v³).
  { id: 'aud-ana-eolienne', domaine: 'Énergie et puissance disponibles dans un réservoir mécanique', titre: 'Une éolienne et un vent deux fois plus rapide',
    ...presenter({
      contexte: 'Un document indique que la puissance moyenne disponible dans le vent qui traverse le rotor d’une éolienne est P = ½·ρ·S·v³, avec ρ la masse volumique de l’air, S la surface balayée par les pales et v la vitesse du vent. Une éolienne passe d’un vent de vitesse v à un vent de vitesse 2v, la surface balayée restant la même.',
      question: 'Par quel facteur la puissance disponible est-elle multipliée ?',
    }),
    q: 'Par quel facteur la puissance disponible est-elle multipliée ?',
    options: [
      V('par 8', 'P est proportionnelle à v³ : en doublant v, on multiplie P par 2³ = 8.'),
      F('par 2, comme la vitesse', 'La puissance n’est pas proportionnelle à v : elle l’est à v³, d’après la formule du document.'),
      F('par 4, comme le carré de la vitesse', 'C’est le facteur d’une grandeur proportionnelle à v² (comme l’énergie cinétique d’un corps) ; ici P est proportionnelle à v³.'),
      F('par 6, car 2 + 2 + 2 = 6', 'Un exposant 3 signifie trois facteurs multipliés, 2 × 2 × 2, et non trois termes additionnés.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('v est élevée au cube : 2 × 2 × 2 = 8', 'Dans un cube, la vitesse intervient trois fois en facteur : le facteur de multiplication du vent est lui aussi élevé au cube.'),
      F('la puissance suit la vitesse : doubler v double P', 'Cela supposerait une proportionnalité directe, que la formule du document ne donne pas.'),
      F('l’exposant 3 compte pour trois fois l’énergie cinétique d’une particule d’air', 'L’exposant vient de l’énergie cinétique (en v²) multipliée par le débit d’air (en v) : ce n’est pas un simple facteur 3.'),
    ] } },

  // TG · Composition, transferts de H⁺ : « Identifier le caractère amphotère d’une espèce chimique. »
  // Erreur visée : croire qu’une espèce est soit un acide, soit une base, alors que l’ion hydrogénocarbonate figure dans deux couples, une fois comme base et une fois comme acide.
  { id: 'aud-ana-amphotere', domaine: 'Transferts de H⁺ : acides carboxyliques, amines et leurs formes conjuguées', titre: 'L’ion hydrogénocarbonate : acide ou base ?',
    ...presenter({
      contexte: 'Dans l’eau, l’ion hydrogénocarbonate HCO₃⁻ intervient dans deux couples acide-base : CO₂, H₂O / HCO₃⁻ et HCO₃⁻ / CO₃²⁻.',
      question: 'Quel est le caractère acido-basique de l’ion HCO₃⁻ ?',
    }),
    q: 'Quel est le caractère acido-basique de l’ion HCO₃⁻ ?',
    options: [
      V('il est amphotère : base dans un couple, acide dans l’autre', 'Dans CO₂, H₂O / HCO₃⁻ il est la base, car il peut capter H⁺ ; dans HCO₃⁻ / CO₃²⁻ il est l’acide, car il peut céder H⁺.'),
      F('il est seulement une base, car il porte une charge négative', 'La charge négative ne suffit pas à décider : ce qui compte, c’est d’être le capteur ou le donneur de H⁺ dans chaque couple, et ici il est les deux.'),
      F('il est seulement un acide, car il contient un atome d’hydrogène', 'Il peut bien céder son H⁺ (couple HCO₃⁻ / CO₃²⁻), mais il peut aussi en capter un (couple CO₂, H₂O / HCO₃⁻) : il n’est pas seulement acide.'),
      F('il n’est ni acide ni base, car il figure dans deux couples', 'Figurer dans deux couples ne l’empêche pas d’être acide ou base : il joue simplement chacun des deux rôles selon le couple considéré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('selon le couple, il peut capter ou céder un ion hydrogène H⁺', 'Une espèce qui est la base d’un couple et l’acide d’un autre couple est dite amphotère.'),
      F('il capte toujours deux ions hydrogène à la fois', 'Un transfert met en jeu un seul ion H⁺ à la fois : HCO₃⁻ capte un H⁺ pour donner CO₂, H₂O, ou cède un H⁺ pour donner CO₃²⁻.'),
      F('il garde le même rôle quel que soit le partenaire qui réagit avec lui', 'Le rôle d’une espèce amphotère dépend du partenaire : face à un acide plus fort elle est base, face à une base plus forte elle est acide.'),
    ] } },
];
