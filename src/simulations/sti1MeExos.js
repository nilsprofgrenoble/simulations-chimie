// Exercices de première STI2D, chapitre « Propriétés des matériaux » (TP). Préfixe : sti1me-.
// Ils accompagnent la simulation 508 ; les S'APP ne calculent jamais.
export const STI1ME_DOM = 'TP propriétés des matériaux (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1ME_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, objet) => ({ type: 'sti1Me', titre, objet });

export const STI1ME_SIT = [
  { id: 'sti1me-sapp-cable', domaine: STI1ME_DOM, niveau: 1, titre: 'Le câble inconnu',
    construire: () => ({
      enonce: 'On retrouve un rouleau de fil gris de 25 m, sans étiquette, qui pèse 180 g. On veut savoir de quel métal il est fait avec un voltmètre, un ampèremètre et un pied à coulisse.',
      schema: dessin('Le fil et ses appareils', 'fil'),
      etapes: [
        { id: 'grandeur', titre: 'La propriété cherchée', q: 'Quelle grandeur identifie le métal ?', aide: 'Elle ne dépend ni de la longueur ni de la section.',
          o: [V('La résistivité', 'Elle caractérise le métal.'), F('La résistance', 'Elle dépend de la longueur.'), F('La tension', 'Elle dépend du générateur.')] },
        { id: 'manque', titre: 'Le pied à coulisse', q: 'Que mesure-t-il ?', aide: 'La section dépend de cette grandeur.',
          o: [F('La longueur du rouleau', 'Elle est donnée.'), V('Le diamètre du fil', 'Il donne la section.'), F('La masse du fil', 'La balance s’en chargerait.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à ρ ?', aide: 'ρ se calcule avec R, S et L.',
          o: [F('La longueur de 25 m', 'Elle sert au calcul.'), F('La tension lue', 'Elle donne R.'), V('La masse de 180 g', 'Elle n’entre pas dans ρ = R S divisé par L.')] },
      ] }) },
  { id: 'sti1me-sapp-grenier', domaine: STI1ME_DOM, niveau: 1, titre: 'L’isolation du grenier',
    construire: () => ({
      enonce: 'Une famille veut isoler son grenier de 40 m². Elle hésite entre deux matériaux de 10 cm d’épaisseur et veut celui qui retient le mieux la chaleur.',
      schema: dessin('La plaque à l’essai', 'plaque'),
      etapes: [
        { id: 'grandeur', titre: 'La propriété', q: 'Quelle grandeur comparer ?', aide: 'On parle de chaleur qui traverse.',
          o: [V('La résistance thermique', 'La plus grande retient le mieux.'), F('La résistivité électrique', 'Elle concerne le courant.'), F('L’indice de réfraction', 'Il concerne la lumière.')] },
        { id: 'mesures', titre: 'Les mesures', q: 'Que mesurer sur chaque plaque ?', aide: 'R = Δθ divisé par le flux.',
          o: [F('La masse et la couleur', 'Elles ne donnent pas R.'), V('Les deux températures et le flux', 'R = Δθ divisé par φ.'), F('La tension et l’intensité', 'Cela concerne l’électricité.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à comparer les R ?', aide: 'R est pour un mètre carré.',
          o: [F('L’épaisseur de 10 cm', 'Elle est la même mais joue sur R.'), F('Les températures mesurées', 'Elles donnent Δθ.'), V('La surface de 40 m²', 'R surfacique ne dépend pas de la surface totale.')] },
      ] }) },
];

export const STI1ME_ANA = [
  { id: 'sti1me-ana-longueur', domaine: STI1ME_DOM, titre: 'Un fil deux fois plus long',
    enonce: 'On double la longueur du fil, même métal et même diamètre.',
    schema: dessin('Le fil', 'fil'),
    q: 'Que devient la résistivité ?', options: [
      F('Elle double', 'La résistance double, pas la résistivité.'), V('Elle ne change pas', 'Elle ne dépend que du métal.'), F('Elle est divisée par deux', 'La longueur ne l’influence pas.')],
    justification: { q: 'Et la résistance ?', options: [
      F('elle reste la même, comme le métal', 'Elle dépend de la longueur.'), F('elle est divisée par deux', 'Plus long, c’est plus résistant.'), V('elle double, proportionnelle à L', 'R = ρ L divisé par S.')] } },
  { id: 'sti1me-ana-diametre', domaine: STI1ME_DOM, titre: 'Un fil plus gros',
    enonce: 'On double le diamètre d’un fil, même longueur et même métal.',
    schema: dessin('Le fil', 'fil'),
    q: 'Que devient sa résistance ?', options: [
      V('Divisée par quatre', 'La section est multipliée par quatre.'), F('Divisée par deux', 'C’est la section qui compte, pas le diamètre.'), F('Multipliée par quatre', 'Plus gros, moins résistant.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la résistivité diminue avec le diamètre', 'Elle ne dépend pas du diamètre.'), V('parce que la section varie comme le carré du diamètre', 'S = π d² divisé par 4.'), F('parce que la longueur du fil se raccourcit', 'Elle ne change pas.')] } },
  { id: 'sti1me-ana-indice', domaine: STI1ME_DOM, titre: 'Un indice plus grand',
    enonce: 'À même incidence, on remplace le plexiglas par un matériau d’indice plus grand.',
    schema: dessin('Le bloc et le rayon', 'indice'),
    q: 'Que devient l’angle de réfraction r ?', options: [
      F('Il augmente', 'Le rayon se rapproche de la normale.'), F('Il reste égal à i', 'Les milieux sont différents.'), V('Il diminue', 'sin r = sin i divisé par n.')],
    justification: { q: 'Et pour i = 0° ?', options: [
      F('le rayon part à 90° de la normale', 'Ce serait un rayon rasant.'), V('le rayon continue tout droit', 'sin 0 = 0 quel que soit n.'), F('le rayon est totalement réfléchi en arrière', 'La plus grande partie entre.')] } },
  { id: 'sti1me-ana-epaisseur', domaine: STI1ME_DOM, titre: 'Un isolant plus épais',
    enonce: 'On double l’épaisseur d’une plaque d’isolant, même écart de température.',
    schema: dessin('La plaque', 'plaque'),
    q: 'Que devient le flux thermique par mètre carré ?', options: [
      V('Divisé par deux', 'R double, φ = Δθ divisé par R.'), F('Multiplié par deux', 'Plus épais, moins de flux.'), F('Inchangé', 'R change avec l’épaisseur.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la conductivité est divisée par deux', 'Le matériau est le même.'), F('parce que les deux températures s’inversent', 'L’écart est le même.'), V('parce que la résistance thermique double', 'R = e divisé par λ.')] } },
];

export const STI1ME_VAL = [
  P({ id: 'sti1me-val-rho', titre: 'Un métal très isolant', plausible: false,
    enonce: 'Un groupe annonce ρ = 49 000 Ω·m pour un fil en alliage métallique.',
    schema: dessin('Le fil', 'fil'),
    reperes: [['Métaux et alliages', '0,01 à 1,5 µΩ·m'], ['1 µΩ·m', 'un millionième de Ω·m']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Comparez aux métaux.', conclusion: 'Autour de 10⁻⁷ à 10⁻⁶ Ω·m.', options: [
      V('Moins de 2 µΩ·m', 'C’est le domaine des métaux.'), F('Environ 1 000 Ω·m', 'C’est un isolant ou semi-conducteur.'), F('Environ 49 000 Ω·m', 'Mille fois trop pour un métal.')] },
    ver: 'La valeur est impossible pour un métal.',
    q2: 'Quelle erreur est probable ?',
    options: [
      F('le fil était un peu trop court pendant la mesure', 'La résistivité n’en dépend pas.'), V('les unités de la section ou de la longueur sont fausses', 'Un facteur d’un million vient des unités.'), F('le voltmètre a été branché aux bornes du fil', 'C’est le bon branchement.')] }),
  P({ id: 'sti1me-val-n', titre: 'Indice du plexiglas', plausible: true,
    enonce: 'Avec i = 40° et r = 25,6°, un groupe trouve n = 1,49.',
    schema: dessin('Le bloc', 'indice'),
    reperes: [['Indice de l’eau', '1,33'], ['Verres et plastiques', '1,4 à 1,9']],
    estimation: { q: 'Que vaut environ sin 40° divisé par sin 25,6° ?', aide: '0,64 et 0,43.', conclusion: '0,643 sur 0,432 donne 1,49.', options: [
      V('Environ 1,5', '0,643 divisé par 0,432.'), F('Environ 0,67', 'Le rapport est inversé.'), F('Environ 15', 'On aurait mal placé la virgule.')] },
    ver: 'La valeur est plausible.',
    q2: 'Comment la rendre plus sûre ?',
    options: [
      F('en visant le faisceau avec l’œil pour mieux lire', 'C’est dangereux.'), F('en utilisant toujours le même angle de 0°', 'À 0°, on ne peut rien conclure.'), V('en refaisant la mesure à plusieurs angles i', 'On vérifie que n reste constant.')] }),
  P({ id: 'sti1me-val-r', titre: 'Un isolant qui laisse tout passer', plausible: false,
    enonce: 'Un groupe trouve R = 0,8 m²·K·W⁻¹ avec Δθ = 20 °C et φ = 16 W/m².',
    schema: dessin('La plaque', 'plaque'),
    reperes: [['Relation', 'R = Δθ divisé par φ'], ['Unité', 'm²·K·W⁻¹']],
    estimation: { q: 'Que vaut Δθ divisé par φ ?', aide: '20 divisé par 16.', conclusion: '20 sur 16 donne 1,25.', options: [
      V('Environ 1,3', '20 divisés par 16.'), F('Environ 320', 'On a multiplié.'), F('Environ 0,8', 'On a inversé le rapport.')] },
    ver: 'La valeur est fausse.',
    q2: 'Quelle erreur a été faite ?',
    options: [
      F('les températures ont été données en degrés Celsius', 'Un écart en °C vaut en kelvins.'), V('le rapport a été calculé à l’envers', '16 divisé par 20 donne 0,8.'), F('la plaque était trop épaisse pour ce test', 'Cela augmenterait R.')] }),
];
