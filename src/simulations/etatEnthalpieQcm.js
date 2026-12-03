// QCM du parcours guidé de la sim 379 (bonne réponse : index 0, mélangée à l'affichage par CarteParcours ; jamais la plus longue).
export const QCM = {
  lire: { options: ['gazeux', 'liquide, car 20 °C est la température ambiante', 'solide, car la pression est faible', 'à la fois liquide et gazeux'], bonne: 0 },
  comprimer: { options: ['il se liquéfie en traversant la courbe', 'il reste gazeux, la température n’a pas changé', 'il se solidifie, car la pression augmente', 'il se vaporise, car la pression augmente'], bonne: 0 },
  noms: { options: ['la sublimation', 'la vaporisation, comme pour un liquide', 'la condensation, car il n’y a pas de liquide', 'la fusion, suivie d’une ébullition'], bonne: 0 },
  triple: { options: ['il se sublime, sans passer par l’état liquide', 'il fond, puis le liquide formé se met à bouillir', 'il fond seulement, à −77,7 °C', 'rien : la pression est trop faible pour changer d’état'], bonne: 0 },
  critique: { options: ['un fluide supercritique, sans liquéfaction', 'un liquide, comme lors d’une compression à 20 °C', 'un solide, car la pression est très élevée', 'un mélange de liquide et de gaz vers 113 bar'], bonne: 0 },
  enthalpie: { options: ['reste constante', 'augmente régulièrement', 'diminue, car le corps cède de l’énergie', 'dépend de la masse du corps'], bonne: 0 },
  signe: { options: ['négatif : le corps cède de l’énergie', 'positif : il faut de l’énergie pour comprimer le gaz', 'nul, car la température ne change pas', 'positif : le liquide contient plus d’énergie'], bonne: 0 },
  palier: { options: ['l’énergie reçue sert à vaporiser le liquide', 'le chauffage s’arrête pendant le palier', 'le cyclohexane cède autant d’énergie qu’il en reçoit', 'le thermomètre a atteint sa valeur maximale'], bonne: 0 },
  masse: { options: ['elle double', 'elle reste la même, car T(éb) ne change pas', 'elle est divisée par deux', 'elle quadruple, car m intervient deux fois'], bonne: 0 },
};
