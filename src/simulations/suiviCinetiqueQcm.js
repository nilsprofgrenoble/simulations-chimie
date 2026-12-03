// QCM du parcours guidé de la simulation 377 (suivi cinétique, TSTL PCM). Bonne réponse en tête (bonne: 0), ordre mélangé à l'affichage ;
// la bonne réponse n'est jamais la plus longue (contrôlé par script).
export const QCM = {
  lambda: { options: ['le colorant y absorbe le plus : la mesure est la plus précise', 'c’est la lumière bleue, de la couleur du colorant, qu’il faut envoyer', 'l’eau de Javel absorbe à cette longueur d’onde et pas le colorant', 'toutes les longueurs d’onde donnent la même absorbance'], bonne: 0 },
  origine: { options: ['à l’instant où les réactifs sont mélangés', 'au premier point enregistré, même avant le mélange des réactifs', 'quand l’absorbance atteint la moitié de sa valeur', 'à la fin de la réaction, quand A ne bouge plus'], bonne: 0 },
  test0: { options: ['non : la courbe s’aplatit, donc pas d’ordre 0', 'oui : les points sont alignés, donc ordre 0', 'oui, car la concentration diminue au cours du temps', 'on ne peut rien dire sans connaître k à l’avance'], bonne: 0 },
  test1: { options: ['d’ordre 1 par rapport au colorant', 'd’ordre 0 par rapport au colorant, car la droite descend', 'd’ordre 2, car on a pris le logarithme', 'd’un ordre impossible à dire avec ces mesures'], bonne: 0 },
  meth3: { options: ['l’ordre 1 : t½ ne dépend pas de [A]₀', 'l’ordre 0 : t½ ne dépend pas de [A]₀', 'rien : il faudrait que t½ double pour conclure', 'l’ordre 1, car [A]₀ est divisée par 2 et t½ aussi'], bonne: 0 },
  ordreS: { options: ['d’ordre 0 par rapport au substrat S', 'd’ordre 1, car le substrat disparaît', 'd’ordre 1, car la droite descend régulièrement', 'd’un ordre qu’on ne peut pas déterminer'], bonne: 0 },
  court: { options: ['suivre plus longtemps, au moins 2 ou 3 t½', 'refaire les mesures avec une autre longueur d’onde', 'tracer [A] avec une échelle plus grande pour mieux voir', 'il a raison : des points alignés prouvent l’ordre 0'], bonne: 0 },
};
