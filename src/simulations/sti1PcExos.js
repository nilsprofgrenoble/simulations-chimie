// Exercices de première STI2D, chapitre « Énergie chimique » (TP pouvoir calorifique). Préfixe : sti1pc-.
// Ils accompagnent la simulation 504 ; les S'APP ne calculent jamais.
export const STI1PC_DOM = 'TP pouvoir calorifique (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1PC_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, plus = {}) => ({ type: 'sti1Pc', titre, ...plus });

export const STI1PC_SIT = [
  { id: 'sti1pc-sapp-bougie', domaine: STI1PC_DOM, niveau: 1, titre: 'La bougie chauffe-plat',
    construire: () => ({
      enonce: 'Une élève veut mesurer le pouvoir calorifique de la paraffine d’une bougie de 4 cm de haut. Elle chauffe 100 g d’eau et relève les températures. La salle est à 20 °C.',
      schema: dessin('Le montage avec une bougie', { comb: 'paraffine' }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-elle ?', aide: 'C’est une énergie rapportée à une masse.',
          o: [F('La température de la flamme', 'Elle ne sert pas au calcul.'), V('L’énergie libérée par kilogramme brûlé', 'C’est le pouvoir calorifique.'), F('La durée de vie de la bougie', 'On ne la demande pas.')] },
        { id: 'manque', titre: 'La mesure oubliée', q: 'Que doit-elle mesurer en plus ?', aide: 'Il faut savoir combien de paraffine a brûlé.',
          o: [V('La masse de la bougie avant et après', 'La différence donne la masse brûlée.'), F('La hauteur de la flamme', 'Elle ne donne pas de masse.'), F('La couleur de la flamme', 'Elle ne donne aucune énergie.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'Le calcul utilise des masses et un écart de température.',
          o: [F('La masse de 100 g d’eau', 'Elle intervient dans Q.'), F('La température de l’eau avant', 'Elle sert à l’écart.'), V('La hauteur de 4 cm de la bougie', 'On pèse, on ne mesure pas la hauteur.')] },
      ] }) },
  { id: 'sti1pc-sapp-camping', domaine: STI1PC_DOM, niveau: 1, titre: 'Le réchaud de camping',
    construire: () => ({
      enonce: 'Un campeur de 70 kg fait chauffer 1,0 kg d’eau sur un réchaud à butane. La cartouche verte pesait 320 g avant et 308 g après. Il veut connaître la masse de gaz brûlée.',
      schema: dessin('Le réchaud et son eau', { comb: 'butane', montage: 'nu' }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-il connaître ?', aide: 'Il a pesé la cartouche deux fois.',
          o: [V('La masse de butane brûlée', 'Différence des deux pesées.'), F('La masse totale de la cartouche', 'Elle est mesurée.'), F('La température de l’air', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'Les données utiles', q: 'Quelles données suffisent ?', aide: 'La masse brûlée vient de la balance.',
          o: [F('70 kg et 1,0 kg', 'Aucune ne concerne le gaz.'), V('320 g et 308 g', 'Avant et après.'), F('1,0 kg et 308 g', 'L’eau n’est pas le combustible.')] },
        { id: 'traduire', titre: 'La relation', q: 'Quelle opération faire ?', aide: 'Le gaz brûlé a quitté la cartouche.',
          o: [F('Additionner les deux masses', 'La cartouche n’a pas grossi.'), F('Diviser la première par la seconde', 'Un rapport n’est pas une masse.'), V('Soustraire la masse finale à l’initiale', 'm = m₁ − m₂.')] },
      ] }) },
];

export const STI1PC_ANA = [
  { id: 'sti1pc-ana-couvercle', domaine: STI1PC_DOM, titre: 'Sans paravent',
    enonce: 'On refait la mesure sans paravent, avec la même masse d’éthanol brûlée.',
    schema: dessin('Le montage sans protection', { montage: 'nu' }),
    q: 'Que devient la température finale de l’eau ?', options: [
      F('Elle est plus haute', 'Sans protection, on perd davantage.'), V('Elle est plus basse', 'Plus de chaleur part dans l’air.'), F('Elle ne change pas', 'Les pertes ont changé.')],
    justification: { q: 'Et le pouvoir calorifique calculé ?', options: [
      F('il est plus grand que la valeur de la table', 'Les pertes le diminuent.'), F('il ne dépend pas des pertes de chaleur', 'Il utilise la chaleur reçue par l’eau.'), V('il est encore plus faible qu’avec le paravent', 'Moins d’énergie reçue pour la même masse.')] } },
  { id: 'sti1pc-ana-masse', domaine: STI1PC_DOM, titre: 'Deux fois plus d’eau',
    enonce: 'La même masse d’éthanol brûle sous deux fois plus d’eau, avec les mêmes pertes.',
    schema: dessin('Le montage'),
    q: 'Que devient l’élévation de température ?', options: [
      V('Elle est divisée par deux', 'Q = m c Δθ avec m doublée.'), F('Elle est multipliée par deux', 'Plus d’eau chauffe moins.'), F('Elle reste la même', 'La masse d’eau a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’éthanol donne deux fois moins d’énergie', 'La même masse donne la même énergie.'), V('parce que la même énergie chauffe deux fois plus d’eau', 'Δθ = Q divisée par m c.'), F('parce que la capacité thermique de l’eau double', 'c ne dépend pas de la masse.')] } },
  { id: 'sti1pc-ana-combustible', domaine: STI1PC_DOM, titre: 'Changer de combustible',
    enonce: 'On veut la même élévation de température avec du butane au lieu de l’éthanol, avec les mêmes pertes. PC butane : 45 700 kJ·kg⁻¹ ; éthanol : 26 800 kJ·kg⁻¹.',
    schema: dessin('Le montage au butane', { comb: 'butane' }),
    q: 'Quelle masse de butane faut-il ?', options: [
      V('Moins que d’éthanol', 'Son pouvoir calorifique est plus grand.'), F('Plus que d’éthanol', 'Ce serait avec un PC plus petit.'), F('Autant que d’éthanol', 'Les PC diffèrent.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le butane est un gaz plus chaud', 'L’état ne suffit pas à conclure.'), F('parce que le butane ne perd aucune énergie', 'Les pertes sont les mêmes.'), V('parce que chaque gramme de butane libère plus', 'm = Q divisée par PC.')] } },
  { id: 'sti1pc-ana-moyenne', domaine: STI1PC_DOM, titre: 'Trois essais différents',
    enonce: 'Trois essais identiques donnent 14 600, 14 900 et 14 800 kJ·kg⁻¹.',
    schema: dessin('Le montage'),
    q: 'Que faut-il annoncer ?', options: [
      F('La plus grande des trois', 'Rien ne la rend meilleure.'), V('La moyenne des trois', 'Elle réduit l’effet de la dispersion.'), F('La somme des trois', 'Ce n’est pas un pouvoir calorifique.')],
    justification: { q: 'D’où viennent les écarts entre essais ?', options: [
      F('de l’éthanol qui change de nature à chaque essai', 'C’est le même flacon.'), F('d’une erreur de formule répétée trois fois', 'Elle donnerait la même valeur.'), V('des lectures et des pertes qui varient un peu', 'La dispersion des mesures.')] } },
];

export const STI1PC_VAL = [
  P({ id: 'sti1pc-val-grand', titre: 'Un résultat en kilojoules', plausible: false,
    enonce: 'En brûlant 1,0 g d’éthanol, un groupe annonce avoir chauffé l’eau avec 500 kJ.',
    schema: dessin('Le montage'),
    reperes: [['Pouvoir calorifique de l’éthanol', '26 800 kJ·kg⁻¹'], ['Chauffer 200 g d’eau de 20 °C', 'environ 17 kJ']],
    estimation: { q: 'Combien 1 g d’éthanol peut-il libérer au plus ?', aide: '1 g = 0,001 kg.', conclusion: '26 800 × 0,001 donne 26,8 kJ.', options: [
      V('Environ 27 kJ', '26 800 × 0,001.'), F('Environ 270 kJ', 'Il faudrait 10 g.'), F('Environ 27 000 kJ', 'C’est pour 1 kg.')] },
    ver: 'La valeur dépasse ce que le combustible peut donner.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('il a oublié de poser le paravent autour du montage', 'Les pertes diminuent la valeur.'), V('une erreur d’unité sur la masse d’eau ou Δθ', 'Le calcul de Q est faux.'), F('il a pesé la lampe une fois de trop', 'Cela ne change pas l’énergie de 1 g.')] }),
  P({ id: 'sti1pc-val-pertes', titre: 'La moitié de la table', plausible: true,
    enonce: 'Avec un montage simple, un groupe trouve 14 800 kJ·kg⁻¹ pour l’éthanol.',
    schema: dessin('Le montage'),
    reperes: [['Table : éthanol', '26 800 kJ·kg⁻¹'], ['TP sans isolation', 'souvent la moitié']],
    estimation: { q: 'Quelle part de l’énergie l’eau a-t-elle reçue ?', aide: 'Comparez 14 800 à 26 800.', conclusion: '14 800 sur 26 800 donne environ 55 %.', options: [
      V('Environ 55 %', '14 800 divisés par 26 800.'), F('Environ 5 %', 'Le rapport serait bien plus petit.'), F('Environ 180 %', 'Le rapport est inversé.')] },
    ver: 'La valeur est plausible : les pertes sont importantes.',
    q2: 'Comment s’approcher de la table ?',
    options: [
      F('en prenant une lampe à alcool deux fois plus grosse', 'Les pertes restent.'), F('en chauffant l’eau beaucoup plus longtemps', 'Les pertes augmentent.'), V('en ajoutant un couvercle et un paravent', 'Moins de chaleur perdue.')] }),
  P({ id: 'sti1pc-val-dessus', titre: 'Plus que la table', plausible: false,
    enonce: 'Un groupe trouve 61 000 kJ·kg⁻¹ pour la paraffine d’une bougie.',
    schema: dessin('Le montage à la bougie', { comb: 'paraffine' }),
    reperes: [['Table : paraffine', '45 000 kJ·kg⁻¹'], ['Avec des pertes', 'la mesure est plus faible']],
    estimation: { q: 'Que peut-on attendre d’une mesure avec pertes ?', aide: 'L’eau ne reçoit qu’une partie de l’énergie.', conclusion: 'La mesure doit être inférieure à 45 000.', options: [
      F('Plus de 45 000', 'Cela créerait de l’énergie.'), V('Moins de 45 000', 'Une partie est perdue.'), F('Exactement 61 000', 'Impossible avec des pertes.')] },
    ver: 'La valeur est impossible.',
    q2: 'Quelle cause peut expliquer cette erreur ?',
    options: [
      F('les pertes de chaleur ont été particulièrement fortes', 'Elles feraient baisser la valeur.'), F('la bougie contenait beaucoup trop de paraffine', 'La quantité totale ne compte pas.'), V('la masse brûlée a été sous-estimée à la pesée', 'On divise par une masse trop petite.')] }),
];
