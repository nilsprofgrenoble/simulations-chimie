// Exercices de première STI2D, chapitre « L’énergie et ses enjeux » (TP énergie et rendement). Préfixe : sti1tr-.
// Ils accompagnent la simulation 505 ; les S'APP ne calculent jamais.
export const STI1TR_DOM = 'TP énergie et rendement (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1TR_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, plus = {}) => ({ type: 'sti1Tr', titre, ...plus });

export const STI1TR_SIT = [
  { id: 'sti1tr-sapp-grue', domaine: STI1TR_DOM, niveau: 1, titre: 'La grue de la maquette',
    construire: () => ({
      enonce: 'Des élèves alimentent sous 6 V la grue d’une maquette. Elle pèse 850 g et monte une caisse de 150 g sur 60 cm. Ils veulent le rendement du moteur et mesurent déjà l’intensité.',
      schema: dessin('Le moteur de la grue'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherchent-ils ?', aide: 'C’est un rapport entre deux énergies.',
          o: [V('La part d’énergie utile', 'C’est le rendement.'), F('La masse de la grue', 'Elle n’est pas utile.'), F('La tension du générateur', 'Elle est donnée.')] },
        { id: 'manque', titre: 'La mesure oubliée', q: 'Que faut-il encore mesurer ?', aide: 'Une énergie électrique a besoin d’une durée.',
          o: [V('La durée de la montée', 'E = U × I × t.'), F('La température de la salle', 'Elle n’intervient pas.'), F('La longueur des fils', 'Elle n’intervient pas.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'L’énergie utile concerne ce qui est monté.',
          o: [F('La masse de la caisse, 150 g', 'Elle donne l’énergie utile.'), V('La masse de la grue, 850 g', 'La grue ne monte pas.'), F('La hauteur de 60 cm', 'Elle donne l’énergie utile.')] },
      ] }) },
  { id: 'sti1tr-sapp-bouilloire', domaine: STI1TR_DOM, niveau: 1, titre: 'La bouilloire de la salle des profs',
    construire: () => ({
      enonce: 'Une bouilloire de 2 200 W chauffe 1,0 L d’eau prise à 18 °C jusqu’à 100 °C. Elle pèse 900 g. On cherche son rendement avec un joulemètre.',
      schema: dessin('La bouilloire sur le joulemètre', { objet: 'bouilloire' }),
      etapes: [
        { id: 'grandeur', titre: 'L’énergie utile', q: 'Quelle est l’énergie utile ?', aide: 'À quoi sert la bouilloire ?',
          o: [V('La chaleur reçue par l’eau', 'C’est le but.'), F('La chaleur perdue par la paroi', 'C’est une perte.'), F('L’énergie lue au joulemètre', 'C’est l’énergie reçue.')] },
        { id: 'lire', titre: 'L’énergie reçue', q: 'Qui la mesure ?', aide: 'Il est branché entre la prise et la bouilloire.',
          o: [F('Le thermomètre', 'Il mesure la température.'), V('Le joulemètre', 'Il mesure l’énergie électrique.'), F('La balance', 'Elle mesure une masse.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas au calcul de Q ?', aide: 'Q ne dépend que de l’eau.',
          o: [F('Le volume d’eau, 1,0 L', 'Il donne la masse d’eau.'), F('Les deux températures', 'Elles donnent Δθ.'), V('La masse de la bouilloire', 'Elle n’est pas de l’eau.')] },
      ] }) },
];

export const STI1TR_ANA = [
  { id: 'sti1tr-ana-amperemetre', domaine: STI1TR_DOM, titre: 'L’ampèremètre mal placé',
    enonce: 'Un élève branche l’ampèremètre en dérivation aux bornes du moteur.',
    schema: dessin('Le montage attendu'),
    q: 'Que risque-t-il ?', options: [
      F('Il lira la tension', 'Un ampèremètre ne mesure pas une tension.'), V('Un courant très fort', 'L’ampèremètre court-circuite le moteur.'), F('Rien ne change', 'Il faut le brancher en série.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce qu’il oppose une très grande résistance', 'C’est le voltmètre qui a une grande résistance.'), F('parce qu’il mesure mal quand le moteur tourne', 'Le problème est électrique, pas mécanique.'), V('parce que sa résistance est presque nulle', 'Il forme un court-circuit.')] } },
  { id: 'sti1tr-ana-hauteur', domaine: STI1TR_DOM, titre: 'Monter deux fois plus haut',
    enonce: 'Le moteur monte la même masse deux fois plus haut, au même régime.',
    schema: dessin('Le moteur et sa masse'),
    q: 'Que devient le rendement ?', options: [
      V('Il ne change presque pas', 'Les deux énergies doublent.'), F('Il est multiplié par deux', 'L’énergie reçue double aussi.'), F('Il est divisé par deux', 'L’énergie utile double.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension du générateur double avec la hauteur', 'La tension ne change pas.'), V('parce que la durée, donc l’énergie reçue, double aussi', 'Le rapport reste le même.'), F('parce que la masse soulevée devient deux fois plus lourde', 'La masse est la même.')] } },
  { id: 'sti1tr-ana-frottement', domaine: STI1TR_DOM, titre: 'Une poulie grippée',
    enonce: 'La poulie frotte davantage, sans changer la masse ni la hauteur.',
    schema: dessin('La poulie et la masse'),
    q: 'Que devient le rendement ?', options: [
      F('Il augmente', 'Plus de frottement fait plus de pertes.'), V('Il diminue', 'Plus d’énergie devient chaleur.'), F('Il reste le même', 'Les pertes ont changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’énergie utile augmente avec la force de frottement', 'm g h ne change pas.'), F('parce que l’énergie se perd et disparaît de la salle', 'Elle se conserve sous forme de chaleur.'), V('parce qu’il faut plus d’énergie reçue pour la même utile', 'La part perdue grandit.')] } },
  { id: 'sti1tr-ana-chrono', domaine: STI1TR_DOM, titre: 'Un chronomètre en retard',
    enonce: 'L’élève arrête le chronomètre nettement après l’arrivée de la masse.',
    schema: dessin('Le montage chronométré'),
    q: 'Que devient le rendement calculé ?', options: [
      V('Il est trop petit', 'La durée est trop grande, donc l’énergie reçue aussi.'), F('Il est trop grand', 'Une durée trop longue augmente l’énergie reçue.'), F('Il reste juste', 'La durée entre dans le calcul.')],
    justification: { q: 'Comment l’éviter ?', options: [
      F('en choisissant une masse beaucoup plus lourde au départ', 'Cela ne corrige pas la lecture.'), F('en gardant seulement la mesure la plus courte', 'Elle n’est pas forcément juste.'), V('en répétant la mesure et en prenant la moyenne', 'Les écarts de réaction se compensent.')] } },
];

export const STI1TR_VAL = [
  P({ id: 'sti1tr-val-plus', titre: 'Un rendement de 140 %', plausible: false,
    enonce: 'Un groupe annonce un rendement de 140 % pour son moteur.',
    schema: dessin('Le moteur'),
    reperes: [['Énergie reçue par un petit moteur', 'quelques joules'], ['Rendement d’un petit moteur', '20 à 40 %']],
    estimation: { q: 'Quel est le rendement maximal possible ?', aide: 'L’énergie se conserve.', conclusion: 'Un rendement ne dépasse jamais 100 %.', options: [
      V('100 %', 'On ne fournit pas plus qu’on ne reçoit.'), F('200 %', 'Cela créerait de l’énergie.'), F('Aucune limite', 'L’énergie se conserve.')] },
    ver: 'La valeur est impossible.',
    q2: 'Quelle erreur est probable ?',
    options: [
      V('les deux énergies ont été inversées dans le rapport', 'On a fait reçue divisée par utile.'), F('la poulie était trop bien huilée pendant l’essai', 'Même sans frottement, on reste sous 100 %.'), F('le générateur a donné plus de tension que prévu', 'Cela augmente l’énergie reçue.')] }),
  P({ id: 'sti1tr-val-tiers', titre: 'Un tiers', plausible: true,
    enonce: 'Un groupe trouve un rendement de 34 % pour le petit moteur de la maquette.',
    schema: dessin('Le moteur'),
    reperes: [['Petit moteur de laboratoire', '20 à 40 %'], ['Gros moteur industriel', 'plus de 85 %']],
    estimation: { q: 'Que fait le moteur du reste de l’énergie ?', aide: 'L’énergie se conserve.', conclusion: '66 % deviennent surtout de la chaleur.', options: [
      F('Il la détruit', 'L’énergie ne se détruit pas.'), V('De la chaleur, surtout', 'Effet Joule et frottements.'), F('Il la rend au générateur', 'Le générateur ne la récupère pas.')] },
    ver: 'La valeur est plausible pour un petit moteur.',
    q2: 'Comment rendre la mesure plus fiable ?',
    options: [
      F('en changeant de moteur à chaque nouvel essai', 'On ne mesurerait plus le même objet.'), F('en ne relevant que la plus grande des durées', 'Ce serait biaisé.'), V('en répétant l’essai et en faisant la moyenne', 'La dispersion se réduit.')] }),
  P({ id: 'sti1tr-val-grand', titre: 'Mille joules', plausible: false,
    enonce: 'Un groupe annonce 1 570 J d’énergie utile pour une masse de 200 g montée de 80 cm.',
    schema: dessin('La masse montée'),
    reperes: [['Énergie utile', 'm × g × h'], ['g', '9,81 N·kg⁻¹']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: '200 g = 0,2 kg.', conclusion: '0,2 × 10 × 0,8 donne environ 1,6 J.', options: [
      V('Environ 1,6 J', '0,2 × 10 × 0,8.'), F('Environ 160 J', 'Il faudrait 20 kg.'), F('Environ 1 600 J', 'La masse serait en grammes.')] },
    ver: 'La valeur est mille fois trop grande.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('la hauteur a été comptée deux fois de suite', 'L’erreur serait de 2.'), V('la masse a été laissée en grammes dans le calcul', 'On trouve mille fois trop.'), F('le chronomètre a été déclenché trop tard', 'Il ne sert pas à l’énergie utile.')] }),
];
