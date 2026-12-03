// QCM du parcours guidé de la simulation 378 (nombre d'oxydation). Bonne réponse en tête (bonne: 0), ordre mélangé à l'affichage ;
// la bonne réponse n'est jamais la plus longue (contrôlé par script).
export const QCM = {
  ion: { options: ['+III', '+II, comme dans l’ion fer(II)', '−III, car il a perdu 3 électrons', '0, car le fer est un métal'], bonne: 0 },
  simple: { options: ['0', '−I, comme dans l’ion bromure', '+I pour un atome, −I pour l’autre', '−II, car il y a deux atomes'], bonne: 0 },
  echelle: { options: ['NO₃⁻ (azote à +V)', 'NH₃ (azote à −III), car il contient le plus d’atomes', 'N₂ (azote à 0), car c’est un corps simple', 'NO₂⁻ (azote à +III), car il est chargé'], bonne: 0 },
  couple: { options: ['ClO⁻, où le chlore est à +I', 'Cl⁻, car il porte une charge négative', 'les deux, selon la réaction réalisée', 'ClO⁻, car il contient un atome d’oxygène'], bonne: 0 },
  demi: { options: ['VO₂⁺ + 2 H⁺ + e⁻ ⇄ VO²⁺ + H₂O', 'VO₂⁺ + 2 H⁺ + 2 e⁻ ⇄ VO²⁺ + H₂O', 'VO₂⁺ + 2 H⁺ ⇄ VO²⁺ + H₂O + e⁻', 'VO₂⁺ + H₂O + e⁻ ⇄ VO²⁺ + 2 H⁺ + O'], bonne: 0 },
  oxred: { options: ['Fe²⁺ : le n.o du fer augmente', 'Cl₂ : le n.o du chlore diminue', 'Fe²⁺ : le n.o du fer diminue de +II à 0', 'Cl₂ : il gagne des électrons, il est donc oxydé'], bonne: 0 },
  usuels: { options: ['H₂', 'Cl₂, car c’est un gaz', 'O₂, présent dans l’air', 'I₂, en solution aqueuse'], bonne: 0 },
  equation: { options: ['ClO⁻ + 2 Br⁻ + 2 H⁺ → Cl⁻ + Br₂ + H₂O', 'ClO⁻ + Br⁻ + 2 H⁺ → Cl⁻ + Br₂ + H₂O', 'ClO⁻ + 2 Br⁻ → Cl⁻ + Br₂ + H₂O + 2 H⁺', 'ClO⁻ + 2 Br⁻ + 2 H⁺ + 2 e⁻ → Cl⁻ + Br₂ + H₂O'], bonne: 0 },
};
