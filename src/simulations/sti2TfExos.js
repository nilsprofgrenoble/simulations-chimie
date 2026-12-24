// Exercices de terminale STI2D « Énergie électrique » (TP transformateur). Préfixe : sti2tptf-. Les S'APP ne calculent jamais.
export const STI2TPTF_DOM = 'TP transformateur (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2TPTF_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = titre => ({ type: 'sti2Tf', titre });

export const STI2TPTF_SIT = [
  { id: 'sti2tptf-sapp-chargeur', domaine: STI2TPTF_DOM, niveau: 1, titre: 'Le chargeur d’atelier',
    construire: () => ({
      enonce: 'Un chargeur d’atelier contient un transformateur qui abaisse 230 V en 24 V. Il pèse 2 kg et débite au maximum 3 A.',
      schema: dessin('Le transformateur'),
      etapes: [
        { id: 'role', titre: 'Le rôle', q: 'Que fait ce transformateur ?', aide: 'La tension de sortie est plus faible.',
          o: [V('Il abaisse la tension', 'De 230 V à 24 V.'), F('Il élève la tension', 'La sortie serait plus haute.'), F('Il produit de l’énergie', 'Il ne fait que la transmettre.')] },
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Pour vérifier son rendement, que faut-il mesurer ?', aide: 'Entrée et sortie.',
          o: [V('Les puissances P₁ et P₂', 'Le rendement les compare.'), F('La masse du chargeur', 'Elle ne sert pas.'), F('La longueur des câbles', 'Rien à voir.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au rapport de transformation ?', aide: 'Le rapport compare deux tensions.',
          o: [F('La tension de 230 V', 'C’est la tension primaire.'), F('La tension de 24 V', 'C’est la tension secondaire.'), V('La masse de 2 kg', 'Elle ne change pas le rapport.')] },
      ] }) },
  { id: 'sti2tptf-sapp-sonnette', domaine: STI2TPTF_DOM, niveau: 1, titre: 'La sonnette',
    construire: () => ({
      enonce: 'Le transformateur d’une sonnette est branché sur le secteur en permanence, depuis 5 ans. La sonnette ne sonne que quelques secondes par jour.',
      schema: dessin('Le transformateur'),
      etapes: [
        { id: 'question', titre: 'La question', q: 'Que consomme-t-il quand la sonnette se tait ?', aide: 'Il reste sous tension.',
          o: [V('Des pertes à vide', 'Le noyau chauffe un peu.'), F('Rien du tout, jamais', 'Il reste alimenté.'), F('La puissance de la sonnerie', 'La charge est débranchée.')] },
        { id: 'mesure', titre: 'La mesure', q: 'Quel appareil mesure la puissance reçue ?', aide: 'On veut des watts.',
          o: [V('Un wattmètre au primaire', 'Il donne P₁.'), F('Un ohmmètre sous tension', 'On ne mesure pas une résistance sous tension.'), F('Un chronomètre au mur', 'Il mesure une durée.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à la puissance à vide ?', aide: 'La puissance est instantanée.',
          o: [F('Le branchement au secteur', 'Il explique la consommation.'), F('L’absence de sonnerie', 'C’est le cas « à vide ».'), V('Les 5 années de service', 'La puissance mesurée n’en dépend pas.')] },
      ] }) },
];

export const STI2TPTF_ANA = [
  { id: 'sti2tptf-ana-continu', domaine: STI2TPTF_DOM, titre: 'Une pile au primaire',
    enonce: 'On branche une pile au primaire d’un transformateur.',
    schema: dessin('Le montage'),
    q: 'Au secondaire, en régime établi, on mesure :', options: [F('la même tension que la pile', 'Il faudrait un champ variable.'), V('une tension nulle', 'Le courant ne varie pas.'), F('le double de la pile', 'Aucune induction.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la pile ne fournit aucune énergie', 'Elle en fournit au primaire.'), F('le secondaire est court-circuité par le noyau', 'Le noyau ne relie pas les fils.'), V('il faut un champ magnétique qui varie', 'L’induction demande une variation.')] } },
  { id: 'sti2tptf-ana-charge', domaine: STI2TPTF_DOM, titre: 'On demande plus de courant',
    enonce: 'On diminue la résistance de charge d’un transformateur.',
    schema: dessin('Le montage'),
    q: 'Les pertes dans les fils :', options: [V('augmentent', 'Le courant augmente, et elles suivent son carré.'), F('diminuent', 'Le courant monte.'), F('ne changent pas', 'Elles dépendent du courant.')],
    justification: { q: 'Comment varient-elles ?', options: [
      F('comme le courant divisé par la tension', 'Ce serait une conductance.'), V('comme le carré du courant demandé', 'P = R × I².'), F('comme l’inverse du courant demandé', 'Elles augmentent avec I.')] } },
  { id: 'sti2tptf-ana-elev', domaine: STI2TPTF_DOM, titre: 'Élever la tension',
    enonce: 'Un transformateur parfait élève la tension 10 fois.',
    schema: dessin('Le montage'),
    q: 'Pour la même puissance, le courant secondaire est :', options: [F('10 fois plus grand', 'La puissance serait 100 fois plus grande.'), F('identique au primaire', 'La puissance serait multipliée par 10.'), V('10 fois plus petit', 'P = U × I se conserve.')],
    justification: { q: 'Quel intérêt en ligne ?', options: [
      V('les pertes dans les fils diminuent beaucoup', 'Elles suivent le carré du courant.'), F('les fils peuvent être plus longs sans résistance', 'La résistance existe toujours.'), F('la tension devient continue et plus stable', 'Un transformateur ne redresse pas.')] } },
  { id: 'sti2tptf-ana-vide', domaine: STI2TPTF_DOM, titre: 'À vide',
    enonce: 'Le secondaire d’un transformateur n’est relié à rien.',
    schema: dessin('Le montage'),
    q: 'Le rendement vaut alors :', options: [F('100 %', 'Aucune puissance n’est fournie.'), V('0 %', 'P₂ est nulle mais P₁ ne l’est pas.'), F('il est impossible à définir', 'P₁ n’est pas nulle.')],
    justification: { q: 'D’où vient P₁ à vide ?', options: [
      F('de la charge qui consomme en silence', 'Il n’y a pas de charge.'), F('du secondaire qui renvoie l’énergie', 'Aucun courant n’y circule.'), V('des pertes dans le noyau de fer', 'Le champ variable le chauffe.')] } },
];

export const STI2TPTF_VAL = [
  P({ id: 'sti2tptf-val-eta', titre: 'Un rendement de 110 %', plausible: false,
    enonce: 'Un élève mesure P₁ = 12,5 W et P₂ = 11,4 W et annonce un rendement de 110 %.',
    schema: dessin('Le montage'),
    reperes: [['Rendement', 'toujours inférieur à 100 %'], ['Calcul', 'sortie divisée par entrée']],
    estimation: { q: 'Quel rendement attendre ?', aide: 'La sortie est plus petite que l’entrée.', conclusion: '11,4 divisé par 12,5 donne 91 %.', options: [
      V('Environ 91 %', 'La sortie est un peu plus faible que l’entrée.'), F('Environ 110 %', 'On créerait de l’énergie.'), F('Environ 9 %', 'C’est la part perdue.')] },
    ver: 'La valeur est impossible.',
    q2: 'Quelle erreur a été faite ?',
    options: [F('il a mesuré le courant au primaire', 'Le wattmètre suffit.'), V('il a renversé entrée et sortie', '12,5 divisé par 11,4.'), F('il a oublié la masse du noyau', 'Elle n’intervient pas.')] }),
  P({ id: 'sti2tptf-val-m', titre: 'Un rapport de 0,5', plausible: true,
    enonce: 'À vide, U₁ = 24 V et U₂ = 12 V. Un élève annonce m = 0,50.',
    schema: dessin('Le montage'),
    reperes: [['Rapport', 'U₂ divisée par U₁'], ['Abaisseur', 'm inférieur à 1']],
    estimation: { q: 'Que vaut 12 divisé par 24 ?', aide: 'Secondaire sur primaire.', conclusion: 'm = 0,50 : un abaisseur.', options: [
      V('0,50', '12 sur 24 donne une moitié.'), F('2,0', 'Ce serait primaire sur secondaire.'), F('36', 'C’est une somme.')] },
    ver: 'La valeur est plausible.',
    q2: 'Pourquoi mesurer à vide ?',
    options: [F('pour éviter d’échauffer le voltmètre', 'Le voltmètre ne chauffe pas.'), F('parce que la charge ferait circuler du continu', 'La charge ne change pas la nature du courant.'), V('pour ne pas avoir de chute de tension en charge', 'Sous charge, U₂ baisse un peu.')] }),
  P({ id: 'sti2tptf-val-u', titre: 'Une tension de 460 V', plausible: false,
    enonce: 'Avec m = 0,1 et U₁ = 46 V, un élève annonce U₂ = 460 V.',
    schema: dessin('Le montage'),
    reperes: [['Relation', 'U₂ = m × U₁'], ['Abaisseur', 'sortie plus faible']],
    estimation: { q: 'Quelle tension attendre ?', aide: 'm est plus petit que 1.', conclusion: 'U₂ = 0,1 × 46 = 4,6 V.', options: [
      V('Environ 4,6 V', 'Un dixième de 46.'), F('Environ 460 V', 'Ce serait un élévateur.'), F('Environ 46 V', 'Sans changement.')] },
    ver: 'La valeur est cent fois trop grande.',
    q2: 'D’où vient l’erreur ?',
    options: [F('il a mesuré avec un ampèremètre', 'La valeur vient d’un calcul.'), V('il a divisé par m au lieu de multiplier', '46 divisé par 0,1 donne 460.'), F('il a utilisé une source continue', 'On obtiendrait 0 V.')] }),
];
