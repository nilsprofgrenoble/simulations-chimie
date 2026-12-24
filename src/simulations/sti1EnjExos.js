// Exercices de première STI2D, chapitre « L'énergie et ses enjeux ». Préfixe : sti1enj-.
// Ils accompagnent la simulation 495 ; les S'APP ne calculent jamais.
export const STI1ENJ_DOM = 'L’énergie et ses enjeux (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1ENJ_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Enj', vue, titre, ...plus });

export const STI1ENJ_SIT = [
  { id: 'sti1enj-sapp-toit', domaine: STI1ENJ_DOM, niveau: 1, titre: 'Le panneau sur le toit',
    construire: () => ({
      enonce: 'Une famille veut poser un panneau sur son toit. En plein soleil, il reçoit 1 000 W et fournit 200 W électriques. Il mesure 1,7 m de long et coûte 150 €. La famille veut savoir quelle part de l’énergie reçue est vraiment utilisée.',
      schema: dessin('flux', 'Le panneau au soleil', { k: 'panneau', Pin: 1000, chiffres: true, pertes: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur la famille cherche-t-elle ?', aide: 'On compare ce qui sort à ce qui entre.',
          o: [F('La puissance du Soleil entier', 'Elle n’est ni donnée ni demandée.'), V('Le rendement du panneau', 'C’est la part utile de l’énergie reçue.'), F('Le prix d’un kilowattheure', 'Le prix ne dit rien de la part utilisée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut ce qui entre et ce qui sort.',
          o: [F('1,7 m et 150 €', 'La longueur et le prix ne servent pas.'), F('1 000 W et 150 €', 'Le prix ne sert pas.'), V('1 000 W et 200 W', 'La puissance reçue et la puissance fournie.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que représente la valeur 1 000 W ?', aide: 'Regardez d’où vient cette puissance.',
          o: [V('La puissance reçue du Soleil', 'C’est l’entrée du convertisseur.'), F('La puissance utile fournie', 'La puissance utile est de 200 W.'), F('La puissance perdue en chaleur', 'La perte n’est pas donnée dans l’énoncé.')] },
      ] }) },
  { id: 'sti1enj-sapp-bus', domaine: STI1ENJ_DOM, niveau: 1, titre: 'L’autonomie d’un bus',
    construire: () => ({
      enonce: 'Un bus électrique de 12 m transporte 40 personnes. Sa batterie stocke 300 kWh et son moteur demande en moyenne 100 kW. La société de transport veut savoir combien de temps il peut rouler avant de recharger.',
      schema: dessin('duree', 'Le bus et sa batterie', { k: 'voiture', nom: 'bus', P: 100000, h: 3, chercheH: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur la société veut-elle connaître ?', aide: 'La question porte sur le temps de parcours.',
          o: [V('La durée de fonctionnement', 'C’est le temps avant la recharge.'), F('Le nombre de passagers', 'Il est déjà connu.'), F('La longueur du trajet', 'On demande un temps, pas une distance.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut l’énergie disponible et le rythme auquel on la dépense.',
          o: [F('12 m et 40 personnes', 'Ces données ne servent pas ici.'), V('300 kWh et 100 kW', 'L’énergie stockée et la puissance demandée.'), F('300 kWh et 40 personnes', 'Le nombre de personnes ne sert pas.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que représente la valeur 300 kWh ?', aide: 'Regardez son unité.',
          o: [F('La puissance du moteur', 'La puissance s’exprime en kW.'), F('La durée complète d’une recharge', 'Une durée s’exprime en heures.'), V('L’énergie que stocke la batterie', 'Le kWh est une unité d’énergie.')] },
      ] }) },
];

export const STI1ENJ_ANA = [
  { id: 'sti1enj-ana-duree', domaine: STI1ENJ_DOM, titre: 'Chauffer plus longtemps',
    enonce: 'La durée de fonctionnement d’un radiateur passe de 2 h à 4 h, à la même puissance.',
    schema: dessin('duree', 'Le radiateur', { k: 'radiateur', nom: 'radiateur', P: 2000, h: 2 }),
    q: 'Que devient l’énergie consommée ?', options: [
      F('Elle ne change pas', 'La durée intervient dans l’énergie.'), V('Elle est doublée', 'E = P × Δt, et Δt double.'), F('Elle est divisée par deux', 'Plus longtemps, on consomme plus.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la puissance du radiateur double', 'La puissance est la même.'), F('parce que la tension du réseau augmente beaucoup', 'La tension ne change pas.'), V('parce que l’énergie est proportionnelle à Δt', 'À puissance égale, E suit la durée.')] } },
  { id: 'sti1enj-ana-led', domaine: STI1ENJ_DOM, titre: 'Changer d’ampoule',
    enonce: 'On remplace une ampoule de 60 W par une ampoule à DEL de 9 W, allumée aussi longtemps.',
    schema: dessin('usages', 'Des objets qui utilisent l’énergie'),
    q: 'Que devient l’énergie consommée ?', options: [
      V('Elle diminue beaucoup', 'La puissance est bien plus faible.'), F('Elle reste la même', 'La puissance a changé.'), F('Elle augmente un peu avec le temps', 'La puissance est plus petite, pas plus grande.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la durée d’allumage diminue', 'La durée est la même.'), V('parce que la puissance demandée est plus faible', 'E = P × Δt avec la même durée.'), F('parce qu’une ampoule à DEL ne consomme aucune énergie', 'Toute lampe allumée consomme.')] } },
  { id: 'sti1enj-ana-rendement', domaine: STI1ENJ_DOM, titre: 'Un meilleur moteur',
    enonce: 'On remplace un moteur de rendement 0,6 par un moteur de rendement 0,9, pour la même énergie utile.',
    schema: dessin('flux', 'Le moteur', { k: 'moteur', Pin: 1000 }),
    q: 'Que devient l’énergie reçue par le moteur ?', options: [
      F('Elle augmente beaucoup', 'Un meilleur rendement demande moins.'), F('Elle ne change pas', 'Le rendement lie l’utile et le reçu.'), V('Elle diminue', 'Il faut moins d’énergie pour le même résultat.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce qu’une plus grande part est utile', 'Les pertes sont plus petites.'), F('parce que le moteur crée de l’énergie', 'Aucun appareil ne crée de l’énergie.'), F('parce que la source devient renouvelable', 'Le rendement ne change pas la source.')] } },
  { id: 'sti1enj-ana-chaine', domaine: STI1ENJ_DOM, titre: 'Un convertisseur de plus',
    enonce: 'On ajoute à la suite d’une chaîne un convertisseur de rendement 0,8.',
    schema: dessin('chaine', 'Une chaîne', { eta1: 0.9, eta2: 0.8 }),
    q: 'Que devient le rendement global de la chaîne ?', options: [
      F('Il augmente de 0,8', 'Les rendements ne s’additionnent pas.'), V('Il devient plus faible', 'On le multiplie par un nombre inférieur à 1.'), F('Il reste le même', 'Chaque conversion a des pertes.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’énergie disparaît dans les fils', 'L’énergie ne disparaît pas.'), V('parce que chaque conversion fait des pertes', 'Le rendement global est un produit.'), F('parce que la puissance reçue est plus forte', 'Elle ne dépend pas de la chaîne.')] } },
];

export const STI1ENJ_VAL = [
  P({ id: 'sti1enj-val-radiateur', titre: 'La consommation d’un radiateur', plausible: true,
    enonce: 'Un radiateur de 2 000 W fonctionne pendant 3 h. Un élève annonce une énergie consommée de 6 kWh.',
    schema: dessin('duree', 'Le radiateur', { k: 'radiateur', nom: 'radiateur', P: 2000, h: 3 }),
    reperes: [['Réfrigérateur sur une journée', 'environ 1 kWh'], ['Un logement sur une journée', 'une dizaine de kWh']],
    estimation: { q: 'Quel ordre de grandeur pour l’énergie ?', aide: 'Passez la puissance en kilowatts.', conclusion: '2 kW pendant 3 h donne 6 kWh.', options: [
      F('Environ 0,6 kWh', 'C’est dix fois trop petit.'), V('Environ 6 kWh', 'On obtient bien 6 kWh.'), F('Environ 6 000 kWh', 'C’est mille fois trop grand.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi l’unité kWh convient-elle ici ?',
    options: [
      F('elle mesure une puissance instantanée', 'Le kWh est une unité d’énergie.'), V('elle vient d’une puissance multipliée par un temps', 'kW × h donne des kWh.'), F('elle indique la température atteinte dans toute la pièce', 'Ce n’est pas une température.')] }),
  P({ id: 'sti1enj-val-panneau', titre: 'Un panneau très généreux', plausible: false,
    enonce: 'Un panneau reçoit 1 000 W du Soleil. Un élève annonce qu’il fournit 1 200 W électriques.',
    schema: dessin('flux', 'Le panneau', { k: 'panneau', Pin: 1000, formes: false }),
    reperes: [['Ciel couvert', 'bien moins de lumière qu’en plein soleil'], ['Panneau courant', 'une part modeste de ce qu’il reçoit']],
    estimation: { q: 'Quelle puissance fournie peut-on attendre ?', aide: 'Un convertisseur ne crée pas d’énergie.', conclusion: 'Environ 200 W : la puissance fournie reste inférieure à la puissance reçue.', options: [
      V('Environ 200 W', 'Une partie seulement de la puissance reçue.'), F('Environ 1 000 W', 'Il faudrait un rendement de 100 %, sans aucune perte.'), F('Environ 2 000 W', 'Plus que ce qui est reçu.')] },
    ver: 'La valeur annoncée dépasse la puissance reçue.',
    q2: 'Quelle erreur commet l’élève ?',
    options: [
      F('il a oublié la couleur du panneau', 'La couleur n’est pas en cause.'), F('il a confondu la puissance en watts et la tension en volts', 'Les unités utilisées sont bien des watts.'), V('il a oublié que l’énergie se conserve', 'On ne peut pas fournir plus qu’on ne reçoit.')] }),
  P({ id: 'sti1enj-val-velo', titre: 'La batterie du vélo', plausible: false,
    enonce: 'Une batterie de 500 Wh alimente un moteur de 250 W. Un élève annonce qu’elle tiendra 125 000 h.',
    schema: dessin('duree', 'Le vélo', { k: 'velo', nom: 'vélo électrique', P: 250, h: 2, chercheH: true }),
    reperes: [['Une année', 'près de 9 000 h'], ['Vélo électrique en balade', 'quelques heures d’autonomie']],
    estimation: { q: 'Quelle durée peut-on attendre ?', aide: 'Comparez l’énergie stockée et la puissance.', conclusion: '500 Wh divisés par 250 W donnent 2 h.', options: [
      F('Environ 2 min', 'C’est beaucoup trop court.'), V('Environ 2 h', 'La batterie se vide en 2 h.'), F('Environ 2 ans', 'C’est beaucoup trop long.')] },
    ver: 'La valeur annoncée est énormément trop grande.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('il a divisé la puissance du moteur par l’énergie', 'On obtiendrait 0,5.'), F('il a pris l’énergie en kilowattheures', 'Le résultat serait plus petit.'), V('il a multiplié l’énergie par la puissance', '500 × 250 donne 125 000.')] }),
];
