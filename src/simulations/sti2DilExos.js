// Exercices de terminale STI2D, chapitre « Réactions acido-basiques » (TP pH et dilution). Préfixe : sti2dil-.
// Ils accompagnent la simulation 510 ; les S'APP ne calculent jamais.
export const STI2DIL_DOM = 'TP pH et dilution (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2DIL_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, objet) => ({ type: 'sti2Dil', titre, objet });

export const STI2DIL_SIT = [
  { id: 'sti2dil-sapp-piscine', domaine: STI2DIL_DOM, niveau: 1, titre: 'L’eau de la piscine',
    construire: () => ({
      enonce: 'Un technicien doit vérifier le pH d’une piscine de 50 m³ après traitement. L’eau est à 26 °C et le pH-mètre n’a pas servi depuis un mois.',
      schema: dessin('Le pH-mètre et le prélèvement', 'ph'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il mesurer ?', aide: 'On vérifie l’acidité de l’eau.',
          o: [V('Le pH de l’eau', 'C’est l’objet du contrôle.'), F('Le volume de la piscine', 'Il est donné.'), F('La température de l’air', 'Elle n’est pas demandée.')] },
        { id: 'avant', titre: 'Avant la mesure', q: 'Que faire d’abord ?', aide: 'L’appareil a dormi un mois.',
          o: [F('Rincer la sonde à l’acide', 'On rince à l’eau distillée.'), V('Étalonner le pH-mètre', 'Sinon la valeur peut être fausse.'), F('Chauffer l’eau à 100 °C', 'Ce n’est pas utile.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à la mesure ?', aide: 'Le pH ne dépend pas de la quantité d’eau testée.',
          o: [F('Le mois sans usage', 'Il impose l’étalonnage.'), F('La température de 26 °C', 'Elle peut influencer la sonde.'), V('Le volume de 50 m³', 'Le pH d’un prélèvement ne dépend pas du volume.')] },
      ] }) },
  { id: 'sti2dil-sapp-detartrant', domaine: STI2DIL_DOM, niveau: 1, titre: 'Le détartrant du cuisinier',
    construire: () => ({
      enonce: 'Un détartrant acide est vendu en bidon de 5 L. Un laboratoire doit en préparer 250 mL dilués 20 fois, pour un essai.',
      schema: dessin('La verrerie de dilution', 'dilution'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il calculer d’abord ?', aide: 'On verse une petite quantité de mère.',
          o: [V('Le volume de détartrant à prélever', 'La fiole puis le facteur.'), F('Le volume restant dans le bidon', 'Il n’est pas demandé.'), F('La masse du bidon', 'Elle ne sert pas.')] },
        { id: 'verrerie', titre: 'La verrerie', q: 'Quelle verrerie pour la solution fille ?', aide: 'Son volume est fixé à 250 mL.',
          o: [F('Un bécher de 250 mL', 'Il n’est pas précis.'), V('Une fiole jaugée de 250 mL', 'Volume exact au trait.'), F('Une éprouvette de 50 mL', 'Trop petite.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'La contenance du bidon ne change pas la dilution.',
          o: [F('Le facteur 20', 'Il sert au calcul.'), F('Le volume de 250 mL', 'Il sert au calcul.'), V('La contenance de 5 L', 'On n’utilise qu’une petite partie.')] },
      ] }) },
];

export const STI2DIL_ANA = [
  { id: 'sti2dil-ana-bechet', domaine: STI2DIL_DOM, titre: 'Une dilution dans un bécher',
    enonce: 'Un élève prépare la solution fille dans un bécher en se fiant à sa graduation.',
    schema: dessin('La verrerie', 'dilution'),
    q: 'La concentration obtenue sera :', options: [
      F('exacte', 'Un bécher n’est pas jaugé.'), V('peu précise', 'Le volume final est mal connu.'), F('forcément trop grande', 'L’erreur peut être dans les deux sens.')],
    justification: { q: 'Quelle verrerie choisir ?', options: [
      F('un erlenmeyer avec des graduations', 'Il n’est pas plus précis.'), F('une éprouvette très large', 'Elle n’est pas jaugée.'), V('une fiole jaugée avec son trait', 'Le volume est ajusté précisément.')] } },
  { id: 'sti2dil-ana-rincage', domaine: STI2DIL_DOM, titre: 'Une sonde mouillée d’acide',
    enonce: 'On mesure la solution fille sans rincer la sonde sortie de la solution mère.',
    schema: dessin('La mesure', 'ph'),
    q: 'Le pH lu sera :', options: [
      V('un peu trop petit', 'Des gouttes d’acide restent sur la sonde.'), F('un peu trop grand', 'L’acide rend la solution plus acide.'), F('toujours exact', 'La sonde apporte de l’acide.')],
    justification: { q: 'Comment l’éviter ?', options: [
      F('essuyer la sonde avec ses doigts', 'On abîme et contamine la sonde.'), V('rincer à l’eau distillée entre deux', 'La sonde repart propre.'), F('attendre une heure avant de mesurer', 'L’acide resterait sur la sonde.')] } },
  { id: 'sti2dil-ana-eau', domaine: STI2DIL_DOM, titre: 'Diluer encore et encore',
    enonce: 'On dilue un acide dix fois, plusieurs fois de suite.',
    schema: dessin('La série de dilutions', 'dilution'),
    q: 'Que fait le pH ?', options: [
      F('Il dépasse 7 puis monte', 'Un acide dilué ne devient pas basique.'), F('Il reste inchangé', 'La concentration change.'), V('Il se rapproche de 7', 'L’eau domine à la fin.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’acide s’évapore à chaque dilution', 'Il est seulement dilué.'), V('parce que l’eau apporte elle-même des ions H₃O⁺', 'On ne descend pas sous ceux de l’eau.'), F('parce que le pH-mètre ne peut plus rien mesurer', 'Il mesure encore.')] } },
  { id: 'sti2dil-ana-pipette', domaine: STI2DIL_DOM, titre: 'Rincer la fiole à la mère',
    enonce: 'Avant de préparer la fille, on rince la fiole avec la solution mère et on ne la sèche pas.',
    schema: dessin('La fiole', 'dilution'),
    q: 'La concentration de la fille sera :', options: [
      V('plus grande que prévu', 'De la mère reste dans la fiole.'), F('plus petite que prévu', 'On ajoute du soluté.'), F('celle prévue', 'La quantité de soluté change.')],
    justification: { q: 'Que faut-il rincer avec la mère ?', options: [
      F('la fiole jaugée et son bouchon', 'La fiole se rince à l’eau distillée.'), V('seulement la pipette qui la prélève', 'Sinon l’eau de la pipette la diluerait.'), F('le flacon de solution fille', 'Il se rince à l’eau distillée.')] } },
];

export const STI2DIL_VAL = [
  P({ id: 'sti2dil-val-ph', titre: 'Un pH qui descend', plausible: false,
    enonce: 'Un élève dilue dix fois un acide de pH 2 et annonce un pH de 1.',
    schema: dessin('La dilution', 'dilution'),
    reperes: [['Diluer', 'moins d’ions par litre'], ['Acide', 'pH inférieur à 7']],
    estimation: { q: 'Quel pH attendre après dilution ?', aide: 'Chaque division par 10 change le pH d’une unité.', conclusion: 'Le pH monte de 2 à 3.', options: [
      V('Environ 3', 'Le pH monte d’une unité.'), F('Environ 1', 'Ce serait plus concentré.'), F('Environ 12', 'Un acide dilué reste acide.')] },
    ver: 'La valeur est fausse.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('il a utilisé un volume de fiole trop grand', 'Cela ne ferait pas descendre le pH.'), F('il a rincé la sonde avec de l’eau distillée', 'C’est le bon geste.'), V('il a retranché 1 au lieu d’ajouter 1', 'Le sens de la variation est inversé.')] }),
  P({ id: 'sti2dil-val-vol', titre: 'Dix millilitres', plausible: true,
    enonce: 'Pour diluer 10 fois dans 100 mL, un élève prélève 10,0 mL.',
    schema: dessin('La verrerie', 'dilution'),
    reperes: [['Conservation', 'c1 V1 = c2 V2'], ['Facteur', 'c1 divisée par c2']],
    estimation: { q: 'Que vaut 100 divisé par 10 ?', aide: 'Volume de la fiole par le facteur.', conclusion: '100 sur 10 donne 10 mL.', options: [
      V('10 mL', '100 divisé par 10.'), F('1 000 mL', 'On a multiplié.'), F('1 mL', 'C’est pour un facteur 100.')] },
    ver: 'La valeur est plausible.',
    q2: 'Quel instrument choisir ?',
    options: [
      F('une éprouvette graduée de 100 mL', 'Trop peu précise pour 10 mL.'), F('un compte-gouttes en plastique', 'Son volume est mal connu.'), V('une pipette jaugée de 10 mL', 'Elle prélève 10,0 mL précisément.')] }),
  P({ id: 'sti2dil-val-base', titre: 'Une soude qui devient acide', plausible: false,
    enonce: 'Un élève dilue 1 000 fois une soude de pH 10 et annonce un pH de 7 puis 4.',
    schema: dessin('La dilution de soude', 'dilution'),
    reperes: [['Base diluée', 'pH vers 7'], ['Eau pure', 'pH 7 à 25 °C']],
    estimation: { q: 'Jusqu’où le pH d’une base diluée peut-il descendre ?', aide: 'Diluer ne transforme pas une base en acide.', conclusion: 'Le pH tend vers 7 sans passer en dessous.', options: [
      V('Jusqu’à 7, pas moins', 'L’eau est neutre.'), F('Jusqu’à 0', 'Ce serait un acide fort.'), F('Jusqu’à 4 ou moins', 'Une base diluée ne devient pas acide.')] },
    ver: 'La valeur 4 est impossible.',
    q2: 'D’où peut venir une lecture de 4 ?',
    options: [
      F('d’une fiole trop grande pour la dilution', 'Elle donnerait un pH proche de 7.'), V('d’une sonde mal rincée après un acide', 'Les restes d’acide faussent la mesure.'), F('d’un étalonnage fait trop souvent', 'L’étalonnage rend la mesure juste.')] }),
];
