// Exercices de la simulation 467 « Chaleur, glaçon et changement d'état » (première STI2D, chapitre « Énergie interne »). Préfixe : sti1c-.
// Règles du calibrage sur les annales (claude/sti2d_calibrage_annales.md) : un objet réel dans chaque exercice ; formule littérale avant l'application
// numérique ; un seul calcul (REA, AtelierRealiserBanque.jsx, famille sti1c-calcul) ; vocabulaire du programme. Les S'APP ne calculent jamais.
// Capacités visées (BO, annexe 2, première STI2D, « Énergie interne » ; jamais affichées à l'élève) :
//   [AGIT]  « Associer qualitativement la température d’un corps à l’agitation interne de ses constituants microscopiques. »
//   [KELV]  « Convertir en kelvin, une température exprimée en degré Celsius et réciproquement. »
//   [UINT]  « Relier l’énergie interne d’un système à des contributions d’origine microscopique. »
//   [DU]    « Exprimer et calculer la variation d'énergie interne d'un solide ou d'un liquide lors d'une variation de température. »
//   [CAPA]  « Définir et exploiter la capacité thermique massique. »
//   [LAT]   « Définir et exploiter l’énergie massique de changement d’état d’une espèce chimique. »
//   [SENS]  « Prévoir le sens d'un transfert thermique entre deux systèmes pour déterminer leur état final. »
//   [MODES] « Décrire qualitativement les trois modes de transferts thermiques en citant des exemples. »
export const STI1C_DOM = 'Énergie interne et changement d’état (1re STI2D)';
const DOM = STI1C_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const recip = (titre, lignes, glacons = 0) => ({ type: 'sti1Chaleur', variante: 'recipient', titre, lignes, glacons });

// ───────────── S'APP (situations à étapes, sans calcul) ─────────────
export const STI1C_SIT = [
  // [DU] [CAPA]
  { id: 'sti1c-sapp-ballon', domaine: DOM, niveau: 1, titre: 'Le ballon d’eau chaude : que faut-il savoir ?',
    construire: () => ({
      enonce: 'Dans un logement, un ballon contient 150 L d’eau. La nuit, une résistance électrique chauffe cette eau de 15 °C à 60 °C. La fiche du ballon indique aussi : puissance 2 200 W, hauteur 1,2 m, couleur blanche, prix 390 €. On veut connaître la variation d’énergie interne de l’eau.',
      schema: recip('Ballon d’eau chaude', ['eau : 150 L', 'avant : 15 °C ; après : 60 °C']),
      etapes: [
        { id: 'systeme', titre: 'Quel système ?', q: 'Quel est le système dont on étudie la variation d’énergie interne ?',
          aide: 'On cherche ce qui s’échauffe.',
          o: [
            F('La résistance électrique qui chauffe', 'Elle fournit l’énergie, mais ce n’est pas elle que l’on étudie ici.'),
            V('L’eau contenue dans le ballon', 'C’est l’eau qui passe de 15 °C à 60 °C : c’est le système étudié.'),
            F('L’air de la pièce autour du ballon', 'L’air n’est pas concerné par la chauffe voulue.'),
          ] },
        { id: 'donnees', titre: 'Quelles données ?', q: 'Quelles informations faut-il réunir pour ce calcul ?',
          aide: 'La variation d’énergie interne d’un liquide dépend de sa masse, de sa nature et de l’écart de température.',
          o: [
            F('La puissance, la hauteur et le prix du ballon', 'Aucune de ces données ne décrit l’eau qui s’échauffe.'),
            V('La masse, la capacité thermique, les températures', 'Ces quatre grandeurs figurent dans la relation ΔU = m × c × (T_f − T_i).'),
            F('Le volume d’eau et la seule température finale', 'Sans la température de départ ni la capacité thermique, on ne peut rien calculer.'),
          ] },
        { id: 'manque', titre: 'Que manque-t-il ?', q: 'Quelle donnée n’est pas dans la fiche et doit être cherchée dans un tableau ?',
          aide: 'Elle est propre à l’eau, quel que soit le ballon.',
          o: [
            V('La capacité thermique massique de l’eau', 'Elle vaut environ 4 180 J·kg⁻¹·K⁻¹ et caractérise l’eau.'),
            F('L’énergie massique de fusion de la glace', 'Il n’y a aucun changement d’état ici.'),
            F('La conductivité thermique de la paroi', 'Elle servirait à étudier les pertes, pas la chauffe de l’eau.'),
          ] },
        { id: 'relation', titre: 'Quelle relation ?', q: 'Quelle expression donne la variation d’énergie interne de l’eau ? (on ne calcule pas)',
          aide: 'Plus la masse et l’écart de température sont grands, plus il faut d’énergie.',
          o: [
            F('m × L, masse multipliée par une énergie massique', 'Cette relation concerne un changement d’état.'),
            F('frac(m × c|T_f − T_i), un quotient', 'Avec ce quotient, chauffer davantage demanderait moins d’énergie.'),
            V('m × c × (T_f − T_i), un produit', 'C’est la relation pour un liquide dont la température varie.'),
          ] },
      ],
      retenir: ['Commencer par nommer le système étudié.', 'ΔU = m × c × (T_f − T_i) pour un solide ou un liquide dont la température varie.', 'La capacité thermique massique c est propre à l’espèce.'],
    }) },
  // [SENS] [MODES] [LAT]
  { id: 'sti1c-sapp-glaciere', domaine: DOM, niveau: 1, titre: 'Une glacière au soleil : d’où vient l’énergie ?',
    construire: () => ({
      enonce: 'Une glacière contient des bouteilles d’eau et des blocs de glace à 0 °C. Elle reste l’après-midi sur une plage : l’air est à 30 °C et le Soleil éclaire son couvercle. Sa paroi est en plastique rempli de mousse isolante.',
      schema: recip('Glacière : intérieur et extérieur', ['air extérieur : 30 °C', 'glace et bouteilles : près de 0 °C'], 4),
      etapes: [
        { id: 'sens', titre: 'Dans quel sens ?', q: 'Dans quel sens se fait le transfert thermique à travers la paroi ?',
          aide: 'Comparez les températures de part et d’autre.',
          o: [
            F('De la glacière vers l’air : le froid s’échappe dehors', 'Il n’y a pas de « transfert de froid » : l’énergie va du chaud vers le froid.'),
            V('De l’air chaud vers l’intérieur de la glacière', 'Un transfert thermique va spontanément du corps le plus chaud vers le plus froid.'),
            F('Il n’y en a aucun : la mousse l’arrête totalement', 'Un isolant ralentit le transfert sans le supprimer.'),
          ] },
        { id: 'soleil', titre: 'Le Soleil', q: 'Par quel mode de transfert l’énergie du Soleil atteint-elle le couvercle ?',
          aide: 'Entre le Soleil et la Terre, il y a le vide.',
          o: [
            F('La conduction, de proche en proche dans la matière', 'La conduction a besoin de matière entre les deux corps.'),
            F('La convection, par des mouvements d’air chaud', 'La convection transporte de la matière : impossible à travers le vide.'),
            V('Le rayonnement, qui traverse aussi le vide', 'Le Soleil transfère son énergie par rayonnement.'),
          ] },
        { id: 'paroi', titre: 'La paroi', q: 'Quel mode de transfert domine à travers l’épaisseur solide de la paroi ?',
          aide: 'La matière de la paroi ne se déplace pas.',
          o: [
            V('La conduction, sans déplacement de matière', 'Dans un solide, l’énergie se transmet de proche en proche.'),
            F('La convection, avec déplacement de matière', 'La paroi solide ne se déplace pas.'),
            F('Aucun, car un plastique ne transmet rien', 'Tout matériau transmet de l’énergie, plus ou moins vite.'),
          ] },
        { id: 'glace', titre: 'La glace', q: 'Que fait la glace de l’énergie reçue, tant qu’il en reste à 0 °C ?',
          aide: 'Sa température ne monte pas pendant qu’elle fond.',
          o: [
            F('Elle s’échauffe lentement au-dessus de 0 °C', 'Un corps pur qui fond reste à sa température de fusion.'),
            V('Elle fond, et sa température reste à 0 °C', 'L’énergie reçue sert au changement d’état.'),
            F('Elle renvoie toute cette énergie vers l’extérieur', 'La glace, plus froide, reçoit de l’énergie : elle ne la renvoie pas.'),
          ] },
      ],
      retenir: ['Le transfert thermique va du chaud vers le froid.', 'Conduction (solide), convection (fluide en mouvement), rayonnement (même dans le vide).', 'Pendant la fusion, la température de la glace reste à 0 °C.'],
    }) },
];

// ───────────── ANA « prévoir sans calculer » ─────────────
export const STI1C_ANA = [
  // [CAPA] [DU]
  { id: 'sti1c-ana-radiateur', domaine: DOM, titre: 'Eau ou huile dans un radiateur ?',
    enonce: 'Deux radiateurs portatifs contiennent la même masse de liquide : l’un de l’eau (c = 4 180 J·kg⁻¹·K⁻¹), l’autre de l’huile (c = 2 000 J·kg⁻¹·K⁻¹). Chaque résistance fournit à son liquide la même énergie.',
    schema: [recip('Radiateur à eau', ['c = 4 180 J·kg⁻¹·K⁻¹', 'même masse, même énergie reçue']), recip('Radiateur à huile', ['c = 2 000 J·kg⁻¹·K⁻¹', 'même masse, même énergie reçue'])],
    q: 'Quel liquide voit sa température augmenter le plus ?', options: [
      F('L’eau, car sa capacité thermique massique est la plus grande', 'C’est l’inverse : une grande capacité thermique freine l’échauffement.'),
      V('L’huile, car sa capacité thermique est la plus petite', 'À énergie et masse égales, l’écart de température est d’autant plus grand que c est petite.'),
      F('Les deux autant, car ils reçoivent la même énergie', 'La même énergie ne produit pas le même échauffement : tout dépend de c.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ΔT = frac(ΔU|m × c) : à ΔU et m égales, ΔT grandit quand c diminue', 'La capacité thermique est au dénominateur.'),
      F('ΔT = m × c × ΔU : la température suit la capacité thermique', 'Cette relation n’est pas homogène : c’est ΔU qui vaut m × c × ΔT.'),
      F('l’huile est plus légère, donc il y a moins de matière à chauffer', 'Les masses sont égales d’après l’énoncé.'),
    ] } },
  // [LAT] [UINT] : lecture d'un enregistrement (palier)
  { id: 'sti1c-ana-palier', domaine: DOM, titre: 'Lire l’enregistrement d’un pain de glace',
    enonce: 'Un pain de glace sorti du congélateur est posé dans une pièce. Une sonde placée en son cœur enregistre la température.',
    schema: { type: 'sti1Chaleur', variante: 'courbe', titre: 'Température au cœur du pain de glace', points: [[0, -18], [10, -8], [20, 0], [40, 0], [60, 0], [70, 8], [80, 14]] },
    q: 'Que se passe-t-il entre 20 min et 60 min ?', options: [
      F('Le pain de glace ne reçoit plus aucune énergie de la pièce', 'La pièce reste plus chaude : le transfert continue.'),
      F('La glace se réchauffe encore, mais très lentement', 'La température ne varie pas du tout sur ce palier.'),
      V('La glace fond : elle reçoit de l’énergie à température constante', 'Un palier de température signale le changement d’état d’un corps pur.'),
    ],
    justification: { q: 'Quelle propriété le montre ?', options: [
      V('Pendant un changement d’état, la température d’un corps pur ne varie pas', 'L’énergie reçue modifie les liaisons entre molécules, pas leur agitation.'),
      F('Une température qui ne varie pas prouve qu’aucune énergie n’est échangée', 'Pendant la fusion, de l’énergie est reçue sans changement de température.'),
      F('À 0 °C, les molécules d’eau cessent complètement de bouger', 'Les molécules s’agitent à toute température usuelle.'),
    ] } },
  // [SENS]
  { id: 'sti1c-ana-biberon', domaine: DOM, titre: 'Un biberon dans un bain d’eau',
    enonce: 'Un biberon de lait à 8 °C est placé dans un bain d’eau tiède à 45 °C. Le bain contient beaucoup plus d’eau que le biberon ne contient de lait. On néglige les échanges avec l’air.',
    schema: recip('Biberon dans un bain d’eau', ['lait : 8 °C', 'bain : 45 °C, grande quantité']),
    q: 'Quel sera l’état final, après une longue attente ?', options: [
      F('Le lait atteint 45 °C et le bain reste exactement à 45 °C', 'Le bain cède de l’énergie au lait : sa température baisse un peu.'),
      V('Lait et bain sont à une même température, proche de 45 °C', 'Le transfert cesse à l’égalité des températures, près de celle du système le plus abondant.'),
      F('Le lait et le bain finissent à la moyenne, soit 26,5 °C', 'La moyenne ne vaudrait que pour deux masses égales du même liquide.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la température la plus haute l’emporte toujours sur l’autre', 'Le bain se refroidit lui aussi en cédant de l’énergie.'),
      F('le lait cède du froid au bain jusqu’à ce que celui-ci tiédisse', 'Il n’y a pas de transfert de froid : le bain cède de l’énergie au lait.'),
      V('le transfert va du bain vers le lait jusqu’à l’égalité des températures', 'La grande masse du bain fait que sa température varie peu.'),
    ] } },
  // [AGIT] [KELV]
  { id: 'sti1c-ana-kelvin', domaine: DOM, titre: 'La fiche d’un congélateur en kelvins',
    enonce: 'La fiche d’un congélateur de laboratoire indique une température de 193 K. Celle d’un réfrigérateur voisin indique 4 °C.',
    schema: recip('Deux appareils', ['congélateur : 193 K', 'réfrigérateur : 4 °C']),
    q: 'Dans quel appareil les molécules d’un échantillon sont-elles le plus agitées ?', options: [
      V('Dans le réfrigérateur, car 4 °C correspond à 277 K', '277 K est plus élevé que 193 K : l’agitation y est plus forte.'),
      F('Dans le congélateur, car 193 est bien plus grand que 4', 'On ne compare pas des valeurs exprimées dans deux unités différentes.'),
      F('Dans aucun des deux, le froid supprime toute agitation', 'À ces températures, les molécules s’agitent toujours.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les kelvins s’obtiennent en retirant 273,15 aux degrés Celsius', 'C’est l’inverse : T (K) = θ (°C) + 273,15.'),
      V('dans la même unité, plus de température, c’est plus d’agitation', '4 °C = 277 K, à comparer avec 193 K.'),
      F('un degré Celsius vaut beaucoup plus de chaleur qu’un kelvin', 'Les écarts de 1 K et de 1 °C sont égaux.'),
    ] } },
];

// ───────────── VAL « plausible ? » ─────────────
export const STI1C_VAL = [
  // [DU] [CAPA]
  P({ id: 'sti1c-val-ballon', domaine: DOM, niveau: 2, titre: 'La facture du ballon d’eau chaude', plausible: true,
    enonce: 'Un ballon chauffe 200 L d’eau (200 kg) de 15 °C à 60 °C. Un vendeur annonce : « chaque chauffe consomme au moins 10 kWh ». Données : c = 4 180 J·kg⁻¹·K⁻¹ ; 1 kWh = 3 600 000 J.',
    reperes: [['Eau à chauffer', '200 kg, de 15 °C à 60 °C'], ['Annonce', 'au moins 10 kWh par chauffe']],
    estimation: { q: 'Quelle est la variation d’énergie interne de l’eau ?', aide: 'ΔU = m × c × (T_f − T_i), puis convertissez en kWh.', conclusion: 'ΔU ≈ 37 600 000 J, soit environ 10,4 kWh.', options: [
      F('environ 1 kWh', 'C’est dix fois trop peu.'),
      V('environ 10 kWh', '200 × 4 180 × 45 ≈ 3,8 × 10⁷ J, soit 10,4 kWh.'),
      F('environ 38 000 kWh', 'La conversion des joules en kWh est fausse.'),
    ] },
    ver: 'L’eau doit à elle seule recevoir environ 10,4 kWh. Avec les pertes du ballon, la consommation est encore un peu plus grande : « au moins 10 kWh » est plausible.',
    q2: 'Pourquoi la consommation réelle dépasse-t-elle ΔU ?',
    options: [
      V('le ballon perd de l’énergie vers la pièce', 'Une partie de l’énergie électrique ne reste pas dans l’eau.'),
      F('l’eau absorbe du froid venant de la pièce', 'Il n’existe pas de transfert de froid.'),
      F('le compteur ne mesure que des joules', 'L’unité de mesure ne change pas l’énergie consommée.'),
    ] }),
  // [LAT] [DU]
  P({ id: 'sti1c-val-pain', domaine: DOM, niveau: 2, titre: 'Pain de glace ou bouteille d’eau froide ?', plausible: true,
    enonce: 'Pour une glacière, un élève affirme : « 500 g de glace à 0 °C absorbent bien plus d’énergie que 500 g d’eau à 0 °C avant d’atteindre 10 °C ». Données : L = 334 kJ·kg⁻¹ ; c (eau) = 4,18 kJ·kg⁻¹·K⁻¹.',
    reperes: [['Glace', 'fondre, puis chauffer de 0 à 10 °C'], ['Eau liquide', 'chauffer seulement de 0 à 10 °C']],
    estimation: { q: 'Quelle énergie la fusion des 500 g demande-t-elle à elle seule ?', aide: 'Q = m × L, avec m en kg.', conclusion: 'La fusion seule demande 167 kJ, contre 21 kJ pour chauffer l’eau de 10 K.', options: [
      F('environ 21 kJ, comme pour chauffer l’eau', 'C’est l’énergie du chauffage de 10 K, pas celle de la fusion.'),
      V('environ 170 kJ', '0,500 × 334 = 167 kJ.'),
      F('environ 170 000 kJ', 'La masse doit être en kilogrammes.'),
    ] },
    ver: 'La glace demande 167 kJ pour fondre, puis encore 21 kJ pour atteindre 10 °C, contre 21 kJ pour l’eau : environ neuf fois plus. L’affirmation est plausible.',
    q2: 'D’où vient cette grande différence ?',
    options: [
      F('la glace est plus froide que l’eau à 0 °C', 'Les deux partent de 0 °C.'),
      F('la glace a une masse plus grande que l’eau', 'Les deux masses valent 500 g.'),
      V('le changement d’état demande de l’énergie', 'L’énergie massique de fusion s’ajoute au chauffage.'),
    ] }),
  // [SENS] [LAT]
  P({ id: 'sti1c-val-jus', domaine: DOM, niveau: 2, titre: 'Un seul glaçon pour un grand jus', plausible: false,
    enonce: 'Un élève annonce : « un glaçon de 20 g à 0 °C suffit pour amener 1 L de jus (1 kg) de 25 °C à 5 °C ». Le jus est assimilé à de l’eau. Données : L = 334 kJ·kg⁻¹ ; c = 4,18 kJ·kg⁻¹·K⁻¹.',
    reperes: [['Jus', '1 kg, de 25 °C à 5 °C'], ['Glaçon', '20 g à 0 °C']],
    estimation: { q: 'Quelle énergie le jus doit-il céder pour passer de 25 °C à 5 °C ?', aide: 'ΔU = m × c × (T_f − T_i).', conclusion: 'Le jus doit céder environ 84 kJ ; la fusion de 20 g n’en absorbe que 6,7 kJ.', options: [
      V('environ 84 kJ', '1 × 4,18 × 20 = 83,6 kJ.'),
      F('environ 6,7 kJ', 'C’est l’énergie de fusion du glaçon, pas celle cédée par le jus.'),
      F('environ 105 kJ', 'L’écart vaut 20 K, de 25 °C à 5 °C.'),
    ] },
    ver: 'Le glaçon absorbe 6,7 kJ en fondant, plus une petite énergie pour l’eau de fonte : très loin des 84 kJ. Le jus ne perd que quelques degrés : l’annonce n’est pas plausible.',
    q2: 'Que faudrait-il pour y arriver ?',
    options: [
      F('un glaçon sorti d’un congélateur plus froid', 'Cela apporte très peu : il manque plus de dix fois l’énergie.'),
      V('beaucoup plus de glace, plus de 200 g', 'Il faut absorber environ dix fois plus d’énergie.'),
      F('remuer plus vite avec le même glaçon', 'Remuer accélère le transfert sans changer le bilan.'),
    ] }),
];
