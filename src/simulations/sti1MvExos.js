// Exercices STI2D « Énergie mécanique » (TP pointage). Préfixe : sti1tpmv-. Les S'APP ne calculent jamais.
export const STI1TPMV_DOM = 'TP pointage d’un film (STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1TPMV_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, objet) => ({ type: 'sti1Mv', titre, objet });

export const STI1TPMV_SIT = [
  { id: 'sti1tpmv-sapp-trotti', domaine: STI1TPMV_DOM, niveau: 1, titre: 'La trottinette filmée',
    construire: () => ({
      enonce: 'On filme une trottinette de 14 kg qui démarre en ligne droite. La caméra prend 25 images par seconde et une barre de 1 m est posée au sol.',
      schema: dessin('Film et règle', 'film'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on mesurer au démarrage ?', aide: 'La vitesse change.',
          o: [V('L’accélération de la trottinette', 'Elle décrit comment la vitesse augmente.'), F('La masse de la trottinette', 'Elle est donnée.'), F('La longueur de la barre', 'Elle est connue.')] },
        { id: 'echelle', titre: 'L’échelle', q: 'À quoi sert la barre de 1 m ?', aide: 'Une image n’est pas à l’échelle réelle.',
          o: [V('À convertir les distances de l’image', 'C’est l’étalonnage.'), F('À mesurer la vitesse du vent', 'Rien à voir.'), F('À caler la caméra en hauteur', 'Ce n’est pas son rôle.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à mesurer la vitesse ?', aide: 'La vitesse vient des positions et des durées.',
          o: [F('Les 25 images par seconde', 'Elles donnent la durée.'), F('La barre de 1 m', 'Elle donne l’échelle.'), V('La masse de 14 kg', 'Elle ne change pas la mesure.')] },
      ] }) },
  { id: 'sti1tpmv-sapp-chute', domaine: STI1TPMV_DOM, niveau: 1, titre: 'Le carton sur le tapis',
    construire: () => ({
      enonce: 'Un carton de 3 kg avance sur un tapis roulant. Une photo est prise toutes les 0,5 s et les positions sont relevées. Le tapis mesure 12 m de long.',
      schema: dessin('Film et règle', 'film'),
      etapes: [
        { id: 'preuve', titre: 'La question', q: 'Comment savoir si le mouvement est uniforme ?', aide: 'Regardez les écarts entre photos.',
          o: [V('Comparer les écarts entre positions', 'Des écarts égaux : mouvement uniforme.'), F('Peser le carton sur la balance', 'La masse ne dit rien du mouvement.'), F('Mesurer la longueur du tapis', 'Elle ne montre pas la nature du mouvement.')] },
        { id: 'duree', titre: 'La durée', q: 'Quelle durée sépare deux positions voisines ?', aide: 'Le rythme de prise de vue est donné.',
          o: [V('La durée de 0,5 seconde', 'C’est le pas de temps.'), F('La durée de 12 secondes', 'C’est la longueur en mètres.'), F('La durée de 3 secondes', 'C’est la masse en kg.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à l’analyse ?', aide: 'La nature du mouvement vient des positions.',
          o: [F('Les positions relevées', 'Elles montrent les écarts successifs.'), F('Le pas de 0,5 s', 'Il donne la durée entre photos.'), V('La longueur de 12 m', 'Elle ne permet pas de conclure sur la nature.')] },
      ] }) },
];

export const STI1TPMV_ANA = [
  { id: 'sti1tpmv-ana-ecarts', domaine: STI1TPMV_DOM, titre: 'Des points de plus en plus rapprochés',
    enonce: 'Sur un film, les points successifs sont de plus en plus rapprochés.',
    schema: dessin('Le film', 'film'),
    q: 'Le mouvement est :', options: [F('accéléré', 'Des écarts qui diminuent : on ralentit.'), F('uniforme', 'Les écarts ne sont pas égaux.'), V('ralenti', 'Moins de distance dans la même durée.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la durée entre les images devient plus longue', 'La caméra est régulière.'), V('pour une même durée, la distance diminue', 'La vitesse baisse.'), F('la règle étalon change de taille sur l’image', 'La caméra ne bouge pas.')] } },
  { id: 'sti1tpmv-ana-droite', domaine: STI1TPMV_DOM, titre: 'Une vitesse constante',
    enonce: 'La courbe v(t) d’un mobile est une droite horizontale.',
    schema: dessin('La courbe v(t)', 'graphe'),
    q: 'L’accélération du mobile est :', options: [F('égale à la vitesse', 'Ce sont des grandeurs différentes.'), V('nulle', 'La vitesse ne varie pas.'), F('de plus en plus grande', 'La droite ne monte pas.')],
    justification: { q: 'Que représente la pente de v(t) ?', options: [
      F('la distance parcourue depuis le départ', 'La distance est l’aire sous la courbe.'), F('la durée totale de l’enregistrement', 'La durée se lit sur l’axe.'), V('l’accélération du mobile à chaque instant', 'C’est la dérivée de la vitesse.')] } },
  { id: 'sti1tpmv-ana-double', domaine: STI1TPMV_DOM, titre: 'Deux fois plus d’images',
    enonce: 'On filme avec deux fois plus d’images par seconde.',
    schema: dessin('Le film', 'film'),
    q: 'L’écart entre deux points successifs :', options: [V('est à peu près divisé par deux', 'La durée entre images est divisée par deux.'), F('est à peu près multiplié par deux', 'Le temps entre images diminue.'), F('ne change pas', 'La durée change.')],
    justification: { q: 'Et la vitesse mesurée ?', options: [
      F('elle double, car on a deux fois plus de points', 'La vitesse du mobile ne change pas.'), F('elle est divisée par deux avec les écarts', 'La durée est aussi divisée par deux.'), V('elle reste la même, car le temps suit', 'Distance et durée changent ensemble.')] } },
  { id: 'sti1tpmv-ana-regle', domaine: STI1TPMV_DOM, titre: 'La règle devant le plan',
    enonce: 'La règle étalon est placée beaucoup plus près de la caméra que le chariot.',
    schema: dessin('Le film', 'film'),
    q: 'Les vitesses mesurées seront :', options: [F('exactes', 'La règle paraît trop grande.'), V('trop petites', 'La règle semble grande, chaque mètre du chariot est sous-estimé.'), F('toujours nulles', 'Le chariot se déplace bien.')],
    justification: { q: 'Où mettre la règle ?', options: [
      V('dans le même plan que le mouvement', 'Même distance à la caméra.'), F('le plus loin possible derrière la piste', 'Elle serait trop petite.'), F('sur le trépied de la caméra filmant', 'Elle ne serait pas filmée.')] } },
];

export const STI1TPMV_VAL = [
  P({ id: 'sti1tpmv-val-v', titre: 'Un chariot à 40 m/s', plausible: false,
    enonce: 'Entre deux points distants de 16 cm en 0,4 s, un élève annonce 40 m/s.',
    schema: dessin('Le film', 'film'),
    reperes: [['Piéton', 'environ 1,4 m/s'], ['Chariot de TP', 'moins de 2 m/s']],
    estimation: { q: 'Quelle vitesse attendre pour ce chariot ?', aide: 'Convertissez 16 cm en mètres.', conclusion: '0,16 m divisé par 0,4 s donne 0,40 m/s.', options: [
      V('Environ 0,4 m/s', 'La distance vaut 0,16 m.'), F('Environ 40 m/s', 'C’est plus vite qu’une voiture en ville.'), F('Environ 6 m/s', 'On a mal converti.')] },
    ver: 'La valeur est fausse.',
    q2: 'D’où vient l’erreur ?',
    options: [F('il a filmé avec trop peu d’images', 'La vitesse vient du calcul.'), V('il n’a pas converti les centimètres', '16 divisé par 0,4 donne 40.'), F('il a oublié la masse du chariot', 'La masse n’intervient pas.')] }),
  P({ id: 'sti1tpmv-val-a', titre: 'Une accélération de 1 m/s²', plausible: true,
    enonce: 'La vitesse passe de 0,40 à 0,80 m/s en 0,4 s. Un élève annonce a = 1,0 m/s².',
    schema: dessin('La courbe', 'graphe'),
    reperes: [['Pesanteur', 'environ 9,8 m/s²'], ['Voiture au démarrage', '2 à 3 m/s²']],
    estimation: { q: 'Que vaut 0,40 divisé par 0,4 ?', aide: 'Variation de vitesse par durée.', conclusion: 'L’accélération vaut 1,0 m/s².', options: [
      V('1,0 m/s²', '0,40 sur 0,4.'), F('2,0 m/s²', '0,80 sur 0,4.'), F('0,16 m/s²', 'C’est un produit.')] },
    ver: 'La valeur est plausible.',
    q2: 'Où la lit-on sur le graphique ?',
    options: [F('c’est la hauteur du premier point', 'C’est la vitesse initiale.'), F('c’est l’aire sous la courbe v(t)', 'C’est la distance.'), V('c’est la pente de la droite v(t)', 'La variation de v sur celle de t.')] }),
  P({ id: 'sti1tpmv-val-acc', titre: 'Le chariot qui freine', plausible: false,
    enonce: 'La vitesse d’un chariot passe de 1,2 à 0,4 m/s en 1 s. Un élève annonce a = +0,8 m/s².',
    schema: dessin('La courbe', 'graphe'),
    reperes: [['Variation', 'vitesse finale moins initiale'], ['Freinage', 'accélération négative']],
    estimation: { q: 'Quelle accélération attendre ?', aide: 'La vitesse diminue.', conclusion: 'a = (0,4 − 1,2) divisé par 1 = −0,8 m/s².', options: [
      F('+0,8 m/s²', 'Le signe est faux.'), V('−0,8 m/s²', 'La vitesse baisse.'), F('−1,6 m/s²', 'On a doublé.')] },
    ver: 'Le signe est faux.',
    q2: 'Quelle erreur a été faite ?',
    options: [F('il a multiplié la vitesse par la durée', 'Il obtiendrait une distance.'), F('il a oublié de diviser par deux images', 'La durée est donnée.'), V('il a calculé initiale moins finale', 'L’ordre de la soustraction est inversé.')] }),
];
