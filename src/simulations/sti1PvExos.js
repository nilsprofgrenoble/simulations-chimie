// Exercices de première STI2D, chapitre « Énergie transportée par la lumière » (TP panneau). Préfixe : sti1pv-.
// Ils accompagnent la simulation 507 ; les S'APP ne calculent jamais.
export const STI1PV_DOM = 'TP panneau photovoltaïque (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1PV_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = titre => ({ type: 'sti1Pv', titre });

export const STI1PV_SIT = [
  { id: 'sti1pv-sapp-camping', domaine: STI1PV_DOM, niveau: 1, titre: 'Le panneau du camping-car',
    construire: () => ({
      enonce: 'Un panneau de camping-car (1,2 m × 0,5 m, masse 6 kg) alimente une batterie. On veut connaître son rendement un midi d’été avec un solarimètre.',
      schema: dessin('Le panneau et ses appareils'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'C’est un rapport entre deux puissances.',
          o: [V('La part de lumière convertie', 'C’est le rendement.'), F('La masse du panneau', 'Elle est donnée.'), F('La charge de la batterie', 'On ne la demande pas.')] },
        { id: 'manque', titre: 'Le solarimètre', q: 'Que mesure le solarimètre ?', aide: 'Il se pose à côté du panneau.',
          o: [F('La tension du panneau seul', 'C’est le voltmètre.'), V('L’irradiance en W par m²', 'Elle donne la puissance reçue.'), F('La température du panneau', 'C’est un thermomètre.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'La puissance reçue ne dépend que de E et de la surface.',
          o: [F('La longueur de 1,2 m', 'Elle donne la surface.'), F('La largeur de 0,5 m', 'Elle donne la surface.'), V('La masse de 6 kg', 'La masse n’intervient pas.')] },
      ] }) },
  { id: 'sti1pv-sapp-borne', domaine: STI1PV_DOM, niveau: 1, titre: 'La borne solaire du jardin',
    construire: () => ({
      enonce: 'Une borne de jardin a un panneau de 8 cm sur 8 cm et une lampe de 0,5 W. Des élèves veulent sa puissance électrique maximale au soleil.',
      schema: dessin('Le panneau branché sur une résistance'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veulent-ils ?', aide: 'On cherche le meilleur résultat possible.',
          o: [V('La puissance électrique maximale', 'En changeant la résistance.'), F('La puissance de la lampe', 'Elle est donnée.'), F('La durée d’éclairage la nuit', 'Elle n’est pas demandée.')] },
        { id: 'faire', titre: 'La méthode', q: 'Comment la trouver ?', aide: 'La puissance dépend de ce qui est branché.',
          o: [F('En branchant une seule résistance', 'Rien ne dit qu’elle soit la meilleure.'), V('En essayant plusieurs résistances', 'On garde le plus grand U × I.'), F('En mesurant seulement la tension', 'Il faut aussi l’intensité.')] },
        { id: 'tri', titre: 'Les appareils', q: 'Quels appareils faut-il ?', aide: 'P = U × I.',
          o: [V('Un voltmètre et un ampèremètre', 'Ils donnent U et I.'), F('Un thermomètre et une balance', 'Ils ne donnent pas P.'), F('Un chronomètre et une règle', 'Ils ne donnent pas P.')] },
      ] }) },
];

export const STI1PV_ANA = [
  { id: 'sti1pv-ana-distance', domaine: STI1PV_DOM, titre: 'Trois fois plus loin',
    enonce: 'Une petite lampe est placée trois fois plus loin du panneau.',
    schema: dessin('La lampe et le panneau'),
    q: 'Que devient l’irradiance sur le panneau ?', options: [
      F('Divisée par trois', 'La lumière s’étale en surface.'), V('Divisée par neuf', 'Elle décroît comme le carré de la distance.'), F('Inchangée', 'La lampe est petite : elle s’étale.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la lampe émet moins de lumière quand on recule', 'La lampe ne change pas.'), F('parce que l’air absorbe presque toute la lumière', 'L’air est très transparent sur cette distance.'), V('parce que la même lumière couvre une surface neuf fois plus grande', 'La puissance se répartit.')] } },
  { id: 'sti1pv-ana-resistance', domaine: STI1PV_DOM, titre: 'Une résistance très grande',
    enonce: 'On branche sur le panneau une résistance énorme.',
    schema: dessin('Le panneau et sa résistance'),
    q: 'Que devient la puissance fournie ?', options: [
      V('Presque nulle', 'Le courant est presque nul.'), F('Maximale', 'La tension est haute mais le courant s’annule.'), F('Égale à la puissance reçue', 'Le rendement reste faible.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension du panneau tombe à zéro', 'La tension reste élevée.'), V('parce que l’intensité est presque nulle', 'P = U × I avec I proche de 0.'), F('parce que la résistance renvoie la lumière', 'Une résistance ne renvoie pas la lumière.')] } },
  { id: 'sti1pv-ana-chaud', domaine: STI1PV_DOM, titre: 'Le solarimètre incliné',
    enonce: 'Le solarimètre est resté à plat alors que le panneau est tourné face à la lampe.',
    schema: dessin('Le panneau et le capteur'),
    q: 'Le rendement calculé sera :', options: [
      F('trop petit', 'La puissance reçue est sous-estimée.'), V('trop grand', 'On divise par une puissance reçue trop faible.'), F('juste', 'Les deux surfaces n’ont pas le même éclairement.')],
    justification: { q: 'Que faut-il faire ?', options: [
      F('prendre un solarimètre plus lourd et plus grand', 'Cela ne change pas l’orientation.'), F('mesurer la surface du panneau une seconde fois', 'La surface n’est pas en cause.'), V('placer le capteur dans le même plan que le panneau', 'Même éclairement pour les deux.')] } },
  { id: 'sti1pv-ana-surface', domaine: STI1PV_DOM, titre: 'Deux fois plus de surface',
    enonce: 'On remplace le panneau par un identique deux fois plus grand, sous la même irradiance.',
    schema: dessin('Le panneau'),
    q: 'Que devient le rendement ?', options: [
      F('Il double', 'Reçue et fournie doublent ensemble.'), F('Il est divisé par deux', 'Reçue et fournie doublent ensemble.'), V('Il ne change pas', 'Même matériau, même rapport.')],
    justification: { q: 'Et la puissance fournie ?', options: [
      F('elle reste la même, seule la tension change', 'Une surface double capte le double.'), V('elle double, comme la puissance reçue', 'P reçue = E × S.'), F('elle est multipliée par quatre comme la surface', 'La surface est seulement doublée.')] } },
];

export const STI1PV_VAL = [
  P({ id: 'sti1pv-val-rend', titre: 'Un rendement de 90 %', plausible: false,
    enonce: 'Un groupe annonce un rendement de 90 % pour un petit panneau du laboratoire.',
    schema: dessin('Le panneau'),
    reperes: [['Panneaux au silicium', '10 à 22 %'], ['Meilleurs prototypes', 'moins de 50 %']],
    estimation: { q: 'Quel rendement attendre ?', aide: 'Comparez aux panneaux au silicium.', conclusion: 'Entre 10 et 22 % environ.', options: [
      V('Environ 15 %', 'C’est courant pour le silicium.'), F('Environ 90 %', 'Aucun panneau n’y parvient.'), F('Environ 150 %', 'Cela créerait de l’énergie.')] },
    ver: 'La valeur est irréaliste.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('le panneau était trop près de la lampe', 'La distance change les deux puissances.'), V('la surface a été prise en cm² au lieu de m²', 'La puissance reçue est alors fausse.'), F('la résistance était mal choisie pour l’essai', 'Cela diminuerait le rendement.')] }),
  P({ id: 'sti1pv-val-puissance', titre: 'Sous la lampe', plausible: true,
    enonce: 'Un groupe trouve 1,3 W sous 800 W/m² avec un panneau de 0,012 m².',
    schema: dessin('Le panneau'),
    reperes: [['Puissance reçue', 'E × surface'], ['Rendement silicium', '10 à 22 %']],
    estimation: { q: 'Quelle puissance le panneau reçoit-il ?', aide: '800 × 0,012.', conclusion: '800 × 0,012 donne 9,6 W.', options: [
      V('Environ 10 W', '800 × 0,012.'), F('Environ 67 kW', 'On a divisé au lieu de multiplier.'), F('Environ 1 W', 'C’est la puissance fournie.')] },
    ver: 'La valeur est plausible : environ 14 %.',
    q2: 'Comment chercher à obtenir plus ?',
    options: [
      F('en branchant une résistance la plus petite possible', 'La tension s’effondre.'), F('en couvrant le panneau pour le protéger', 'Il reçoit alors moins de lumière.'), V('en choisissant la résistance du point maximal', 'On garde le plus grand U × I.')] }),
  P({ id: 'sti1pv-val-loin', titre: 'Plus loin, plus fort', plausible: false,
    enonce: 'Un élève mesure 800 W/m² à 30 cm puis 1 600 W/m² à 60 cm de la même lampe.',
    schema: dessin('La lampe et le capteur'),
    reperes: [['Petite lampe', 'la lumière s’étale'], ['Distance double', 'surface éclairée quatre fois plus grande']],
    estimation: { q: 'Qu’attendre à 60 cm ?', aide: 'La même lumière couvre quatre fois plus de surface.', conclusion: '800 divisés par 4 donnent 200 W/m².', options: [
      V('Environ 200 W/m²', '800 divisés par 4.'), F('Environ 1 600 W/m²', 'On n’a pas plus de lumière en reculant.'), F('Environ 800 W/m²', 'La lumière s’étale.')] },
    ver: 'La valeur est impossible.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('le solarimètre était posé trop loin du panneau', 'Cela diminuerait la mesure.'), F('la lampe avait chauffé pendant la mesure', 'Elle ne double pas pour autant.'), V('les deux mesures ont été notées à l’envers', 'La plus grande correspond à la plus proche.')] }),
];
