// Exercices de la simulation 476 « Isolation acoustique : réfléchir, absorber, transmettre » (Tle STI2D). Préfixe : sti2iso-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : des objets différents du local de répétition ; les S'APP ne calculent jamais.
export const STI2ISO_DOM = 'Isolation acoustique (Tle STI2D)';
const DOM = STI2ISO_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const sch = (vue, titre) => ({ type: 'sti2Iso', vue, titre });

export const STI2ISO_SIT = [
  { id: 'sti2iso-sapp-vitrage', domaine: DOM, niveau: 1, titre: 'Compléter le schéma d’un double vitrage',
    construire: () => ({
      enonce: 'Le bruit d’une rue arrive sur le double vitrage d’une chambre. Sur le schéma, trois ondes n’ont pas de nom : A, B et C. La fenêtre est en bois et mesure 1,2 m de large.',
      schema: sch('vitrage', 'Double vitrage vu en coupe'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on retrouver sur le schéma ?', aide: 'Une onde arrive sur une paroi.',
          o: [F('La largeur de la fenêtre, en mètres', 'La largeur ne nomme pas les ondes.'), V('Le nom des trois ondes', 'Elles partagent l’onde qui arrive.'), F('La matière du cadre de la fenêtre', 'Le cadre ne figure pas parmi les ondes.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Les noms des ondes viennent de leur trajet.',
          o: [F('Le sens de chaque flèche', 'Il distingue les ondes.'), F('La position des flèches', 'Elle dit de quel côté va l’onde.'), V('La largeur de 1,2 m', 'Elle ne dit rien du trajet des ondes.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment traduire l’onde qui passe de la rue à la chambre ?', aide: 'Elle a traversé le vitrage.',
          o: [V('L’onde transmise', 'Elle traverse la paroi jusque dans la chambre.'), F('L’onde réfléchie', 'La réflexion repart côté rue.'), F('L’onde absorbée', 'L’absorption reste dans la paroi.')] },
      ],
      retenir: ['L’onde incidente se partage en trois.', 'Isoler, c’est réduire l’onde transmise.'],
    }) },
  { id: 'sti2iso-sapp-panneau', domaine: DOM, niveau: 1, titre: 'La fiche d’un panneau mural',
    construire: () => ({
      enonce: 'Une directrice veut réduire l’écho dans le hall de son école. La fiche technique d’un panneau figure ci-dessous. α est la part de l’intensité acoustique qui n’est pas renvoyée par la surface.',
      schema: sch('panneau', 'Fiche technique du panneau'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on sur la fiche ?', aide: 'L’écho vient du son renvoyé.',
          o: [F('La masse du panneau à poser, en kg', 'La masse sert à la pose.'), F('La réaction au feu du panneau', 'Elle concerne la sécurité.'), V('La capacité du panneau à absorber', 'Moins de son renvoyé, moins d’écho.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée est un piège : elle n’a aucun lien avec l’écho ?', aide: 'Cherchez ce qui ne concerne pas le son.',
          o: [V('La réaction au feu, classe B', 'Elle concerne un incendie.'), F('La valeur du coefficient α', 'C’est le coefficient d’absorption.'), F('La fréquence de 1000 Hz', 'Elle précise pour quel son α est valable.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter le coefficient d’absorption ?', aide: 'Il est sans unité.',
          o: [F('α = 0,85 dB', 'Un coefficient n’a pas de décibels.'), V('α = 0,85', 'Une part, donc sans unité.'), F('α = 85 Hz', 'Des hertz sont une fréquence.')] },
      ],
      retenir: ['α : part de l’intensité qui n’est pas renvoyée.', 'α parle de l’écho, pas du bruit chez le voisin.'],
    }) },
];

export const STI2ISO_ANA = [
  { id: 'sti2iso-ana-cantine', domaine: DOM, titre: 'La cantine trop bruyante',
    enonce: 'Dans une cantine aux murs carrelés, le son des conversations semble ne jamais s’arrêter. Tout le monde parle plus fort pour se faire entendre.',
    q: 'Quelle solution réduit le bruit dans la cantine ?', options: [
      V('Fixer des panneaux absorbants au plafond', 'Le son renvoyé dans la salle diminue.'),
      F('Remplacer les murs par du béton plus épais', 'Le béton renvoie presque tout le son dans la salle.'),
      F('Poser une porte plus isolante vers le couloir', 'Elle protège le couloir, pas les élèves à table.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('il faut empêcher le son de sortir de la salle', 'Le problème est à l’intérieur.'),
      V('il faut réduire le son réfléchi par les parois', 'Le carrelage renvoie presque tout le son.'),
      F('il faut augmenter le son transmis aux salles voisines', 'Ce n’est pas le but, et cela gênerait les autres.'),
    ] } },
  { id: 'sti2iso-ana-fenetre', domaine: DOM, titre: 'La chambre au bord de la rue',
    enonce: 'Une chambre donne sur une rue bruyante. Le mur en béton a un affaiblissement R de 55 dB, la fenêtre un affaiblissement de 30 dB. Plus R est grand, moins le son est transmis.', schema: sch('facade', 'La chambre et la rue, en coupe'),
    q: 'Par quels travaux faut-il commencer ?', options: [
      F('Doubler l’épaisseur du mur en béton', 'Le mur laisse déjà passer très peu de son.'),
      F('Coller de la mousse sur le mur, côté chambre', 'La mousse réduit l’écho dans la chambre, pas le son transmis.'),
      V('Remplacer la fenêtre par un vitrage plus isolant', 'C’est par là que passe le plus de son.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le verre renvoie tout le son vers la rue', 'Dans ce cas, on n’entendrait rien par la fenêtre.'),
      F('le béton absorbe à lui seul tout le son de la rue', 'Il en renvoie presque la totalité.'),
      V('l’élément faible laisse passer plus de son', '25 dB d’écart : plus de 300 fois plus d’intensité par m².'),
    ] } },
  { id: 'sti2iso-ana-cinema', domaine: DOM, titre: 'Les murs du cinéma',
    enonce: 'Les murs d’une salle de cinéma sont couverts d’un tissu épais posé sur de la laine minérale. Pendant les travaux, le tissu et la laine sont retirés : les murs en béton sont nus.',
    q: 'Que remarquent les spectateurs dans la salle ?', options: [
      F('Le film devient presque inaudible', 'Le béton renvoie le son : il ne le fait pas disparaître.'),
      V('Les dialogues résonnent et sont moins nets', 'Le son renvoyé se mélange au son direct.'),
      F('Rien ne change, car le béton est très isolant', 'Isoler et absorber sont deux choses différentes.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le béton nu renvoie presque tout le son', 'Son coefficient d’absorption est proche de 0.'),
      F('le béton nu absorbe tous les sons aigus', 'Il absorbe très peu, à toutes les fréquences.'),
      F('le béton nu transmet presque tout le son', 'Il en transmet très peu à la salle voisine.'),
    ] } },
  { id: 'sti2iso-ana-basses', domaine: DOM, titre: 'Les basses du voisin',
    enonce: 'Un voisin écoute de la musique. La cloison affaiblit de 20 dB à 125 Hz et de 50 dB à 1000 Hz. Il augmente les basses, à 125 Hz, de 10 dB.',
    schema: sch('bandes', 'Niveau sonore dans le logement du voisin'),
    q: 'Que devient le niveau reçu de l’autre côté à 125 Hz ?', options: [
      F('Il ne change pas', 'La cloison n’absorbe pas davantage.'), V('Il augmente de 10 dB', 'La cloison retire toujours 20 dB.'), F('Il augmente de 30 dB', 'Le supplément est de 10 dB.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la cloison absorbe tout le supplément de niveau reçu', 'Son affaiblissement ne change pas.'), F('les 10 dB se répartissent entre toutes les fréquences', 'Chaque fréquence garde son niveau.'), V('la cloison retire toujours 20 dB à cette fréquence', 'Ce qui entre en plus sort en plus.')] } },
];

export const STI2ISO_VAL = [
  P({ id: 'sti2iso-val-oeufs', domaine: DOM, niveau: 2, titre: 'Des boîtes d’œufs contre le bruit ?', plausible: false,
    enonce: 'Un guitariste colle 30 boîtes d’œufs en carton sur la cloison de sa chambre. Il affirme : « ma sœur, dans la chambre voisine, ne m’entendra plus ».',
    reperes: [['Cloison en plâtre', 'quelques dizaines de kg par m²'], ['Boîte d’œufs', 'carton très léger']],
    estimation: { q: 'Avec la cloison seule, quel niveau reçoit la chambre voisine ?', aide: 'L₂ = L₁ − R.', conclusion: '85 − 34 = 51 dB : on entend bien la guitare.', options: [
      F('environ 119 dB', 'Une cloison diminue le niveau.'),
      V('environ 51 dB', '85 moins 34.'),
      F('environ 34 dB', 'C’est la valeur de R, pas le niveau reçu.'),
    ] },
    ver: 'Le carton est très léger : il ne change presque pas le son transmis. Il modifie seulement un peu le son renvoyé dans la chambre. Absorber n’est pas isoler.',
    q2: 'Quelle erreur le guitariste fait-il ?',
    options: [V('Il confond absorber et isoler', 'Un carton léger ne bloque pas le son.'), F('Il croit que la cloison n’arrête rien', 'Il ne parle pas de la cloison.'), F('Il choisit un carton beaucoup trop lourd', 'Il est au contraire très léger.')] }),
  P({ id: 'sti2iso-val-cinema', domaine: DOM, niveau: 2, titre: 'Une cloison pour le home cinéma', plausible: true,
    enonce: 'Un artisan propose une cloison d’affaiblissement R = 52 dB entre un salon et une chambre. Le home cinéma produit 90 dB. Il annonce : « d’après la fiche, il restera moins de 40 dB dans la chambre ».',
    reperes: [['Conversation', 'environ 60 dB'], ['Bruit du soir gênant', 'dès 35 à 40 dB']],
    estimation: { q: 'Quel niveau la fiche prévoit-elle dans la chambre ?', aide: 'Isolez L₂ dans la relation donnée.', conclusion: '90 − 52 = 38 dB, inférieur à 40 dB.', options: [
      V('environ 38 dB', '90 moins 52.'),
      F('environ 142 dB', 'Il faut retrancher R, pas l’ajouter.'),
      F('environ 52 dB', 'C’est la valeur de R.'),
    ] },
    ver: 'Le calcul de l’artisan est juste d’après la fiche. Il faudra le vérifier avec un sonomètre : le son passe aussi par la porte, le plafond et les côtés.',
    q2: 'Après les travaux, on mesure 44 dB. Quelle explication est la plus probable ?',
    options: [
      F('Les décibels s’ajoutent d’une pièce à l’autre', 'Les niveaux ne s’ajoutent pas.'),
      V('Une partie du son contourne la cloison', 'La fiche ne concerne que la cloison elle-même.'),
      F('La cloison amplifie le son du home cinéma', 'Une cloison n’apporte pas d’énergie.'),
    ] }),
  P({ id: 'sti2iso-val-parts', domaine: DOM, niveau: 2, titre: 'Les trois parts d’un panneau', plausible: true,
    enonce: 'Un élève teste un panneau de liège. Il écrit : « 70 % de l’intensité incidente est réfléchie, 25 % est absorbée et 5 % est transmise ».',
    reperes: [['Bilan', 'l’énergie incidente se partage en trois'], ['Liège', 'matériau poreux']],
    estimation: { q: 'Que vaut la somme des trois parts ?', aide: 'L’énergie incidente se retrouve entièrement.', conclusion: '70 + 25 + 5 = 100 %.', options: [F('95 %', 'La part transmise est oubliée.'), F('110 %', 'Recomptez la dernière part.'), V('100 %', 'Tout ce qui arrive se retrouve.')] },
    ver: 'La somme vaut 100 % : les trois parts sont cohérentes.',
    q2: 'Que devient la part absorbée ?',
    options: [F('Elle disparaît sans laisser de trace', 'L’énergie se conserve toujours.'), V('Elle chauffe un peu le panneau', 'Elle reste dans le matériau.'), F('Elle repart vers la source sonore', 'Ce serait la part réfléchie.')] }),
];
