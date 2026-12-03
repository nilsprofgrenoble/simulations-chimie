// QCM du parcours guidé de la sim 380 (bonne réponse : index 0, mélangée à l'affichage ; jamais la plus longue).
export const QCM = {
  formation: { options: ['2 C(graphite) + H₂(g) → C₂H₂(g)', '2 C(g) + 2 H(g) → C₂H₂(g)', 'C₂H₂(g) → 2 C(graphite) + H₂(g)', 'C₂H₂(g) + 5/2 O₂(g) → 2 CO₂(g) + H₂O(g)'], bonne: 0 },
  simple: { options: ['c’est un corps simple stable', 'parce que c’est un gaz, comme tous les gaz du tableau', 'parce que le dioxygène ne libère jamais d’énergie', 'parce que O₂ ne contient ni carbone ni hydrogène'], bonne: 0 },
  expression: { options: ['2 ΔfH°(CO₂) + ΔfH°(H₂O) − ΔfH°(C₂H₂)', 'ΔfH°(CO₂) + ΔfH°(H₂O) − ΔfH°(C₂H₂)', 'ΔfH°(C₂H₂) + 5/2 ΔfH°(O₂) − 2 ΔfH°(CO₂) − ΔfH°(H₂O)', '2 ΔfH°(CO₂) + ΔfH°(H₂O) + ΔfH°(C₂H₂) + 5/2 ΔfH°(O₂)'], bonne: 0 },
  signe: { options: ['exothermique : le milieu s’échauffe', 'endothermique : elle demande une flamme pour démarrer', 'athermique : les gaz restent à l’état gazeux', 'endothermique, car ΔrH° est négatif'], bonne: 0 },
  four: { options: ['lui fournir de l’énergie en continu', 'refroidir le calcaire, qui s’échauffe en réagissant', 'rien : une fois lancée, la réaction s’entretient seule', 'récupérer l’énergie libérée par la réaction'], bonne: 0 },
  ester: { options: ['pratiquement athermique', 'fortement exothermique, car ΔrH° est négatif', 'endothermique, car il faut chauffer pour la réaliser', 'impossible à classer sans mesure de température'], bonne: 0 },
  comparer: { options: ['le dihydrogène', 'le pentane, car son ΔrH° par mole est le plus grand', 'l’éthyne, car sa flamme est la plus chaude', 'aucun : il faut la même masse des trois combustibles'], bonne: 0 },
  ecart: { options: ['limiter les pertes avec un écran autour', 'peser la bougie au milligramme près avant et après', 'utiliser plus d’eau dans le même récipient', 'relever la température de l’eau plus souvent'], bonne: 0 },
};
