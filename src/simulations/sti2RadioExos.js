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
      enonce: 'Un flacon livré à un hôpital porte : « Iode 131. Rayonnements β⁻ et γ. Demi-vie : 8,0 jours. Activité : 740 MBq le 3 mars à 12 h. Volume : 5 mL. Lot 2024. » On veut l’activité le 19 mars à 12 h.',
      schema: dessin('flacon', 'Le flacon blindé'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on, et en quelle unité ?', aide: 'La question porte sur la source dans 16 jours.',
          o: [F('Un volume, en millilitres', 'Le volume est donné.'), F('Une demi-vie, en jours', 'Elle est donnée.'), V('Une activité, en becquerels', 'Nombre de désintégrations par seconde.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'L’activité dépend de la durée écoulée.',
          o: [V('740 MBq, 8,0 jours et les dates', 'Valeur initiale, demi-vie et durée.'), F('740 MBq et 5 mL', 'Le volume n’intervient pas ici.'), F('8,0 jours et le numéro de lot', 'Le lot ne concerne pas la décroissance.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la durée écoulée ?', aide: 'Du 3 au 19 mars.',
          o: [F('Δt = 19 jours', '19 est la date, pas la durée.'), V('Δt = 16 jours', '19 moins 3, soit deux demi-vies.'), F('Δt = 8,0 jours', 'C’est la demi-vie.')] },
      ],
      retenir: ['Il faut l’activité initiale, la demi-vie et la durée.', 'La date n’est pas une durée.'],
    }) },
  // [TYPES] [COMPARER]
  { id: 'sti2rad-sapp-detecteur', domaine: STI2RAD_DOM, niveau: 1, titre: 'La notice d’un vieux détecteur de fumée',
    construire: () => ({
      enonce: 'Un ancien détecteur de fumée porte : « Américium 241. Rayonnement α. Demi-vie : 432 ans. Activité : 30 kBq en 1990. Masse : 250 g. Diamètre : 10 cm. » On veut comparer son activité d’aujourd’hui à celle de 1990.',
      schema: dessin('detecteur', 'Le détecteur de fumée', { textes: ['américium 241 : α', '30 kBq, demi-vie 432 ans'] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'On compare deux activités.',
          o: [V('Ce que devient l’activité', 'Grandeur en becquerels.'), F('La masse de l’américium', 'La masse du détecteur n’est pas celle de l’américium.'), F('Le diamètre du boîtier', 'Il n’est pas demandé.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'La décroissance dépend de la demi-vie.',
          o: [F('La masse et le diamètre', 'Ils décrivent le boîtier.'), V('La demi-vie et la durée écoulée', 'Environ 34 ans pour 432 ans.'), F('La demi-vie et la masse de 250 g', 'La masse de l’appareil ne joue pas.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la demi-vie ?', aide: 'Elle se note t½.',
          o: [F('t½ = 30 kBq', 'C’est une activité.'), F('t½ = 250 g', 'C’est une masse.'), V('t½ = 432 ans', 'Durée pour diviser l’activité par deux.')] },
      ],
      retenir: ['La demi-vie se compare à la durée écoulée.', 'La masse du boîtier n’est pas une donnée nucléaire.'],
    }) },
];

export const STI2RAD_ANA = [
  // [TYPES]
  { id: 'sti2rad-ana-ecran', domaine: STI2RAD_DOM, titre: 'Un écran pour la manipulatrice',
    enonce: 'Une manipulatrice travaille près d’une source de rayons γ. Elle remplace la feuille de papier placée devant elle par une plaque de plomb.',
    schema: dessin('ecrans', 'La source et les trois écrans'),
    q: 'Que devient le rayonnement qu’elle reçoit ?', options: [
      V('Il diminue', 'Le plomb arrête une grande partie des rayons γ.'), F('Il reste le même', 'Le plomb absorbe bien plus que le papier.'), F('Il augmente', 'Un écran n’ajoute pas de rayons.')],
    justification: { q: 'Que peut-elle faire de plus ?', options: [
      F('travailler dans une pièce noire et froide', 'L’obscurité ne freine pas les rayons γ.'), V('s’éloigner et rester moins longtemps', 'La distance et la durée réduisent la dose.'), F('refroidir la source', 'La température ne change pas l’activité.')] } },
  // [ORIGINE]
  { id: 'sti2rad-ana-granite', domaine: STI2RAD_DOM, titre: 'Du radon dans la maison',
    enonce: 'Une cave creusée dans du granite passe de ventilée à fermée pendant tout l’hiver.',
    schema: dessin('granite', 'La maison et le sol'),
    q: 'Que devient la quantité de radon, gaz radioactif venu du sol, dans la cave ?', options: [
      F('Elle diminue', 'Le gaz ne peut plus sortir.'), F('Elle ne change pas', 'La ventilation évacue le radon.'), V('Elle augmente', 'Le gaz venu du sol s’accumule.')],
    justification: { q: 'Quelle action la limite ?', options: [
      F('peindre tous les murs en blanc brillant', 'La peinture blanche ne retire pas le gaz.'), V('aérer la cave régulièrement', 'L’air renouvelé emporte le radon.'), F('chauffer davantage la cave', 'La chaleur ne supprime pas la radioactivité.')] } },
  // [COMPARER]
  { id: 'sti2rad-ana-courbes', domaine: STI2RAD_DOM, titre: 'Deux courbes d’activité',
    enonce: 'Deux sources X et Y ont la même activité au départ. Au bout du même temps, l’activité de X est divisée par quatre, celle de Y seulement par deux.',
    schema: dessin('courbes', 'Les activités de X et de Y'),
    q: 'Laquelle a la demi-vie la plus longue ?', options: [
      F('La source X', 'X diminue plus vite.'), F('Les deux ont la même', 'Elles ne diminuent pas au même rythme.'), V('La source Y', 'Elle diminue plus lentement.')],
    justification: { q: 'Comment le sait-on ?', options: [
      V('Y met plus de temps à être divisée par deux', 'Sa demi-vie est donc plus longue.'), F('Y avait beaucoup plus de noyaux au tout départ', 'Les activités initiales sont égales.'), F('X est divisée par quatre, donc dure plus', 'Elle diminue au contraire plus vite.')] } },
  // [COMPARER]
  { id: 'sti2rad-ana-bacs', domaine: STI2RAD_DOM, titre: 'Deux poubelles à déchets',
    enonce: 'Un hôpital stocke du technétium 99m (demi-vie 6 h) et du césium 137 (demi-vie 30 ans), à activité égale. Les deux activités changent pendant deux jours.',
    schema: dessin('bacs', 'Les deux poubelles blindées', { textes: ['demi-vie 6 h', 'demi-vie 30 ans'] }),
    q: 'Que devient l’activité de chaque poubelle ?', options: [
      F('Les deux diminuent autant', 'Les demi-vies sont très différentes.'), V('Le technétium chute, le césium non', 'Huit demi-vies pour l’un, presque aucune pour l’autre.'), F('Le césium chute, le technétium non', 'La demi-vie courte diminue vite.')],
    justification: { q: 'Pourquoi ?', options: [
      F('le blindage de plomb arrête la désintégration', 'Le plomb absorbe le rayonnement sans arrêter les noyaux.'), F('les noyaux les plus lourds se désintègrent plus vite', 'La masse ne fixe pas la demi-vie.'), V('deux jours font huit demi-vies de 6 h', 'Il reste moins d’un centième.')] } },
];

export const STI2RAD_VAL = [
  // [ACTIVITE]
  P({ id: 'sti2rad-val-compteur', titre: 'Des désintégrations par minute', plausible: false,
    enonce: 'Un compteur enregistre 600 désintégrations en 1 minute devant une roche. Un élève écrit : « l’activité de la roche est de 600 Bq ».',
    schema: dessin('compteur', 'Le compteur devant la roche', { textes: ['600', '1 min'] }),
    reperes: [['Becquerel', '1 désintégration par seconde'], ['Compteur', 'il compte chaque désintégration détectée']],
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
  P({ id: 'sti2rad-val-deux', titre: 'Plus rien après deux demi-vies', plausible: true,
    enonce: 'Une infirmière range un déchet contenant de l’iode 131, de demi-vie 8 jours. Elle déclare : « dans 16 jours, il restera un quart de l’activité ».',
    schema: dessin('bacs', 'La poubelle blindée d’iode 131', { textes: ['iode 131, demi-vie 8 jours'] }),
    reperes: [['Demi-vie', 'la moitié des noyaux se désintègre'], ['16 jours', '2 demi-vies']],
    estimation: { q: 'Quelle fraction de l’activité reste-t-il après 16 jours ?', aide: 'Divisez par deux, puis encore par deux.', conclusion: 'Après deux demi-vies, il reste un quart de l’activité.', options: [
      F('Aucune', 'La deuxième demi-vie ne fait pas disparaître tout le reste.'),
      F('La moitié', 'Ce serait après 8 jours.'),
      V('Un quart', 'La moitié de la moitié.'),
    ] },
    ver: 'La déclaration est juste : 16 jours font deux demi-vies.',
    q2: 'Que restera-t-il encore 8 jours plus tard ?',
    options: [F('Plus aucune activité du tout', 'L’activité ne disparaît jamais d’un coup.'), V('Un huitième de l’activité', 'Une demi-vie de plus divise encore par deux.'), F('Un quart de l’activité', 'Il y a une demi-vie de plus.')] }),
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
      F('Retirer 6 MBq pour chaque heure écoulée', 'La baisse n’est pas la même à chaque heure.'),
      F('Diviser 1600 par les 24 heures', 'La durée n’est pas un diviseur de l’activité.'),
      V('Diviser quatre fois de suite par deux', 'Une division par demi-vie écoulée.'),
    ] }),
];
