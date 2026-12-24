// Exercices de terminale STI2D, chapitre « L’énergie et ses enjeux » (TP tableur). Préfixe : sti2tb-.
// Ils accompagnent la simulation 509 ; les S'APP ne calculent jamais.
export const STI2TB_DOM = 'TP relevés au tableur (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2TB_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = titre => ({ type: 'sti2Tb', titre });

export const STI2TB_SIT = [
  { id: 'sti2tb-sapp-eolienne', domaine: STI2TB_DOM, niveau: 1, titre: 'Les relevés de l’éolienne',
    construire: () => ({
      enonce: 'Une petite éolienne de 3 m de haut enregistre toutes les 10 minutes l’énergie produite depuis le matin. On veut la puissance à chaque instant avec un tableur.',
      schema: dessin('La feuille de relevés'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur à obtenir', q: 'Que veut-on calculer ?', aide: 'Le tableur part de l’énergie.',
          o: [V('La puissance produite', 'P = ΔE divisé par Δt.'), F('La hauteur du mât', 'Elle est donnée.'), F('La vitesse du vent', 'Elle n’est pas relevée.')] },
        { id: 'colonne', titre: 'Les colonnes', q: 'Quelles colonnes faut-il déjà avoir ?', aide: 'P se calcule à partir de ces deux-là.',
          o: [F('La puissance et la hauteur', 'La puissance est à calculer.'), V('Le temps et l’énergie', 'On en tire la puissance.'), F('La date et la hauteur', 'Elles ne donnent pas P.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'La formule n’utilise que le temps et l’énergie.',
          o: [F('L’intervalle de 10 minutes', 'Il sert à la durée.'), F('L’énergie relevée', 'Elle sert à la variation.'), V('La hauteur de 3 m', 'Elle n’entre pas dans P.')] },
      ] }) },
  { id: 'sti2tb-sapp-camping', domaine: STI2TB_DOM, niveau: 1, titre: 'La batterie du campeur',
    construire: () => ({
      enonce: 'Un campeur dispose d’une batterie de 500 Wh, qui pèse 4 kg. Il a noté la consommation de sa glacière pendant une soirée et veut savoir combien de temps elle tiendra.',
      schema: dessin('Les relevés de la glacière'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-il connaître ?', aide: 'Une durée.',
          o: [V('L’autonomie de la batterie', 'Énergie stockée par puissance moyenne.'), F('La masse de la batterie', 'Elle est donnée.'), F('La capacité de la batterie', 'Elle est donnée.')] },
        { id: 'manque', titre: 'Le calcul préalable', q: 'Que faut-il tirer des relevés ?', aide: 'Il faut savoir à quelle allure l’énergie part.',
          o: [F('La température de l’eau', 'Elle n’est pas relevée.'), V('La puissance moyenne', 'Elle donne la durée.'), F('La tension de la glacière', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas ?', aide: 'La durée vient de l’énergie et de la puissance.',
          o: [F('La capacité de 500 Wh', 'Elle sert au calcul.'), F('La consommation relevée', 'Elle donne la puissance.'), V('La masse de 4 kg', 'Elle n’entre pas dans t = E divisé par P.')] },
      ] }) },
];

export const STI2TB_ANA = [
  { id: 'sti2tb-ana-plat', domaine: STI2TB_DOM, titre: 'Deux relevés identiques',
    enonce: 'Entre deux relevés, l’énergie cumulée reste la même.',
    schema: dessin('La feuille'),
    q: 'Que vaut la puissance sur cet intervalle ?', options: [
      F('Elle est maximale', 'Rien n’a été consommé.'), V('Elle est nulle', 'La variation ΔE vaut zéro.'), F('Elle reste celle d’avant', 'La formule utilise la nouvelle variation.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la durée entre les relevés est nulle', 'La durée n’est pas nulle.'), F('parce que le compteur s’est remis à zéro', 'La valeur n’est pas nulle.'), V('parce que la variation d’énergie est nulle', 'P = ΔE divisé par Δt.')] } },
  { id: 'sti2tb-ana-pente', domaine: STI2TB_DOM, titre: 'Une courbe qui se raidit',
    enonce: 'La courbe E(t) devient de plus en plus raide au cours du temps.',
    schema: dessin('Le graphe de l’énergie'),
    q: 'Que fait la puissance ?', options: [
      V('Elle augmente', 'La pente de E(t) est la puissance.'), F('Elle diminue', 'Une pente plus forte veut dire plus de puissance.'), F('Elle reste constante', 'Ce serait une droite.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’énergie totale est la même à la fin', 'La question est la pente.'), V('parce que la puissance est la dérivée de l’énergie', 'La pente augmente.'), F('parce que le temps s’écoule de plus en plus vite', 'Le temps avance régulièrement.')] } },
  { id: 'sti2tb-ana-pas', domaine: STI2TB_DOM, titre: 'Des relevés plus rapprochés',
    enonce: 'On relève l’énergie toutes les minutes au lieu de toutes les heures.',
    schema: dessin('La feuille'),
    q: 'Que devient le calcul de la puissance ?', options: [
      F('Il est impossible', 'On applique la même formule.'), F('Il donne la même chose', 'Les pics courts apparaissent.'), V('Il suit mieux les variations', 'On approche la puissance instantanée.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le compteur consomme alors davantage', 'Le compteur ne change pas la mesure.'), V('parce que l’intervalle devient très petit', 'La moyenne tend vers l’instantanée.'), F('parce que l’énergie relevée est multipliée par soixante', 'L’énergie ne change pas.')] } },
  { id: 'sti2tb-ana-unite', domaine: STI2TB_DOM, titre: 'Des minutes dans la colonne A',
    enonce: 'La colonne A contient des minutes, mais l’énergie est en Wh.',
    schema: dessin('La feuille'),
    q: 'La puissance calculée sera :', options: [
      F('exacte', 'Les unités doivent s’accorder.'), F('trop grande', 'On divise par un nombre trop grand.'), V('trop petite', 'La durée en minutes est soixante fois plus grande.')],
    justification: { q: 'Comment corriger ?', options: [
      F('en multipliant toute la colonne de l’énergie par soixante', 'Cela ne règle pas l’unité de la durée.'), F('en supprimant la première ligne du tableau', 'La formule reste fausse.'), V('en convertissant la durée en heures dans la formule', 'Wh divisé par h donne des W.')] } },
];

export const STI2TB_VAL = [
  P({ id: 'sti2tb-val-w', titre: '40 000 W au vélo', plausible: false,
    enonce: 'Un élève trouve 40 000 W pour la puissance d’un vélo électrique sur une demi-heure avec 20 Wh.',
    schema: dessin('La feuille'),
    reperes: [['Vélo électrique', 'quelques centaines de W au plus'], ['20 Wh en 0,5 h', 'à calculer']],
    estimation: { q: 'Que vaut 20 Wh divisé par 0,5 h ?', aide: 'Wh divisé par h donne des W.', conclusion: '20 sur 0,5 donne 40 W.', options: [
      V('40 W', '20 divisé par 0,5.'), F('10 W', 'On aurait multiplié.'), F('40 000 W', 'Il faudrait 20 kWh.')] },
    ver: 'La valeur est mille fois trop grande.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('le compteur n’a pas été remis à zéro au départ', 'La variation ne changerait pas.'), V('l’énergie a été prise en kWh au lieu de Wh', 'Un facteur 1 000.'), F('le tableur a arrondi toutes les valeurs', 'Un arrondi ne change pas l’ordre de grandeur.')] }),
  P({ id: 'sti2tb-val-auto', titre: 'Douze heures d’autonomie', plausible: true,
    enonce: 'Une batterie de 600 Wh alimente un vélo dont la puissance moyenne est de 50 W ; on annonce 12 h.',
    schema: dessin('La feuille'),
    reperes: [['Autonomie', 'énergie par puissance'], ['Puissance moyenne', '50 W']],
    estimation: { q: 'Que vaut 600 divisé par 50 ?', aide: 'Wh divisé par W donne des h.', conclusion: '600 sur 50 donne 12 h.', options: [
      V('12 h', '600 divisé par 50.'), F('30 000 h', 'On a multiplié.'), F('0,08 h', 'Le rapport est inversé.')] },
    ver: 'La valeur est plausible.',
    q2: 'Qu’est-ce qui la réduirait ?',
    options: [
      F('un compteur plus précis pendant la sortie', 'Il ne consomme rien de notable.'), F('une batterie de capacité plus grande', 'Elle augmenterait la durée.'), V('un trajet avec beaucoup plus de montées', 'La puissance moyenne augmente.')] }),
  P({ id: 'sti2tb-val-cumul', titre: 'Une énergie trop grande', plausible: false,
    enonce: 'Avec 100 W, 80 W puis 120 W sur trois intervalles d’une demi-heure, un tableur annonce 600 Wh.',
    schema: dessin('La feuille'),
    reperes: [['Énergie d’un intervalle', 'P × durée'], ['Puissances', '100, 80 et 120 W']],
    estimation: { q: 'Que vaut la somme des P × 0,5 h ?', aide: '300 × 0,5.', conclusion: '300 × 0,5 donne 150 Wh.', options: [
      V('150 Wh', '300 × 0,5 = 150 Wh.'), F('600 Wh', 'On a divisé par 0,5.'), F('300 Wh', 'On a oublié la durée.')] },
    ver: 'La valeur est fausse.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('la formule a été étirée d’une ligne de trop', 'Cela ne donnerait pas quatre fois plus.'), V('la durée a été divisée au lieu de multipliée', '300 divisé par 0,5 donne 600.'), F('les puissances étaient trop faibles', 'La somme reste 300 W.')] }),
];
