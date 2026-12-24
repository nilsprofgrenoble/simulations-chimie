// Exercices de première STL, biochimie-biologie, « Nutrition » et « Milieu intérieur et homéostasie » (régulation de la glycémie). Préfixe : bbgly-.
// Ils accompagnent la simulation 511 (niveau en préparation) ; qualitatifs : aucun calcul. Contextes et relevés inventés, plausibles.
export const BBGLY_DOM = 'Régulation de la glycémie (1re STL biochimie-biologie)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: BBGLY_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, plus = {}) => ({ type: 'bbGlycemie', titre, ...plus });

export const BBGLY_SIT = [
  { id: 'bbgly-sapp-journee', domaine: BBGLY_DOM, niveau: 1, titre: 'Une journée de mesures',
    construire: () => ({
      enonce: 'Nadia porte pendant 24 heures un capteur de glucose posé sur le bras, qui suit le liquide situé sous la peau. Il enregistre une valeur toutes les cinq minutes. Elle prend son petit déjeuner à 7 h 30, déjeune à 12 h 30 et dîne à 20 h. Le relevé commence à 6 h, au réveil. Le capteur est de couleur blanche.',
      schema: dessin('Le relevé de Nadia', { vue: 'journee' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur suivie', q: 'Que mesure le capteur ?', aide: 'Lisez le nom de l’axe vertical.',
          o: [F('La masse de glucides du repas', 'Elle n’est pas donnée.'), V('Le glucose du liquide qui baigne les cellules', 'Sa concentration est très proche de la glycémie, avec quelques minutes de retard.'), F('La quantité d’insuline présente dans le sang', 'Le capteur ne la mesure pas.')] },
        { id: 'repas', titre: 'Les repas', q: 'Comment repérer les repas sur le relevé ?', aide: 'Que fait la courbe juste après chaque repas ?',
          o: [F('Aux trois valeurs les plus basses de la journée', 'Elles arrivent avant les repas, pas après.'), F('Au moment où la courbe est horizontale', 'C’est le cas une grande partie de la nuit.'), V('Aux trois montées rapides suivies d’une descente', 'Le glucose absorbé fait monter la glycémie.')] },
        { id: 'inutile', titre: 'Le tri', q: 'Quelle information ne sert à rien ici ?', aide: 'Laquelle ne change rien à la lecture du relevé ?',
          o: [V('La couleur du capteur', 'Elle n’agit sur aucune mesure.'), F('L’heure du déjeuner', 'Elle permet de rattacher une bosse à un repas.'), F('L’heure de début du relevé', 'Sans elle, les heures de l’axe seraient inconnues.')] },
      ] }) },
  { id: 'bbgly-sapp-test', domaine: BBGLY_DOM, niveau: 1, titre: 'Le protocole du test',
    construire: () => ({
      enonce: 'Dans un laboratoire d’analyses, une personne arrive à jeun depuis 12 heures. On lui prélève du sang, puis on lui fait boire une solution contenant 75 g de glucose. On prélève à nouveau du sang toutes les 30 minutes pendant 2 heures. La personne reste assise pendant tout le test.',
      schema: dessin('Le test chez un sujet sain', { vue: 'test', sujets: ['sain'], duree: 180 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'but', titre: 'Le but', q: 'Que cherche-t-on à observer ?', aide: 'On suit une grandeur après une perturbation volontaire.',
          o: [F('La vitesse de digestion de l’amidon du repas', 'La boisson ne contient pas d’amidon.'), V('La façon dont la glycémie revient à sa valeur de départ', 'C’est l’efficacité de la régulation.'), F('La masse de glucose avalée', 'Elle est connue : 75 g.')] },
        { id: 'jeun', titre: 'Le jeûne', q: 'Pourquoi la personne doit-elle être à jeun ?', aide: 'Que donnerait un repas pris juste avant ?',
          o: [F('Pour que le glucose bu soit absorbé plus lentement', 'Le jeûne ne change pas la vitesse d’absorption.'), F('Pour que le pancréas cesse de fabriquer de l’insuline', 'Il en libère toujours un peu.'), V('Pour partir d’une glycémie de référence', 'Un repas récent fausserait la valeur de départ.')] },
        { id: 'assise', titre: 'Le repos', q: 'Pourquoi rester assise pendant le test ?', aide: 'Que consomment les muscles quand ils travaillent ?',
          o: [V('Parce qu’un effort ferait consommer du glucose par les muscles', 'La glycémie baisserait pour une autre raison que l’insuline.'), F('Parce que marcher empêcherait le prélèvement de sang', 'Les prélèvements sont espacés de 30 min.'), F('Parce que la position assise augmente la sécrétion d’insuline', 'Rien ne le montre.')] },
      ] }) },
  { id: 'bbgly-sapp-boucle', domaine: BBGLY_DOM, niveau: 1, titre: 'Retrouver les éléments de la boucle',
    construire: () => ({
      enonce: 'Après un repas, la glycémie monte au-dessus de sa valeur habituelle, proche de 1 g/L. Les cellules β des îlots de Langerhans détectent cette hausse et libèrent de l’insuline dans le sang. Le foie, les muscles et le tissu adipeux captent alors le glucose et le mettent en réserve. La glycémie redescend.',
      schema: dessin('La boucle de régulation', { vue: 'boucle' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'reglee', titre: 'La grandeur régulée', q: 'Quelle est la grandeur régulée ?', aide: 'C’est celle que la boucle ramène vers sa valeur de consigne.',
          o: [F('La quantité d’insuline du sang', 'Elle est le message, pas la grandeur régulée.'), F('La masse de glycogène du foie', 'Elle varie, mais elle n’est pas surveillée par le capteur.'), V('La glycémie', 'Sa valeur de consigne est proche de 1 g/L.')] },
        { id: 'capteur', titre: 'Le capteur', q: 'Qui joue le rôle de capteur ?', aide: 'Le capteur détecte l’écart.',
          o: [V('Les cellules β du pancréas', 'Elles mesurent la glycémie du sang qui les traverse.'), F('Le foie', 'Il reçoit le message, il ne le déclenche pas.'), F('L’intestin grêle', 'Il absorbe le glucose, sans le mesurer.')] },
        { id: 'effecteurs', titre: 'Les effecteurs', q: 'Qui sont les effecteurs ?', aide: 'Ce sont les organes qui exécutent la réponse.',
          o: [F('Les cellules β du pancréas', 'Elles émettent le message.'), V('Le foie, les muscles et le tissu adipeux', 'Ils stockent le glucose : c’est la réponse adaptée.'), F('L’insuline', 'C’est le message chimique, pas un organe.')] },
      ] }) },
  { id: 'bbgly-sapp-analyse', domaine: BBGLY_DOM, niveau: 1, titre: 'Un compte rendu d’analyses',
    construire: () => ({
      enonce: 'Sur le compte rendu d’un laboratoire, on lit : « Glycémie à jeun : 1,42 g/L. Valeurs de référence : 0,74 à 1,06 g/L. Prélèvement effectué le 14 mars à 8 h 05, après 12 heures de jeûne. »',
      schema: dessin('Une journée de glycémie normale', { vue: 'journee' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'reference', titre: 'L’intervalle', q: 'Que signifie « valeurs de référence » ?', aide: 'Elles décrivent une population, pas une personne.',
          o: [F('Les valeurs mesurées par ce laboratoire ce jour-là', 'Ce sont des bornes connues à l’avance.'), V('L’intervalle dans lequel se trouve la plupart des personnes en bonne santé', 'On parle aussi d’intervalle physiologique.'), F('Les valeurs au-delà desquelles la personne est en danger immédiat', 'Ce sont des repères, pas des seuils d’urgence.')] },
        { id: 'situer', titre: 'La comparaison', q: 'Où se situe la valeur mesurée ?', aide: 'Comparez 1,42 aux deux bornes.',
          o: [V('Au-dessus de l’intervalle de référence', '1,42 est plus grand que 1,06.'), F('Dans l’intervalle de référence', 'La borne haute est 1,06 g/L.'), F('En dessous de l’intervalle de référence', 'La borne basse est 0,74 g/L.')] },
        { id: 'suite', titre: 'La suite', q: 'Que peut-on conclure de ce seul résultat ?', aide: 'Un diagnostic repose-t-il sur une seule mesure ?',
          o: [F('Que la personne est diabétique, c’est certain', 'Une seule mesure ne suffit pas à conclure.'), F('Que la personne n’a aucun problème de régulation', 'La valeur est pourtant élevée.'), V('Que la glycémie à jeun est élevée et demande d’autres examens', 'Le médecin les prescrit, par exemple un test à 75 g.')] },
      ] }) },
  { id: 'bbgly-sapp-rando', domaine: BBGLY_DOM, niveau: 1, titre: 'Une randonnée sans en-cas',
    construire: () => ({
      enonce: 'Léo part marcher à 9 h après un petit déjeuner léger. Il marche jusqu’à 13 h sans rien manger. Son sac pèse 8 kg. À l’arrivée, sa glycémie est de 0,84 g/L, à peine plus basse qu’au départ, alors que ses muscles ont consommé du glucose pendant quatre heures.',
      schema: dessin('Le corps pendant un jeûne', { vue: 'corps', evenement: 'jeune', instant: 1200 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'consomme', titre: 'Les consommateurs', q: 'Quels organes ont consommé du glucose ?', aide: 'L’un travaille, l’autre consomme en permanence.',
          o: [F('Seuls les muscles', 'Le cerveau consomme aussi, en marchant comme au repos.'), F('Seul le cerveau', 'Les muscles au travail en consomment beaucoup.'), V('Les muscles et le cerveau', 'Le cerveau en consomme environ 5 g par heure.')] },
        { id: 'source', titre: 'La source', q: 'D’où vient le glucose qui a maintenu la glycémie ?', aide: 'Léo n’a rien mangé depuis le matin.',
          o: [V('De la réserve de glycogène du foie', 'Le foie la libère sous l’effet du glucagon.'), F('De l’intestin, qui absorbe les glucides du repas du matin', 'Ce repas est absorbé depuis longtemps.'), F('Des protéines des muscles, transformées en glucose', 'Cela n’arrive qu’après un jeûne bien plus long.')] },
        { id: 'inutile', titre: 'Le tri', q: 'Quelle donnée ne sert pas au raisonnement ?', aide: 'Laquelle ne renseigne ni sur les apports ni sur les consommations ?',
          o: [F('L’heure du départ', 'Elle donne la durée du jeûne.'), V('La masse du sac', 'Elle ne dit rien des échanges de glucose.'), F('La glycémie à l’arrivée', 'C’est le résultat observé.')] },
      ] }) },
  { id: 'bbgly-sapp-hormone', domaine: BBGLY_DOM, niveau: 1, titre: 'Un message dans le sang',
    construire: () => ({
      enonce: 'Les îlots de Langerhans représentent environ 1 % de la masse du pancréas. Leurs cellules libèrent directement dans le sang deux molécules, l’insuline et le glucagon, qui agissent sur des organes éloignés : le foie, les muscles, le tissu adipeux. Le reste du pancréas, lui, déverse des enzymes dans l’intestin grêle par un canal.',
      schema: dessin('Un îlot de Langerhans', { vue: 'ilot', instant: 60 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'hormone', titre: 'Le mot juste', q: 'Comment appelle-t-on l’insuline et le glucagon ?', aide: 'Une molécule libérée dans le sang qui agit à distance.',
          o: [F('Des enzymes', 'Une enzyme accélère une réaction, elle ne porte pas de message.'), V('Des hormones', 'Elles sont libérées dans le sang et agissent à distance.'), F('Des nutriments', 'Ce ne sont pas des aliments absorbés.')] },
        { id: 'endocrine', titre: 'Les deux sécrétions', q: 'Qu’est-ce qui distingue la sécrétion endocrine de l’autre ?', aide: 'Comparez les deux chemins décrits dans le texte.',
          o: [F('Elle est plus rapide', 'Le texte ne compare pas les durées.'), F('Elle concerne des molécules plus grosses', 'Rien dans le texte ne le dit.'), V('Le produit est versé dans le sang, pas dans un canal', 'Les enzymes du pancréas, elles, passent par un canal.')] },
        { id: 'cible', titre: 'Les cibles', q: 'Pourquoi ces hormones agissent-elles sur des organes éloignés ?', aide: 'Qui les transporte ?',
          o: [V('Parce que le sang les transporte dans tout le corps', 'Chaque organe capable de les reconnaître y répond.'), F('Parce que le pancréas touche le foie et les muscles', 'Il n’est pas en contact avec les muscles.'), F('Parce qu’elles sont fabriquées dans chaque organe', 'Elles viennent des îlots du pancréas.')] },
      ] }) },
];

export const BBGLY_ANA = [
  { id: 'bbgly-ana-repas', domaine: BBGLY_DOM, titre: 'Après un repas riche en glucides',
    enonce: 'Une personne en bonne santé prend un repas contenant beaucoup de glucides. On mesure sa glycémie et son insuline pendant les trois heures qui suivent.',
    schema: dessin('Glycémie et hormones après une prise de glucose', { vue: 'hormones', duree: 300 }),
    q: 'Que fait l’insuline du sang pendant la première heure ?', options: [
      F('Elle reste à sa valeur de jeûne', 'La glycémie monte, le pancréas réagit.'), V('Elle augmente nettement', 'Les cellules β répondent à la hausse de la glycémie.'), F('Elle diminue', 'C’est le glucagon qui diminue.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’insuline est apportée par le repas', 'Aucun aliment n’apporte d’insuline.'), F('parce que l’insuline fait monter la glycémie', 'Elle la fait baisser.'), V('parce que les cellules β détectent la hausse', 'Elles libèrent alors l’insuline.')] } },
  { id: 'bbgly-ana-jeune', domaine: BBGLY_DOM, titre: 'Douze heures sans manger',
    enonce: 'Une personne ne mange rien entre 20 h et 8 h le lendemain. Sa glycémie au réveil est de 0,85 g/L, presque la même que la veille au soir.',
    schema: dessin('Le corps pendant un jeûne', { vue: 'corps', evenement: 'jeune', instant: 1200 }),
    q: 'Que devient la réserve de glycogène du foie pendant la nuit ?', options: [
      F('Elle augmente', 'Rien n’arrive de l’intestin.'), F('Elle ne change pas', 'Le cerveau continue pourtant de consommer.'), V('Elle diminue', 'Le foie la transforme en glucose libéré dans le sang.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que le glucagon agit sur le foie', 'C’est lui qui maintient la glycémie.'), F('parce que l’insuline fait sortir le glucose des réserves du foie', 'L’insuline fait l’inverse.'), F('parce que le foie fabrique du glycogène à partir du sang', 'Ce serait une hausse de la réserve.')] } },
  { id: 'bbgly-ana-type1', domaine: BBGLY_DOM, titre: 'Sans insuline',
    enonce: 'Chez une personne atteinte d’un diabète de type 1 non traité, les cellules β ne libèrent plus d’insuline. On lui fait passer le test de charge en glucose.',
    schema: dessin('Test à 75 g chez trois personnes', { vue: 'test', sujets: ['sain', 'type2', 'type1'], duree: 180 }),
    q: 'Que donne sa glycémie deux heures après la prise ?', options: [
      V('Elle reste au-dessus de 2,00 g/L', 'Sans insuline, les organes ne stockent pas le glucose.'), F('Elle redescend sous 1,40 g/L comme chez un sujet sain', 'Il faudrait une réponse hormonale.'), F('Elle descend sous 0,70 g/L', 'Rien ne fait baisser la glycémie ici : sans insuline, le glucose reste dans le sang.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le glucagon manque aussi', 'Le glucagon fait monter la glycémie, il n’explique pas le retour.'), F('parce que le glucose bu n’est pas absorbé par l’intestin', 'Il est absorbé normalement.'), V('parce que le message hormonal n’est plus émis', 'La boucle est coupée au capteur.')] } },
  { id: 'bbgly-ana-injection', domaine: BBGLY_DOM, titre: 'Une injection d’insuline',
    enonce: 'Au laboratoire, on injecte une petite dose d’insuline à un animal à jeun, puis on suit sa glycémie pendant une heure. Aucun aliment ne lui est donné.',
    q: 'Que devient sa glycémie dans les minutes qui suivent ?', options: [
      F('Elle monte', 'C’est l’effet du glucagon.'), V('Elle baisse', 'L’insuline fait entrer le glucose dans les organes.'), F('Elle ne change pas', 'L’hormone agit sur les effecteurs.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que l’insuline fait entrer le glucose dans les organes', 'Il quitte le sang.'), F('parce que l’insuline détruit le glucose présent dans le sang', 'Elle ne le détruit pas, elle le fait stocker.'), F('parce que l’insuline fait sortir le glucose du foie', 'C’est l’effet du glucagon, et il ferait monter la glycémie.')] } },
  { id: 'bbgly-ana-effort', domaine: BBGLY_DOM, titre: 'Une heure de course',
    enonce: 'Une coureuse part pour une heure de course, à jeun depuis le matin. Ses muscles consomment beaucoup plus de glucose que d’habitude. Sa glycémie reste pourtant proche de 0,8 g/L.',
    schema: dessin('Le corps à l’effort', { vue: 'corps', evenement: 'effort', instant: 60 }),
    q: 'Que fait le glucagon pendant l’effort ?', options: [
      F('Il diminue', 'Ce serait le cas si la glycémie montait.'), F('Il reste à sa valeur de repos', 'La glycémie a tendance à baisser.'), V('Il augmente', 'Il fait libérer du glucose par le foie.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’effort augmente la glycémie', 'Les muscles la font plutôt baisser.'), V('parce que les cellules α détectent la baisse', 'Elles libèrent alors le glucagon.'), F('parce que les muscles libèrent du glucagon en travaillant', 'Le glucagon vient du pancréas.')] } },
  { id: 'bbgly-ana-hypo', domaine: BBGLY_DOM, titre: 'Un malaise en fin de match',
    enonce: 'Un joueur n’a rien mangé depuis le matin. Au bout d’une heure de jeu intense, il se sent faible et tremble. Sa glycémie, mesurée au bout du doigt, est de 0,62 g/L.',
    schema: dessin('Le corps à l’effort', { vue: 'corps', evenement: 'effort', instant: 60 }),
    q: 'Comment nomme-t-on cette situation ?', options: [
      F('Une hyperglycémie, car l’effort consomme du glucose', 'Une hyperglycémie est une glycémie trop haute.'), V('Une hypoglycémie', 'La glycémie est descendue sous 0,70 g/L.'), F('Une glycémie dans la zone normale', 'La zone normale commence à 0,70 g/L.')],
    justification: { q: 'Que fait alors le pancréas ?', options: [
      V('les cellules α libèrent du glucagon', 'Il fait libérer du glucose par le foie.'), F('les cellules β libèrent de l’insuline', 'Elle ferait baisser la glycémie encore plus.'), F('il ne libère plus aucune hormone tant que la glycémie est basse', 'La boucle du glucagon est justement active.')] } },
  { id: 'bbgly-ana-urine', domaine: BBGLY_DOM, titre: 'Du glucose dans les urines',
    enonce: 'Chez une personne dont la glycémie dépasse 2,5 g/L depuis plusieurs heures, une bandelette urinaire change de couleur : elle signale du glucose dans l’urine. Chez une personne dont la glycémie reste proche de 1 g/L, la bandelette ne change pas.',
    schema: dessin('Le corps en forte hyperglycémie', { vue: 'corps', qui: 'type1', instant: 10 }),
    q: 'Que se passe-t-il dans le rein quand la glycémie est très élevée ?', options: [
      F('Le rein fabrique du glucose et le rejette', 'Il n’en fabrique pas pour l’éliminer.'), V('Le rein ne récupère plus tout le glucose filtré', 'Au-delà d’un seuil, le reste part dans l’urine.'), F('Le rein laisse passer le glucose dès 1 g/L de glycémie', 'La bandelette resterait alors toujours positive.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que les transporteurs du rein sont saturés', 'Leur nombre limite la quantité récupérée.'), F('parce que l’urine dissout mieux le glucose quand il est concentré', 'La solubilité n’est pas en cause.'), F('parce que l’insuline envoie le glucose vers le rein', 'Elle l’envoie vers le foie, les muscles et le tissu adipeux.')] } },
];

export const BBGLY_VAL = [
  P({ id: 'bbgly-val-constante', titre: '« La glycémie ne bouge jamais »', plausible: false,
    enonce: 'Un élève écrit dans son compte rendu : « La glycémie est une constante du corps : elle vaut 1 g/L à chaque instant de la journée. »',
    schema: dessin('Une journée de glycémie', { vue: 'journee' }),
    reperes: [['Valeur habituelle', 'proche de 1 g/L'], ['Après un repas', 'jusqu’à environ 1,4 g/L']],
    estimation: { q: 'Que fait la glycémie après un repas ?', aide: 'Regardez les bosses du relevé.', conclusion: 'Elle monte, puis revient en deux à trois heures.', options: [
      F('Elle reste exactement à 1 g/L', 'Le relevé montre des bosses.'), V('Elle monte, puis redescend', 'Elle est régulée, pas constante.'), F('Elle descend sous 0,70 g/L', 'Elle reste dans la zone normale.')] },
    ver: 'La glycémie varie autour d’une valeur de consigne : c’est un équilibre dynamique, pas une constante.',
    q2: 'Comment corriger la phrase ?',
    options: [
      F('la glycémie varie au hasard d’une heure à l’autre', 'Ses variations suivent les repas et les besoins.'), V('la glycémie varie, mais elle est ramenée vers 1 g/L', 'C’est l’homéostasie.'), F('la glycémie augmente régulièrement au cours de la journée', 'Elle revient à sa valeur de départ.')] }),
  P({ id: 'bbgly-val-pic', titre: 'Un pic à 3 g/L', plausible: false,
    enonce: 'Un exposé affirme : « Chez une personne en bonne santé, la glycémie atteint 3 g/L une heure après un repas, puis redescend. »',
    schema: dessin('Une journée de glycémie', { vue: 'journee' }),
    reperes: [['Zone normale', 'de 0,70 à 1,40 g/L'], ['Seuil du diabète, 2 h après 75 g de glucose', '2,00 g/L']],
    estimation: { q: 'Quelle valeur la glycémie dépasse-t-elle rarement après un repas ?', aide: 'Comparez aux deux repères.', conclusion: 'Après un repas ordinaire, elle reste en général sous 1,40 g/L ; après 75 g de glucose bus à jeun, elle peut dépasser un peu ce repère pendant une heure.', options: [
      V('1,40 g/L', 'C’est la borne haute de la zone normale.'), F('3,00 g/L', 'Une telle valeur signale une régulation en panne.'), F('0,70 g/L', 'C’est la borne basse.')] },
    ver: '3 g/L est bien au-dessus de la zone normale : cette affirmation ne décrit pas une personne en bonne santé.',
    q2: 'Quelle valeur aurait été plausible ?',
    options: [
      F('0,50 g/L', 'Ce serait une hypoglycémie.'), F('2,20 g/L', 'Cette valeur dépasse le seuil du diabète.'), V('1,30 g/L', 'Elle reste dans la zone normale.')] }),
  P({ id: 'bbgly-val-type2', titre: '« Dans le type 2, il n’y a pas d’insuline »', plausible: false,
    enonce: 'Un élève écrit : « Les deux diabètes se ressemblent : dans le type 1 comme dans le type 2, le pancréas ne fabrique plus d’insuline. »',
    schema: dessin('Test à 75 g chez trois personnes', { vue: 'test', sujets: ['sain', 'type2', 'type1'], duree: 180 }),
    reperes: [['Diabète de type 1', 'cellules β détruites'], ['Diabète de type 2', 'organes peu sensibles à l’insuline']],
    estimation: { q: 'Que trouve-t-on en dosant l’insuline dans un diabète de type 2 ?', aide: 'Le défaut porte-t-il sur le message ou sur les effecteurs ?', conclusion: 'L’insuline est présente, et souvent plus élevée que la normale à jeun.', options: [
      F('Aucune hormone du pancréas, comme dans le type 1', 'Les cellules β des îlots en libèrent toujours.'), F('Du glucagon, mais pas la moindre trace d’insuline', 'Le dosage porte sur l’insuline.'), V('De l’insuline, plus élevée que la normale à jeun', 'Elle reste insuffisante au regard de la glycémie : les organes y répondent mal.')] },
    ver: 'Dans le type 2, l’insuline est présente, mais insuffisante au regard de la glycémie : ce sont les effecteurs qui répondent mal.',
    q2: 'Où la boucle est-elle coupée dans le diabète de type 2 ?',
    options: [
      V('au niveau des effecteurs', 'Ils ne répondent plus assez au message.'), F('au niveau du capteur', 'Les cellules β détectent toujours la glycémie.'), F('au niveau de la grandeur régulée', 'La glycémie reste la grandeur régulée.')] }),
  P({ id: 'bbgly-val-jeune', titre: 'Un jeûne de 24 heures', plausible: false,
    enonce: 'Un article de magazine affirme : « Après 24 heures sans manger, la glycémie tombe à 0,20 g/L : le cerveau n’est plus alimenté. »',
    schema: dessin('Le corps pendant un jeûne', { vue: 'corps', evenement: 'jeune', instant: 1200 }),
    reperes: [['Zone normale', 'de 0,70 à 1,40 g/L'], ['Réserve de glycogène du foie', 'environ 70 g au départ dans ce modèle']],
    estimation: { q: 'Que fait le foie pendant un jeûne ?', aide: 'Regardez le sens de sa flèche et sa réserve.', conclusion: 'Il libère du glucose dans le sang.', options: [
      F('Il stocke le glucose du sang', 'C’est son rôle après un repas.'), V('Il libère du glucose dans le sang', 'Il puise dans son glycogène, puis en fabrique.'), F('Il ne fait rien tant que la personne ne mange pas', 'La glycémie s’effondrerait.')] },
    ver: 'La glycémie baisse un peu, mais elle reste proche de 0,8 g/L : la régulation tient.',
    q2: 'Qu’observe-t-on réellement après 24 heures de jeûne ?',
    options: [
      F('une glycémie supérieure à 1,40 g/L, comme après un repas', 'Rien n’est apporté par l’intestin.'), V('une glycémie un peu plus basse et un foie très entamé', 'C’est ce que montre le modèle.'), F('une glycémie proche de zéro', 'Le corps ne le permet pas.')] }),
  P({ id: 'bbgly-val-retroaction', titre: 'Le sens de la réponse', plausible: false,
    enonce: 'Dans un devoir, on lit : « Quand la glycémie monte, l’insuline la fait monter encore : la boucle amplifie l’écart, c’est une rétroaction. »',
    schema: dessin('La boucle de régulation', { vue: 'boucle' }),
    reperes: [['Rétroaction négative', 'la réponse diminue l’écart'], ['Rétroaction positive', 'la réponse amplifie l’écart']],
    estimation: { q: 'Que fait la glycémie après la libération d’insuline ?', aide: 'Suivez la boucle jusqu’à la case « réponse ».', conclusion: 'Elle baisse : l’écart diminue.', options: [
      V('Elle baisse', 'Le glucose entre dans les organes.'), F('Elle monte encore', 'Ce serait une boucle emballée.'), F('Elle reste à sa valeur haute', 'La réponse aurait alors aucun effet.')] },
    ver: 'La réponse diminue l’écart : la rétroaction est négative.',
    q2: 'Comment corriger la phrase ?',
    options: [
      F('l’insuline amplifie l’écart, c’est une rétroaction positive', 'C’est justement l’erreur.'), F('l’insuline supprime la valeur de consigne', 'La valeur de consigne ne change pas.'), V('c’est une rétroaction négative', 'L’écart diminue.')] }),
  P({ id: 'bbgly-val-diag', titre: 'Lire un test de charge', plausible: true,
    enonce: 'Après un test à 75 g de glucose, une personne a 1,38 g/L à jeun et 2,35 g/L deux heures plus tard. Le compte rendu indique : « Résultat compatible avec un diabète ; un second examen est nécessaire. »',
    schema: dessin('Test à 75 g chez trois personnes', { vue: 'test', sujets: ['sain', 'type2', 'type1'], duree: 180 }),
    reperes: [['Seuil à jeun', '1,26 g/L'], ['Seuil 2 h après la prise', '2,00 g/L']],
    estimation: { q: 'Comment les deux valeurs se placent-elles par rapport aux seuils ?', aide: 'Comparez chaque valeur à son propre seuil.', conclusion: 'Les deux sont au-dessus.', options: [
      F('Les deux sont en dessous', '1,38 dépasse déjà 1,26.'), V('Les deux sont au-dessus', 'À jeun comme à 2 h.'), F('Seule celle de 2 h est au-dessus', 'Celle à jeun l’est aussi.')] },
    ver: 'Les deux valeurs dépassent les seuils, et un diagnostic demande bien un second examen.',
    q2: 'Quel examen permettrait de distinguer les deux types de diabète ?',
    options: [
      F('une nouvelle mesure de la glycémie à jeun', 'Elle est haute dans les deux cas.'), F('une mesure de la masse corporelle', 'Elle ne renseigne pas sur l’insuline.'), V('un dosage de l’insuline du sang', 'Presque nulle dans le type 1, présente dans le type 2.')] }),
];
