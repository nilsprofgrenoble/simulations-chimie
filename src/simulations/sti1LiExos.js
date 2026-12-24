// Exercices de première STI2D, chapitre « Énergie électrique » (TP ligne électrique). Préfixe : sti1li-.
// Ils accompagnent la simulation 506 ; les S'APP ne calculent jamais.
export const STI1LI_DOM = 'TP ligne électrique (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1LI_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = titre => ({ type: 'sti1Li', titre });

export const STI1LI_SIT = [
  { id: 'sti1li-sapp-abri', domaine: STI1LI_DOM, niveau: 1, titre: 'L’éclairage de l’abri de jardin',
    construire: () => ({
      enonce: 'Un abri est alimenté par une ligne de 40 m depuis la maison. La lampe de l’abri éclaire mal. L’abri mesure 6 m² et on veut connaître la puissance perdue dans la ligne.',
      schema: dessin('La ligne de l’abri'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'C’est ce qui n’arrive pas jusqu’à l’abri.',
          o: [V('La puissance perdue en ligne', 'P entrée − P sortie.'), F('La surface de l’abri', 'Elle est donnée.'), F('La longueur de la ligne', 'Elle est donnée.')] },
        { id: 'manque', titre: 'Les mesures', q: 'Que faut-il mesurer ?', aide: 'Il faut la puissance aux deux bouts.',
          o: [F('La tension à la maison seulement', 'Une seule mesure ne suffit pas.'), V('Tension et intensité aux deux bouts', 'On compare les puissances.'), F('La température de la lampe', 'Elle n’intervient pas.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'La puissance ne dépend pas de la taille de l’abri.',
          o: [F('La tension en bout de ligne', 'Elle sert à la puissance de sortie.'), F('L’intensité dans le fil', 'Elle sert aux deux puissances.'), V('La surface de l’abri, 6 m²', 'Elle n’intervient pas.')] },
      ] }) },
  { id: 'sti1li-sapp-festival', domaine: STI1LI_DOM, niveau: 1, titre: 'La sono du festival',
    construire: () => ({
      enonce: 'La sono d’un festival, à 120 m du groupe électrogène, fonctionne 4 h. Le groupe pèse 80 kg et fournit du courant alternatif. On veut l’énergie reçue par la sono.',
      schema: dessin('La ligne vers la sono'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on connaître ?', aide: 'Une puissance pendant une durée.',
          o: [V('L’énergie reçue par la sono', 'E = P × durée.'), F('La masse du groupe', 'Elle est donnée.'), F('La fréquence du son émis', 'Elle n’est pas demandée.')] },
        { id: 'lire', titre: 'L’appareil', q: 'Comment mesurer la puissance moyenne ?', aide: 'Le courant est alternatif.',
          o: [F('Avec un ohmmètre', 'Il mesure une résistance.'), V('Avec un wattmètre près de la sono', 'Il donne la puissance moyenne.'), F('Avec un thermomètre', 'Il mesure une température.')] },
        { id: 'tri', titre: 'Les données utiles', q: 'Avec quelle donnée multiplier la puissance ?', aide: 'Une énergie a besoin d’une durée.',
          o: [F('La distance de 120 m', 'Elle joue sur les pertes, pas sur E = P × Δt.'), F('La masse de 80 kg', 'La masse ne sert pas au calcul.'), V('La durée de 4 h', 'La durée entre dans E = P × Δt.')] },
      ] }) },
];

export const STI1LI_ANA = [
  { id: 'sti1li-ana-longueur', domaine: STI1LI_DOM, titre: 'Rallonger la ligne',
    enonce: 'On allonge la ligne sans changer le générateur ni le récepteur.',
    schema: dessin('La ligne'),
    q: 'Que devient la tension au récepteur ?', options: [
      V('Elle baisse', 'La résistance de ligne augmente.'), F('Elle augmente', 'Une ligne ne produit pas de tension.'), F('Elle ne change pas', 'La ligne a une résistance.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le générateur fournit moins que sa tension réglée', 'Sa tension reste la même.'), V('parce qu’une part plus grande de la tension tombe dans les fils', 'La ligne est en série.'), F('parce que le récepteur change de résistance avec la distance', 'Il ne change pas.')] } },
  { id: 'sti1li-ana-tension', domaine: STI1LI_DOM, titre: 'Transporter en plus haute tension',
    enonce: 'On transporte la même puissance avec une tension deux fois plus grande.',
    schema: dessin('La ligne'),
    q: 'Que devient l’intensité dans la ligne ?', options: [
      F('Elle est doublée', 'À puissance fixée, c’est l’inverse.'), V('Elle est divisée par deux', 'Avec P = U × I, si U double, I est divisé par 2.'), F('Elle reste la même', 'La tension a changé.')],
    justification: { q: 'Et les pertes par effet Joule ?', options: [
      F('elles sont divisées par deux, comme l’intensité', 'Elles varient comme I².'), F('elles doublent avec la tension', 'La tension de ligne n’est pas la tension aux bornes.'), V('elles sont divisées par quatre, comme I²', 'Les pertes valent R × I².')] } },
  { id: 'sti1li-ana-alternatif', domaine: STI1LI_DOM, titre: 'La puissance varie',
    enonce: 'En alternatif, la puissance instantanée varie entre 0 et 20 W.',
    schema: dessin('La ligne alimentée en alternatif'),
    q: 'Que lit-on sur un wattmètre ?', options: [
      V('La puissance moyenne', 'C’est ce qu’il mesure.'), F('La puissance maximale', 'Un wattmètre moyenne.'), F('La puissance à un instant', 'Elle change trop vite.')],
    justification: { q: 'Que vaut-elle ici ?', options: [
      F('20 W, la plus haute valeur atteinte par la courbe', 'Ce n’est pas la moyenne.'), F('0 W, car la courbe repasse souvent par zéro', 'La puissance est toujours positive ici.'), V('10 W, le milieu de la variation de la courbe', 'La courbe est symétrique.')] } },
  { id: 'sti1li-ana-voltmetre', domaine: STI1LI_DOM, titre: 'Où placer le voltmètre',
    enonce: 'Un élève veut la tension livrée au récepteur et branche le voltmètre près du générateur.',
    schema: dessin('La ligne'),
    q: 'La valeur lue est :', options: [
      F('trop petite', 'On est avant la chute de tension.'), V('trop grande', 'La chute dans la ligne n’est pas comptée.'), F('exacte', 'La ligne a une résistance.')],
    justification: { q: 'Où faut-il le brancher ?', options: [
      F('en série dans un des fils de la ligne', 'Un voltmètre ne se branche pas en série.'), F('aux bornes du générateur comme avant', 'On n’y lit pas la tension livrée.'), V('aux bornes du récepteur, en dérivation', 'On lit ce qu’il reçoit.')] } },
];

export const STI1LI_VAL = [
  P({ id: 'sti1li-val-plus', titre: 'Plus en sortie qu’en entrée', plausible: false,
    enonce: 'Un groupe mesure 6,0 W à l’entrée et 6,4 W à la sortie.',
    schema: dessin('La ligne'),
    reperes: [['Ligne', 'fils résistants'], ['Énergie', 'se conserve']],
    estimation: { q: 'Que doit valoir la puissance de sortie ?', aide: 'La ligne n’a pas de source d’énergie.', conclusion: 'Au plus 6,0 W, et un peu moins.', options: [
      V('Moins que 6,0 W', 'Une partie chauffe les fils.'), F('Plus que 6,0 W', 'La ligne ne produit rien.'), F('Exactement 12 W', 'Cela doublerait l’énergie.')] },
    ver: 'La valeur est impossible.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('la ligne était trop courte pour perdre quelque chose', 'La sortie ne dépasserait pas l’entrée.'), F('le récepteur était trop petit pour la ligne', 'Cela ne crée pas de puissance.'), V('les appareils d’entrée et de sortie ont été inversés', 'La plus grande valeur est à l’entrée.')] }),
  P({ id: 'sti1li-val-kj', titre: 'Dix minutes de ligne', plausible: true,
    enonce: 'Une ligne livre 5,5 W pendant 10 min, soit 3,3 kJ selon le groupe.',
    schema: dessin('La ligne'),
    reperes: [['1 W pendant 1 s', '1 J'], ['10 min', '600 s']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Multipliez la puissance par la durée en secondes.', conclusion: '5,5 × 600 donne 3 300 J.', options: [
      V('Environ 3 000 J', '5,5 × 600 = 3 300.'), F('Environ 55 J', 'La durée serait en minutes.'), F('Environ 3 000 000 J', 'Mille fois trop.')] },
    ver: 'La valeur est plausible.',
    q2: 'Comment la vérifier avec un autre appareil ?',
    options: [
      F('avec un ohmmètre branché sur la ligne alimentée', 'On ne mesure pas une résistance sous tension.'), F('avec un oscilloscope débranché du circuit', 'Sans branchement, pas de mesure.'), V('avec un compteur d’énergie placé à la sortie', 'Il donne directement des joules.')] }),
  P({ id: 'sti1li-val-rend', titre: 'Cinq pour cent de rendement', plausible: false,
    enonce: 'Un élève annonce que la ligne de la maquette a un rendement de 8 %, alors que la sortie est à 11,0 V pour 12,0 V à l’entrée.',
    schema: dessin('La ligne'),
    reperes: [['Intensité', 'la même aux deux bouts'], ['Entrée et sortie', '12,0 V et 11,0 V']],
    estimation: { q: 'Que vaut le rendement attendu ?', aide: 'L’intensité est la même : le rapport des puissances suit celui des tensions.', conclusion: '11,0 sur 12,0 donne environ 92 %.', options: [
      V('Environ 90 %', '11 divisés par 12 font 0,92.'), F('Environ 10 %', 'C’est la part perdue.'), F('Environ 110 %', 'Le rapport est inversé.')] },
    ver: 'La valeur est fausse.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('le générateur fournissait un courant alternatif', 'Cela ne change pas le rapport ici.'), V('il a calculé la part perdue au lieu du rendement', '1 sur 12 donne environ 8 %.'), F('la ligne était beaucoup trop longue pour ce test', 'La sortie resterait proche de 11 V.')] }),
];
