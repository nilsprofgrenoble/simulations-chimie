// Exercices de la simulation 488 « Radioactivité : rayonnements, activité et demi-vie » (Tle STI2D). Préfixe : sti2rad-.
// Un objet réel, différent du fil du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, terminale STI2D ; jamais affichées à l'élève) :
//   [ORIGINE] distinguer la radioactivité naturelle de l'artificielle   [TYPES] citer les rayonnements et les particules émises
//   [ACTIVITE] définir l'activité et son unité   [DEMIVIE] exploiter la demi-vie   [COMPARER] comparer deux décroissances
export const STI2RAD_DOM = 'Radioactivité (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2RAD_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Rad', vue, titre, ...plus });

export const STI2RAD_SIT = [
  // [ACTIVITE] [DEMIVIE] [TYPES]
  { id: 'sti2rad-sapp-flacon', domaine: STI2RAD_DOM, niveau: 1, titre: 'L’étiquette d’un flacon d’hôpital',
    construire: () => ({
      enonce: 'Un flacon livré dans un hôpital porte cette étiquette : « Iode 131. Rayonnements β⁻ et γ. Demi-vie : 8,0 jours. Activité : 740 MBq le 3 mars à 12 h. Volume : 5 mL. »',
      schema: dessin('flacon', 'Le flacon blindé', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'unite', titre: 'La valeur 740 MBq', q: 'Quelle grandeur est exprimée en mégabecquerels ?', aide: 'Le becquerel correspond à une désintégration par seconde.',
          o: [F('La masse d’iode contenue dans le flacon', 'Une masse s’exprime en grammes.'), F('L’énergie transportée par chaque rayon γ', 'Une énergie s’exprime en joules ou en électronvolts.'), V('L’activité de la source contenue dans le flacon', 'C’est le nombre de désintégrations par seconde.')] },
        { id: 'emis', titre: 'Les rayonnements émis', q: 'Quelles particules ce flacon peut-il émettre ?', aide: 'L’étiquette annonce deux rayonnements.',
          o: [V('Des électrons et des photons', 'β⁻ correspond aux électrons, γ aux photons.'), F('Des noyaux d’hélium et des photons', 'Les noyaux d’hélium forment le rayonnement α.'), F('Des positons et des noyaux d’hélium', 'Aucun des deux rayonnements annoncés n’est de ce type.')] },
        { id: 'donnees', titre: 'Les données utiles', q: 'Quelles données faut-il pour prévoir l’activité le 19 mars à 12 h ?', aide: 'Il faut savoir d’où l’on part et à quelle vitesse cela baisse.',
          o: [F('La demi-vie et le volume du flacon', 'Le volume ne change pas la vitesse de décroissance.'), V('L’activité du 3 mars et la demi-vie', 'On divise par deux à chaque demi-vie écoulée.'), F('L’activité du 3 mars et le type de rayonnement', 'Le type de rayonnement ne dit pas à quelle vitesse l’activité baisse.')] },
        { id: 'origine', titre: 'L’origine', q: 'L’iode 131 de ce flacon est fabriqué dans un réacteur. Quelle est cette radioactivité ?', aide: 'La question est : qui a produit ces noyaux ?',
          o: [F('Naturelle, car l’iode existe dans la mer', 'L’iode de la mer n’est pas de l’iode 131.'), F('Naturelle, car personne ne commande les désintégrations', 'Le hasard des désintégrations est le même dans les deux cas.'), V('Artificielle, car les noyaux sont fabriqués', 'Ils sont produits par l’être humain.')] },
      ],
      retenir: ['L’activité, en becquerels, compte les désintégrations par seconde.', 'β⁻ : électrons ; γ : photons.', 'La demi-vie permet de prévoir l’activité à une autre date.'],
    }) },
  // [TYPES] [COMPARER]
  { id: 'sti2rad-sapp-detecteur', domaine: STI2RAD_DOM, niveau: 1, titre: 'La notice d’un vieux détecteur de fumée',
    construire: () => ({
      enonce: 'Un ancien détecteur de fumée, retiré d’un bâtiment, porte la mention : « Contient de l’américium 241. Rayonnement α. Demi-vie : 432 ans. Activité : 30 kBq. Ne pas ouvrir. Masse : 250 g. »',
      schema: dessin('detecteur', 'Le détecteur de fumée', { textes: ['américium 241 : α', '30 kBq, demi-vie 432 ans'] }),
      etapes: [
        { id: 'particule', titre: 'Le rayonnement', q: 'Qu’émet l’américium 241 ?', aide: 'Il s’agit d’un rayonnement α.',
          o: [V('Des noyaux d’hélium 4', 'C’est la nature du rayonnement α.'), F('Des électrons rapides', 'Ils forment le rayonnement β⁻.'), F('Des photons', 'Ils forment le rayonnement γ.')] },
        { id: 'boitier', titre: 'Le boîtier', q: 'Pourquoi le boîtier fermé suffit-il à arrêter ce rayonnement ?', aide: 'Pensez à l’écran le plus mince de la série papier, aluminium, plomb.',
          o: [F('L’américium n’émet qu’une fois par siècle', 'Il émet 30 000 fois par seconde.'), F('Le boîtier contient du plomb épais', 'Le détecteur ne pèse que 250 g.'), V('Une simple feuille de papier arrête déjà les α', 'Les particules α sont très vite arrêtées.')] },
        { id: 'inutile', titre: 'Une donnée en trop', q: 'Quelle mention ne renseigne pas sur la radioactivité ?', aide: 'Cherchez la grandeur qui décrit l’objet et non ses noyaux.',
          o: [F('La demi-vie de 432 ans', 'Elle dit à quelle vitesse l’activité baisse.'), V('La masse de 250 g', 'C’est la masse de tout l’appareil.'), F('L’activité de 30 kBq', 'Elle donne le nombre de désintégrations par seconde.')] },
        { id: 'dix', titre: 'Dix ans plus tard', q: 'Que dire de l’activité dix ans après la fabrication ?', aide: 'Comparez 10 ans à la demi-vie.',
          o: [F('Elle a été divisée par deux environ', 'Il faudrait attendre 432 ans.'), F('Elle est devenue pratiquement nulle', 'La demi-vie est très longue.'), V('Elle a très peu changé', '10 ans est très court devant 432 ans.')] },
      ],
      retenir: ['α : noyaux d’hélium 4, arrêtés par une feuille de papier.', 'Une demi-vie longue : l’activité change très lentement.'],
    }) },
];

export const STI2RAD_ANA = [
  // [TYPES]
  { id: 'sti2rad-ana-ecran', domaine: STI2RAD_DOM, titre: 'Un écran pour la manipulatrice',
    enonce: 'Une manipulatrice en radiologie travaille près d’une source qui émet des rayons γ. Elle dispose d’une feuille de papier, d’une plaque d’aluminium et d’une plaque de plomb.',
    schema: dessin('ecrans', 'La source et les trois écrans'),
    q: 'Quel écran la protège le mieux ?', options: [
      F('La feuille de papier', 'Elle n’arrête que les α.'),
      V('La plaque de plomb', 'Un écran dense et épais atténue fortement les γ.'),
      F('La plaque d’aluminium', 'Elle arrête les β, mais laisse passer les γ.'),
    ],
    justification: { q: 'Que peut-elle faire de plus ?', options: [
      V('s’éloigner et rester peu de temps près de la source', 'La distance et la durée réduisent ce qu’elle reçoit.'),
      F('travailler dans le noir pour freiner les rayons', 'La lumière ne change rien aux rayons γ.'),
      F('refroidir la source pour diminuer son activité', 'La température ne change pas la demi-vie.'),
    ] } },
  // [ORIGINE]
  { id: 'sti2rad-ana-granite', domaine: STI2RAD_DOM, titre: 'Du radon dans la maison',
    enonce: 'Dans certaines régions de granite, un gaz radioactif, le radon 222, sort du sol et peut s’accumuler dans les caves des maisons.',
    schema: dessin('granite', 'La maison et le sol'),
    q: 'De quelle radioactivité s’agit-il ?', options: [
      F('Artificielle, car elle se trouve dans une maison', 'Le lieu ne décide pas de l’origine.'),
      F('Artificielle, car elle est mesurée avec un appareil', 'Mesurer ne fabrique pas de noyaux.'),
      V('Naturelle', 'Le radon vient des roches du sol, sans intervention humaine.'),
    ],
    justification: { q: 'Quelle action limite l’accumulation du radon ?', options: [
      F('peindre les murs en blanc pour renvoyer les rayons', 'Le radon est un gaz : la couleur n’y change rien.'),
      V('aérer la cave et la maison régulièrement', 'Le gaz est évacué vers l’extérieur.'),
      F('garder les portes et fenêtres toujours fermées', 'Le radon s’accumulerait encore davantage.'),
    ] } },
  // [COMPARER]
  { id: 'sti2rad-ana-courbes', domaine: STI2RAD_DOM, titre: 'Deux courbes d’activité',
    enonce: 'Deux sources X et Y ont la même activité au départ. On a tracé leur activité au cours du temps.',
    schema: dessin('courbes', 'Les activités de X et de Y'),
    q: 'Laquelle a la plus longue demi-vie ?', options: [
      F('X', 'Sa courbe descend vite : elle perd la moitié en peu de temps.'),
      F('Les deux ont la même', 'Les deux courbes ne descendent pas à la même vitesse.'),
      V('Y', 'Elle met plus de temps à perdre la moitié de son activité.'),
    ],
    justification: { q: 'Comment le voit-on sur le graphique ?', options: [
      V('Y atteint la moitié de sa valeur plus tard', 'La demi-vie se lit à la moitié de l’activité de départ.'),
      F('Y part d’une activité bien plus grande', 'Les deux courbes partent du même point.'),
      F('X atteint la moitié de sa valeur plus tard', 'C’est l’inverse : X descend le plus vite.'),
    ] } },
  // [COMPARER]
  { id: 'sti2rad-ana-bacs', domaine: STI2RAD_DOM, titre: 'Deux poubelles à déchets',
    enonce: 'Un hôpital stocke deux poubelles de même activité : X contient du technétium 99m (demi-vie 6 h), Y du césium 137 (demi-vie 30 ans).',
    schema: dessin('bacs', 'Les deux poubelles blindées', { textes: ['demi-vie 6 h', 'demi-vie 30 ans'] }),
    q: 'Laquelle pourra être jetée le plus tôt ?', options: [
      V('La poubelle X', 'Son activité devient très faible en quelques jours.'),
      F('La poubelle Y', 'Son activité baisse de moitié seulement en 30 ans.'),
      F('Les deux en même temps', 'Les demi-vies sont très différentes.'),
    ],
    justification: { q: 'Que se passe-t-il pour X en deux jours ?', options: [
      F('son activité ne change pas, car le blindage l’enferme', 'Le blindage arrête les rayons, mais ne freine pas les désintégrations.'),
      V('huit demi-vies passent : il reste moins d’un centième', '48 h contiennent 8 fois 6 h.'),
      F('une demi-vie passe : il reste la moitié de l’activité', 'Une demi-vie dure 6 h, pas deux jours.'),
    ] } },
];

export const STI2RAD_VAL = [
  // [ACTIVITE]
  P({ id: 'sti2rad-val-compteur', titre: 'Des désintégrations par minute', plausible: false,
    enonce: 'Un compteur enregistre 600 désintégrations en 1 minute devant une roche. Un élève écrit : « l’activité de la roche est de 600 Bq ».',
    schema: dessin('compteur', 'Le compteur devant la roche', { textes: ['600', '1 min'] }),
    reperes: [['Becquerel', '1 désintégration par seconde'], ['Activité', 'A = frac(N|Δt)'], ['1 minute', '60 s']],
    estimation: { q: 'Combien de désintégrations en une seconde ?', aide: 'Une minute contient 60 secondes.', conclusion: '600 en 60 s : 10 chaque seconde.', options: [
      F('36 000 environ', 'On ne multiplie pas par 60 : il faut partager les 600 entre les 60 s.'),
      V('10 environ', '600 divisés par 60.'),
      F('600', 'C’est le total de la minute entière.'),
    ] },
    ver: 'L’activité vaut 10 Bq, et non 600 Bq.',
    q2: 'D’où vient l’erreur ?',
    options: [
      F('Il a oublié que la roche contient plusieurs noyaux', 'Le compteur additionne tous les noyaux.'),
      V('Il a gardé une durée en minutes, pas en secondes', 'Le becquerel compte par seconde.'),
      F('Il a confondu l’activité et la demi-vie', 'La demi-vie est une durée.'),
    ] }),
  // [DEMIVIE]
  P({ id: 'sti2rad-val-deux', titre: 'Plus rien après deux demi-vies', plausible: false,
    enonce: 'Une infirmière range un déchet contenant de l’iode 131 (demi-vie 8 jours). Elle déclare : « dans 16 jours, il n’y aura plus de radioactivité ».',
    schema: dessin('bacs', 'La poubelle blindée d’iode 131', { textes: ['iode 131, demi-vie 8 jours'] }),
    reperes: [['Demi-vie', 'la moitié des noyaux se désintègre'], ['16 jours', '2 demi-vies']],
    estimation: { q: 'Quelle fraction de l’activité reste-t-il après 16 jours ?', aide: 'Divisez par deux, puis encore par deux.', conclusion: 'Après deux demi-vies, il reste un quart de l’activité.', options: [
      F('Aucune', 'La deuxième demi-vie ne fait pas disparaître tout le reste.'),
      F('La moitié', 'Ce serait après 8 jours.'),
      V('Un quart', 'La moitié de la moitié.'),
    ] },
    ver: 'Il reste un quart de l’activité : le déchet reste radioactif.',
    q2: 'Quelle idée fausse se cache derrière cette phrase ?',
    options: [
      V('Croire que deux demi-vies font la durée de vie totale', 'Chaque demi-vie ne divise que ce qui reste.'),
      F('Croire que l’iode 131 est un noyau naturel', 'L’origine ne change pas la demi-vie.'),
      F('Croire que la poubelle accélère les désintégrations', 'La phrase ne parle pas de la poubelle.'),
    ] }),
  // [DEMIVIE]
  P({ id: 'sti2rad-val-jour', titre: 'Le technétium de la veille', plausible: true,
    enonce: 'Un service reçoit du technétium 99m (demi-vie 6 h) d’activité 1600 MBq. Un technicien annonce : « 24 heures plus tard, il n’en reste que 100 MBq ».',
    schema: dessin('compteur', 'La source de technétium', { textes: ['1600 MBq', '24 h'] }),
    reperes: [['Demi-vie', '6 h'], ['À chaque demi-vie', 'l’activité est divisée par deux']],
    estimation: { q: 'Combien de demi-vies passent en 24 h ?', aide: 'Comparez 24 h à 6 h.', conclusion: '24 h font 4 demi-vies : 1600, 800, 400, 200, 100.', options: [
      V('4', '24 divisé par 6.'),
      F('2', 'Deux demi-vies ne font que 12 h.'),
      F('24', 'Ce serait avec une demi-vie de 1 h.'),
    ] },
    ver: '1600 divisés quatre fois par deux donnent bien 100 MBq.',
    q2: 'Quelle vérification rapide confirme le résultat ?',
    options: [
      F('Retirer 6 MBq par heure écoulée', 'La baisse n’est pas la même à chaque heure.'),
      F('Diviser 1600 par les 24 heures', 'La durée n’est pas un diviseur de l’activité.'),
      V('Diviser quatre fois de suite par deux', 'Une division par demi-vie écoulée.'),
    ] }),
];
