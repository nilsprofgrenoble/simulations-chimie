// Exercices de première STI2D, « Énergie interne » (TP bilan d'une enceinte). Préfixe : sti1tpen-. Les S'APP ne calculent jamais.
export const STI1TPEN_DOM = 'TP bilan thermique (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1TPEN_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, objet) => ({ type: 'sti1En', titre, objet });

export const STI1TPEN_SIT = [
  { id: 'sti1tpen-sapp-couveuse', domaine: STI1TPEN_DOM, niveau: 1, titre: 'La couveuse',
    construire: () => ({
      enonce: 'Une couveuse d’œufs de 12 L, achetée 45 euros, doit rester à 37 °C dans une pièce à 19 °C. Sa résistance chauffante compense les pertes à travers les parois.',
      schema: dessin('Une enceinte chauffée', 'enceinte'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il connaître pour choisir la résistance ?', aide: 'La température doit rester stable.',
          o: [V('La puissance perdue par les parois', 'La résistance doit la compenser.'), F('Le prix des œufs', 'Il n’est pas utile.'), F('La couleur de la couveuse', 'Elle n’est pas donnée.')] },
        { id: 'regime', titre: 'Le régime', q: 'Dans quel régime travaille la couveuse ?', aide: 'La température ne change plus.',
          o: [V('Le régime stationnaire', 'La puissance apportée égale les pertes.'), F('Le régime de refroidissement', 'La température baisserait.'), F('Le régime sans chauffage', 'La résistance est utilisée.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au bilan ?', aide: 'Le bilan porte sur les températures et le flux.',
          o: [F('Les 37 °C à maintenir', 'Ils fixent la température intérieure.'), F('Les 19 °C de la pièce', 'Ils fixent la température extérieure.'), V('Le prix de 45 euros', 'Il ne change pas les échanges thermiques.')] },
      ] }) },
  { id: 'sti1tpen-sapp-frigo', domaine: STI1TPEN_DOM, niveau: 1, titre: 'La niche chauffée',
    construire: () => ({
      enonce: 'Une niche pour chien est chauffée par un tapis de 40 W. Ses parois ont une résistance thermique inconnue. Il fait 2 °C dehors et le chien pèse 25 kg.',
      schema: dessin('Une enceinte chauffée', 'enceinte'),
      etapes: [
        { id: 'mesure', titre: 'La mesure', q: 'Que faut-il mesurer en plus pour trouver R ?', aide: 'R relie un écart de température à un flux.',
          o: [V('La température dans la niche', 'Elle donne l’écart avec dehors.'), F('La surface du tapis', 'Elle n’intervient pas ici.'), F('La durée d’une nuit', 'Elle n’est pas utile en régime stationnaire.')] },
        { id: 'attente', titre: 'L’attente', q: 'Quand lire la température ?', aide: 'Elle monte d’abord.',
          o: [F('Dès la mise en marche', 'Elle monte encore.'), V('Quand elle ne change plus', 'C’est le régime stationnaire.'), F('Avant de brancher le tapis', 'Elle serait celle de dehors.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul de R ?', aide: 'R dépend des parois.',
          o: [F('La puissance de 40 W', 'Elle donne le flux.'), F('Les 2 °C extérieurs', 'Ils donnent l’écart de température.'), V('La masse de 25 kg', 'Elle ne concerne pas les parois.')] },
      ] }) },
];

export const STI1TPEN_ANA = [
  { id: 'sti1tpen-ana-dehors', domaine: STI1TPEN_DOM, titre: 'Il fait plus froid dehors',
    enonce: 'La température extérieure baisse de 10 °C ; le chauffage et la paroi ne changent pas.',
    schema: dessin('L’enceinte', 'enceinte'),
    q: 'En régime stationnaire, la température dedans :', options: [F('ne change pas', 'L’écart reste le même mais il part d’un niveau plus bas.'), V('baisse de 10 °C', 'L’écart avec dehors reste le même.'), F('monte de 10 °C', 'Dehors est plus froid.')],
    justification: { q: 'Pourquoi ?', options: [
      V('l’écart avec dehors ne dépend que du flux et de R', 'Il est inchangé.'), F('la résistance chauffante produit alors plus', 'La tension est la même.'), F('la paroi devient plus isolante au froid', 'La paroi ne change pas.')] } },
  { id: 'sti1tpen-ana-double', domaine: STI1TPEN_DOM, titre: 'Deux fois plus de puissance',
    enonce: 'On double la puissance de chauffage d’une enceinte.',
    schema: dessin('L’enceinte', 'enceinte'),
    q: 'En régime stationnaire, l’écart de température avec dehors :', options: [F('reste identique', 'Le flux à évacuer a doublé.'), F('est divisé par deux', 'Plus de puissance chauffe davantage.'), V('est multiplié par deux', 'Le flux perdu est proportionnel à l’écart.')],
    justification: { q: 'Quelle relation l’explique ?', options: [
      F('R = flux multiplié par écart de température', 'R est le rapport écart sur flux.'), V('écart = résistance thermique multipliée par flux', 'R est fixe, le flux double.'), F('flux = résistance thermique plus écart de température', 'On ne les additionne pas.')] } },
  { id: 'sti1tpen-ana-courbe', domaine: STI1TPEN_DOM, titre: 'La courbe qui monte',
    enonce: 'La température dedans monte encore quand on la relève.',
    schema: dessin('La courbe', 'courbe'),
    q: 'La puissance apportée est alors :', options: [V('plus grande que les pertes', 'Le reste chauffe l’air et la paroi.'), F('égale aux pertes', 'La température serait stable.'), F('plus petite que les pertes', 'La température baisserait.')],
    justification: { q: 'Où va la différence ?', options: [
      F('elle repart dans le câble électrique', 'L’énergie ne revient pas.'), F('elle disparaît sans laisser de trace', 'L’énergie se conserve.'), V('elle élève l’énergie interne de l’enceinte', 'La température monte.')] } },
  { id: 'sti1tpen-ana-sonde', domaine: STI1TPEN_DOM, titre: 'Une sonde sur la résistance',
    enonce: 'La sonde touche la résistance chauffante.',
    schema: dessin('La sonde', 'enceinte'),
    q: 'La température lue est :', options: [F('celle de l’air', 'La sonde touche la résistance.'), V('plus grande que celle de l’air', 'La résistance est plus chaude.'), F('plus petite que celle de l’air', 'La résistance chauffe.')],
    justification: { q: 'Où placer la sonde ?', options: [
      F('tout contre la paroi extérieure', 'Elle mesurerait la paroi.'), F('dans la pièce, à côté de l’enceinte', 'Elle mesurerait dehors.'), V('au centre de l’enceinte, dans l’air', 'Loin du chauffage et de la paroi.')] } },
];

export const STI1TPEN_VAL = [
  P({ id: 'sti1tpen-val-kelvin', titre: 'Une température en kelvin', plausible: false,
    enonce: 'Un élève annonce que 20 °C valent 20 K.',
    schema: dessin('L’enceinte', 'enceinte'),
    reperes: [['Zéro absolu', '0 K, soit −273 °C'], ['Glace fondante', '273 K']],
    estimation: { q: 'Quelle valeur attendre pour 20 °C ?', aide: 'La glace fond à 273 K.', conclusion: '20 °C font 293 K.', options: [
      F('Environ 20 K', 'Ce serait proche du zéro absolu.'), V('Environ 293 K', 'On ajoute 273 à la valeur 20.'), F('Environ −253 K', 'Les kelvins ne sont jamais négatifs.')] },
    ver: 'La valeur est fausse.',
    q2: 'Qu’a-t-il oublié ?',
    options: [F('de convertir les degrés en watts', 'La conversion n’a pas de sens.'), V('d’ajouter 273 à la valeur en °C', 'L’échelle kelvin est décalée.'), F('de diviser par la résistance thermique', 'La résistance n’intervient pas.')] }),
  P({ id: 'sti1tpen-val-flux', titre: '24 W dedans et dehors', plausible: true,
    enonce: 'En régime stationnaire, avec une résistance de 24 W, un élève annonce un flux perdu de 24 W.',
    schema: dessin('L’enceinte', 'enceinte'),
    reperes: [['Stationnaire', 'températures fixes'], ['Énergie', 'elle se conserve']],
    estimation: { q: 'Quel flux sort en régime stationnaire ?', aide: 'La température ne change plus.', conclusion: 'Le flux perdu égale la puissance apportée.', options: [
      V('Environ 24 W', 'Autant entre que sort.'), F('Environ 48 W', 'Il faudrait une seconde source.'), F('Environ 0 W', 'La paroi laisse passer.')] },
    ver: 'La valeur est plausible.',
    q2: 'Pourquoi ce bilan est-il juste ?',
    options: [F('la paroi ne laisse rien passer', 'Alors la température monterait sans fin.'), F('la température extérieure monte', 'Ce n’est pas nécessaire.'), V('l’énergie reçue repart par la paroi', 'Rien ne s’accumule.')] }),
  P({ id: 'sti1tpen-val-r', titre: 'R de l’enceinte', plausible: false,
    enonce: 'Avec 20 °C d’écart et 24 W, un élève annonce R = 1,2 K·W⁻¹.',
    schema: dessin('L’enceinte', 'enceinte'),
    reperes: [['Relation', 'R = écart divisé par flux'], ['Unité', 'K·W⁻¹']],
    estimation: { q: 'Que vaut 20 divisé par 24 ?', aide: 'Le résultat est inférieur à 1.', conclusion: 'R vaut environ 0,83 K·W⁻¹.', options: [
      V('Environ 0,83', 'On divise l’écart 20 par le flux 24.'), F('Environ 1,2', 'C’est 24 sur 20.'), F('Environ 480', 'C’est un produit.')] },
    ver: 'La valeur est fausse.',
    q2: 'Quelle erreur a été faite ?',
    options: [F('il a ajouté 273 à l’écart de température', 'Un écart ne se convertit pas ainsi.'), V('il a renversé le rapport écart sur flux', '24 sur 20 donne 1,2.'), F('il a oublié de mesurer la paroi', 'Ce n’est pas nécessaire.')] }),
];
