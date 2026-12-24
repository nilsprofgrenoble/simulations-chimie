// Exercices de terminale STI2D, chapitre « L'énergie et ses enjeux ». Préfixe : sti2enj-.
// Ils accompagnent la simulation 496 ; les S'APP ne calculent jamais.
export const STI2ENJ_DOM = 'L’énergie et ses enjeux (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2ENJ_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Enj', vue, titre, ...plus });

export const STI2ENJ_SIT = [
  { id: 'sti2enj-sapp-drone', domaine: STI2ENJ_DOM, niveau: 1, titre: 'L’autonomie d’un drone',
    construire: () => ({
      enonce: 'Un drone de 900 g filme un chantier à 40 m de haut. Sa batterie stocke 77 Wh et il demande en moyenne 150 W en vol. Le pilote veut savoir combien de temps il peut rester en l’air.',
      schema: dessin('reversible', 'La batterie et le moteur', { sens: 1 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur le pilote cherche-t-il ?', aide: 'La question porte sur le temps de vol.',
          o: [V('La durée de fonctionnement', 'C’est le temps de vol possible.'), F('La hauteur maximale', 'Elle est déjà donnée.'), F('La masse de la batterie', 'La masse n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut l’énergie disponible et le rythme de dépense.',
          o: [F('900 g et 40 m', 'Ces données ne servent pas.'), V('77 Wh et 150 W', 'L’énergie stockée et la puissance demandée.'), F('77 Wh et 900 g', 'La masse ne sert pas ici.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que représente la valeur 77 Wh ?', aide: 'Regardez son unité.',
          o: [F('La puissance des moteurs', 'La puissance s’exprime en watts.'), F('La durée maximale du vol', 'Une durée s’exprime en heures.'), V('L’énergie de la batterie', 'Le wattheure est une unité d’énergie.')] },
      ] }) },
  { id: 'sti2enj-sapp-releve', domaine: STI2ENJ_DOM, niveau: 1, titre: 'Le relevé d’un atelier',
    construire: () => ({
      enonce: 'Un atelier de 60 m² possède un compteur qui note la puissance toutes les 10 minutes pendant la journée. L’abonnement coûte 30 € par mois. Le responsable veut connaître l’énergie consommée en une journée à partir de ce tableau.',
      schema: dessin('courbe', 'La puissance relevée', { k: 'four' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur le responsable veut-il obtenir ?', aide: 'Elle se lit sur la facture en kilowattheures.',
          o: [F('La puissance de l’abonnement', 'Ce n’est pas ce qui est demandé.'), V('L’énergie consommée sur la journée', 'Elle se mesure en kWh.'), F('La surface de l’atelier', 'Elle est déjà connue.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle information est utile ?', aide: 'Il faut la puissance et la durée de chaque relevé.',
          o: [V('Les puissances relevées', 'Elles donnent l’énergie de chaque intervalle.'), F('Le prix de 30 € par mois', 'Un prix ne donne pas l’énergie.'), F('La surface de 60 m²', 'Elle ne sert pas au calcul.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Sur un graphique, que représente l’énergie cherchée ?', aide: 'Pensez à la puissance multipliée par la durée.',
          o: [F('La valeur la plus haute de la courbe', 'C’est la puissance maximale.'), F('La pente de la courbe de puissance', 'Elle indique une variation.'), V('L’aire sous la courbe de puissance', 'On additionne des rectangles.')] },
      ] }) },
];

export const STI2ENJ_ANA = [
  { id: 'sti2enj-ana-batterie', domaine: STI2ENJ_DOM, titre: 'Une batterie plus grosse',
    enonce: 'On remplace la batterie par une batterie qui stocke deux fois plus d’énergie, pour le même appareil.',
    schema: dessin('reversible', 'Batterie et moteur', { sens: 1 }),
    q: 'Que devient la durée de fonctionnement ?', options: [
      F('Elle ne change pas', 'La durée dépend de l’énergie stockée.'), V('Elle est doublée', 'Δt = E divisée par P.'), F('Elle est divisée par deux', 'Plus d’énergie permet de durer plus longtemps.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la puissance de l’appareil double', 'La puissance ne change pas.'), F('parce que le rendement du moteur double', 'Le rendement ne dépend pas de la batterie.'), V('parce que la durée est proportionnelle à E', 'À puissance égale, Δt suit E.')] } },
  { id: 'sti2enj-ana-puissance', domaine: STI2ENJ_DOM, titre: 'Rouler plus vite',
    enonce: 'La puissance demandée à la batterie d’un vélo passe de 150 W à 300 W, avec la même batterie.',
    schema: dessin('courbe', 'Puissance au cours du trajet', { k: 'velo' }),
    q: 'Que devient l’autonomie en durée ?', options: [
      V('Elle est divisée par deux', 'Δt = E divisée par P.'), F('Elle reste la même', 'La puissance a changé.'), F('Elle augmente de moitié', 'Une puissance plus grande vide plus vite.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’énergie stockée augmente', 'La batterie est la même.'), V('parce que la même énergie part deux fois plus vite', 'La puissance est le rythme de la dépense.'), F('parce que la tension de la batterie devient deux fois plus grande', 'Elle ne change pas.')] } },
  { id: 'sti2enj-ana-pente', domaine: STI2ENJ_DOM, titre: 'Une courbe qui s’aplatit',
    enonce: 'Sur la courbe E(t), la pente diminue au cours du temps.',
    schema: dessin('energie', 'Énergie au cours du temps', { k: 'moteur', t: 40, dt: 5 }),
    q: 'Que devient la puissance fournie ?', options: [
      F('Elle augmente', 'C’est la pente qui donne la puissance.'), F('Elle reste constante', 'La pente change.'), V('Elle diminue', 'La puissance est la pente de E(t).')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que la puissance est la dérivée de E', 'Une pente plus faible, une puissance plus faible.'), F('parce que l’énergie totale diminue', 'E continue d’augmenter.'), F('parce que la durée devient négative', 'Le temps avance toujours.')] } },
  { id: 'sti2enj-ana-descente', domaine: STI2ENJ_DOM, titre: 'Dans la descente',
    enonce: 'Dans une longue descente, le moteur fonctionne en générateur : la puissance demandée à la batterie passe de positive à négative.',
    schema: dessin('courbe', 'Puissance au cours du trajet', { k: 'velo' }),
    q: 'Que devient l’énergie stockée dans la batterie ?', options: [
      F('Elle diminue plus vite', 'La puissance négative recharge.'), V('Elle augmente', 'La batterie reçoit de l’énergie.'), F('Elle ne change pas du tout', 'Une puissance non nulle modifie E.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le moteur crée de l’énergie', 'Aucun appareil ne crée de l’énergie.'), F('parce que la descente annule les pertes', 'Il reste des pertes.'), V('parce que la conversion est réversible', 'La machine convertit dans les deux sens.')] } },
];

export const STI2ENJ_VAL = [
  P({ id: 'sti2enj-val-trajet', titre: 'L’énergie d’un trajet', plausible: true,
    enonce: 'Un appareil demande 200 W pendant 30 min. Un élève annonce une énergie de 100 Wh.',
    schema: dessin('courbe', 'La puissance de l’appareil', { perso: { nom: 'l’appareil', min: 0, max: 260, pts: [[0, 200], [30, 200]] } }),
    reperes: [['Un téléphone chargé', 'une quinzaine de Wh'], ['Une batterie de vélo', 'quelques centaines de Wh']],
    estimation: { q: 'Quel ordre de grandeur pour l’énergie ?', aide: 'La durée doit être en heures.', conclusion: '200 W pendant 0,5 h donne 100 Wh.', options: [
      F('Environ 6 000 Wh', 'La durée a été gardée en minutes.'), V('Environ 100 Wh', '200 W pendant une demi-heure.'), F('Environ 1 Wh', 'C’est beaucoup trop petit.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi faut-il exprimer la durée en heures ?',
    options: [
      F('pour obtenir le résultat en watts', 'On cherche une énergie.'), V('pour obtenir des wattheures', 'W × h donne des Wh.'), F('parce que les minutes sont interdites', 'On peut les convertir.')] }),
  P({ id: 'sti2enj-val-drone', titre: 'Un drone endurant', plausible: false,
    enonce: 'Un drone avec une batterie de 77 Wh demande 150 W en vol. Un élève annonce qu’il peut voler 116 h.',
    schema: dessin('reversible', 'Batterie et moteurs', { sens: 1 }),
    reperes: [['Drone de loisir courant', 'moins d’une heure de vol'], ['Une journée', '24 h']],
    estimation: { q: 'Quelle durée peut-on attendre ?', aide: 'Comparez l’énergie stockée et la puissance.', conclusion: '77 Wh divisés par 150 W donnent environ 0,5 h.', options: [
      V('Environ 0,5 h', 'Une demi-heure de vol.'), F('Environ 10 h', 'C’est beaucoup trop long.'), F('Environ 1 min', 'C’est beaucoup trop court.')] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur peut donner ce résultat ?',
    options: [
      F('il a confondu la puissance du drone et la tension de sa batterie', 'La tension n’intervient pas ici.'), F('il a pris l’énergie de la batterie en kilowattheures', 'Le résultat serait encore plus petit.'), V('il a multiplié l’énergie par 1,5 au lieu de diviser', '77 × 1,5 donne environ 116 : il fallait diviser.')] }),
  P({ id: 'sti2enj-val-moteur', titre: 'Un moteur trop efficace', plausible: false,
    enonce: 'Un moteur absorbe 250 W. Un élève annonce qu’il fournit 300 W utiles.',
    schema: dessin('reversible', 'La machine', { sens: 1 }),
    reperes: [['Pertes d’un moteur', 'toujours de la chaleur'], ['Moteur électrique courant', 'il chauffe en fonctionnant']],
    estimation: { q: 'Quelle puissance utile peut-on attendre ?', aide: 'Un convertisseur ne crée pas d’énergie.', conclusion: 'La puissance utile est inférieure à la puissance absorbée, environ 200 W.', options: [
      V('Environ 200 W', 'Un rendement de 80 %.'), F('Environ 250 W', 'Il faudrait un rendement de 100 %.'), F('Environ 1 000 W', 'Quatre fois plus que ce qui est absorbé.')] },
    ver: 'La valeur annoncée dépasse la puissance absorbée.',
    q2: 'Quelle erreur commet l’élève ?',
    options: [
      F('il a oublié la couleur du moteur', 'La couleur ne compte pas.'), F('il a mesuré la durée en secondes', 'La durée n’intervient pas.'), V('il a oublié la conservation de l’énergie', 'On ne fournit pas plus qu’on ne reçoit.')] }),
];
