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
      enonce: 'Le bruit d’une rue arrive sur le double vitrage d’une chambre. Sur le schéma, trois ondes n’ont pas encore de nom : A, B et C.',
      schema: sch('vitrage', 'Double vitrage vu en coupe'),
      etapes: [
        { id: 'a', titre: 'L’onde A', q: 'Quel nom faut-il écrire à la place de A ?', aide: 'De quel côté du vitrage cette onde repart-elle ?',
          o: [F('Onde transmise', 'Une onde transmise ressort de l’autre côté du vitrage.'), V('Onde réfléchie', 'Elle repart du côté de la rue.'), F('Onde absorbée', 'Une onde absorbée s’éteint dans la paroi.')] },
        { id: 'b', titre: 'L’onde B', q: 'Quel nom faut-il écrire à la place de B ?', aide: 'Regardez où cette onde s’arrête.',
          o: [V('Onde absorbée', 'Elle s’éteint à l’intérieur du vitrage.'), F('Onde réfléchie', 'Une onde réfléchie repart vers la rue.'), F('Onde incidente', 'L’onde incidente est celle qui arrive de la rue.')] },
        { id: 'c', titre: 'L’onde C', q: 'Quel nom faut-il écrire à la place de C ?', aide: 'C’est celle qu’entend l’occupant de la chambre.',
          o: [F('Onde absorbée', 'Elle ne s’arrête pas dans le vitrage.'), F('Onde réfléchie', 'Elle ne repart pas vers la rue.'), V('Onde transmise', 'Elle a traversé le vitrage et se propage dans la chambre.')] },
        { id: 'but', titre: 'Le but du vitrage', q: 'Quelle onde veut-on rendre la plus faible possible pour bien dormir ?', aide: 'Laquelle arrive aux oreilles du dormeur ?',
          o: [F('L’onde A', 'Celle-ci repart dans la rue.'), V('L’onde C', 'C’est la seule qui entre dans la chambre.'), F('L’onde incidente', 'Le vitrage ne change pas le bruit de la rue.')] },
      ],
      retenir: ['Une paroi partage l’onde incidente en trois : réfléchie, absorbée, transmise.', 'Isoler, c’est réduire l’onde transmise.'],
    }) },
  { id: 'sti2iso-sapp-panneau', domaine: DOM, niveau: 1, titre: 'La fiche d’un panneau mural',
    construire: () => ({
      enonce: 'Une directrice veut réduire l’écho dans le hall de son école. Un vendeur lui donne la fiche technique d’un panneau. Le coefficient d’absorption α est la part de l’intensité acoustique qui n’est pas renvoyée par la surface.',
      schema: sch('panneau', 'Fiche technique du panneau'),
      etapes: [
        { id: 'donnee', titre: 'La donnée utile', q: 'Quelle donnée indique si le panneau réduit l’écho ?', aide: 'L’écho vient du son renvoyé par les murs.',
          o: [F('La masse : 2,1 kg par m²', 'Elle sert à choisir les fixations.'), F('La réaction au feu : classe B', 'Elle concerne la sécurité incendie.'), V('Le coefficient α = 0,85', 'Il dit quelle part du son n’est pas renvoyée.')] },
        { id: 'sens', titre: 'Le sens de la valeur', q: 'Que signifie α = 0,85 ?', aide: 'Relisez la définition dans l’énoncé.',
          o: [V('85 % de l’intensité n’est pas renvoyée', 'C’est la définition de α, écrite en pourcentage.'), F('85 % de l’intensité est renvoyée', 'C’est l’inverse : 15 % est renvoyée.'), F('Le niveau sonore baisse de 85 dB', 'α n’a pas d’unité : ce n’est pas un niveau.')] },
        { id: 'frequence', titre: 'La condition de mesure', q: 'Pour quel son cette valeur est-elle donnée ?', aide: 'Regardez entre parenthèses, à côté du mot « absorption ».',
          o: [F('Pour tous les sons', 'L’absorption change avec la fréquence.'), V('Pour un son de fréquence 1000 Hz', 'C’est écrit sur la fiche.'), F('Pour un son de niveau 1000 dB', 'L’unité écrite est le hertz : c’est une fréquence.')] },
        { id: 'voisin', titre: 'Ce que la fiche ne dit pas', q: 'La fiche permet-elle d’affirmer que la classe voisine n’entendra plus le hall ?', aide: 'Quelle donnée concerne le son qui traverse ?',
          o: [F('Oui, car α est proche de 1', 'α concerne le son renvoyé dans le hall.'), F('Oui, car le panneau mesure 50 mm', 'L’épaisseur seule ne suffit pas à conclure.'), V('Non, l’affaiblissement n’est pas mesuré', 'Rien n’est dit sur le son transmis.')] },
      ],
      retenir: ['α : part de l’intensité qui n’est pas renvoyée, sans unité.', 'α renseigne sur l’écho, pas sur le bruit chez le voisin.'],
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
    enonce: 'Un voisin écoute de la musique. Le graphique donne le niveau sonore chez lui. La cloison entre les deux logements a un affaiblissement de 20 dB à 125 Hz et de 50 dB à 1000 Hz.', schema: sch('bandes', 'Niveau sonore dans le logement du voisin'),
    q: 'Qu’entend-on surtout à travers la cloison ?', options: [
      V('Les sons graves', 'Il reste environ 60 dB à 125 Hz.'),
      F('Les sons aigus', 'La cloison les affaiblit bien plus.'),
      F('Tous les sons, dans les mêmes proportions', 'L’affaiblissement dépend de la fréquence.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les sons graves se propagent plus vite dans l’air', 'Tous les sons ont la même célérité dans l’air.'),
      F('l’oreille est plus sensible aux sons graves', 'C’est le contraire : elle y est moins sensible.'),
      V('la cloison affaiblit peu les basses fréquences', '20 dB à 125 Hz contre 50 dB à 1000 Hz.'),
    ] } },
];

export const STI2ISO_VAL = [
  P({ id: 'sti2iso-val-oeufs', domaine: DOM, niveau: 2, titre: 'Des boîtes d’œufs contre le bruit ?', plausible: false,
    enonce: 'Un guitariste colle des boîtes d’œufs en carton sur la cloison de sa chambre. Il affirme : « ma sœur, dans la chambre voisine, ne m’entendra plus ».',
    reperes: [['Cloison', '24 kg par m², R = 34 dB'], ['Boîtes d’œufs', 'environ 0,3 kg par m², carton fin'], ['Niveau de la guitare', '85 dB']],
    estimation: { q: 'Avec la cloison seule, quel niveau reçoit la chambre voisine ?', aide: 'L₂ = L₁ − R.', conclusion: '85 − 34 = 51 dB : on entend bien la guitare.', options: [
      F('environ 119 dB', 'Une cloison diminue le niveau.'),
      V('environ 51 dB', '85 moins 34.'),
      F('environ 34 dB', 'C’est la valeur de R, pas le niveau reçu.'),
    ] },
    ver: 'Le carton est très léger : il ne change presque pas le son transmis. Il modifie seulement un peu le son renvoyé dans la chambre. Absorber n’est pas isoler.',
    q2: 'Que proposer pour que sa sœur l’entende moins ?',
    options: [
      F('Une deuxième épaisseur de boîtes d’œufs', 'Le carton reste bien trop léger.'),
      F('Un tapis épais dans la chambre du guitariste', 'Il réduit surtout l’écho dans la chambre.'),
      V('Une deuxième paroi en plâtre, avec de la laine', 'Une double paroi garnie de laine affaiblit bien plus.'),
    ] }),
  P({ id: 'sti2iso-val-cinema', domaine: DOM, niveau: 2, titre: 'Une cloison pour le home cinéma', plausible: true,
    enonce: 'Un artisan propose une cloison d’affaiblissement R = 52 dB entre un salon et une chambre. Le home cinéma produit 90 dB. Il annonce : « d’après la fiche, il restera moins de 40 dB dans la chambre ».',
    reperes: [['Niveau dans le salon', '90 dB'], ['Affaiblissement mesuré en laboratoire', 'R = 52 dB'], ['Relation donnée', 'R = L₁ − L₂']],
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
  P({ id: 'sti2iso-val-parts', domaine: DOM, niveau: 2, titre: 'Les trois parts d’un panneau', plausible: false,
    enonce: 'Un élève teste un panneau de liège. Il écrit : « 70 % de l’intensité incidente est réfléchie, 25 % est absorbée et 15 % est transmise ».',
    reperes: [['Réfléchie', '70 %'], ['Absorbée', '25 %'], ['Transmise', '15 %']],
    estimation: { q: 'Que vaut la somme des trois parts ?', aide: 'Additionnez les trois pourcentages.', conclusion: '70 + 25 + 15 = 110 %.', options: [
      F('100 %', 'Refaites l’addition.'),
      F('95 %', 'Il manque une des trois parts.'),
      V('110 %', 'C’est plus que l’intensité qui arrive.'),
    ] },
    ver: 'Les trois parts doivent faire 100 % : le panneau ne crée pas d’énergie. Au moins une des trois valeurs est fausse.',
    q2: 'Les parts réfléchie et absorbée sont justes. Quelle est la part transmise ?',
    options: [
      V('5 %', '100 − 70 − 25.'),
      F('15 %', 'La somme ferait 110 %.'),
      F('45 %', 'C’est 70 − 25, qui n’a pas de sens ici.'),
    ] }),
];
